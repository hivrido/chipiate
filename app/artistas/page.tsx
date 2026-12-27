import type { Metadata } from "next";
import Link from "next/link";
import { BotonAvisame } from "../components/play/Avisame";
import Marco from "../components/play/Marco";
import Poster from "../components/play/Poster";
import { meta } from "../lib/meta";
import { datos, obrasDe, oficio, type Artista } from "../lib/publico";

export const generateMetadata = (): Promise<Metadata> => meta({ titulo: "Artistas | Chipiate", texto: "Quienes escriben, dirigen y actúan las historias de Chipiate, con todo lo que hicieron.", ruta: "/artistas/" });

/* Cada persona va una sola vez, en el primer grupo que le corresponde, y
   primero quienes más obras hicieron. Con foto, tarjeta grande; sin foto, una
   ficha compacta: repetir los mismos afiches no decía quién es quién. */
const GRUPOS: [string, (deptos: string[]) => boolean][] = [
  ["Dirección y guion", (l) => l.includes("direccion") || l.includes("creacion")],
  ["Elenco", (l) => l.includes("elenco")],
  ["Equipo", () => true],
];
type Fila = { a: Artista; obras: string[]; que: string; deptos: string[] };
function Tarjeta({ a, obras, que }: Fila) {
  return a.foto ? (
    <Link href={`/artistas/${a.slug}/`} className="ar">
      <Poster src={a.foto} sizes="(max-width: 600px) 92vw, 420px" className="ar-foto" />
      <span className="ar-datos"><span className="hp-kicker">{que}</span><h3>{a.nombre}</h3><span className="ar-obras">{obras.join(", ")}</span></span>
    </Link>
  ) : (
    <Link href={`/artistas/${a.slug}/`} className="ar-ficha"><span className="hp-kicker">{que}</span><h3>{a.nombre}</h3><span className="ar-obras">{obras.join(", ")}</span></Link>
  );
}
export default async function Page() {
  const d = await datos();
  const filas: Fila[] = d.artistas.map((a) => { const l = obrasDe(d, a.slug); return { a, obras: l.map((o) => o.obra.title), que: oficio(d, a), deptos: l.flatMap((o) => o.creditos.map((c) => c.departamento)) }; }).sort((x, y) => y.obras.length - x.obras.length);
  const grupos = GRUPOS.map(([t]) => ({ t, l: filas.filter((f) => GRUPOS.find(([, va]) => va(f.deptos))![0] === t) })).filter((g) => g.l.length);
  return (
    <Marco>
      <div className="pg">
        <header className="pg-cabeza"><h1 className="pg-titulo">Quiénes las hacen</h1><p className="pg-bajada">Las personas que escriben, dirigen y actúan estas historias, con todo lo que hicieron.</p></header>
        {grupos.map(({ t, l }) => { const con = l.filter((f) => f.a.foto), sin = l.filter((f) => !f.a.foto); return (
          <section key={t} className="ar-grupo" aria-label={t}>
            <h2 className="pg-h2">{t}</h2>
            {con.length > 0 && <div className="ar-grilla">{con.map((f) => <Tarjeta key={f.a.slug} {...f} />)}</div>}
            {sin.length > 0 && <div className="ar-fichas">{sin.map((f) => <Tarjeta key={f.a.slug} {...f} />)}</div>}
          </section>
        ); })}
        {!filas.length && <div className="pg-vacio"><p>Los perfiles se están cargando. El elenco y el equipo de cada obra ya figuran en su ficha.</p><BotonAvisame className="hp-btn is-gold">Avisame cuando estén</BotonAvisame></div>}
      </div>
    </Marco>
  );
}
