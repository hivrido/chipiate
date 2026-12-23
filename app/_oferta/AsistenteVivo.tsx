"use client";

/**
 * La vida 3D de «¿Qué puede hacer…?» (Asistente.tsx). El HTML llega entero
 * del servidor; esto solo lo mueve:
 *
 * - La órbita: los íconos de las funciones giran en un anillo inclinado
 *   alrededor del núcleo, con perspectiva calculada a mano (posición, escala,
 *   brillo y orden por profundidad). El puntero la inclina, el arrastre la
 *   hace girar con inercia y tocar un ícono da vuelta su tarjeta y la trae a
 *   la vista. El ícono de adelante da nombre a lo que pasa en el centro.
 * - Las tarjetas entran desde el fondo en ola al aparecer, se inclinan con el
 *   mouse (con un brillo que sigue al puntero) y giran 180° al tocarlas para
 *   mostrar el ejemplo de chat.
 *
 * El cuadro corre solo mientras la órbita está en pantalla. Con «reducir
 * movimiento» no gira sola ni hay entrada: se arrastra y se toca igual.
 */

import { useEffect, useRef } from "react";

const REDUCIDO = "(prefers-reduced-motion: reduce)";
const VUELTA = Math.PI * 2;

export default function AsistenteVivo({ children }: { children: React.ReactNode }) {
  const raiz = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = raiz.current;
    const sec = el?.closest("section");
    if (!el || !sec) return;
    const quieto = window.matchMedia(REDUCIDO).matches;
    const limpiar: (() => void)[] = [];
    sec.classList.add("is-vivo");

    /* ── Tarjetas ── */
    const grilla = el.querySelector<HTMLElement>("[data-grilla]");
    const cartas = Array.from(el.querySelectorAll<HTMLButtonElement>("[data-carta]"));
    if (grilla) {
      /* Fuera de pantalla, los fondos y la luz de los bordes se pausan. */
      const dormir = new IntersectionObserver(([e]) => grilla.classList.toggle("is-dormida", !e.isIntersecting));
      dormir.observe(grilla);
      limpiar.push(() => dormir.disconnect());
      if (quieto) grilla.classList.add("is-dentro");
      else {
        const io = new IntersectionObserver(
          ([e]) => {
            if (!e.isIntersecting) return;
            grilla.classList.add("is-dentro");
            io.disconnect();
          },
          { threshold: 0.08 },
        );
        io.observe(grilla);
        limpiar.push(() => io.disconnect());
      }
    }

    const girar = (c: HTMLButtonElement, a?: boolean) =>
      c.setAttribute("aria-pressed", String(a ?? c.getAttribute("aria-pressed") !== "true"));

    const alTocar = (e: MouseEvent) => {
      const c = (e.target as HTMLElement).closest<HTMLButtonElement>("[data-carta]");
      if (c) girar(c);
    };
    /* Inclinación con el mouse: el ángulo y el brillo siguen al puntero. */
    let pend = 0;
    const alMover = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || quieto) return;
      const c = (e.target as HTMLElement).closest<HTMLElement>("[data-carta]");
      if (!c) return;
      cancelAnimationFrame(pend);
      pend = requestAnimationFrame(() => {
        const r = c.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width;
        const y = (e.clientY - r.top) / r.height;
        c.classList.add("is-tilt");
        c.style.setProperty("--rx", `${(0.5 - y) * 14}deg`);
        c.style.setProperty("--ry", `${(x - 0.5) * 16}deg`);
        c.style.setProperty("--mx", `${x * 100}%`);
        c.style.setProperty("--my", `${y * 100}%`);
      });
    };
    const alSalir = (e: PointerEvent) => {
      const c = e.target as HTMLElement;
      if (!c.matches?.("[data-carta]")) return;
      cancelAnimationFrame(pend);
      c.classList.remove("is-tilt");
      c.style.removeProperty("--rx");
      c.style.removeProperty("--ry");
    };
    if (grilla) {
      grilla.addEventListener("click", alTocar);
      grilla.addEventListener("pointermove", alMover);
      grilla.addEventListener("pointerout", alSalir);
      limpiar.push(() => {
        grilla.removeEventListener("click", alTocar);
        grilla.removeEventListener("pointermove", alMover);
        grilla.removeEventListener("pointerout", alSalir);
      });
    }

    /* ── Órbita ── */
    const orbita = el.querySelector<HTMLElement>("[data-orbita]");
    const chips = Array.from(el.querySelectorAll<HTMLButtonElement>("[data-chip]"));
    const ahora = el.querySelector<HTMLElement>("[data-ahora]");
    const pista = el.querySelector<HTMLElement>(".asis-pista");
    if (orbita && chips.length) {
      const n = chips.length;
      let ang = 0;
      let vel = 0; // impulso del arrastre, en rad/s; se apaga solo
      const AUTO = quieto ? 0 : 0.26;
      let inclina = 0.36;
      let meta = 0.36;
      let giroY = 0;
      let metaY = 0;
      let encima = false;
      let frente = -1;
      let ancho = orbita.clientWidth;
      let alto = orbita.clientHeight;

      const pintar = () => {
        const R = Math.min(ancho * 0.44, alto * 0.62, 250);
        const P = 900;
        const s = Math.sin(inclina);
        const co = Math.cos(inclina);
        let maxZ = -Infinity;
        let fi = 0;
        for (let i = 0; i < n; i++) {
          const th = ang + (i * VUELTA) / n;
          const x0 = R * Math.sin(th);
          const z0 = R * Math.cos(th);
          const y = z0 * s;
          const z = z0 * co;
          const k = P / (P - z);
          const prof = (z0 + R) / (2 * R); // 0 atrás, 1 adelante
          const c = chips[i];
          c.style.transform = `translate3d(${(x0 + giroY * z0 * 0.18) * k}px, ${y * k}px, 0) scale(${(0.62 + prof * 0.5) * k * 0.92})`;
          c.style.opacity = String(0.28 + prof * 0.72);
          c.style.zIndex = String(z0 > 0 ? 20 + Math.round(prof * 20) : 1 + Math.round(prof * 8));
          if (z0 > maxZ) {
            maxZ = z0;
            fi = i;
          }
        }
        if (pista) {
          pista.style.width = `${R * 2}px`;
          pista.style.height = `${R * 2 * s}px`;
        }
        if (fi !== frente) {
          chips[frente]?.classList.remove("is-frente");
          chips[fi].classList.add("is-frente");
          frente = fi;
          if (ahora) ahora.textContent = chips[fi].dataset.nombre ?? "";
        }
      };

      let raf = 0;
      let antes = 0;
      let corriendo = false;
      const cuadro = (t: number) => {
        const dt = Math.min(0.05, (t - antes) / 1000 || 0.016);
        antes = t;
        vel *= Math.pow(0.12, dt); // inercia que se apaga en ~1 s
        ang += (vel + AUTO * (encima ? 0.3 : 1)) * dt;
        inclina += (meta - inclina) * Math.min(1, dt * 5);
        giroY += (metaY - giroY) * Math.min(1, dt * 5);
        pintar();
        raf = requestAnimationFrame(cuadro);
      };
      const arrancar = () => {
        if (corriendo) return;
        corriendo = true;
        antes = performance.now();
        raf = requestAnimationFrame(cuadro);
      };
      const parar = () => {
        corriendo = false;
        cancelAnimationFrame(raf);
      };
      pintar();

      const io = new IntersectionObserver(([e]) => (e.isIntersecting ? arrancar() : parar()));
      io.observe(orbita);
      const ro = new ResizeObserver(() => {
        ancho = orbita.clientWidth;
        alto = orbita.clientHeight;
        pintar();
      });
      ro.observe(orbita);

      /* Arrastre: con más de 6 px es giro y no toque. La captura del puntero
         se toma recién ahí, para que un toque llegue como clic al ícono. */
      let x0 = 0;
      let xPrev = 0;
      let tPrev = 0;
      let abajo = false;
      let arrastra = false;
      const baja = (e: PointerEvent) => {
        abajo = true;
        arrastra = false;
        x0 = xPrev = e.clientX;
        tPrev = performance.now();
      };
      const mueve = (e: PointerEvent) => {
        const r = orbita.getBoundingClientRect();
        if (e.pointerType === "mouse") {
          meta = 0.36 + ((e.clientY - r.top) / r.height - 0.5) * 0.36;
          metaY = ((e.clientX - r.left) / r.width - 0.5) * 0.8;
        }
        if (!abajo) return;
        if (!arrastra && Math.abs(e.clientX - x0) > 6) {
          arrastra = true;
          orbita.setPointerCapture(e.pointerId);
          orbita.classList.add("is-arrastre");
        }
        if (!arrastra) return;
        const ahoraT = performance.now();
        const dx = e.clientX - xPrev;
        const R = Math.min(ancho * 0.44, 250);
        ang += dx / R;
        vel = (dx / R / Math.max(1, ahoraT - tPrev)) * 1000;
        xPrev = e.clientX;
        tPrev = ahoraT;
        if (!corriendo) pintar();
      };
      const sube = () => {
        abajo = false;
        orbita.classList.remove("is-arrastre");
        if (arrastra) {
          /* El clic que sigue a un arrastre no cuenta como toque. */
          const traga = (ev: Event) => {
            ev.stopPropagation();
            ev.preventDefault();
          };
          orbita.addEventListener("click", traga, { capture: true, once: true });
          setTimeout(() => orbita.removeEventListener("click", traga, { capture: true }), 0);
        }
      };
      const entra = () => (encima = true);
      const sale = () => {
        encima = false;
        meta = 0.36;
        metaY = 0;
      };
      /* Tocar un ícono: su tarjeta gira y viene a la vista. */
      const elige = (e: MouseEvent) => {
        const chip = (e.target as HTMLElement).closest<HTMLElement>("[data-chip]");
        if (!chip) return;
        const c = cartas[Number(chip.dataset.chip)];
        if (!c) return;
        cartas.forEach((x) => x !== c && girar(x as HTMLButtonElement, false));
        girar(c, true);
        c.scrollIntoView({ behavior: quieto ? "auto" : "smooth", block: "center" });
        c.focus({ preventScroll: true });
      };
      orbita.addEventListener("pointerdown", baja);
      orbita.addEventListener("pointermove", mueve);
      orbita.addEventListener("pointerup", sube);
      orbita.addEventListener("pointercancel", sube);
      orbita.addEventListener("pointerenter", entra);
      orbita.addEventListener("pointerleave", sale);
      orbita.addEventListener("click", elige);
      limpiar.push(() => {
        parar();
        io.disconnect();
        ro.disconnect();
        orbita.removeEventListener("pointerdown", baja);
        orbita.removeEventListener("pointermove", mueve);
        orbita.removeEventListener("pointerup", sube);
        orbita.removeEventListener("pointercancel", sube);
        orbita.removeEventListener("pointerenter", entra);
        orbita.removeEventListener("pointerleave", sale);
        orbita.removeEventListener("click", elige);
      });
    }

    return () => {
      limpiar.forEach((f) => f());
      cancelAnimationFrame(pend);
      sec.classList.remove("is-vivo");
    };
  }, []);

  return (
    <div ref={raiz} className="asis-vivo">
      {children}
    </div>
  );
}
