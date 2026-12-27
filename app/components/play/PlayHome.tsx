"use client";

/**
 * Portada, la raíz del dominio. Es adonde llegan los links de los estrenos,
 * así que el arranque manda sobre cualquier otra consideración.
 *
 * Las fichas salen todas del catálogo (lib/catalog.ts y el panel). Acá no se
 * declara contenido: si un título tiene que cambiar de fila o de tipo, se
 * cambia allá.
 */

import Link from "next/link";
import Poster, { SinAfiche } from "./Poster";
import { CaraPlay } from "../ui/BotonPlay";
import { paraVer, verbo, type Ficha } from "../../lib/catalog";
import type { Contenido, Evento } from "../../lib/publico";
import { useCatalogo } from "./Catalogo";
import { BotonAvisame, abrirAvisame } from "./Avisame";
import EventoCard from "./EventoCard";
import Hero from "./Hero";
import Adentro from "./Adentro";
import Persona, { type Quien } from "./Persona";
import PosterCard, { Badges, accentOf, metaOf, tilt, untilt } from "./PosterCard";
import Row from "./Row";
import { openSearch } from "./SearchOverlay";
import { useHistory, useMyList } from "./library";
import { FinTransicion, useNavegarConTransicion } from "./transicion";

const dos = (n: number) => String(n).padStart(2, "0");

/* Filas que dependen de lo que hizo el visitante. En el servidor no existen,
   y aparecen solo si tienen algo que mostrar. */
function PersonalRows() {
  const { fichas } = useCatalogo();
  const history = useHistory();
  const { ids } = useMyList();
  const byId = (id: string) => fichas.find((t) => t.id === id);
  const watching = history.flatMap((p) => {
    const t = byId(p.id);
    return t ? [{ t, pct: p.pos / p.dur }] : [];
  });
  const listed = ids.map(byId).filter((t): t is Ficha => !!t);

  return (
    <>
      {watching.length > 0 && (
        <Row title="Seguir viendo" note="Continuá">
          {watching.map(({ t, pct }) => (
            <PosterCard key={t.id} item={t} progress={pct} />
          ))}
        </Row>
      )}
      {listed.length > 0 && (
        <Row title="Mi lista" note={dos(listed.length)}>
          {listed.map((t) => (
            <PosterCard key={t.id} item={t} />
          ))}
        </Row>
      )}
    </>
  );
}

/* Una obra en formato editorial: imagen grande, créditos y premios reales de
   la ficha. El rótulo dice qué se puede ver hoy. */
function Editorial({ t }: { t: Ficha }) {
  return (
    <section className="hp-editorial" aria-label={t.title}>
      <Link href={t.href} className="hp-editorial-media" tabIndex={-1} aria-hidden="true">
        {t.poster && <Poster src={t.poster} sizes="(max-width: 900px) 100vw, 60vw" className="hp-editorial-img" />}
      </Link>
      <div className="hp-editorial-copy">
        <p className="hp-kicker"><span className="hp-kicker-dot" />{{ trailer: "Tráiler", estreno: "Estreno", disponible: "Disponible", proximamente: "Próximamente" }[t.estado]} · {t.rotulo ?? "Película"}</p>
        <h2 className="hp-editorial-title">{t.title}</h2>
        {t.direccion.length > 0 && <p className="hp-editorial-by">Un film de {t.direccion.join(" y ")}</p>}
        {t.synopsis && <p className="hp-editorial-text">{t.synopsis.replace(/\s*\+18\.?$/, "")}</p>}
        {t.premios && (
          <ul className="hp-editorial-awards">
            {t.premios.map((a) => (
              <li key={a.label}>
                <span>{a.label}</span>
                {a.name}
              </li>
            ))}
          </ul>
        )}
        <div className="hp-hero-actions">
          {t.trailer && <Link href={paraVer(t)} className="play-btn" aria-label={`${verbo(t)}${t.estado === "disponible" ? "" : " de"} ${t.title}`}><CaraPlay texto={verbo(t)} /></Link>}
          <Link href={t.href} className="hp-btn is-primary">Ver ficha</Link>
        </div>
      </div>
    </section>
  );
}

function ComingSoon() {
  const { proximas } = useCatalogo();
  const navegar = useNavegarConTransicion();
  if (!proximas.length) return null;
  return (
    <section className="hp-shelf" id="proximamente" aria-label="Próximamente">
      <header className="hp-shelf-head">
        <h2 className="hp-shelf-title">Próximamente</h2>
        <span className="hp-shelf-note">{dos(proximas.length)} en camino</span>
      </header>
      <div className="hp-soon-grid">
        {proximas.map((t) => (
          <article key={t.id} className={`hp-soon${t.poster ? " has-poster" : ""}`}>
            <Link
              href={t.href}
              className="hp-soon-media"
              data-viaja
              style={accentOf(t)}
              onClick={navegar}
              onPointerMove={t.poster ? tilt : undefined}
              onPointerLeave={t.poster ? untilt : undefined}
            >
              <span className="hp-sr">{t.title}</span>
              {t.poster ? (
                <Poster src={t.poster} sizes="(max-width: 768px) 90vw, 420px" className="hp-card-img" />
              ) : (
                <SinAfiche titulo={t.title} />
              )}
              <Badges item={t} />
            </Link>
            <div className="hp-soon-body">
              <div>
                <h3 className="hp-soon-title">{t.title}</h3>
                <p className="hp-meta">{metaOf(t).join(" · ")}</p>
              </div>
              <BotonAvisame obra={t.id} titulo={t.title} />
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

/* Explorar por género: cada tarjeta abre el buscador con su corte elegido.
   El collage usa los afiches de lo que hay adentro. */
function Genres() {
  const { generos } = useCatalogo();
  return (
    <section className="hp-shelf" aria-label="Explorar por género">
      <header className="hp-shelf-head">
        <h2 className="hp-shelf-title">Explorar por género</h2>
      </header>
      <div className="hp-genres">
        {generos.map(({ f, items }) => (
          <button key={f.id} type="button" className="hp-genre" onClick={() => openSearch(f.id)}>
            <span className="hp-genre-label">{f.label}</span>
            <span className="hp-meta">{dos(items.length)} títulos</span>
            <span className="hp-genre-stack" aria-hidden="true">
              {items.filter((t) => t.poster).slice(0, 3).map((t) => (
                <span key={t.id} className="hp-genre-poster">
                  <Poster src={t.poster!} sizes="160px" className="hp-card-img" />
                </span>
              ))}
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}

/* Cinta bajo el hero: lo que hay en Chipiate, dicho de corrido. El juego se
   repite dos veces para llenar pantallas anchas, y la pista entera va
   duplicada para que el corrimiento de -50% reinicie sin salto. */
const TICKER = ["Series", "Películas", "Artistas", "Verticales", "Eventos", "Hacete la película"];

function Ticker() {
  const run = [...TICKER, ...TICKER];
  return (
    <div className="hp-ticker">
      <div className="hp-ticker-track">
        {[0, 1].map((copy) => (
          <ul key={copy} aria-hidden={copy === 1 || undefined} aria-label={copy === 0 ? "En Chipiate" : undefined}>
            {run.map((label, i) => (
              <li key={i} aria-hidden={i >= TICKER.length || undefined}>{label}</li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}

/* La invitación, sobre un muro con los afiches del catálogo: tres filas en
   perspectiva que se corren despacio, una para cada lado. */
function Sumate() {
  const { fichas, hay } = useCatalogo();
  const afiches = fichas.flatMap((t) => (t.poster ? [t.poster] : []));
  return (
    <section className="su" aria-labelledby="sumate">
      <div className="su-muro" aria-hidden="true">
        {[0, 3, 6].map((corre) => (
          <div key={corre} className="su-fila">
            {[...afiches.slice(corre), ...afiches.slice(0, corre), ...afiches.slice(corre), ...afiches.slice(0, corre)].map((src, i) => <span key={i}><Poster src={src} sizes="260px" /></span>)}
          </div>
        ))}
      </div>
      <div className="su-copy">
        <h2 id="sumate" className="su-titulo">Hacete la película</h2>
        <p>Sumate gratis y enterate primero de cada tráiler, cada estreno y cada función.</p>
        <div className="hp-hero-actions">
          <button type="button" className="hp-btn is-gold" onClick={() => abrirAvisame()} aria-haspopup="dialog">Quiero sumarme</button>
          {hay.planes && <Link href="/planes/" className="hp-btn is-ghost">Ver los planes</Link>}
        </div>
      </div>
    </section>
  );
}

export default function PlayHome({ eventos, artistas, contenidos }: { eventos: Evento[]; artistas: Quien[]; contenidos: Contenido[] }) {
  const { seleccion, series, editorial, peliculas, estantes } = useCatalogo();
  return (
    <>
      <FinTransicion />
      {/* El título del slider cambia solo: el h1 tiene que decir de qué es la
          página, no qué obra estaba en pantalla cuando pasó Google. */}
      <h1 className="hp-sr">Chipiate: series y películas argentinas</h1>
      <Hero />
      <Ticker />

      <div className="hp-main">
        <Row title="Selección Chipiate" note="Curaduría">
          {seleccion.map((t, i) => (
            <PosterCard key={t.id} item={t} rank={i + 1} />
          ))}
        </Row>

        <PersonalRows />

        {series.items.length > 0 && (
          <Row id="series" title="Series" note={series.vienen ? "Las que vienen" : dos(series.items.length)}>
            {series.items.map((t) => (
              <PosterCard key={t.id} item={t} />
            ))}
          </Row>
        )}

        {editorial && <Editorial t={editorial} />}

        <Row id="peliculas" title="Películas" note={dos(peliculas.length)}>
          {peliculas.map((t) => (
            <PosterCard key={t.id} item={t} />
          ))}
        </Row>

        {eventos.length > 0 && (
          <section className="hp-shelf" aria-label="Eventos">
            <header className="hp-shelf-head">
              <h2 className="hp-shelf-title">Vení a verla</h2>
              <Link href="/eventos/" className="hp-shelf-note is-link">Todos los eventos</Link>
            </header>
            <div className="ev-grid">{eventos.map((e) => <EventoCard key={e.slug} e={e} />)}</div>
          </section>
        )}

        {estantes.map((s) => (
          <Row key={s.id} title={s.title}>
            {s.items.map((t) => (
              <PosterCard key={t.id} item={t} />
            ))}
          </Row>
        ))}

        {artistas.length > 2 && (
          <Row title="Quiénes las hacen" note={<Link href="/artistas/">Todos los perfiles</Link>}>
            {artistas.map((a) => <Persona key={a.slug} {...a} />)}
          </Row>
        )}

        <Adentro items={contenidos} />
        <ComingSoon />
        <Genres />
      </div>
      <Sumate />
    </>
  );
}
