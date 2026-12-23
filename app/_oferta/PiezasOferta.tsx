"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { useInclinacion } from "../hooks/useInclinacion";
import FondoFicha, { type TipoFondo } from "../components/ui/FondoFicha";
import "../components/ui/boton-flujo.css";
import "../components/sections/servicios-vivos.css";

/**
 * Paquetes, servicios y productos como las piezas 3D de las landings de
 * servicio (ServiciosVivos): canto macizo, haz en el borde, foil que sigue al
 * puntero, capas a distinta altura y el botón de flujo de la casa. Reusa su
 * CSS; lo propio de la oferta (precio, etiqueta, próximamente) va en
 * oferta.css bajo `.ofx-pz`.
 *
 * Los datos llegan armados desde el servidor (Oferta.tsx): acá solo se
 * dibujan, se inclinan y entran en cascada.
 */

export type PiezaOferta = {
  id: string;
  titulo: string;
  texto: string;
  /** La cifra holográfica: el precio, «A cotizar»… */
  cifra?: string;
  /** Debajo de la cifra: «/ mes». */
  cifraSub?: string;
  /** Más elegido, Recomendado, Próximamente. */
  etiqueta?: string;
  tags?: string[];
  destacado?: boolean;
  pronto?: boolean;
  /** El dibujo animado de fondo; sin él, el número grande de siempre. */
  fondo?: TipoFondo;
  /** El botón abre otra pestaña (WhatsApp) salvo que sea un enlace del sitio. */
  cta?: { href: string; label: string; medir: string; item: string; interno?: boolean } | null;
};

const dos = (n: number) => String(n + 1).padStart(2, "0");

function Pieza({ p, i }: { p: PiezaOferta; i: number }) {
  const ref = useRef<HTMLElement>(null);
  useInclinacion(ref);
  return (
    <article
      ref={ref}
      className={`svx-pieza ofx-pz boton-flujo-padre${p.destacado ? " is-destacado" : ""}${p.pronto ? " is-pronto" : ""}`}
      style={{ "--haz-delay": `${-i * 0.6}s` } as CSSProperties}
    >
      <span className="svx-foil" aria-hidden />
      <span className="svx-piso" aria-hidden />
      {p.fondo ? <FondoFicha tipo={p.fondo} /> : <span className="svx-fondo" aria-hidden>{dos(i)}</span>}
      {p.etiqueta && p.cifra ? <span className="ofx-pz-cinta">{p.etiqueta}</span> : null}

      <div className="svx-cab">
        {/* Con precio, la etiqueta va de cinta sobre el borde para no pisarlo */}
        <span className={`svx-num${p.etiqueta && !p.cifra ? " ofx-pz-etiqueta" : ""}`}>{p.etiqueta && !p.cifra ? p.etiqueta : dos(i)}</span>
        {p.cifra ? (
          <span className="ofx-pz-precio">
            <span className="svx-cifra" style={{ "--n": p.cifra.length } as CSSProperties}>{p.cifra}</span>
            {p.cifraSub ? <small>{p.cifraSub}</small> : null}
          </span>
        ) : null}
      </div>

      <h3 className="svx-titulo">{p.titulo}</h3>
      <p className="svx-desc">{p.texto}</p>

      {p.tags?.length ? (
        <ul className="svx-tags">
          {p.tags.map((t) => <li key={t}>{t}</li>)}
        </ul>
      ) : null}

      {p.cta ? (
        <a
          className="svx-ver boton-flujo"
          href={p.cta.href}
          {...(p.cta.interno ? {} : { target: "_blank", rel: "noopener noreferrer" })}
          data-medir={p.cta.medir}
          data-medir-item={p.cta.item}
        >
          {p.cta.label}
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
            <path d="M5 12h14M12 5l7 7-7 7" />
          </svg>
        </a>
      ) : null}
    </article>
  );
}

export default function PiezasOferta({ items }: { items: PiezaOferta[] }) {
  const lista = useRef<HTMLUListElement>(null);

  /* Se levantan del piso de a una al llegar; sin JS o con movimiento
     reducido quedan a la vista desde el vamos. */
  useEffect(() => {
    const ul = lista.current;
    if (!ul || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    ul.classList.add("svx-js");
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.classList.add("is-in");
        io.unobserve(e.target);
      }),
      { rootMargin: "0px 0px -8% 0px" },
    );
    ul.querySelectorAll(".svx-marco").forEach((li) => io.observe(li));
    return () => io.disconnect();
  }, []);

  return (
    <ul className="svx-lista ofx-pz-lista" ref={lista}>
      {items.map((p, i) => (
        <li className="svx-marco" key={p.id} style={{ "--i": i } as CSSProperties}>
          <Pieza p={p} i={i} />
        </li>
      ))}
    </ul>
  );
}
