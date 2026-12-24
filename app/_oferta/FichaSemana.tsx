"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { useInclinacion } from "../hooks/useInclinacion";

/**
 * Una ficha de «Tu semana, antes y después»: placa 3D con canto que se levanta
 * al llegar, flota, se inclina hacia el puntero (o con el scroll en el
 * teléfono) y muestra sus renglones en cascada. La de Chipiate lleva además
 * la luz que recorre el borde. El movimiento está en explicado.css; sin
 * JavaScript o con «reducir movimiento» queda armada y quieta.
 */
export default function FichaSemana({ con = false, children }: { con?: boolean; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useInclinacion(ref, { giroX: 5, giroY: 8, giroScroll: 6 });

  useEffect(() => {
    const el = ref.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    el.dataset.entrada = "espera";
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        el.dataset.entrada = "lista";
        io.disconnect();
      },
      { rootMargin: "100000px 0px -18% 0px" },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      delete el.dataset.entrada;
    };
  }, []);

  return (
    <div ref={ref} className={`ofx-sem-col ${con ? "is-con" : "is-hoy"}`}>
      {children}
      <span className="ofx-sem-foil" aria-hidden />
    </div>
  );
}
