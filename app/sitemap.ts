import type { MetadataRoute } from "next";
import { datos } from "./lib/publico";
import { SITE } from "./lib/sitio";

/* Solo lo que tiene algo para leer: una ficha sin sinopsis todavía no va. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const d = await datos();
  if (d.demo) return [];
  return ["/", ...d.obras.filter((t) => t.synopsis).map((t) => `${t.href}/`), ...(d.artistas.length ? ["/artistas/", ...d.artistas.map((a) => `/artistas/${a.slug}/`)] : []), ...(d.eventos.length ? ["/eventos/", ...d.eventos.map((e) => `/eventos/${e.slug}/`)] : []), ...(d.planes.length ? ["/planes/"] : []), "/contacto/", "/terminos/", "/privacidad/", "/arrepentimiento/", "/baja/"]
    .map((ruta) => ({ url: `${SITE}${ruta}` }));
}
