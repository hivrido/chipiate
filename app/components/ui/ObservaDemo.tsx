"use client";

import { useEffect, useRef, type ReactNode } from "react";

/* En la home, cliente.ts pone `.is-viendo` en la caja del celular mientras se
   ve, y app-demo.css pausa el ciclo sin esa clase. Acá hace lo mismo. */
export default function ObservaDemo({ children }: { children: ReactNode }) {
  const caja = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = caja.current?.querySelector<HTMLElement>("[data-app]");
    if (!el) return;
    const io = new IntersectionObserver(([e]) => el.classList.toggle("is-viendo", e.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={caja} className="gd-demo">
      {children}
    </div>
  );
}
