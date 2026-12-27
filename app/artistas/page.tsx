import type { Metadata } from "next";
import Link from "next/link";
import { BotonAvisame } from "../components/play/Avisame";
import Marco from "../components/play/Marco";
import Poster from "../components/play/Poster";
import { meta } from "../lib/meta";
import { datos, obrasDe, oficio, porClaridad, type Artista, type Datos } from "../lib/publico";

export const generateMetadata = (): Promise<Metadata> => meta({ titulo: "Artistas | Chipiate", texto: "Quienes escriben, dirigen y actúan las historias de Chipiate, con todo lo que hicieron.", ruta: "/artistas/" });

/* Sin foto cargada va el afiche de una de sus obras, teñido. Se reparten para
   que no se repitan: elige primero quien tiene menos para elegir. */
function repartir(d: Datos): Map<string, string> {
  const usados = new Set<string>(), va = new Map<string, string>(), quedan = d.artistas.filter((a) => !a.foto).map((a) => ({ slug: a.slug, de: obrasDe(d, a.slug).flatMap((o) => o.obra.poster ?? []).reverse().sort(porClaridad) })).sort((a, b) => a.de.length - b.de.length);
  for (const { slug, de } of quedan) { const p = de.find((x) => !usados.has(x)) ?? de[0]; if (p) { usados.add(p); va.set(slug, p); } }
  return va;
}
function Tarjeta({ a, d, fondo }: { a: Artista; d: Datos; fondo?: string }) {
  const obras = obrasDe(d, a.slug);
  return (
    <Link href={`/artistas/${a.slug}/`} className="ar">
      {a.foto ? <Poster src={a.foto} sizes="(max-width: 600px) 92vw, 420px" className="ar-foto" /> : fondo && <Poster src={fondo} sizes="(max-width: 600px) 92vw, 640px" className="ar-foto is-obra" />}
      <span className="ar-datos"><span className="hp-kicker">{oficio(d, a)}</span><h2>{a.nombre}</h2><span className="ar-obras">{obras.map((o) => o.obra.title).join(", ")}</span></span>
    </Link>
  );
}
export default async function Page() {
  const d = await datos(), fondos = repartir(d);
  return (
    <Marco>
      <div className="pg">
        <header className="pg-cabeza"><h1 className="pg-titulo">Quiénes las hacen</h1><p className="pg-bajada">Las personas que escriben, dirigen y actúan estas historias, con todo lo que hicieron.</p></header>
        {d.artistas.length ? <div className="ar-grilla">{d.artistas.map((a) => <Tarjeta key={a.slug} a={a} d={d} fondo={fondos.get(a.slug)} />)}</div>
          : <div className="pg-vacio"><p>Los perfiles se están cargando. El elenco y el equipo de cada obra ya figuran en su ficha.</p><BotonAvisame className="hp-btn is-gold">Avisame cuando estén</BotonAvisame></div>}
      </div>
    </Marco>
  );
}
