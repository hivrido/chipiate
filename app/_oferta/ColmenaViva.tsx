"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { importarConReintento } from "../lib/importar";

/**
 * Le da vida a la colmena de la portada dentro de /agentes: el HTML llega del
 * servidor (`Colmena` en src/home/colmena-html.tsx) y acá se monta la misma
 * lógica que usa la portada (src/home/colmena.ts), recién cuando se acerca a
 * la pantalla para no cargar PUNY de entrada.
 */
export default function ColmenaViva({ children }: { children: ReactNode }) {
  const caja = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = caja.current?.querySelector<HTMLElement>("[data-colmena]");
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        importarConReintento(() => import("../components/colmena/colmena")).then((m) => m?.montarColmena(el));
      },
      { rootMargin: "300px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={caja} className="gd-demo">
      {children}
    </div>
  );
}
