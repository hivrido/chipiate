"use client";

/**
 * Ventana sobre la página, con el `<dialog>` del navegador: el foco queda
 * adentro, Escape la cierra y lo de atrás no se mueve. El contenido sigue
 * montado mientras se desvanece, así no se vacía a la vista.
 */

import { useEffect, useRef } from "react";
import { trabarScroll } from "../../lib/trabar-scroll";

export default function Dialogo({ abierto, alCerrar, titulo, clase = "", children }: { abierto: boolean; alCerrar: () => void; /** El id de su encabezado. */ titulo: string; clase?: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d || !abierto) return;
    d.showModal();
    /* En el teléfono no: abriría el teclado encima de lo que se vino a leer. */
    if (matchMedia("(hover: hover)").matches) d.querySelector<HTMLElement>("input:not([tabindex='-1'], [type='checkbox'], [type='radio'])")?.focus();
    const soltar = trabarScroll();
    return () => { soltar(); d.close(); };
  }, [abierto]);
  return (
    <dialog ref={ref} className={`av ${clase}`} aria-labelledby={titulo} onClose={(e) => !e.currentTarget.open && alCerrar()} onClick={(e) => e.target === e.currentTarget && alCerrar()}>
      <div className="av-caja">
        <button type="button" className="hp-icon-btn av-cerrar" onClick={alCerrar} aria-label="Cerrar"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"><path d="M18 6L6 18M6 6l12 12" /></svg></button>
        {children}
      </div>
    </dialog>
  );
}
