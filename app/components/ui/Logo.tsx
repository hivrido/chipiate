"use client";
import { useEffect, useId, useRef } from "react";

/* Las ocho letras de CHIPIATE, sacadas tal cual del logo original
   (contenido/logo.svg) y en su mismo sistema de coordenadas: por eso el
   logo cromado cae justo encima de los trazos. */
const PATHS = [
  // C
  "M72.31,312.61c-3.75-1.2-7.5-2.39-11.25-3.58c-3.54-2.68-7.06-5.36-10.58-8.03 c-1.54-2.83-3.08-5.66-4.62-8.48c3.46-23.86,6.92-47.72,10.38-71.58c2.37-3.15,4.73-6.3,7.09-9.45 c4.28-3.28,8.56-6.56,12.82-9.84c4.06-1.78,8.11-3.56,12.15-5.34c40.36-3.01,80.74-5.67,121.14-7.99 c-12.51,9.6-25.09,19.24-37.76,28.91c-27.1,1.69-54.19,3.53-81.28,5.53c-2.84,20.86-5.68,41.73-8.52,62.59 c27.52-2.03,55.06-3.9,82.6-5.62c10.8,8.19,21.68,16.41,32.64,24.65 C155.51,306.77,113.9,309.51,72.31,312.61z",
  // H
  "M221.85,187.62c11.54-0.64,23.07-1.25,34.61-1.84c-1.67,17.85-3.35,35.71-5.02,53.56 c25.35-1.28,50.71-2.43,76.07-3.45c1.71-23.03,3.42-46.05,5.12-69.08c12.18-9.39,24.28-18.74,36.3-28.07 c-3.43,52.73-6.86,105.45-10.29,158.18c-11.92,0.42-23.84,0.87-35.75,1.34c0.88-11.88,1.76-23.76,2.64-35.64 c-25.54,1.02-51.07,2.18-76.6,3.47c-1.6,17.09-3.21,34.17-4.81,51.25c-12.77,9.52-25.63,19.08-38.56,28.67 C210.99,293.22,216.42,240.42,221.85,187.62z",
  // I
  "M384.76,271.63c1.79-30.45,3.58-60.9,5.37-91.36c11.54-0.36,23.09-0.7,34.64-1.01 c-1.96,39.33-3.91,78.66-5.86,117.99C407.44,288.69,396.06,280.15,384.76,271.63z",
  // P
  "M443.04,309.99c1.9-43.77,3.8-87.55,5.7-131.32c40.42-0.94,80.84-1.54,121.26-1.79 c3.85,1.46,7.71,2.92,11.58,4.39c3.83,2.95,7.67,5.9,11.52,8.85c1.92,2.98,3.83,5.95,5.76,8.93 c-0.05,11.86-0.09,23.73-0.14,35.59c-1.97,2.97-3.94,5.94-5.91,8.91c-3.93,2.98-7.88,5.96-11.83,8.94 c-3.96,1.5-7.93,3-11.9,4.51c-29.48,0.18-58.97,0.55-88.44,1.09c-0.89,25.95-1.78,51.9-2.67,77.85 C466.24,327.26,454.6,318.61,443.04,309.99z M563.53,230.34c0.12-8.9,0.23-17.8,0.35-26.69 c-27.14,0.19-54.28,0.54-81.41,1.04c-0.3,8.9-0.61,17.8-0.92,26.7C508.87,230.88,536.2,230.53,563.53,230.34z",
  // I
  "M623.12,268.01c-0.07-30.42-0.15-60.85-0.22-91.27c11.55,0.01,23.1,0.06,34.65,0.13 c0.45,39.31,0.9,78.61,1.36,117.92C646.9,285.83,634.97,276.91,623.12,268.01z",
  // A
  "M803.34,310.45c-0.82-17.05-1.64-34.11-2.46-51.16c-27.51-0.71-55.02-1.27-82.54-1.67 c0.32,11.87,0.64,23.73,0.96,35.6c-11.9-0.17-23.8-0.32-35.7-0.43c-0.56-31.14-1.11-62.29-1.66-93.43 c1.88-2.96,3.76-5.93,5.64-8.89c3.81-2.93,7.6-5.85,11.39-8.77c3.82-1.44,7.64-2.87,11.45-4.3 c30.8,0.42,61.59,1.04,92.38,1.87c3.94,1.59,7.89,3.18,11.85,4.77c4.01,3.08,8.03,6.16,12.06,9.24 c2.1,3.04,4.2,6.09,6.31,9.13c2.59,45.26,5.18,90.52,7.78,135.78C828.21,328.91,815.73,319.66,803.34,310.45 z M799.59,232.58c-0.43-8.9-0.86-17.81-1.29-26.71c-27.13-0.7-54.27-1.25-81.41-1.65 c0.24,8.9,0.48,17.8,0.72,26.7C744.94,231.31,772.26,231.87,799.59,232.58z",
  // T
  "M911.79,314.07c-2.64-34.89-5.28-69.78-7.92-104.68c-15.5-0.63-31-1.21-46.5-1.75 c-0.57-8.92-1.14-17.85-1.7-26.77c50.05,1.71,100.08,3.96,150.1,6.74c-10.64,8.3-21.36,16.62-32.16,24.96 c-11.62-0.59-23.24-1.15-34.86-1.68c3.71,43.82,7.42,87.64,11.14,131.46 C937.1,332.9,924.41,323.47,911.79,314.07z",
  // E
  "M1060.2,306.15c-4.13-1.73-8.26-3.46-12.38-5.18c-4.29-3.21-8.56-6.42-12.83-9.62 c-2.29-3.09-4.58-6.18-6.87-9.27c-2.52-23.8-5.05-47.6-7.57-71.39c1.62-2.88,3.23-5.76,4.84-8.64 c3.54-2.75,7.07-5.5,10.59-8.24c3.69-1.26,7.37-2.51,11.04-3.76c40.39,2.48,80.76,5.31,121.11,8.49 c-10.24,8.06-20.57,16.14-30.98,24.24c-27.08-2-54.18-3.84-81.28-5.53c1.03,8.93,2.06,17.86,3.08,26.79 c27.29,1.7,54.57,3.55,81.84,5.57c1.22,8.94,2.43,17.88,3.65,26.83c-27.46-2.03-54.93-3.89-82.41-5.6 c0.34,2.98,0.69,5.95,1.03,8.93c27.54,1.71,55.07,3.59,82.6,5.62c13.03,9.81,26.15,19.66,39.34,29.55 C1143.42,311.62,1101.82,308.7,1060.2,306.15z",
];

/* La porción del logo original que ocupa el dibujo: letras, relieve y brillo. */
const CAJA = { x: 36, y: 126, w: 1164, h: 266 };

/**
 * El logotipo, que se dibuja solo: trazo letra a letra, un barrido de luz, el
 * relleno y, al final, el logo cromado de la marca.
 *
 * La coreografía es CSS puro (reglas `.hv-logo` en globals.css). El reposo es
 * el logo completo: la animación parte de ahí hacia atrás
 * (`animation-fill-mode: backwards`), y si no corre —movimiento reducido, sin
 * JS— el logo se ve igual.
 */
export default function Logo({
  // Espera al preloader. Si la página no lo tiene, hay que bajarlo.
  delay = 2200,
  height = 44,
  /** Trazo y barrido: el celeste del relieve del logo. */
  accent = "#1FB6FF",
  /** El centro del barrido, un punto más claro que los extremos. */
  accentBright = "#9BE7FF",
  /**
   * Arranca al entrar en pantalla en lugar de por reloj. Para el logo del pie:
   * con un retardo fijo se dibujaría mientras nadie lo está mirando.
   */
  startOnView = false,
  /** Apagado, el logo se pinta completo y quieto. */
  animate = true,
}: {
  delay?: number;
  height?: number;
  accent?: string;
  accentBright?: string;
  startOnView?: boolean;
  animate?: boolean;
}) {
  // Los ids del <defs> tienen que ser únicos por instancia: el logo se monta
  // dos veces a la vez (loader y header).
  const uid = useId().replace(/:/g, "");
  const gradientId = `hv-sweep-${uid}`;
  const svgRef = useRef<SVGSVGElement>(null);

  /* El del pie se dibuja cada vez que vuelve a entrar en pantalla, no una
     sola vez por visita. */
  useEffect(() => {
    const el = svgRef.current;
    if (!startOnView || !animate || !el) return;
    let corriendo = false;
    const dibujar = () => {
      if (corriendo) return;
      corriendo = true;
      el.classList.remove("is-go");
      // Un reflow entre sacar y poner la clase reinicia las animaciones CSS.
      void el.getBoundingClientRect();
      el.classList.add("is-go");
    };
    const termino = (e: AnimationEvent) => {
      if (e.animationName === "hv-logo-img") corriendo = false;
    };
    const io = new IntersectionObserver(([entry]) => entry.isIntersecting && dibujar(), { threshold: 0.4 });
    io.observe(el);
    el.addEventListener("animationend", termino);
    return () => {
      io.disconnect();
      el.removeEventListener("animationend", termino);
    };
  }, [animate, startOnView]);

  const aspect = CAJA.w / CAJA.h;
  const mode = !animate ? "" : startOnView ? " hv-logo--view" : " hv-logo--draw";
  const item = (i: number) => ({ "--i": i }) as React.CSSProperties;
  /* El header y el pie lo muestran chico: con la versión de 600 px alcanza
     para pantallas de alta densidad. El loader, más grande, lleva la de 1200. */
  const imagen = height > 56 ? "/images/logo/chipiate-1200.webp" : "/images/logo/chipiate-600.webp";

  return (
    <svg
      ref={svgRef}
      className={`hv-logo${mode}`}
      width={Math.round(height * aspect)}
      height={height}
      viewBox={`${CAJA.x} ${CAJA.y} ${CAJA.w} ${CAJA.h}`}
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Chipiate"
      style={{ "--hv-logo-delay": `${delay}ms`, "--hv-logo-accent": accent } as React.CSSProperties}
    >
      {animate && (
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor={accent} stopOpacity={0} />
            <stop offset="50%" stopColor={accentBright} stopOpacity={1} />
            <stop offset="100%" stopColor={accent} stopOpacity={0} />
          </linearGradient>
        </defs>
      )}
      {PATHS.map((d, i) => (
        <path key={`f${i}`} className="hv-logo-fill" d={d} fill="#f0f0f0" style={item(i)} />
      ))}
      <image className="hv-logo-img" href={imagen} x={CAJA.x} y={CAJA.y} width={CAJA.w} height={CAJA.h} preserveAspectRatio="none" />
      {animate &&
        PATHS.map((d, i) => (
          <path key={`s${i}`} className="hv-logo-stroke" d={d} pathLength={1} fill="none" stroke={accent} strokeWidth="2.5" style={item(i)} />
        ))}
      {animate && <rect className="hv-logo-sweep" x={CAJA.x} y={CAJA.y} width="120" height={CAJA.h} fill={`url(#${gradientId})`} />}
    </svg>
  );
}
