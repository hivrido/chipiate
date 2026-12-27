"use client";

/**
 * Tarjeta del catálogo. El afiche es el diseño: debajo no lleva texto, y el
 * título con la metadata aparecen al pasar el puntero o al enfocarla. En
 * pantallas táctiles, donde no hay hover, el título se lee debajo.
 *
 * Toda tarjeta lleva a la ficha de su obra. Los botones del hover son
 * hermanos del link, no hijos: un botón adentro de un <a> no es HTML válido.
 */

import Link from "next/link";
import Poster, { SinAfiche } from "./Poster";
import { esProxima, paraVer, verbo, type Ficha } from "../../lib/catalog";
import { diaNum, mes } from "../../lib/formato";
import { abrirAvisame } from "./Avisame";
import { useMyList } from "./library";
import { useNavegarConTransicion } from "./transicion";

/** Línea de metadata en mono: tipo, año o duración, primer género. */
export function metaOf(t: Ficha) {
  const parts = [t.type === "serie" ? "Serie" : t.rotulo ?? "Película"];
  if (t.year) parts.push(t.year);
  else if (t.duration) parts.push(t.duration);
  /* Sin género confirmado no se rellena: la línea queda más corta. */
  const genre = t.genre.split("·")[0].trim();
  if (genre) parts.push(genre);
  return parts;
}

/** Qué se puede ver de cada obra, dicho siempre: un tráiler se presenta como tráiler. */
export function Badges({ item }: { item: Pick<Ficha, "estado" | "estreno" | "mayores"> }) {
  const [label, tone] = ({
    trailer: ["Tráiler", ""], proximamente: ["Próximamente", " is-gold"], disponible: ["Disponible", " is-accent"],
    estreno: [item.estreno ? `Estreno ${diaNum(item.estreno)} de ${mes(item.estreno)}` : "Estreno", " is-gold"],
  } as const)[item.estado];
  return (
    <span className="hp-badges">
      <span className={`hp-badge${tone}`}>{label}</span>
      {item.mayores && <span className="hp-badge">+18</span>}
    </span>
  );
}

export function ListIcon({ saved }: { saved: boolean }) {
  return saved ? (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
  ) : (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
  );
}

/* Inclinación 3D hacia el puntero. Solo con mouse: en táctil no hay hover
   que la sostenga, y con movimiento reducido la tarjeta no se mueve. Escribe
   variables CSS directo en el estilo para no re-renderizar en cada píxel. */
const TILT = 8;
const VARS = ["--rx", "--ry", "--mx", "--my"];

/** El color de la obra para el borde de su ficha, como en el anillo. */
export function accentOf(t: Pick<Ficha, "hero">) {
  return t.hero?.color ? ({ "--card-accent": t.hero.color } as React.CSSProperties) : undefined;
}

export function tilt(e: React.PointerEvent<HTMLElement>) {
  if (e.pointerType !== "mouse" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const el = e.currentTarget;
  const r = el.getBoundingClientRect();
  const x = (e.clientX - r.left) / r.width;
  const y = (e.clientY - r.top) / r.height;
  el.style.setProperty("--ry", `${(x - 0.5) * TILT * 2}deg`);
  el.style.setProperty("--rx", `${(0.5 - y) * TILT}deg`);
  el.style.setProperty("--mx", `${x * 100}%`);
  el.style.setProperty("--my", `${y * 100}%`);
}

export function untilt(e: React.PointerEvent<HTMLElement>) {
  const s = e.currentTarget.style;
  VARS.forEach((p) => s.removeProperty(p));
}

export default function PosterCard({
  item,
  rank,
  progress,
}: {
  item: Ficha;
  /** Posición en una fila numerada. */
  rank?: number;
  /** 0–1: cuánto se vio, para "Seguir viendo". */
  progress?: number;
}) {
  const { has, toggle } = useMyList();
  const navegar = useNavegarConTransicion();
  const saved = has(item.id);
  const proxima = esProxima(item);

  return (
    <article className={`hp-card${rank ? " has-rank" : ""}`}>
      {rank && <span className="hp-rank" aria-hidden="true">{rank}</span>}
      <div className="hp-card-frame" style={accentOf(item)} onPointerMove={tilt} onPointerLeave={untilt} data-viaja>
        <Link href={item.href} className="hp-card-link" draggable={false} aria-label={item.title} onClick={navegar}>
          {item.poster ? (
            <Poster src={item.poster} sizes="(max-width: 768px) 70vw, 340px" className="hp-card-img" />
          ) : (
            <SinAfiche titulo={item.title} />
          )}
        </Link>

        <Badges item={item} />

        {progress !== undefined && (
          <span className="hp-card-progress" role="img" aria-label={`Visto ${Math.round(progress * 100)}%`}>
            <i style={{ width: `${Math.max(4, progress * 100)}%` }} />
          </span>
        )}

        <div className="hp-card-hover">
          <div className="hp-card-actions">
            {proxima ? (
              <button type="button" className="hp-icon-btn is-primary is-avisame" onClick={() => abrirAvisame(item.id)} aria-haspopup="dialog" aria-label={`Avisame cuando haya novedades de ${item.title}`}>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true"><path d="M18 8a6 6 0 10-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 01-3.4 0" /></svg>
              </button>
            ) : (
              <Link href={paraVer(item)} className="hp-icon-btn is-primary" aria-label={`${verbo(item)}${item.estado === "disponible" ? "" : " de"} ${item.title}`} draggable={false}>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg>
              </Link>
            )}
            <button
              type="button"
              className="hp-icon-btn"
              onClick={() => toggle(item.id)}
              aria-pressed={saved}
              aria-label={saved ? `Quitar ${item.title} de Mi lista` : `Agregar ${item.title} a Mi lista`}
            >
              <ListIcon saved={saved} />
            </button>
          </div>
          <h3 className="hp-card-title">{item.title}</h3>
          <p className="hp-meta">{metaOf(item).join(" · ")}</p>
        </div>
      </div>
      <p className="hp-card-caption" aria-hidden="true">{item.title}</p>
    </article>
  );
}
