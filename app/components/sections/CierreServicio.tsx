"use client";

/**
 * Cierre de las landings de servicio: las cuatro garantías y el llamado a
 * WhatsApp, puestos en escena.
 *
 * Todo el movimiento es CSS (transform, opacity, filter): el script solo
 * enciende la escena al entrar en pantalla y lleva el foco de luz detrás del
 * puntero con una variable, una vez por cuadro. Fuera de pantalla las
 * animaciones continuas quedan pausadas (`.cx--viva`), y con movimiento
 * reducido la escena aparece armada y quieta.
 */

import { useEffect, useRef } from "react";

type Props = {
  garantias: [string, string][];
  title: string;
  text: string;
  href: string;
  /** Rótulo sobre el título, con el punto que late. */
  rotulo: string;
  /** Texto del botón; por defecto, «Escribinos por WhatsApp». */
  boton?: string;
};

export default function CierreServicio({ garantias, rotulo, title, text, href, boton = "Escribinos por WhatsApp" }: Props) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) el.classList.add("cx--in");
        el.classList.toggle("cx--viva", e.isIntersecting);
      },
      { threshold: 0.18 },
    );
    io.observe(el);

    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return () => io.disconnect();

    let raf = 0;
    let x = 0.5;
    let y = 0.4;
    const pintar = () => {
      raf = 0;
      el.style.setProperty("--cx-mx", `${(x * 100).toFixed(1)}%`);
      el.style.setProperty("--cx-my", `${(y * 100).toFixed(1)}%`);
      el.style.setProperty("--cx-px", (x - 0.5).toFixed(3));
      el.style.setProperty("--cx-py", (y - 0.5).toFixed(3));
    };
    const mover = (ev: PointerEvent) => {
      const r = el.getBoundingClientRect();
      x = (ev.clientX - r.left) / r.width;
      y = (ev.clientY - r.top) / r.height;
      if (!raf) raf = requestAnimationFrame(pintar);
    };
    el.addEventListener("pointermove", mover, { passive: true });
    return () => {
      io.disconnect();
      el.removeEventListener("pointermove", mover);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  const palabras = title.split(" ");

  return (
    <section ref={ref} className="cx section" aria-labelledby="cx-titulo">
      {/* Escena: aurora que gira, piso en perspectiva que avanza, órbitas y foco del puntero */}
      <div className="cx-escena" aria-hidden>
        <div className="cx-aurora" />
        <div className="cx-piso" />
        <div className="cx-foco" />
        <div className="cx-orbitas">
          <span className="cx-orbita cx-orbita--1"><i /></span>
          <span className="cx-orbita cx-orbita--2"><i /></span>
          <span className="cx-orbita cx-orbita--3"><i /></span>
        </div>
        <div className="cx-grano" />
      </div>

      <div className="section-container cx-cuerpo">
        <ol className="cx-garantias">
          {garantias.map(([clave, valor], i) => (
            <li className="cx-garantia" key={clave} style={{ "--i": i } as React.CSSProperties}>
              <span className="cx-garantia-num">{String(i + 1).padStart(2, "0")}</span>
              <span className="cx-garantia-clave">{clave}</span>
              <span className="cx-garantia-valor">{valor}</span>
              <span className="cx-garantia-haz" aria-hidden />
            </li>
          ))}
        </ol>

        <div className="cx-llamado">
          <p className="cx-eyebrow">
            <span className="cx-eyebrow-punto" aria-hidden />
            {rotulo}
          </p>
          <h2 className="cx-titulo" id="cx-titulo">
            {palabras.map((p, i) => (
              <span key={i}>
                <span className="cx-palabra">
                  <span style={{ "--i": i } as React.CSSProperties}>{p}</span>
                </span>
                {i < palabras.length - 1 ? " " : null}
              </span>
            ))}
          </h2>
          <p className="cx-texto">{text}</p>

          <div className="cx-accion">
            <span className="cx-onda" aria-hidden />
            <span className="cx-onda cx-onda--2" aria-hidden />
            <span className="cx-onda cx-onda--3" aria-hidden />
            <a className="web-cta-btn cx-btn" href={href} target="_blank" rel="noopener noreferrer">
              {boton}
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
                <path d="M5 12h14M12 5l7 7-7 7" />
              </svg>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
