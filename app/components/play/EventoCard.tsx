import Link from "next/link";
import { CLASE_EVENTO } from "../../lib/etiquetas";
import { diaNum, hora, mes, pesos } from "../../lib/formato";
import type { Evento } from "../../lib/publico";
import Poster, { SinAfiche } from "./Poster";

export const LUGARES: Record<Evento["lugares"], string> = { hay: "", pocos: "Quedan pocos lugares", espera: "Lista de espera" };
/** La fecha como en un afiche: el día enorme y el mes abajo. */
export const Fecha = ({ inicio }: { inicio: string }) => <time className="ev-fecha" dateTime={inicio}><b>{diaNum(inicio)}</b><span>{mes(inicio)}</span></time>;

export default function EventoCard({ e }: { e: Evento }) {
  const paso = e.estado === "finalizado", donde = [e.sede, e.ciudad].filter(Boolean).join(", ");
  return (
    <article className={`ev-card${paso ? " is-paso" : ""}`}>
      <Link href={`/eventos/${e.slug}/`} className="ev-card-link">
        <span className="ev-card-arte">
          {e.afiche ? <Poster src={e.afiche} sizes="(max-width: 768px) 92vw, 460px" className="hp-card-img" /> : <SinAfiche titulo={e.titulo} />}
          <Fecha inicio={e.inicio} />
        </span>
        <span className="ev-card-datos">
          <span className="hp-kicker">{CLASE_EVENTO[e.clase] ?? "Evento"}</span>
          <h3 className="ev-card-titulo">{e.titulo}</h3>
          <span className="hp-meta">{[hora(e.inicio), donde].filter(Boolean).join(" · ")}</span>
          <span className="ev-card-pie">
            {paso ? "Ya pasó" : e.precio > 0 ? pesos(e.precio) : "Entrada gratis"}
            {!paso && LUGARES[e.lugares] && <b>{LUGARES[e.lugares]}</b>}
            {e.publicidad && <i className="hp-aviso">Publicidad</i>}
          </span>
        </span>
      </Link>
    </article>
  );
}
