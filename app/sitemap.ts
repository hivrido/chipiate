import type { MetadataRoute } from "next";
import { CATALOG } from "./lib/catalog";
import { SITE } from "./lib/sitio";

export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: `${SITE}/` }, ...CATALOG.filter((t) => !t.isPlaceholder).map((t) => ({ url: `${SITE}${t.href}/` }))];
}
