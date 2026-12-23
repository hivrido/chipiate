/**
 * Metadatos y datos estructurados de las páginas de Agentes: title y
 * description por página e idioma, hreflang entre / y /en/,
 * canonical, Open Graph y JSON-LD (Organization, WebSite, Service con un
 * Offer por plan, FAQPage y, en cada rubro, BreadcrumbList). Solo declara lo
 * que la página dice.
 */

import type { Metadata } from "next";
import { SITE, organizacion } from "../lib/schema";
import { FAQ, INTERNET, PLANES, PROMO, RUTA, T, promoVigente, type Lang, type Pregunta, type Rubro } from "../lib/oferta";

/** La imagen al compartir: el logo y el lema, en el idioma de la página. El
    texto alternativo describe lo que se ve, para quien no puede verla. */
const ALT_IMAGEN: Record<Lang, string> = {
  es: `Logo de Chipiate y el lema «${INTERNET.lema.es}»: agentes de IA para tu negocio, aprobados desde WhatsApp`,
  en: `Chipiate logo and the tagline “${INTERNET.lema.en}”: AI agents for your business, approved from WhatsApp`,
};
const imagen = (lang: Lang) => ({ url: `/images/og/chipiate-${lang}.jpg`, width: 1200, height: 630, alt: ALT_IMAGEN[lang] });

/** El sitio, para que el buscador lo nombre «Chipiate» en los resultados. */
const sitioWeb = {
  "@type": "WebSite",
  "@id": `${SITE}/#website`,
  url: `${SITE}/`,
  name: "Chipiate",
  inLanguage: ["es", "en"],
  publisher: { "@id": organizacion["@id"] },
};

/** Inicio › rubro, en el idioma de la página. */
const migas = (lang: Lang, rubro: Rubro) => ({
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: lang === "es" ? "Inicio" : "Home", item: `${SITE}${RUTA[lang]}/` },
    { "@type": "ListItem", position: 2, name: rubro.nombre[lang], item: `${SITE}${RUTA[lang]}/${rubro.slug}/` },
  ],
});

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
  /* Con la promo cerrada, la página muestra el precio de lista: el schema también. */
  const promo = promoVigente();
  const t = T[lang];
  const ruta = `${SITE}${RUTA[lang]}${rubro ? `/${rubro.slug}/` : "/"}`;
  const preguntas: Pregunta[] = rubro ? [...rubro.faq, ...FAQ] : FAQ;
  return {
    "@context": "https://schema.org",
    "@graph": [
      organizacion,
      sitioWeb,
      ...(rubro ? [migas(lang, rubro)] : []),
      {
        "@type": "Service",
        name: rubro ? rubro.titulo[lang] : t.seoTitulo.replace(/ \| Chipiate$/, ""),
        serviceType: lang === "es" ? "Agentes de IA y equipo creativo" : "AI agents and creative team",
        description: rubro ? rubro.subtitulo[lang] : t.seoDescripcion,
        url: ruta,
        inLanguage: lang,
        provider: { "@id": organizacion["@id"] },
        offers: PLANES.map((p) => ({
          "@type": "Offer",
          name: `${p.nombre[lang]} · ${p.segmento[lang]}`,
          description: p.texto[lang],
          price: promo ? p.mes : p.lista,
          priceCurrency: "USD",
          // El precio de la promo de fundadores vale hasta su fecha de cierre.
          ...(promo ? { priceValidUntil: PROMO.hasta.slice(0, 10) } : {}),
          priceSpecification: {
            "@type": "UnitPriceSpecification",
            price: promo ? p.mes : p.lista,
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
