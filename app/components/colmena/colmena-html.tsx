/**
 * La colmena del capítulo 01 (Agentes IA), en HTML: la usan la portada
 * (secciones.tsx) y /agentes. La vida —elegir un agente, la ficha, PUNY— la
 * pone colmena.ts; el estilo, colmena.css.
 */
import type { CSSProperties } from "react";
import { whatsapp } from "../../lib/contacto";
import { AGENTES } from "../../lib/agentes";

type Vars = CSSProperties & Record<`--${string}`, string | number>;
/* ── LA COLMENA (capítulo de agentes) ──
   Un panal que ocupa todo el recuadro: el núcleo AI en el centro, los
   agentes que atraen a un lado y los que convierten al otro, y una onda que
   cruza las celdas en ese sentido. Dos disposiciones del mismo panal: ancha
   (escritorio y tablet) y vertical (celular); CSS muestra una. Al tocar un
   agente se abre su ficha encima: la llena src/home/cliente.ts con los
   datos que van en el <script> de abajo. */

/** Distancia entre centros de celdas vecinas y radio de cada hexágono. */
const PASO = 100, HEX = 52, FILA = (PASO * Math.sqrt(3)) / 2;
const NUCLEO = -1;

type Celdas = Record<number, [col: number, fila: number]>;
interface Panal { w: number; h: number; cx: number; cy: number; celdas: Celdas; rotulos: [string, number, number, "start" | "middle" | "end"][]; fase: [number, number]; eje: "x" | "y" }

/* Lo que narra el panal en cada tramo del ciclo (home.css: hh-col-fase-N). */
const FASES = ["Percibiendo señales", "Razonando · PUNY", "Ejecutando · 12 agentes", "Aprendiendo del resultado"];

/* Cada agente, por su id en app/lib/agentes.ts. Columnas en pasos (medio
   paso en las filas corridas), filas en alturas de panal. */
const ANCHO: Panal = {
  w: 520, h: 316, cx: 260, cy: 168, eje: "x",
  celdas: {
    1: [-1.5, -1], 6: [-0.5, -1], 8: [0.5, -1], 9: [1.5, -1],
    0: [-2, 0], 2: [-1, 0], [NUCLEO]: [0, 0], 5: [1, 0], 11: [2, 0],
    4: [-1.5, 1], 7: [-0.5, 1], 3: [0.5, 1], 10: [1.5, 1],
  },
  rotulos: [["Atraer", 60, 12, "start"], ["Convertir", 460, 12, "end"]], fase: [260, 12],
};
const ALTO: Panal = {
  w: 310, h: 526, cx: 155, cy: 252, eje: "y",
  celdas: {
    0: [-1, -2], 1: [0, -2], 4: [1, -2],
    6: [-0.5, -1], 2: [0.5, -1],
    7: [-1, 0], [NUCLEO]: [0, 0], 8: [1, 0],
    5: [-0.5, 1], 3: [0.5, 1],
    9: [-1, 2], 10: [0, 2], 11: [1, 2],
  },
  rotulos: [["Atraer", 155, 10, "middle"], ["Convertir", 155, 497, "middle"]], fase: [155, 519],
};

function hexagono(cx: number, cy: number, r: number) {
  return Array.from({ length: 6 }, (_, i) => {
    const a = ((i * 60 - 90) * Math.PI) / 180;
    return `${(cx + r * Math.cos(a)).toFixed(2)},${(cy + r * Math.sin(a)).toFixed(2)}`;
  }).join(" ");
}

function PanalSvg({ p, clase }: { p: Panal; clase: string }) {
  const pos = Object.fromEntries(
    Object.entries(p.celdas).map(([id, [c, f]]) => [id, { x: p.cx + c * PASO, y: p.cy + f * FILA }]),
  ) as Record<number, { x: number; y: number }>;
  const ids = Object.keys(pos).map(Number);
  /* La onda avanza en el sentido del flujo: de 0 (primera celda) a 1. */
  const eje = (id: number) => (p.eje === "x" ? pos[id].x : pos[id].y);
  const min = Math.min(...ids.map(eje)), max = Math.max(...ids.map(eje));
  const avance = (id: number) => ((eje(id) - min) / (max - min)).toFixed(3);
  /* Los puentes entre celdas vecinas: el tramo del hueco y un poco más. */
  const puentes: { a: number; b: number; x1: number; y1: number; x2: number; y2: number }[] = [];
  ids.forEach((a, i) => ids.slice(i + 1).forEach((b) => {
    const [pa, pb] = eje(a) <= eje(b) ? [a, b] : [b, a];
    const dx = pos[pb].x - pos[pa].x, dy = pos[pb].y - pos[pa].y;
    const d = Math.hypot(dx, dy);
    if (d > PASO * 1.05) return;
    const t = (HEX * 0.5) / d;
    puentes.push({ a: pa, b: pb, x1: pos[pa].x + dx * t, y1: pos[pa].y + dy * t, x2: pos[pb].x - dx * t, y2: pos[pb].y - dy * t });
  }));
  const n = pos[NUCLEO];
  /* El haz que barre el panal: pasa por cada celda justo cuando ella se
     enciende (misma escala de tiempo que --d). */
  const haz = p.eje === "x"
    ? { rect: { x: -45, y: 0, width: 90, height: p.h }, linea: { x1: 0, y1: 0, x2: 0, y2: p.h } }
    : { rect: { x: 0, y: -45, width: p.w, height: 90 }, linea: { x1: 0, y1: 0, x2: p.w, y2: 0 } };
  return (
    <svg
      viewBox={`0 0 ${p.w} ${p.h}`}
      className={`hh-colmena-svg ${clase}`}
      style={{ "--desde": min, "--hasta": max } as Vars}
      role="group"
      aria-label="Colmena de agentes IA: elegí un agente para ver cómo funciona"
    >
      <g className={`hh-col-haz is-${p.eje}`} aria-hidden="true">
        <rect {...haz.rect} fill={`url(#hh-col-haz-${p.eje})`} />
        <line {...haz.linea} />
      </g>
      {p.rotulos.map(([t, x, y, ancla]) => (
        <text key={t} x={x} y={y} className="hh-col-rotulo" textAnchor={ancla}>{t}</text>
      ))}
      <g className="hh-col-fases" aria-hidden="true">
        {FASES.map((f, i) => (
          <text key={f} x={p.fase[0]} y={p.fase[1]} className={`hh-col-fase hh-col-fase-${i}`}>
            <tspan className="hh-col-fase-signo">›</tspan> {f}
          </text>
        ))}
      </g>
      {puentes.map((l) => {
        const d = { x1: l.x1.toFixed(1), y1: l.y1.toFixed(1), x2: l.x2.toFixed(1), y2: l.y2.toFixed(1) };
        return (
          <g key={`${l.a}-${l.b}`} className="hh-col-puente" data-a={l.a} data-b={l.b} style={{ "--d": avance(l.a) } as Vars}>
            <line {...d} />
            <line {...d} pathLength={100} className="hh-col-pulso" />
          </g>
        );
      })}
      <g className="hh-col-nucleo" data-nucleo style={{ "--d": avance(NUCLEO) } as Vars} transform={`translate(${n.x.toFixed(1)} ${n.y.toFixed(1)})`}>
        <polygon points={hexagono(0, 0, HEX)} className="hh-col-choque" />
        <polygon points={hexagono(0, 0, HEX)} className="hh-col-choque is-2" />
        <polygon points={hexagono(0, 0, HEX * 1.16)} className="hh-col-nucleo-eco" />
        <polygon points={hexagono(0, 0, HEX)} className="hh-col-nucleo-hex" filter="url(#hh-col-brillo)" />
        <polygon points={hexagono(0, 0, HEX * 0.6)} className="hh-col-nucleo-in" />
        <text y={-3} className="hh-col-nucleo-t" filter="url(#hh-col-brillo)">AI</text>
        <text y={23} className="hh-col-nucleo-sub">PUNY</text>
      </g>
      {AGENTES.map((a, i) => {
        const c = pos[a.id];
        if (!c) return null;
        /* Desde dónde llega al desplegarse (el núcleo) y en qué orden. */
        const fx = n.x - c.x, fy = n.y - c.y;
        const vars = { "--d": avance(a.id), "--fx": `${fx.toFixed(1)}px`, "--fy": `${fy.toFixed(1)}px`, "--r": (Math.hypot(fx, fy) / (PASO * 2.2)).toFixed(3) } as Vars;
        return (
          <g key={a.id} transform={`translate(${c.x.toFixed(1)} ${c.y.toFixed(1)})`} style={vars}>
            <g className="hh-col-despliegue">
              <g className="hh-col-celda">
                <g className="hh-col-nodo" role="button" tabIndex={0} data-lumen="off" aria-pressed="false" aria-label={`${a.label}: ver cómo funciona este agente`} data-i={i}>
                  <polygon points={hexagono(0, 0, HEX)} className="hh-col-nodo-hex" />
                  <polygon points={hexagono(0, 0, HEX)} className="hh-col-nodo-onda" />
                  <polygon points={hexagono(0, 0, HEX)} pathLength={100} className="hh-col-nodo-traza" />
                  <polygon points={hexagono(0, 0, HEX * 0.8)} className="hh-col-nodo-eco" />
                  <circle cy={-17} r="3" className="hh-col-nodo-punto" />
                  <text y={9} className="hh-col-nodo-t">{a.label}</text>
                  <text y={24} className="hh-col-nodo-n" aria-hidden="true">{String(i + 1).padStart(2, "0")}</text>
                </g>
              </g>
            </g>
          </g>
        );
      })}
    </svg>
  );
}

export function Colmena() {
  const datos = AGENTES.map((a) => ({
    ...a,
    wa: whatsapp(`Hola Chipiate! Me interesa el agente de ${a.label}.`),
  }));
  return (
    <div className="hh-cap-media hh-colmena" data-colmena>
      <svg className="hh-col-defs" aria-hidden="true" focusable="false">
        <defs>
          <filter id="hh-col-brillo" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="2.5" result="b" />
            <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
          <linearGradient id="hh-col-haz-x" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0" stopColor="#ff0a82" stopOpacity="0" />
            <stop offset="0.5" stopColor="#ff0a82" stopOpacity="0.16" />
            <stop offset="1" stopColor="#ff0a82" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="hh-col-haz-y" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#ff0a82" stopOpacity="0" />
            <stop offset="0.5" stopColor="#ff0a82" stopOpacity="0.16" />
            <stop offset="1" stopColor="#ff0a82" stopOpacity="0" />
          </linearGradient>
        </defs>
      </svg>
      {/* PUNY vive en el núcleo: un lienzo detrás del hexágono central, que
          le hace de marco. Lo monta cliente.ts; sin WebGL queda el "AI". */}
      <div className="hh-col-escena">
        <PanalSvg p={ANCHO} clase="is-ancho" />
        <PanalSvg p={ALTO} clase="is-alto" />
        <canvas className="hh-col-puny" aria-hidden="true" />
      </div>
      <p className="hh-colmena-pista">Tocá un agente para ver cómo funciona</p>

      <div className="hh-colmena-ficha" data-ficha hidden>
        <div className="hh-colmena-ficha-cab">
          <span data-f="rot" />
          <button type="button" className="hh-colmena-cerrar" data-cerrar aria-label="Cerrar">×</button>
        </div>
        <h3 data-f="headline" />
        <p className="hh-colmena-desc" data-f="desc" />
        <div className="hh-colmena-dato">
          <div>
            <b data-f="stat" />
            <small data-f="statLabel" />
          </div>
          <div className="hh-colmena-barra">
            <div><small>Eficiencia</small><small data-f="energy" /></div>
            <span><i data-f="barra" /></span>
          </div>
        </div>
        <small className="hh-colmena-con">Conectado con</small>
        <div className="hh-colmena-tags" data-f="connected" />
        <a className="hh-colmena-cta hh-haz" data-f="wa" href={datos[0]?.wa} target="_blank" rel="noopener noreferrer">Activar agente →</a>
      </div>
      <script type="application/json" data-agentes dangerouslySetInnerHTML={{ __html: JSON.stringify(datos).replace(/</g, "\\u003c") }} />
    </div>
  );
}
