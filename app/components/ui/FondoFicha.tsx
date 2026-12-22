import type { CSSProperties } from "react";
import "./fondo-ficha.css";

/**
 * El dibujo animado que va de fondo en las piezas 3D (fichas de áreas,
 * paquetes, servicios, productos y rubros). Cada tipo cuenta algo del
 * contenido: ondas de conversación para atención, trazos que se dibujan para
 * creatividad, una red que propaga señal para redes, columnas que se ordenan
 * para administración, un gráfico que se arma para inteligencia, el panal de
 * la colmena para los paquetes y órbitas para los rubros.
 *
 * Todo el movimiento es CSS (fondo-ficha.css): sin JavaScript, se pausa con
 * `.is-dormida` en la pieza (la pone useInclinacion fuera de pantalla) y queda
 * quieto con «reducir movimiento». Es decorativo: aria-hidden.
 */

export type TipoFondo = "ondas" | "trazos" | "red" | "columnas" | "grafico" | "panal" | "orbita";

const v = (o: Record<string, number | string>) => o as CSSProperties;

/* Centros del panal: un hexágono en el medio y seis alrededor. */
const PANAL: [number, number][] = [
  [100, 100], [100, 52], [141.6, 76], [141.6, 124], [100, 148], [58.4, 124], [58.4, 76],
];
const hex = (cx: number, cy: number, r: number) =>
  Array.from({ length: 6 }, (_, i) => {
    const a = ((60 * i - 90) * Math.PI) / 180;
    return `${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`;
  }).join(" ");

/* Nodos de la red: uno al centro y cinco en anillo. */
const NODOS: [number, number][] = [[100, 100], [100, 38], [158, 80], [136, 152], [64, 152], [42, 80]];

function Dibujo({ tipo }: { tipo: TipoFondo }) {
  switch (tipo) {
    case "ondas":
      return (
        <>
          {[0, 1, 2, 3].map((i) => <circle key={i} className="ff-onda" cx="100" cy="100" r="78" style={v({ "--k": i })} />)}
          <path className="ff-globo" d="M62 72h76a12 12 0 0 1 12 12v30a12 12 0 0 1-12 12H96l-20 16v-16H62a12 12 0 0 1-12-12V84a12 12 0 0 1 12-12Z" />
          {[0, 1, 2].map((i) => <circle key={i} className="ff-punto" cx={82 + i * 18} cy="99" r="4.5" style={v({ "--k": i })} />)}
        </>
      );
    case "trazos":
      return (
        <>
          <path className="ff-trazo" pathLength={1} d="M24 150C60 40 110 190 176 54" style={v({ "--k": 0 })} />
          <path className="ff-trazo" pathLength={1} d="M30 60c40 10 50 80 90 70s40-60 54-40" style={v({ "--k": 1 })} />
          <path className="ff-trazo" pathLength={1} d="M40 176c30-50 70-20 90-60s30-50 50-58" style={v({ "--k": 2 })} />
        </>
      );
    case "red":
      return (
        <>
          {NODOS.slice(1).map(([x, y], i) => (
            <g key={i}>
              <line className="ff-enlace" x1="100" y1="100" x2={x} y2={y} />
              <line className="ff-senal" pathLength={1} x1="100" y1="100" x2={x} y2={y} style={v({ "--k": i })} />
            </g>
          ))}
          {NODOS.slice(1).map(([x, y], i) => (
            <line key={`a${i}`} className="ff-enlace is-tenue" x1={x} y1={y} x2={NODOS[1 + ((i + 1) % 5)][0]} y2={NODOS[1 + ((i + 1) % 5)][1]} />
          ))}
          {NODOS.map(([x, y], i) => <circle key={i} className={`ff-nodo${i ? "" : " is-centro"}`} cx={x} cy={y} r={i ? 7 : 11} style={v({ "--k": i })} />)}
        </>
      );
    case "columnas":
      return (
        <>
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <rect key={i} className="ff-columna" x={30 + i * 25} y="40" width="15" height="130" rx="4" style={v({ "--k": i, "--h": [0.45, 0.8, 0.6, 0.95, 0.7, 0.55][i] })} />
          ))}
          <line className="ff-base" x1="22" y1="170" x2="178" y2="170" />
        </>
      );
    case "grafico":
      return (
        <>
          {[60, 100, 140].map((y) => <line key={y} className="ff-guia" x1="20" y1={y} x2="180" y2={y} />)}
          <polyline className="ff-linea" pathLength={1} points="20,150 52,128 84,138 116,92 148,104 180,48" />
          {[[52, 128], [84, 138], [116, 92], [148, 104], [180, 48]].map(([x, y], i) => (
            <circle key={i} className="ff-marca" cx={x} cy={y} r="5" style={v({ "--k": i })} />
          ))}
        </>
      );
    case "panal":
      return (
        <>
          {PANAL.map(([x, y], i) => (
            <polygon key={i} className={`ff-celda${i ? "" : " is-nucleo"}`} points={hex(x, y, 26)} style={v({ "--k": i })} />
          ))}
        </>
      );
    case "orbita":
      return (
        <>
          <circle className="ff-sol" cx="100" cy="100" r="14" />
          {[38, 62, 86].map((r, i) => (
            <g key={r} className="ff-giro" style={v({ "--k": i })}>
              <circle className="ff-anillo" cx="100" cy="100" r={r} />
              <circle className="ff-astro" cx={100 + r} cy="100" r={6 - i} />
            </g>
          ))}
        </>
      );
  }
}

export default function FondoFicha({ tipo, className = "" }: { tipo: TipoFondo; className?: string }) {
  return (
    <span className={`ff ${className}`} aria-hidden="true">
      <svg viewBox="0 0 200 200" preserveAspectRatio="xMidYMid slice">
        <Dibujo tipo={tipo} />
      </svg>
    </span>
  );
}
