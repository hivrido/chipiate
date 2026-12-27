import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Adentro from "../../components/play/Adentro";
import EventoCard from "../../components/play/EventoCard";
import Marco from "../../components/play/Marco";
import Poster, { SinAfiche } from "../../components/play/Poster";
import PosterPrincipal from "../../components/play/PosterPrincipal";
import { Badges } from "../../components/play/PosterCard";
import Reel from "../../components/play/Reel";
import Row from "../../components/play/Row";
import { DEPARTAMENTOS } from "../../lib/catalog";
import { PENDIENTE } from "../../lib/etiquetas";
import { meta } from "../../lib/meta";
import { RESULTADO, datos, obrasDe, oficio, porClaridad } from "../../lib/publico";
import { JsonLd, SITE, migas } from "../../lib/schema";

type Props = { params: Promise<{ slug: string }> };
const REDES = [["instagram", "Instagram", "https://www.instagram.com/"], ["tiktok", "TikTok", "https://www.tiktok.com/@"], ["youtube", "YouTube", "https://www.youtube.com/@"], ["imdb", "IMDb", "https://www.imdb.com/name/"], ["sitio", "Su sitio", "https://"], ["dalearte", "DaleArte", "https://dalearte.com/"]] as const;

export async function generateStaticParams() { return (await datos()).artistas.map((a) => ({ slug: a.slug })); }
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params, d = await datos(), a = d.artistas.find((x) => x.slug === slug);
  return a ? meta({ titulo: `${a.nombre} | Chipiate`, texto: a.bio?.slice(0, 160) ?? `${oficio(d, a)}. Todas sus obras en Chipiate.`, ruta: `/artistas/${slug}/`, tipo: "profile", imagen: a.foto ? { url: a.foto, alt: a.nombre } : undefined }) : {};
}

export default async function Page({ params }: Props) {
  const { slug } = await params, d = await datos(), a = d.artistas.find((x) => x.slug === slug);
  if (!a) notFound();
  const obras = obrasDe(d, slug).sort((x, y) => (y.obra.year ?? "").localeCompare(x.obra.year ?? "")), eventos = d.eventos.filter((e) => a.eventos.includes(e.slug)), contenidos = d.contenidos.filter((c) => c.artista === slug), fondo = obras.flatMap((o) => o.obra.poster ?? []).sort(porClaridad)[0];
  const redes = REDES.flatMap(([k, t, base]) => { const v = a[k]; return v ? [{ t, url: /^https?:\/\//.test(v) ? v : base + v.replace(/^@/, "") }] : []; });
  const areas = [...new Set(obras.flatMap((o) => o.creditos.map((c) => DEPARTAMENTOS[c.departamento] ?? c.rol)))];
  return (
    <Marco>
      <JsonLd data={{ "@context": "https://schema.org", "@graph": [
        { "@type": "Person", name: a.nombre, description: a.bio ?? undefined, image: a.foto ? new URL(a.foto, SITE).href : undefined, url: `${SITE}/artistas/${slug}/`, jobTitle: oficio(d, a) || undefined, sameAs: redes.length ? redes.map((r) => r.url) : undefined },
        migas([["Chipiate", "/"], ["Artistas", "/artistas/"], [a.nombre, `/artistas/${slug}/`]]),
      ] }} />
      <header className="ap">
        {a.foto ? <PosterPrincipal src={a.foto} sizes="(max-width: 860px) 100vw, 50vw" className="ap-foto" /> : fondo && <PosterPrincipal src={fondo} sizes="100vw" className="ap-foto is-obra" />}
        <div className="ap-datos">
          <span className="hp-kicker">{oficio(d, a)}</span>
          <h1>{a.nombre}</h1>
          {redes.length > 0 && <div className="ap-redes">{redes.map((r) => <a key={r.t} href={r.url} target="_blank" rel="noopener noreferrer me" className="hp-btn is-ghost is-sm">{r.t}</a>)}</div>}
        </div>
      </header>
      <div className="ap-hoja">
        <section><h2 className="ev-h2">Biografía</h2>{a.bio ? <p className="ap-bio">{a.bio}</p> : <p className="ap-bio is-falta">{PENDIENTE}</p>}</section>
        <dl className="ap-numeros"><div><dt>{obras.length === 1 ? "Obra" : "Obras"}</dt><dd>{obras.length}</dd></div><div><dt>Áreas</dt><dd className="is-texto">{areas.join(", ") || PENDIENTE}</dd></div></dl>
      </div>
      {a.reel && <section className="pg-bloque"><h2 className="pg-h2">Reel</h2><Reel url={a.reel} nombre={a.nombre} /></section>}
      <section className="pg-bloque">
        <h2 className="pg-h2">Todo lo que hizo</h2>
        <ol className="ap-obras">
          {obras.map(({ obra, creditos }) => (
            <li key={obra.id}>
              <Link href={`${obra.href}/`}>
                <span className="ap-anio">{obra.year ?? "s/f"}</span>
                <span className="ap-que"><b>{obra.title}</b><small>{creditos.map((c) => (c.personaje ? `${c.rol}: ${c.personaje}` : c.rol)).join(" · ")}</small></span>
                <span className="ap-estado"><Badges item={{ estado: obra.estado, estreno: obra.estreno, mayores: !!obra.advisory || obra.clasificacion === "+18" }} /></span>
                <span className="ap-arte" aria-hidden="true">{obra.poster ? <Poster src={obra.poster} sizes="260px" /> : <SinAfiche titulo={obra.title} />}</span>
              </Link>
            </li>
          ))}
        </ol>
      </section>
      {a.premios.length > 0 && <section className="pg-bloque"><h2 className="pg-h2">Premios</h2><ul className="ap-premios">{a.premios.map((p) => <li key={p.nombre + p.festival + p.anio}><b>{p.nombre}</b><span>{[RESULTADO[p.resultado] ?? p.resultado, p.festival, p.anio].filter(Boolean).join(", ")}</span></li>)}</ul></section>}
      <div className="ev-abajo">
        {a.galeria.length > 0 && <Row title="Galería">{a.galeria.map((f) => <span key={f} className="ap-galeria"><Poster src={f} sizes="360px" /></span>)}</Row>}
        {eventos.length > 0 && <section className="hp-shelf" aria-label="En persona"><header className="hp-shelf-head"><h2 className="hp-shelf-title">En persona</h2></header><div className="ev-grid">{eventos.map((e) => <EventoCard key={e.slug} e={e} />)}</div></section>}
        <Adentro items={contenidos} titulo="Contenido exclusivo" />
      </div>
    </Marco>
  );
}
