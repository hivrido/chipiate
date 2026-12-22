/**
 * Datos estructurados (schema.org) compartidos por las páginas.
 *
 * Solo declaran lo que el sitio ya dice: nombre, contacto y ciudad. Nada de
 * puntajes ni reseñas: no hay votos reales detrás, y Google sanciona los que
 * se inventan.
 */

import { WHATSAPP_NUMERO } from "./contacto";
import { SITE } from "./sitio";

export { SITE };
const ORG_ID = `${SITE}/#organization`;

/** La organización, como negocio de servicios con sede en Buenos Aires. */
export const organizacion = {
  "@type": ["Organization", "ProfessionalService"],
  "@id": ORG_ID,
  name: "Chipiate",
  url: `${SITE}/`,
  logo: { "@type": "ImageObject", url: `${SITE}/images/logo/chipiate.png`, width: 1200, height: 274 },
  image: `${SITE}/images/og/chipiate-es.jpg`,
  telephone: `+${WHATSAPP_NUMERO}`,
  address: { "@type": "PostalAddress", addressLocality: "Buenos Aires", addressCountry: "AR" },
  areaServed: "AR",
  contactPoint: {
    "@type": "ContactPoint",
    contactType: "sales",
    telephone: `+${WHATSAPP_NUMERO}`,
    availableLanguage: ["es", "en"],
  },
};

/** El bloque <script type="application/ld+json">. */
export function JsonLd({ data }: { data: unknown }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}

/**
 * Las páginas en inglés comparten el layout raíz, que declara `lang="es-AR"`.
 * Este script corre antes de que se pinte la página y corrige el idioma del
 * documento: lectores de pantalla y traductores leen el inglés como inglés.
 * Para los buscadores ya está el `hreflang` de los metadatos.
 */
export function IdiomaIngles() {
  return <script dangerouslySetInnerHTML={{ __html: 'document.documentElement.lang="en"' }} />;
}
