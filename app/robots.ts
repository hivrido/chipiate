import type { MetadataRoute } from "next";
import { SITE } from "./lib/sitio";

/* Lo que tiene un enlace personal no se recorre. */
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/", disallow: ["/api/", "/entrada/", "/pagar/", "/mi-espacio/", "/ver/"] }, sitemap: `${SITE}/sitemap.xml` };
}
