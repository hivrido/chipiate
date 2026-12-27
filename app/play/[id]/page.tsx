import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Marco from "../../components/play/Marco";
import TitleView from "../../components/play/TitleView";
import { posterSrcSet } from "../../components/play/Poster";
import { BASE, directorsOf, relatedTo } from "../../lib/catalog";
import { meta } from "../../lib/meta";
import { datos } from "../../lib/publico";
import { JsonLd, SITE, duracionIso, migas } from "../../lib/schema";

/* La ficha de cada obra. Las que ya se conocen se generan en el build; una que
   se publique después desde el panel se arma la primera vez que alguien entra. */
export const generateStaticParams = () => BASE.map((t) => ({ id: t.id }));

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params, t = (await datos()).obras.find((o) => o.id === id);
  if (!t) return {};
  const chico = /elmonarco|cuchillo-paz/.test(t.poster ?? "");
  return meta({
    titulo: `${t.title} — ${t.type === "serie" ? "Serie" : "Película"} en Chipiate`, texto: t.synopsis, ruta: `${t.href}/`, tipo: t.type === "serie" ? "video.tv_show" : "video.movie", indexar: !!t.synopsis,
    imagen: t.poster ? { url: t.poster, alt: t.title, ...(posterSrcSet(t.poster) ? { width: chico ? 1280 : 1600, height: chico ? 720 : 900 } : {}) } : undefined,
  });
}

export default async function TitlePage({ params }: Props) {
  const { id } = await params, d = await datos(), t = d.obras.find((o) => o.id === id);
  if (!t) notFound();
  const elenco = t.creditos.filter((c) => c.departamento === "elenco"), dirige = directorsOf(t), v = t.trailers[0], url = `${SITE}${t.href}/`, about = t.about ?? t.synopsis;
  const universos = d.colecciones.filter((c) => c.clase === "universo" && t.colecciones.includes(c.slug)).map((c) => ({ nombre: c.nombre, items: d.fichas.filter((f) => f.id !== t.id && f.colecciones.includes(c.slug)) })).filter((u) => u.items.length);

  return (
    <Marco clase="tv" style={{ "--tp-accent": t.hero?.color ?? "#7C3AED" } as React.CSSProperties}>
      {/* Solo lo que la ficha tiene de verdad: sin duración confirmada no se
          declara, y el video va como tráiler únicamente si se ve acá. */}
      {t.synopsis && <JsonLd data={{ "@context": "https://schema.org", "@graph": [
        {
          "@type": t.type === "serie" ? "TVSeries" : "Movie", "@id": `${url}#obra`, name: t.title, description: about, genre: t.genre ? t.genre.split("·").map((g) => g.trim()) : undefined, inLanguage: "es-AR", countryOfOrigin: { "@type": "Country", name: t.pais ?? "Argentina" }, url,
          image: t.poster && new URL(t.poster, SITE).href, duration: t.type === "pelicula" ? duracionIso(t.duration) : undefined,
          director: dirige.length ? dirige.map((name) => ({ "@type": "Person", name })) : undefined, actor: elenco.length ? elenco.map((c) => ({ "@type": "Person", name: c.nombre })) : undefined,
          trailer: v?.fuente === "youtube" ? { "@type": "VideoObject", name: `${v.rotulo} de ${t.title}`, description: t.synopsis, thumbnailUrl: `https://i.ytimg.com/vi/${v.id}/hqdefault.jpg`, embedUrl: `https://www.youtube-nocookie.com/embed/${v.id}` } : undefined,
        },
        migas([["Chipiate", "/"], [t.type === "serie" ? "Series" : "Películas", "/"], [t.title, `${t.href}/`]]),
      ] }} />}
      <TitleView
        t={t} related={relatedTo(t, d.fichas)} universos={universos} contenidos={d.contenidos.filter((c) => c.obra === t.id)} fotos={Object.fromEntries(d.artistas.map((a) => [a.slug, a.foto]))}
        eventos={d.eventos.filter((e) => e.obra === t.id && e.estado === "publicado")}
      />
    </Marco>
  );
}
