"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import { useInclinacion } from "../../hooks/useInclinacion";
import { whatsapp } from "../../lib/contacto";
import { trabarScroll } from "../../lib/trabar-scroll";
import { RUBROS, type Icono, type Rubro } from "./reservas";
import FondoFicha from "../ui/FondoFicha";
import "../ui/boton-flujo.css";
import "./catalogo.css";

/**
 * Los siete rubros del catálogo de reservas como piezas 3D. Cada una abre un
 * modal con sus sistemas en lugar de desplegarse hacia abajo: la sección no
 * se estira y el detalle se lee de a un rubro, con flechas (o ← →) para
 * pasar al siguiente.
 *
 * El modal entra girando desde abajo, sus tarjetas suben en cascada y al
 * cambiar de rubro la cascada se repite (la `key` del contenido). Cierra con
 * Escape, la ✕ o tocando afuera, y devuelve el foco a la pieza que lo abrió.
 *
 * Por defecto muestra el catálogo de reservas de /diseno-web. /agentes le
 * pasa sus áreas de agentes (`items`) y sus textos (`textos`): las mismas
 * piezas, con otro contenido.
 */

export type TextosCatalogo = {
  /** «sistemas», «agentes»… al lado de la cantidad. */
  unidad: string;
  /** Rótulo del contador del modal: «Rubro», «Área». */
  rotulo: string;
  ver: string;
  pie: string;
  cta: string;
  mensaje: (nombre: string) => string;
  anterior: string;
  siguiente: string;
  cerrar: string;
  /** Rótulos del ejemplo de chat: quien pide y quien contesta. */
  vos?: string;
  marca?: string;
};

const TEXTOS: TextosCatalogo = {
  unidad: "sistemas",
  rotulo: "Rubro",
  ver: "Ver",
  pie: "Lo desarrollamos a medida, con tu marca y conectado a lo que ya usás.",
  cta: "Quiero este sistema",
  mensaje: (n) => `Hola Chipiate! Quiero un sistema para ${n.toLowerCase()}.`,
  anterior: "Rubro anterior",
  siguiente: "Rubro siguiente",
  cerrar: "Cerrar",
};

const TRAZOS: Record<Icono, string> = {
  cama: "M3 19v-8h18v8M3 15h18M6.5 11V8.5h5V11",
  avion: "M10.5 13.5 3 11l18-7-7 18-2.5-7.5Zm0 0L15 9",
  plato: "M4 17h16M6 17a6 6 0 0 1 12 0M12 8V6.5M10 6.5h4",
  reloj: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm0 4v5l3.5 2",
  pulso: "M3 12h4l2.2-4.5 3.6 9L15 12h6",
  llave: "M14.5 9.5a4.5 4.5 0 1 1-9 0 4.5 4.5 0 0 1 9 0Zm-1.6 3.2L20 19.8V21h-2.5v-1.7h-1.8v-1.8h-1.8",
  capas: "M12 3 2.5 8 12 13l9.5-5L12 3ZM2.5 12.5 12 17.5l9.5-5M2.5 16.5 12 21.5l9.5-5",
  tarjeta: "M3 6.5h18v11H3v-11ZM3 10h18M6.5 14.5h4M15 14.5h2.5",
  chat: "M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12ZM8.5 12h.01M12 12h.01M15.5 12h.01",
  etiqueta: "M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8ZM8 6.5a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3Z",
  enlace: "M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7",
};

function Glifo({ icono }: { icono: Icono }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d={TRAZOS[icono]} />
    </svg>
  );
}

const dos = (n: number) => String(n).padStart(2, "0");

function Pieza({ r, i, tx, onAbrir }: { r: Rubro; i: number; tx: TextosCatalogo; onAbrir: (el: HTMLElement) => void }) {
  const ref = useRef<HTMLButtonElement>(null);
  useInclinacion(ref, { giroX: 12, giroY: 16, giroScroll: 5 });

  return (
    <button
      ref={ref}
      type="button"
      className="cr-pieza boton-flujo-padre"
      data-lumen="off"
      style={{ "--haz-delay": `${-i * 0.55}s` } as CSSProperties}
      onClick={(e) => onAbrir(e.currentTarget)}
      aria-haspopup="dialog"
      data-pieza={i}
    >
      <span className="cr-foil" aria-hidden />
      {r.fondo ? <FondoFicha tipo={r.fondo} /> : <span className="cr-fondo" aria-hidden>{dos(i + 1)}</span>}
      <span className="cr-icono" aria-hidden>
        <Glifo icono={r.icono} />
      </span>
      <span className="cr-num">{dos(i + 1)}</span>
      <span className="cr-nombre">{r.rubro}</span>
      <span className="cr-pie">
        <span className="cr-cuenta">{r.sistemas.length} {r.unidad ?? tx.unidad}</span>
        <span className="cr-ver boton-flujo" data-lumen="on" aria-hidden>
          {tx.ver}
          <svg viewBox="0 0 24 24"><path d="M5 12h14M12 5l7 7-7 7" /></svg>
        </span>
      </span>
    </button>
  );
}

function Modal({ items, tx, indice, onCerrar, onIr }: { items: Rubro[]; tx: TextosCatalogo; indice: number; onCerrar: () => void; onIr: (paso: number) => void }) {
  const r = items[indice];
  const panel = useRef<HTMLDivElement>(null);
  const cerrar = useRef<HTMLButtonElement>(null);
  const [saliendo, setSaliendo] = useState(false);

  const irse = useCallback(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return onCerrar();
    setSaliendo(true);
    setTimeout(onCerrar, 320);
  }, [onCerrar]);

  useEffect(() => {
    cerrar.current?.focus({ preventScroll: true });
    const html = document.documentElement;
    const soltar = trabarScroll();
    html.classList.add("cr-con-modal");
    return () => {
      soltar();
      html.classList.remove("cr-con-modal");
    };
  }, []);

  useEffect(() => {
    const tecla = (e: KeyboardEvent) => {
      if (e.key === "Escape") irse();
      else if (e.key === "ArrowRight") onIr(1);
      else if (e.key === "ArrowLeft") onIr(-1);
      else if (e.key === "Tab" && panel.current) {
        /* El foco no se escapa del modal */
        const focos = panel.current.querySelectorAll<HTMLElement>("button, a[href]");
        const primero = focos[0];
        const ultimo = focos[focos.length - 1];
        if (e.shiftKey && document.activeElement === primero) { e.preventDefault(); ultimo.focus(); }
        else if (!e.shiftKey && document.activeElement === ultimo) { e.preventDefault(); primero.focus(); }
      }
    };
    addEventListener("keydown", tecla);
    return () => removeEventListener("keydown", tecla);
  }, [irse, onIr]);

  return (
    <div
      className={`cr-velo${saliendo ? " is-saliendo" : ""}`}
      onClick={(e) => { if (e.target === e.currentTarget) irse(); }}
    >
      <div
        ref={panel}
        className="cr-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="cr-modal-t"
      >
        <span className="cr-modal-fondo" aria-hidden>{dos(indice + 1)}</span>

        <header className="cr-modal-cab">
          <span className="cr-icono is-grande" aria-hidden>
            <Glifo icono={r.icono} />
          </span>
          <div className="cr-modal-tit">
            <p className="cr-modal-eyebrow">
              {tx.rotulo} {dos(indice + 1)} / {dos(items.length)} · {r.sistemas.length} {r.unidad ?? tx.unidad}
            </p>
            <h3 id="cr-modal-t" key={r.rubro} className="cr-modal-t">{r.rubro}</h3>
          </div>
          <div className="cr-modal-nav">
            <button type="button" className="cr-redondo" onClick={() => onIr(-1)} aria-label={tx.anterior}>
              <svg viewBox="0 0 24 24" aria-hidden><path d="M19 12H5M12 19l-7-7 7-7" /></svg>
            </button>
            <button type="button" className="cr-redondo" onClick={() => onIr(1)} aria-label={tx.siguiente}>
              <svg viewBox="0 0 24 24" aria-hidden><path d="M5 12h14M12 5l7 7-7 7" /></svg>
            </button>
            <button ref={cerrar} type="button" className="cr-redondo is-cerrar" onClick={irse} aria-label={tx.cerrar}>
              <svg viewBox="0 0 24 24" aria-hidden><path d="M18 6 6 18M6 6l12 12" /></svg>
            </button>
          </div>
        </header>

        <div className="cr-modal-cuerpo" data-lenis-prevent>
          <ul className="cr-sistemas" key={r.rubro}>
            {r.sistemas.map(([nombre, que, chat], k) => (
              <li key={nombre} style={{ "--k": k } as CSSProperties}>
                <span className="cr-sis-n">{dos(k + 1)}</span>
                <b>{nombre}</b>
                <span className="cr-sis-que">{que}</span>
                {chat ? (
                  <span className="cr-sis-chat">
                    <span className="is-vos"><small>{tx.vos}</small>{chat[0]}</span>
                    <span className="is-bot"><small>{tx.marca}</small>{chat[1]}</span>
                  </span>
                ) : null}
              </li>
            ))}
          </ul>
        </div>

        <footer className="cr-modal-pie">
          <p>{tx.pie}</p>
          <a
            className="cr-cta"
            href={whatsapp(tx.mensaje(r.rubro))}
            target="_blank"
            rel="noopener noreferrer"
          >
            {tx.cta}
            <svg viewBox="0 0 24 24" aria-hidden><path d="M5 12h14M12 5l7 7-7 7" /></svg>
          </a>
        </footer>
      </div>
    </div>
  );
}

export default function CatalogoRubros({ items = RUBROS, textos }: { items?: Rubro[]; textos?: TextosCatalogo } = {}) {
  const tx = textos ?? TEXTOS;
  const [abierto, setAbierto] = useState<number | null>(null);
  const origen = useRef<HTMLElement | null>(null);
  const lista = useRef<HTMLUListElement>(null);

  /* Las piezas se levantan del piso de a una al llegar */
  useEffect(() => {
    const ul = lista.current;
    if (!ul || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    ul.classList.add("cr-js");
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.classList.add("is-in");
        io.unobserve(e.target);
      }),
      { rootMargin: "0px 0px -10% 0px" },
    );
    ul.querySelectorAll(".cr-marco").forEach((li) => io.observe(li));
    return () => io.disconnect();
  }, []);

  const cerrar = useCallback(() => {
    setAbierto(null);
    origen.current?.focus({ preventScroll: true });
  }, []);

  const ir = useCallback((paso: number) => {
    setAbierto((i) => (i === null ? i : (i + paso + items.length) % items.length));
  }, [items.length]);

  return (
    <>
      <ul className="cr-lista" ref={lista}>
        {items.map((r, i) => (
          <li className="cr-marco" key={r.rubro} style={{ "--i": i } as CSSProperties}>
            <Pieza r={r} i={i} tx={tx} onAbrir={(el) => { origen.current = el; setAbierto(i); }} />
          </li>
        ))}
      </ul>
      {abierto !== null && createPortal(<Modal items={items} tx={tx} indice={abierto} onCerrar={cerrar} onIr={ir} />, document.body)}
    </>
  );
}
