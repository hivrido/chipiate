"use client";

/**
 * Menú para el teléfono.
 *
 * Reusa las piezas del menú de la casa —el botón con las tres líneas que se
 * cruzan, el velo, el cajón que entra desde la derecha y las entradas
 * numeradas que se descifran— que viven en globals.css bajo las clases
 * `nav-*`. El layout raíz carga esa hoja en todas las rutas, así que acá no
 * hay nada que importar: alcanza con usar los mismos nombres, y cualquier
 * cambio de identidad llega a los dos menús a la vez.
 *
 * Lo abre "Más", en la barra inferior: el header ya no lleva botón de menú en
 * el teléfono. En escritorio no se muestra: play.css decide eso.
 */

import { useEffect, useRef } from "react";
import Link from "next/link";
import ScrambleLink from "../ui/ScrambleLink";
import { jumpTo } from "./jump";
import { useLinks } from "./links";

export default function PlayMenu({ open, onClose: close }: { open: boolean; onClose: () => void }) {
  const items = useLinks();
  const cierre = useRef<HTMLButtonElement>(null);
  const cajon = useRef<HTMLElement>(null);

  /* Escape cierra, como en los paneles del anillo. Al abrir, el foco entra
     al cajón; al cerrar vuelve a donde estaba (el botón que lo abrió). */
  useEffect(() => {
    if (!open) return;
    const antes = document.activeElement as HTMLElement | null;
    const destino = cierre.current ?? cajon.current?.querySelector("a");
    destino?.focus({ preventScroll: true });
    return () => antes?.focus?.({ preventScroll: true });
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, close]);

  return (
    <>
      <div className={`nav-overlay-bg${open ? " open" : ""}`} onClick={close} />

      <nav ref={cajon} className={`nav-drawer${open ? " open" : ""}`} aria-label="Navegación">
        <button
          ref={cierre}
          type="button"
          className="mp-drawer-close"
          onClick={close}
          aria-label="Cerrar menú"
          tabIndex={open ? 0 : -1}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round">
            <path d="M18 6L6 18M6 6l12 12" />
          </svg>
        </button>

        <div className="nav-title-dec">Hacete la película</div>
        <ul className="nav-menu">
          {items.map((item, i) => (
            <li key={item.href}>
              <ScrambleLink
                label={item.label}
                href={item.href}
                index={i}
                delay={open ? `${i * 0.05 + 0.1}s` : "0s"}
                onClick={(e) => { close(); jumpTo(e, item.href); }}
              />
            </li>
          ))}
        </ul>
        {/* A un toque del inicio, con su nombre completo: lo pide la norma de consumo. */}
        <div className="nav-cta">
          {[["Mi espacio", "/mi-espacio/"], ["Contacto", "/contacto/"], ["Botón de arrepentimiento", "/arrepentimiento/"], ["Botón de baja de servicio", "/baja/"]].map(([t, href]) => (
            <Link key={href} href={href} onClick={close} tabIndex={open ? 0 : -1}>{t}</Link>
          ))}
        </div>
      </nav>
    </>
  );
}
