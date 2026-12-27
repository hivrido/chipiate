import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Cargando, NoEsta } from "../../components/play/Avisos";
import { Acciones } from "../../components/play/Entrada";
import { Fecha } from "../../components/play/EventoCard";
import Marco from "../../components/play/Marco";
import { SinAfiche } from "../../components/play/Poster";
import PosterPrincipal from "../../components/play/PosterPrincipal";
import Qr from "../../components/play/Qr";
import { leer, type Entrada } from "../../lib/central";
import { CLASE_EVENTO } from "../../lib/etiquetas";
import { comoLlegar, diaLargo, hora } from "../../lib/formato";

export const metadata: Metadata = { title: "Tu entrada | Chipiate", robots: { index: false, follow: false } };
type Props = { params: Promise<{ token: string }> };

const ESTADO: Record<Entrada["estado"], { titulo: string; texto: string }> = {
  reservada: { titulo: "Tu entrada", texto: "Mostrá este código en la puerta. Vale para una persona y se usa una sola vez." },
  espera: { titulo: "Estás en la lista de espera", texto: "Si se libera un lugar entrás por orden, y el código aparece en esta misma página." },
  pendiente: { titulo: "Falta el pago", texto: "Te guardamos el lugar por 30 minutos. Al terminar el pago, el código aparece acá." },
  usada: { titulo: "Ya entraste", texto: "Esta entrada se usó en la puerta. Que la disfrutes." },
  cancelada: { titulo: "Entrada cancelada", texto: "Tu lugar quedó libre para otra persona. Si querés volver, reservá de nuevo." },
};

async function Ticket({ params }: Props) {
  const { token } = await params, e = await leer<Entrada>("entrada", token);
  if (!e) return <NoEsta />;
  const v = e.evento, cayo = v.estado === "cancelado", s = cayo ? { titulo: "El evento se canceló", texto: "No hace falta que hagas nada. Si pagaste la entrada, te contactamos por la devolución." } : ESTADO[e.estado], donde = [v.sede, v.direccion, v.ciudad].filter(Boolean).join(", "), vale = e.estado === "reservada" && !cayo;
  return (
    <div className="en">
      <article className={`en-ticket is-${cayo ? "cancelada" : e.estado}`}>
        <div className="en-arte">
          {v.afiche ? <PosterPrincipal src={v.afiche} sizes="(max-width: 899px) 480px, 800px" /> : <SinAfiche titulo={v.titulo} />}
          <Fecha inicio={v.inicio} />
        </div>
        <div className="en-datos">
          <span className="hp-kicker">{CLASE_EVENTO[v.clase] ?? "Evento"}</span>
          <h1>{v.titulo}</h1>
          <dl>
            <div><dt>Cuándo</dt><dd>{diaLargo(v.inicio)}, {hora(v.inicio)}{v.puertas && <small>Puertas {hora(v.puertas)}</small>}</dd></div>
            {donde && <div><dt>Dónde</dt><dd>{v.sede ?? donde}{v.sede && (v.direccion || v.ciudad) && <small>{[v.direccion, v.ciudad].filter(Boolean).join(", ")}</small>}</dd></div>}
            <div><dt>A nombre de</dt><dd>{e.nombre}{e.plan && <small>{e.titular ? e.plan : `Acompañante, ${e.plan}`}</small>}</dd></div>
          </dl>
        </div>
        <div className="tk-corte" aria-hidden="true" />
        <div className="en-pie">
          {vale ? <><Qr valor={e.token} rotulo={`Código QR de la entrada de ${e.nombre}`} /><p className="en-letras"><span className="hp-sr">Código </span>{e.codigo}</p></>
            : e.estado === "espera" && !cayo ? <p className="en-puesto"><b>{e.puesto}</b>en la fila</p>
            : <p className="en-sello">{cayo ? "Cancelado" : { pendiente: "Sin pagar", usada: "Usada", cancelada: "Cancelada", reservada: "", espera: "" }[e.estado]}</p>}
        </div>
      </article>
      <div className="en-lado">
        <h2 className="pg-h2">{s.titulo}</h2>
        <p>{s.texto}</p>
        {e.pagar && <Link href={`/pagar/${e.pagar}/`} className="hp-btn is-gold">Terminar el pago</Link>}
        {e.estado === "cancelada" && !cayo && <Link href={`/eventos/${v.slug}/`} className="hp-btn is-primary">Volver al evento</Link>}
        <Acciones e={e} vale={vale} mapa={donde ? v.mapa ?? comoLlegar(donde) : null} puedeCancelar={!cayo && ["reservada", "espera", "pendiente"].includes(e.estado) && v.estado === "publicado"} />
      </div>
    </div>
  );
}
export default function Page(p: Props) {
  return <Marco clase="is-entrada"><div className="pg"><Suspense fallback={<Cargando />}><Ticket {...p} /></Suspense></div></Marco>;
}
