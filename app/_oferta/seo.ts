/**
 * Metadatos y datos estructurados de las páginas de Agentes: title y
 * description por página e idioma, hreflang entre / y /en/,
 * canonical, Open Graph y JSON-LD (Organization, Service con un Offer por
 * paquete y FAQPage). Solo declara lo que la página dice.
 */

import type { Metadata } from "next";
import { SITE, organizacion } from "../lib/schema";
import { FAQ, PAQUETES, RUTA, T, type Lang, type Pregunta, type Rubro } from "../lib/oferta";

/** La imagen al compartir: el logo y el lema, en el idioma de la página. */
const imagen = (lang: Lang) => ({ url: `/images/og/chipiate-${lang}.jpg`, width: 1200, height: 630, alt: "Chipiate" });

export function metaOferta(lang: Lang, rubro?: Rubro): Metadata {
  const t = T[lang];
  const sufijo = rubro ? `/${rubro.slug}/` : "/";
  const ruta = `${RUTA[lang]}${sufijo}`;
  const title = rubro ? rubro.seo[lang] : t.seoTitulo;
  const description = rubro ? rubro.subtitulo[lang] : t.seoDescripcion;
  return {
    title: { absolute: title },
    description,
    alternates: {
      canonical: ruta,
      languages: {
        es: `${RUTA.es}${sufijo}`,
        en: `${RUTA.en}${sufijo}`,
        "x-default": `${RUTA.es}${sufijo}`,
      },
    },
    openGraph: {
      title,
      description,
      url: `${SITE}${ruta}`,
      siteName: "Chipiate",
      locale: lang === "es" ? "es_AR" : "en_US",
      alternateLocale: lang === "es" ? ["en_US"] : ["es_AR"],
      type: "website",
      images: [imagen(lang)],
    },
  };
}

export function ldOferta(lang: Lang, rubro?: Rubro) {
  const t = T[lang];
  const ruta = `${SITE}${RUTA[lang]}${rubro ? `/${rubro.slug}/` : "/"}`;
  const preguntas: Pregunta[] = rubro ? [...rubro.faq, ...FAQ] : FAQ;
  return {
    "@context": "https://schema.org",
    "@graph": [
      organizacion,
      {
        "@type": "Service",
        name: rubro ? rubro.titulo[lang] : t.seoTitulo.replace(/ \| Chipiate$/, ""),
        serviceType: lang === "es" ? "Agentes de IA y equipo creativo" : "AI agents and creative team",
        description: rubro ? rubro.subtitulo[lang] : t.seoDescripcion,
        url: ruta,
        inLanguage: lang,
        provider: { "@id": organizacion["@id"] },
        offers: PAQUETES.filter((p) => p.status === "disponible").map((p) => ({
          "@type": "Offer",
          name: p.nombre[lang],
          description: p.incluye[lang],
          price: p.mes,
          priceCurrency: "USD",
          priceSpecification: {
            "@type": "UnitPriceSpecification",
            price: p.mes,
            priceCurrency: "USD",
            unitCode: "MON",
          },
          url: ruta,
        })),
      },
      {
        "@type": "FAQPage",
        inLanguage: lang,
        mainEntity: preguntas.map((q) => ({
          "@type": "Question",
          name: q.p[lang],
          acceptedAnswer: { "@type": "Answer", text: q.r[lang] },
        })),
      },
    ],
  };
}
