import type { MetadataRoute } from "next";
import { RUBROS, RUTA } from "./lib/oferta";
import { SITE } from "./lib/sitio";

/** La portada y cada rubro, en los dos idiomas, con su par en la otra lengua. */
export default function sitemap(): MetadataRoute.Sitemap {
  const sufijos = ["/", ...RUBROS.map((r) => `/${r.slug}/`)];
  return sufijos.flatMap((s) => {
    const languages = { es: `${SITE}${RUTA.es}${s}`, en: `${SITE}${RUTA.en}${s}` };
    const portada = s === "/";
    return [
      { url: languages.es, changeFrequency: "weekly", priority: portada ? 1 : 0.8, alternates: { languages } },
      { url: languages.en, changeFrequency: "weekly", priority: portada ? 0.9 : 0.7, alternates: { languages } },
    ] satisfies MetadataRoute.Sitemap;
  });
}
