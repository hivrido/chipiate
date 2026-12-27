import type { Metadata } from "next";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { Fecha, LUGARES } from "../../components/play/EventoCard";
import Marco from "../../components/play/Marco";
import Persona from "../../components/play/Persona";
import { SinAfiche, posterAt } from "../../components/play/Poster";
import PosterPrincipal from "../../components/play/PosterPrincipal";
import PosterCard from "../../components/play/PosterCard";
import Reserva from "../../components/play/Reserva";
import Row from "../../components/play/Row";
import { quien } from "../../lib/central";
import { CLASE_EVENTO, PLAN } from "../../lib/etiquetas";
import { comoLlegar, cuando, diaLargo, hora, pesos } from "../../lib/formato";
import { meta } from "../../lib/meta";
import { datos, oficio } from "../../lib/publico";
import { JsonLd, SITE, migas } from "../../lib/schema";

type Props = { params: Promise<{ slug: string }> };
const buscar = async (p: Props["params"]) => { const { slug } = await p, d = await datos(); return { d, e: d.eventos.find((x) => x.slug === slug) }; };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { e } = await buscar(params);
  return e ? meta({ titulo: `${e.titulo} | Chipiate`, texto: [e.bajada, `${diaLargo(e.inicio)}, ${hora(e.inicio)}`, e.sede].filter(Boolean).join(" · "), ruta: `/eventos/${e.slug}/`, imagen: e.afiche ? { url: e.afiche, alt: e.titulo } : undefined }) : {};
}

export default async function Page({ params }: Props) {
  /* Siempre en el momento: muestra quién entró. Generada sin planes ni eventos, quedaría fija al publicar el primero. */
  await connection();
  const { d, e } = await buscar(params);
  if (!e) notFound();
  const yo = await quien(), ahora = new Date().getTime(), obra = d.fichas.find((f) => f.id === e.obra), van = d.artistas.filter((a) => a.eventos.includes(e.slug)), donde = [e.sede, e.direccion, e.ciudad].filter(Boolean).join(", "), paso = e.estado === "finalizado";
  /* Con preventa, cada plan entra en su momento. Se muestra mientras falte alguno. */
  const turnos = Object.entries(e.abre).filter(([, f]) => f).map(([p, f]) => ({ plan: p, abre: f! })).sort((a, b) => a.abre.localeCompare(b.abre)), hayPreventa = !paso && !e.plan_minimo && new Set(turnos.map((t) => t.abre)).size > 1 && turnos.some((t) => Date.parse(t.abre) > ahora);
  return (
    <Marco clase="ev">
      <JsonLd data={{ "@context": "https://schema.org", "@graph": [
        { "@type": "Event", name: e.titulo, description: e.bajada ?? undefined, startDate: e.inicio, endDate: e.fin ?? undefined, doorTime: e.puertas ?? undefined, eventStatus: "https://schema.org/EventScheduled", image: e.afiche ? new URL(e.afiche, SITE).href : undefined, url: `${SITE}/eventos/${e.slug}/`, organizer: { "@id": `${SITE}/#organization` }, location: e.sede ? { "@type": "Place", name: e.sede, address: [e.direccion, e.ciudad].filter(Boolean).join(", ") || undefined } : undefined, offers: paso ? undefined : { "@type": "Offer", price: e.precio, priceCurrency: "ARS", url: `${SITE}/eventos/${e.slug}/`, availability: e.lugares === "espera" ? "https://schema.org/SoldOut" : "https://schema.org/InStock" } },
        migas([["Chipiate", "/"], ["Eventos", "/eventos/"], [e.titulo, `/eventos/${e.slug}/`]]),
      ] }} />
      {e.afiche && <div className="ev-ambiente" style={{ backgroundImage: `url('${posterAt(e.afiche, 640)}')` }} aria-hidden="true" />}
      <div className="ev-hoja">
        <div className="ev-cartel">
          {e.afiche ? <PosterPrincipal src={e.afiche} sizes="(max-width: 1080px) 100vw, 820px" /> : <SinAfiche titulo={e.titulo} />}
          <Fecha inicio={e.inicio} />
        </div>
        <header className="ev-cabeza">
          <p className="hp-kicker">{CLASE_EVENTO[e.clase] ?? "Evento"}{e.publicidad && <i className="hp-aviso">Publicidad</i>}</p>
          <h1>{e.titulo}</h1>
          {e.bajada && <p className="pg-bajada">{e.bajada}</p>}
          <dl className="ev-datos">
            <div><dt>Cuándo</dt><dd>{diaLargo(e.inicio)}<small>{hora(e.inicio)}{e.puertas && `, puertas ${hora(e.puertas)}`}</small></dd></div>
            {donde && <div><dt>Dónde</dt><dd>{e.sede ?? donde}<small>{e.sede && [e.direccion, e.ciudad].filter(Boolean).join(", ")} {!paso && <a href={e.mapa ?? comoLlegar(donde)} target="_blank" rel="noopener noreferrer" className="fo-enlace">Cómo llegar</a>}</small></dd></div>}
            <div><dt>Entrada</dt><dd>{e.precio > 0 ? pesos(e.precio) : "Gratis"}<small>{paso ? "Ya pasó" : LUGARES[e.lugares] || `${e.capacidad} lugares`}</small></dd></div>
          </dl>
        </header>
        <aside className="re" id="reservar" aria-label="Reserva"><Reserva e={e} quien={yo} ahora={ahora} /></aside>
        <div className="ev-mas">
          {e.detalle && <p className="ev-detalle">{e.detalle}</p>}
          {e.cronograma.length > 0 && <section><h2 className="ev-h2">La noche, paso a paso</h2><ol className="ev-crono">{e.cronograma.map((c) => <li key={c.hora + c.titulo}><time dateTime={c.hora}>{hora(c.hora)}</time><span>{c.titulo}</span></li>)}</ol></section>}
          {hayPreventa && (
            <section>
              <h2 className="ev-h2">Quién reserva primero</h2>
              <ol className="ev-turnos">{turnos.map((t) => { const ya = Date.parse(t.abre) <= ahora; return <li key={t.plan} className={ya ? "is-abierto" : undefined}><b>{PLAN[t.plan] ?? t.plan}</b><span>{ya ? "Ya puede reservar" : `Desde el ${cuando(t.abre)}`}</span></li>; })}</ol>
            </section>
          )}
        </div>
      </div>
      <div className="ev-abajo">
        {van.length > 0 && <Row title="Quiénes van a estar">{van.map((a) => <Persona key={a.slug} nombre={a.nombre} rol={oficio(d, a)} slug={a.slug} foto={a.foto} />)}</Row>}
        {obra && <Row title="La historia detrás">{[obra, ...d.fichas.filter((f) => f.id !== obra.id && f.colecciones.some((c) => obra.colecciones.includes(c)))].slice(0, 6).map((f) => <PosterCard key={f.id} item={f} />)}</Row>}
      </div>
    </Marco>
  );
}
