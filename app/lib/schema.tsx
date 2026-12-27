/** Datos estructurados (schema.org). Solo declaran lo que el sitio ya dice. */

import { INSTAGRAM } from "./contacto";
import { SITE } from "./sitio";

export { SITE };
const ORG_ID = `${SITE}/#organization`;

export const organizacion = {
  "@type": "Organization",
  "@id": ORG_ID,
  name: "Chipiate",
  alternateName: "Chipiate PLAY",
  url: `${SITE}/`,
  logo: { "@type": "ImageObject", url: `${SITE}/images/logo/chipiate-512.png`, width: 512, height: 512 },
  sameAs: [INSTAGRAM],
};

export const sitioWeb = {
  "@type": "WebSite",
  "@id": `${SITE}/#website`,
  name: "Chipiate PLAY",
  alternateName: "Chipiate",
  url: `${SITE}/`,
  inLanguage: "es-AR",
  publisher: { "@id": ORG_ID },
};

/** Migas: de la portada a la página. Cada paso es [nombre, ruta con barra final]. */
export function migas(pasos: [string, string][]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: pasos.map(([name, ruta], i) => ({
      "@type": "ListItem",
      position: i + 1,
      name,
      item: `${SITE}${ruta}`,
    })),
  };
}

/** "1h 13m", "89m", "8m" → duración ISO 8601. Sin dato, undefined. */
export function duracionIso(d?: string): string | undefined {
  if (!d) return undefined;
  const h = /(\d+)\s*h/.exec(d)?.[1];
  const m = /(\d+)\s*m/.exec(d)?.[1];
  if (!h && !m) return undefined;
  return `PT${h ? `${h}H` : ""}${m ? `${m}M` : ""}`;
}

/** El bloque <script type="application/ld+json">. */
export function JsonLd({ data }: { data: unknown }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}
