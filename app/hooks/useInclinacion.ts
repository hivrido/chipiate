"use client";

import { useEffect, type RefObject } from "react";

/**
 * La inclinación de las piezas 3D (servicios de las landings, rubros de
 * /diseno-web): se inclinan hacia el puntero con inercia —persiguen el valor,
 * no saltan— y se acercan; en el teléfono cabecean según dónde cruzan la
 * pantalla. Escribe `--rx`, `--ry`, `--z` (0–1), `--mx` y `--my` en el
 * elemento y le pone `.is-dormida` mientras no se ve, para que su CSS pause
 * lo que anime en bucle. Con «reducir movimiento» no hace nada.
 */

type Opciones = { giroX?: number; giroY?: number; giroScroll?: number };

/** Cuánto se acerca el valor pintado al buscado en cada cuadro (0–1). */
const SEGUIMIENTO = 0.12;

export function useInclinacion(ref: RefObject<HTMLElement | null>, { giroX = 9, giroY = 12, giroScroll = 4 }: Opciones = {}) {
  useEffect(() => {
    const el = ref.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const fino = matchMedia("(hover: hover) and (pointer: fine)").matches;
    const ahora = { rx: 0, ry: 0, z: 0 };
    const meta = { rx: 0, ry: 0, z: 0 };
    let cuadro = 0;
    let visible = false;

    const pintar = () => {
      ahora.rx += (meta.rx - ahora.rx) * SEGUIMIENTO;
      ahora.ry += (meta.ry - ahora.ry) * SEGUIMIENTO;
      ahora.z += (meta.z - ahora.z) * SEGUIMIENTO;
      el.style.setProperty("--rx", `${ahora.rx.toFixed(2)}deg`);
      el.style.setProperty("--ry", `${ahora.ry.toFixed(2)}deg`);
      el.style.setProperty("--z", ahora.z.toFixed(3));
      const quieto =
        Math.abs(meta.rx - ahora.rx) < 0.01 && Math.abs(meta.ry - ahora.ry) < 0.01 && Math.abs(meta.z - ahora.z) < 0.001;
      cuadro = quieto ? 0 : requestAnimationFrame(pintar);
    };
    const mover = () => { if (!cuadro) cuadro = requestAnimationFrame(pintar); };

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      el.classList.toggle("is-dormida", !visible);
      if (visible && !fino) cabecear();
    });
    io.observe(el);

    /* Puntero: la pieza se inclina hacia él y se acerca */
    const alMover = (e: PointerEvent) => {
      /* Sobre el botón de la pieza, se endereza: Lumen pinta su luz en una
         capa plana sobre el rectángulo del botón, y con la pieza girada no
         calzaría con la píldora. */
      if ((e.target as Element | null)?.closest?.(".boton-flujo")) {
        meta.rx = 0;
        meta.ry = 0;
        meta.z = 1;
        mover();
        return;
      }
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width;
      const y = (e.clientY - r.top) / r.height;
      meta.rx = (0.5 - y) * 2 * giroX;
      meta.ry = (x - 0.5) * 2 * giroY;
      meta.z = 1;
      el.style.setProperty("--mx", `${(x * 100).toFixed(1)}%`);
      el.style.setProperty("--my", `${(y * 100).toFixed(1)}%`);
      mover();
    };
    const alSalir = () => { meta.rx = 0; meta.ry = 0; meta.z = 0; mover(); };

    /* Teléfono: cabecea según dónde cruza la pantalla */
    const cabecear = () => {
      if (!visible) return;
      const r = el.getBoundingClientRect();
      const centro = (r.top + r.height / 2) / innerHeight - 0.5;
      meta.rx = Math.max(-1, Math.min(1, centro * 2)) * giroScroll;
      mover();
    };

    if (fino) {
      el.addEventListener("pointermove", alMover);
      el.addEventListener("pointerleave", alSalir);
    } else {
      addEventListener("scroll", cabecear, { passive: true });
    }

    return () => {
      io.disconnect();
      cancelAnimationFrame(cuadro);
      el.removeEventListener("pointermove", alMover);
      el.removeEventListener("pointerleave", alSalir);
      removeEventListener("scroll", cabecear);
    };
  }, [ref, giroX, giroY, giroScroll]);
}
