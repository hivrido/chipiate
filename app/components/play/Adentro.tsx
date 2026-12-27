"use client";

/** Contenido con los artistas. Lo de Comunidad se abre; lo demás dice de qué plan es. */

import Link from "next/link";
import { PLAN, TIPO_CONTENIDO } from "../../lib/etiquetas";
import type { Contenido } from "../../lib/publico";
import { useCatalogo } from "./Catalogo";
import Poster, { SinAfiche } from "./Poster";
import Row from "./Row";

function Pieza({ c }: { c: Contenido }) {
  const { fichas, hay } = useCatalogo(), obra = fichas.find((t) => t.id === c.obra), libre = !!c.enlace;
  const dentro = (
    <>
      <span className="ad-arte">
        {obra?.poster ? <Poster src={obra.poster} sizes="280px" className="hp-card-img" /> : <SinAfiche titulo={obra?.title ?? c.titulo} />}
        <span className={`hp-badge${libre ? "" : " is-gold"}`}>{libre ? "Para todos" : PLAN[c.plan] ?? c.plan}</span>
        <span className="ad-ico" aria-hidden="true">{libre ? <svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z" /></svg> : <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8 11V8a4 4 0 018 0v3" /></svg>}</span>
      </span>
      <span className="hp-meta">{TIPO_CONTENIDO[c.tipo] ?? "Contenido"}{obra && ` · ${obra.title}`}</span>
      <span className="ad-titulo">{c.titulo}{c.publicidad && <i className="hp-aviso">Publicidad</i>}</span>
    </>
  );
  if (libre) return <a className="ad" href={c.enlace!} target="_blank" rel="noopener noreferrer" draggable={false}>{dentro}</a>;
  return <Link className="ad" href={hay.planes ? "/planes/" : "/mi-espacio/"} draggable={false}>{dentro}</Link>;
}
export default function Adentro({ items, titulo = "Desde adentro" }: { items: Contenido[]; titulo?: string }) {
  return items.length ? <Row title={titulo} note="Con los artistas">{items.map((c) => <Pieza key={c.titulo + c.en} c={c} />)}</Row> : null;
}
