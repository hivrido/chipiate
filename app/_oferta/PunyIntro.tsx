"use client";

import { useEffect, useRef } from "react";
import { deviceTier } from "../components/immersive/quality";
import { AGENTES_MASCOTA } from "../lib/agentes-mascotas";
import GorroPuny from "../components/navidad/GorroPuny";
import type { CharParams, GlossRenderer } from "../components/ui/mascot-gloss";
import { importarConReintento } from "../lib/importar";

/**
 * PUNY en la pantalla de inicio de «Armá tu colmena»: la gota con cuerpo de
 * /colmena-agentes (app/components/ui/mascot-gloss.ts), sola, sin la tarjeta.
 * Flota, parpadea y mira alrededor; con mouse sigue al puntero, y al tocarlo
 * rebota.
 *
 * Primero se pinta su versión en 2D (el respaldo del motor, que no necesita
 * WebGL); el motor brillante se pide con el celular a la vista y en un
 * momento libre, y su propio lienzo reemplaza al 2D: se muestra tal cual, sin
 * copiarlo cuadro a cuadro (esa copia le pedía los píxeles a la GPU en cada
 * cuadro y costaba más que todo el resto de la página). Sin WebGL o con pocos
 * recursos queda el respaldo; con movimiento reducido, un cuadro quieto.
 */

const PUNY = AGENTES_MASCOTA.puny;
/* Un ciclo de respiración y mirada, y cada cuánto parpadea, en segundos. */
const CICLO = 6;
const PARPADEO = 3.4;
/* La mirada hacia el puntero satura a esta distancia, en px; sin moverse el
   puntero, vuelve a mirar por su cuenta. */
const ALCANCE_MIRADA = 220;
const MIRADA_LIBRE_MS = 2500;
/* Con el motor ya cargado —al volver al inicio desde otra pantalla—, PUNY se
   crea apenas se ve, sin esperar un momento libre. */
let motorCargado = false;

type Resorte = { x: number; v: number };
const resorte = (s: Resorte, objetivo: number, k: number, c: number, dt: number) => {
  s.v += ((objetivo - s.x) * k - s.v * c) * dt;
  s.x += s.v * dt;
};

export default function PunyIntro() {
  const cv = useRef<HTMLCanvasElement>(null);
  const rebote = useRef(() => {});

  useEffect(() => {
    const canvas = cv.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const bajo = deviceTier() === 0;

    let gloss: GlossRenderer | null = null;
    let mod: typeof import("../components/ui/mascot-gloss") | null = null;
    let visible = false, cancelado = false, raf = 0, ultimo = -1;
    let cancelarEspera: (() => void) | null = null;
    let apuntado = 0, haciaX = 0, haciaY = 0;
    const lx: Resorte = { x: 0, v: 0 }, ly: Resorte = { x: 0, v: 0 }, sq: Resorte = { x: 0, v: 0 };
    const t0 = performance.now();

    const medir = () => {
      const r = canvas.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      return [Math.max(1, Math.round(r.width * dpr)), Math.max(1, Math.round(r.height * dpr))] as const;
    };

    const pintar = (t: number) => {
      if (!mod) return;
      const th = (2 * Math.PI * t) / CICLO;
      const tb = t % PARPADEO;
      const hue = (quieto ? 0 : 0.12 * Math.sin(th)) + 0.6 * lx.x + 0.4 * ly.x;
      const gd = Math.hypot(lx.x, ly.x * 1.2 + 0.1);
      const cp: CharParams = {
        shape: mod.SHAPES[PUNY.shape],
        phase: quieto ? 0.6 : th,
        look: [lx.x, ly.x],
        blink: quieto ? 0 : Math.max(0, 1 - Math.abs(tb - PARPADEO * 0.26) / 0.085),
        squish: Math.max(-1.2, Math.min(1.2, sq.x * 0.12)),
        bob: quieto ? 0 : Math.sin(th),
        hue,
        glint: Math.pow(Math.max(0, 1 - gd / 0.62), 1.4) * 0.8,
        cols: PUNY.colors.map(mod.hexRgb) as [number, number, number][],
      };
      /* El gorro de Navidad lo sigue (navidad.css) */
      const caja = canvas.parentElement;
      caja?.style.setProperty("--bob", cp.bob.toFixed(3));
      caja?.style.setProperty("--sq", cp.squish.toFixed(3));
      const [w, h] = medir();
      if (gloss) {
        gloss.draw(cp, w, h);
      } else {
        if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
        mod.drawFallback(ctx, w, h, PUNY.colors, cp.squish, cp.bob);
      }
    };

    const cuadro = (now: number) => {
      raf = 0;
      if (!visible || document.hidden || quieto || bajo) return;
      const t = (now - t0) / 1000;
      const dt = ultimo < 0 ? 0.016 : Math.min(0.05, t - ultimo);
      ultimo = t;
      const libre = now - apuntado > MIRADA_LIBRE_MS;
      const th = (2 * Math.PI * t) / CICLO;
      resorte(lx, libre ? 0.45 * Math.sin(th + 0.5) : haciaX, 90, 14, dt);
      resorte(ly, libre ? 0.25 * Math.sin(th * 2) : haciaY, 90, 14, dt);
      resorte(sq, 0, 260, 9, dt);
      pintar(t);
      raf = requestAnimationFrame(cuadro);
    };
    const sync = () => {
      if (visible && !document.hidden && !raf && !quieto && !bajo) { ultimo = -1; raf = requestAnimationFrame(cuadro); }
    };

    const crearMotor = () => {
      if (!mod || bajo) return;
      mod.GlossRenderer.crear().then((r) => {
        if (cancelado) { r?.dispose(); return; }
        gloss = r;
        motorCargado = true;
        if (r) {
          r.canvas.className = "ac-puny-gl";
          canvas.after(r.canvas);
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          r.alPerder = () => {
            r.canvas.remove();
            gloss = null;
            pintar((performance.now() - t0) / 1000);
          };
        }
        pintar((performance.now() - t0) / 1000);
      });
    };

    /* El respaldo 2D y el motor viven en el mismo módulo: llega con el
       celular cerca de la pantalla, y el motor espera un momento libre. */
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !cancelarEspera) {
        cancelarEspera = () => {};
        importarConReintento(() => import("../components/ui/mascot-gloss")).then((m) => {
          if (cancelado || !m) return;
          mod = m;
          pintar(0.1);
          if (motorCargado) crearMotor();
          else if (typeof window.requestIdleCallback === "function") {
            const id = window.requestIdleCallback(crearMotor, { timeout: 1200 });
            cancelarEspera = () => window.cancelIdleCallback(id);
          } else {
            const id = window.setTimeout(crearMotor, 400);
            cancelarEspera = () => window.clearTimeout(id);
          }
          sync();
        });
      }
      sync();
    }, { rootMargin: "200px 0px" });
    io.observe(canvas);
    document.addEventListener("visibilitychange", sync);

    const mueve = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || !visible) return;
      const r = canvas.getBoundingClientRect();
      const lim = (v: number) => Math.max(-1, Math.min(1, v / ALCANCE_MIRADA));
      haciaX = lim(e.clientX - (r.left + r.width / 2));
      haciaY = -lim(e.clientY - (r.top + r.height / 2));
      apuntado = performance.now();
    };
    if (!quieto && !bajo) window.addEventListener("pointermove", mueve, { passive: true });
    rebote.current = () => { sq.v -= 14; sync(); };

    return () => {
      cancelado = true;
      cancelarEspera?.();
      if (raf) cancelAnimationFrame(raf);
      io.disconnect();
      document.removeEventListener("visibilitychange", sync);
      window.removeEventListener("pointermove", mueve);
      rebote.current = () => {};
      gloss?.canvas.remove();
      gloss?.dispose();
    };
  }, []);

  return (
    <div className="ac-puny" aria-hidden="true" onPointerDown={() => rebote.current()}>
      <canvas ref={cv} />
      <GorroPuny />
    </div>
  );
}
