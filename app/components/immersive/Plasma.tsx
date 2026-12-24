"use client";

/**
 * Fondo de plasma del hero. Es decorativo y vive detrás del contenido.
 *
 * Lo que sale del servidor es un degradado en CSS: eso es el respaldo y
 * también lo que queda con ahorro de datos o en equipos que no dan. El shader
 * (plasma-gl.ts) se baja y se suma cuando el navegador queda libre y la
 * sección está en pantalla; en táctiles, recién con el primer gesto.
 */

import { useEffect, useRef, useState } from "react";
import { deviceTier, lowBattery, reducedMotion, whenIdle } from "./quality";
import type { EscenaPlasma } from "./plasma-gl";
import "./immersive.css";

export default function Plasma() {
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [live, setLive] = useState(false);

  useEffect(() => {
    const el = box.current;
    const cv = canvas.current;
    if (!el || !cv) return;
    const tier = deviceTier();
    if (tier === 0) return;

    let scene: EscenaPlasma | null = null;
    let dead = false;
    let visible = false;
    let asked = false;
    let cancelIdle = () => {};
    const sync = () => scene?.setRunning(visible && !document.hidden && !document.documentElement.classList.contains("con-telon"));

    const boot = async () => {
      if (dead || scene) return;
      if (await lowBattery()) return;
      const { createPlasma } = await import("./plasma-gl");
      if (dead) return;
      const made = await createPlasma(cv, {
        tier,
        still: reducedMotion(),
        onReady: () => !dead && setLive(true),
        onLost: () => !dead && setLive(false),
      });
      if (dead) { made?.dispose(); return; }
      scene = made;
      sync();
    };

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !scene && !asked) { asked = true; cancelIdle = whenIdle(boot, { waitForGesture: tier < 2 }); }
      sync();
    });
    io.observe(el);
    document.addEventListener("visibilitychange", sync);
    /* Tapado por el telón de Navidad, no hace falta dibujar. */
    addEventListener("chipiate:telon", sync);

    return () => {
      dead = true;
      cancelIdle();
      io.disconnect();
      document.removeEventListener("visibilitychange", sync);
      removeEventListener("chipiate:telon", sync);
      scene?.dispose();
    };
  }, []);

  return (
    <div ref={box} className={`plasma${live ? " is-live" : ""}`} aria-hidden="true">
      <canvas ref={canvas} className="plasma-gl" />
    </div>
  );
}
