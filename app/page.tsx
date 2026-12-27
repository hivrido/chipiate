import type { Metadata, Viewport } from "next";
import Marco from "./components/play/Marco";
import PlayHome from "./components/play/PlayHome";
import { meta } from "./lib/meta";
import { datos, obrasDe, oficio } from "./lib/publico";
import { JsonLd, SITE, organizacion, sitioWeb } from "./lib/schema";

export const viewport: Viewport = { themeColor: "#0a0a0b" };
export const generateMetadata = (): Promise<Metadata> =>
  meta({ titulo: "Chipiate. Series y películas argentinas", texto: "Tráilers, elenco y próximos estrenos de series y películas hechas en Argentina, en horizontal y en vertical. Hacete la película.", ruta: "/" });

export default async function Page() {
  const d = await datos();
  /* Solo las obras con sinopsis: el resto no tiene nada que indexar todavía. */
  const lista = d.obras.filter((t) => t.synopsis).map((t, i) => ({
    "@type": "ListItem", position: i + 1,
    item: { "@type": t.type === "serie" ? "TVSeries" : "Movie", name: t.title, description: t.synopsis, genre: t.genre || undefined, url: `${SITE}${t.href}/`, image: t.poster && new URL(t.poster, SITE).href },
  }));
  return (
    <Marco>
      <JsonLd data={{ "@context": "https://schema.org", "@graph": [organizacion, sitioWeb, { "@type": "ItemList", name: "Catálogo de Chipiate", url: `${SITE}/`, itemListElement: lista }] }} />
      <PlayHome eventos={d.eventos.filter((e) => e.estado === "publicado").slice(0, 3)} artistas={d.artistas.map((a) => ({ a, n: obrasDe(d, a.slug).length })).sort((x, y) => y.n - x.n).slice(0, 18).map(({ a }) => a).map((a) => ({ slug: a.slug, nombre: a.nombre, foto: a.foto, rol: oficio(d, a) }))} contenidos={d.contenidos.slice(0, 8)} />
    </Marco>
  );
}
