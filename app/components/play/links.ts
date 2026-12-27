"use client";

/** Las secciones del sitio. Eventos y planes entran cuando hay algo publicado. */

import { useCatalogo } from "./Catalogo";

export type Seccion = { label: string; href: string; hash?: string };
export function useLinks(): Seccion[] {
  const { hay } = useCatalogo();
  return [
    { label: "Inicio", href: "/", hash: "" }, { label: "Series", href: "/#series", hash: "series" }, { label: "Películas", href: "/#peliculas", hash: "peliculas" }, { label: "Próximamente", href: "/#proximamente", hash: "proximamente" },
    ...(hay.eventos ? [{ label: "Eventos", href: "/eventos/" }] : []), ...(hay.artistas ? [{ label: "Artistas", href: "/artistas/" }] : []), ...(hay.planes ? [{ label: "Planes", href: "/planes/" }] : []),
  ];
}
