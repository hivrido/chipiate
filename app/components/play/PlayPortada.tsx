import type { Metadata } from "next";
import PlayHome from "./PlayHome";
import { CATALOG, FEATURED } from "../../lib/catalog";
import { posterSrcSet } from "./Poster";
import { organizacion, sitioWeb, SITE } from "../../lib/schema";

/* La portada del catálogo, que es la raíz del dominio.

   La imagen es 1200x630 —la proporción 1,91:1 que piden Facebook, Instagram y
   LinkedIn— con el título al centro, para que sobreviva al recorte cuadrado
   de WhatsApp, y pesa menos de 300 KB, que es donde varios clientes se rinden
   y no la bajan. Las demás redes leen estas mismas etiquetas de Open Graph. */
const TITLE = "Chipiate PLAY — Series y películas argentinas";
const SHARE_DESCRIPTION =
  "Series y películas de habla hispana, con estrenos que se ven primero acá.";

export const playMetadata: Metadata = {
    title: TITLE,
    description:
      "Mirá series y películas argentinas en Chipiate PLAY: Okupas, Érase una vez en Virreyes, El rectángulo de Ángeles y estrenos que se ven primero acá.",
    applicationName: "Chipiate PLAY",
    category: "entertainment",
    alternates: { canonical: "/" },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
        "max-video-preview": -1,
      },
    },
    openGraph: {
      title: TITLE,
      description: SHARE_DESCRIPTION,
      url: `${SITE}/`,
      siteName: "Chipiate PLAY",
      images: [
        {
          url: "/images/share/chipiate-play.jpg",
          type: "image/jpeg",
          width: 1200,
          height: 630,
          alt: "Chipiate PLAY: series y películas argentinas",
        },
      ],
      locale: "es_AR",
      type: "website",
    },
    twitter: { card: "summary_large_image" },
};

/**
 * Schema.org del catálogo.
 *
 * Quedan afuera las fichas provisorias, que son noindex, y los puntajes: el
 * `rating` del catálogo es una nota de la casa, y declararla como
 * AggregateRating sería atribuirla a votos que no existen, algo que Google
 * sanciona como datos estructurados engañosos.
 */
function catalogJsonLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      organizacion,
      sitioWeb,
      {
        "@type": "ItemList",
        name: "Catálogo de Chipiate PLAY",
        url: `${SITE}/`,
        itemListElement: CATALOG.filter((t) => !t.isPlaceholder).map((t, i) => ({
          "@type": "ListItem",
          position: i + 1,
          item: {
            "@type": t.type === "serie" ? "TVSeries" : "Movie",
            name: t.title,
            description: t.synopsis,
            genre: t.genre || undefined,
            inLanguage: "es-AR",
            ...(t.href ? { url: `${SITE}${t.href}/` } : {}),
            ...(t.poster ? { image: `${SITE}${t.poster}` } : {}),
            ...(t.type === "serie" ? { numberOfSeasons: 1 } : {}),
          },
        })),
      },
    ],
  };
}

export default function PlayPortada() {
  return (
    <>
      {/* El fondo del primer slide es el elemento más grande de la pantalla
          inicial, y como lo pinta el CSS de un div que React monta después de
          hidratar, el navegador no lo descubre hasta tarde. Declarado acá se
          pide junto con el HTML. Solo el primero: los otros dos se cargan
          cuando el slider llega a ellos. */}
      <link
        rel="preload"
        as="image"
        href={FEATURED[0].hero!.image}
        imageSrcSet={posterSrcSet(FEATURED[0].hero!.image)}
        imageSizes="100vw"
        fetchPriority="high"
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(catalogJsonLd()).replace(/</g, "\\u003c") }}
      />
      <PlayHome />
    </>
  );
}
