"use client";

import { useEffect } from "react";

/**
 * Pausa las animaciones CSS de los bloques de la página que están lejos de la
 * pantalla y las reanuda un poco antes de que lleguen (300 px de margen).
 *
 * El navegador sigue recalculando, cuadro a cuadro, las animaciones infinitas
 * que no se ven: la cinta, los haces de los botones, la órbita, el universo.
 * Con la portada quieta arriba de todo, pausarlas baja a la mitad el trabajo
 * que las animaciones CSS le piden al hilo principal. Lo que
 * se mueve con JavaScript (la órbita, el universo, los WebGL) ya se detiene
 * solo con su propio IntersectionObserver.
 *
 * Marca cada bloque con la clase `is-quieto` (la regla vive en globals.css).
 * Medido el 23/12/2026 a 390 y 1440 px, sin los WebGL: el hilo principal pasa
 * de ~1,4 s a ~0,7 s de trabajo cada 5 s, y la regla sola no suma costo.
 */
export default function PausaFuera({ selector }: { selector: string }) {
  useEffect(() => {
    const bloques = Array.from(document.querySelectorAll<HTMLElement>(selector));
    if (!bloques.length || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(
      (entradas) => {
        for (const e of entradas) e.target.classList.toggle("is-quieto", !e.isIntersecting);
      },
      { rootMargin: "300px 0px" },
    );
    bloques.forEach((b) => io.observe(b));
    return () => {
      io.disconnect();
      bloques.forEach((b) => b.classList.remove("is-quieto"));
    };
  }, [selector]);

  return null;
}
