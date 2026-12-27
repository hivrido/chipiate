import type { Metadata } from "next";
import Link from "next/link";
import { BotonAvisame } from "../components/play/Avisame";
import EventoCard, { Fecha, LUGARES } from "../components/play/EventoCard";
import Marco from "../components/play/Marco";
import Poster, { SinAfiche } from "../components/play/Poster";
import { CLASE_EVENTO, PLAN } from "../lib/etiquetas";
import { faltan, hora, pesos } from "../lib/formato";
import { meta } from "../lib/meta";
import { datos, type Evento } from "../lib/publico";

export const generateMetadata = (): Promise<Metadata> => meta({ titulo: "Eventos | Chipiate", texto: "Premieres, encuentros con el elenco, shows y funciones especiales de Chipiate. Reservás con tu nombre y entrás con un código.", ruta: "/eventos/" });

function Fila({ e }: { e: Evento }) {
  return (
    <article className="ca">
      <Link href={`/eventos/${e.slug}/`} className="ca-link">
        <Fecha inicio={e.inicio} />
        <span className="ca-datos">
          <span className="hp-kicker">{CLASE_EVENTO[e.clase] ?? "Evento"}</span>
          <h2>{e.titulo}</h2>
          {e.bajada && <span className="ca-bajada">{e.bajada}</span>}
          <span className="hp-meta">{[hora(e.inicio), e.sede, e.ciudad].filter(Boolean).join(" · ")}</span>
          <span className="ca-pie">
            <b>{e.precio > 0 ? pesos(e.precio) : "Entrada gratis"}</b><span>{faltan(e.inicio)}</span>
            {(e.plan_minimo || LUGARES[e.lugares]) && <span className="is-gold">{e.plan_minimo ? `Para miembros ${PLAN[e.plan_minimo] ?? ""}` : LUGARES[e.lugares]}</span>}
            {e.publicidad && <i className="hp-aviso">Publicidad</i>}
          </span>
        </span>
        <span className="ca-arte">{e.afiche ? <Poster src={e.afiche} sizes="(max-width: 860px) 92vw, 420px" className="hp-card-img" /> : <SinAfiche titulo={e.titulo} />}</span>
      </Link>
    </article>
  );
}

export default async function Page() {
  const { eventos } = await datos(), vienen = eventos.filter((e) => e.estado === "publicado"), pasaron = eventos.filter((e) => e.estado === "finalizado").reverse();
  return (
    <Marco>
      <div className="pg">
        <header className="pg-cabeza">
          <h1 className="pg-titulo">Vení a verla</h1>
          <p className="pg-bajada">Premieres, encuentros con el elenco, shows y funciones especiales. Reservás con tu nombre y entrás con un código.</p>
        </header>
        {vienen.length > 0 ? <div className="ca-lista">{vienen.map((e) => <Fila key={e.slug} e={e} />)}</div>
          : <div className="pg-vacio"><p>Todavía no hay fechas anunciadas. Dejanos dónde escribirte y te enterás antes que nadie.</p><BotonAvisame className="hp-btn is-gold">Avisame</BotonAvisame></div>}
        {pasaron.length > 0 && <section className="pg-bloque ca-paso"><h2 className="pg-h2">Ya pasaron</h2><div className="ev-grid">{pasaron.map((e) => <EventoCard key={e.slug} e={e} />)}</div></section>}
      </div>
    </Marco>
  );
}
