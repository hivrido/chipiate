"use client";

/**
 * Pestañas «Agentes de IA | Servicios | Productos digitales».
 *
 * Los tres paneles llegan renderizados desde el servidor (el contenido entero
 * queda en el HTML); acá solo se decide cuál se ve. La pestaña activa viaja en
 * `?tab=` para poder compartir cada una, y se lee al montar: leerla en el
 * servidor obligaría a renderizar la página en cada pedido.
 *
 * Teclado según el patrón de ARIA: flechas, Inicio y Fin.
 */

import { useRef, useState, useSyncExternalStore, type KeyboardEvent, type ReactNode } from "react";
import { medir } from "../lib/medir";

type Panel = { slug: string; label: string; contenido: ReactNode };

/* La pestaña pedida en la URL. En el servidor no hay URL: se pinta la
   primera y, al hidratar, la que pida `?tab=`. */
const sinCambios = () => () => {};
const tabDeUrl = () => new URLSearchParams(location.search).get("tab");
const tabDelServidor = () => null;

export default function Pestanas({ paneles }: { paneles: Panel[] }) {
  const pedida = useSyncExternalStore(sinCambios, tabDeUrl, tabDelServidor);
  const [elegida, setActivo] = useState<number | null>(null);
  const activo = elegida ?? Math.max(0, paneles.findIndex((p) => p.slug === pedida));
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  const elegir = (i: number, foco = false) => {
    if (i === activo) return;
    setActivo(i);
    if (foco) tabs.current[i]?.focus();
    const url = new URL(location.href);
    if (i === 0) url.searchParams.delete("tab");
    else url.searchParams.set("tab", paneles[i].slug);
    history.replaceState(history.state, "", url);
    medir("tab_change", { tab: paneles[i].slug });
  };

  const teclas = (e: KeyboardEvent) => {
    const n = paneles.length;
    const d =
      e.key === "ArrowRight" ? (activo + 1) % n
      : e.key === "ArrowLeft" ? (activo - 1 + n) % n
      : e.key === "Home" ? 0
      : e.key === "End" ? n - 1
      : -1;
    if (d < 0) return;
    e.preventDefault();
    elegir(d, true);
  };

  return (
    <div className="ofx-tabs">
      <div className="ofx-tabs-lista" role="tablist" onKeyDown={teclas}>
        {paneles.map((p, i) => (
          <button
            key={p.slug}
            ref={(el) => { tabs.current[i] = el; }}
            type="button"
            role="tab"
            id={`ofx-tab-${p.slug}`}
            aria-selected={activo === i}
            aria-controls={`ofx-panel-${p.slug}`}
            tabIndex={activo === i ? 0 : -1}
            className={activo === i ? "is-activo" : undefined}
            onClick={() => elegir(i)}
          >
            {p.label}
          </button>
        ))}
      </div>
      {paneles.map((p, i) => (
        <div
          key={p.slug}
          id={`ofx-panel-${p.slug}`}
          role="tabpanel"
          aria-labelledby={`ofx-tab-${p.slug}`}
          hidden={activo !== i}
          className="ofx-panel"
        >
          {p.contenido}
        </div>
      ))}
    </div>
  );
}
