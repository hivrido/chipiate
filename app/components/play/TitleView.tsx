"use client";

/**
 * Ficha de una obra: el reproductor fijo a la izquierda y todo lo demás a la
 * derecha —cabecera, sinopsis, episodios, videos, elenco, créditos—, así se
 * puede recorrer la ficha sin perder el video de vista. En pantallas angostas
 * se apila. Elegir un video lo carga en el reproductor y lo arranca.
 */

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Adentro from "./Adentro";
import { BotonAvisame } from "./Avisame";
import CinePlayer from "./CinePlayer";
import EventoCard from "./EventoCard";
import Persona, { type Quien } from "./Persona";
import PosterCard, { Badges, ListIcon, accentOf } from "./PosterCard";
import Poster, { SinAfiche, posterAt } from "./Poster";
import Row from "./Row";
import { FinTransicion } from "./transicion";
import { contar } from "./enviar";
import { terminado, useMyList, useVisto, type Visto } from "./library";
import { CaraPlay, RotuloTrailer } from "../ui/BotonPlay";
import { DEPARTAMENTOS, GRUPO_GRACIAS, esGratis, esProxima, type Credito, type Entry, type Ficha, type Gracias, type Trailer } from "../../lib/catalog";
import { PENDIENTE } from "../../lib/etiquetas";
import { fecha, minSeg } from "../../lib/formato";
import type { Contenido, Evento } from "../../lib/publico";

const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"];
const pad = (n: number) => String(n).padStart(2, "0");
const miniatura = (v: Trailer) => (v.fuente === "vimeo" ? undefined : /^[\w-]{11}$/.test(v.id) ? `https://i.ytimg.com/vi/${v.id}/hqdefault.jpg` : undefined);
const fondo = (src?: string) => (src ? { backgroundImage: `url('${src}')` } : undefined);

/** Una persona una sola vez, con todo lo que hizo. Primero el elenco. */
function gente(t: Entry, fotos: Record<string, string | null>): Quien[] {
  const todos = new Map<string, Quien & { roles: string[] }>();
  for (const c of [...t.creditos].sort((a, b) => Number(b.departamento === "elenco") - Number(a.departamento === "elenco"))) {
    const q = todos.get(c.nombre) ?? { nombre: c.nombre, rol: "", slug: c.artista, foto: c.artista ? fotos[c.artista] : null, roles: [] }, rol = c.personaje ?? c.rol;
    if (!q.roles.includes(rol)) q.roles.push(rol);
    todos.set(c.nombre, q);
  }
  return [...todos.values()].map(({ roles, ...q }) => ({ ...q, rol: roles.join(" · ") }));
}

/* Los créditos como al final de una película: cada departamento con sus roles
   y, después, los agradecimientos. */
function Creditos({ creditos, gracias }: { creditos: Credito[]; gracias: Gracias[] }) {
  const deptos = Object.entries(DEPARTAMENTOS).map(([k, t]) => ({ t, de: creditos.filter((c) => c.departamento === k) })).filter((d) => d.de.length);
  const grupos = [...new Set(Object.values(GRUPO_GRACIAS))].map((t) => ({ t, de: gracias.filter((g) => GRUPO_GRACIAS[g.clase] === t) })).filter((g) => g.de.length);
  if (!deptos.length && !grupos.length) return null;
  return (
    <details className="cr" id="creditos">
      <summary className="cr-abre"><span className="tv-h2">Créditos completos <span>{pad(creditos.length)}</span></span><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg></summary>
      <div className="cr-rollo">
        {deptos.map((d) => (
          <section key={d.t}>
            <h3>{d.t}</h3>
            <dl>{d.de.map((c, i) => <div key={i}><dt>{c.departamento === "elenco" ? c.personaje ?? c.rol : c.rol}</dt><dd>{c.artista ? <Link href={`/artistas/${c.artista}/`}>{c.nombre}</Link> : c.nombre}</dd></div>)}</dl>
          </section>
        ))}
        {grupos.map((g) => (
          <section key={g.t}>
            <h3>{g.t}</h3>
            <ul>{g.de.map((x, i) => <li key={i}>{x.enlace ? <a href={x.enlace} target="_blank" rel="noopener noreferrer">{x.nombre}</a> : x.nombre}{x.detalle && <small>{x.detalle}</small>}</li>)}</ul>
          </section>
        ))}
      </div>
    </details>
  );
}

/* Los episodios, por temporada. Se abren cuando la obra está disponible. */
function Episodios({ t, visto }: { t: Entry; visto?: Visto }) {
  const [n, setN] = useState(t.temporadas[0]?.numero), temporada = t.temporadas.find((x) => x.numero === n);
  if (!temporada?.episodios.length) return null;
  return (
    <div>
      {t.temporadas.length > 1 && <div className="tv-temporadas" role="group" aria-label="Temporada">{t.temporadas.map((x) => <button key={x.numero} type="button" className={`hp-chip${x.numero === n ? " is-active" : ""}`} aria-pressed={x.numero === n} onClick={() => setN(x.numero)}>Temporada {x.numero}</button>)}</div>}
      <Row title="Episodios" note={pad(temporada.episodios.length)}>
        {temporada.episodios.map((e) => {
          const g = visto?.en[`${temporada.numero}-${e.numero}`], dentro = (
            <>
              <span className="tv-ep-thumb" style={fondo(t.poster && posterAt(t.poster, 640))}>
                {!t.poster && <b aria-hidden="true">{e.numero}</b>}
                <span className="tv-ep-num">E{pad(e.numero)}</span>
                {g && <i style={{ width: terminado(g) ? "100%" : `${(g[0] / g[1]) * 100}%` }} />}
                {esGratis(t, temporada.numero, e.numero) && <span className="hp-badges"><span className="hp-badge is-gold">Gratis</span></span>}
                {t.estado === "disponible" && <span className="tv-ep-play" aria-hidden="true"><svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z" /></svg></span>}
              </span>
              <span className="tv-ep-title">{e.titulo}</span>
              <span className="tv-ep-desc">{[e.segundos && minSeg(e.segundos), terminado(g) && "Visto", e.sinopsis ?? (e.estreno ? `Se estrena el ${fecha(e.estreno)}` : null)].filter(Boolean).join(" · ")}</span>
            </>
          );
          return t.estado === "disponible" ? <Link key={e.numero} href={`/ver/${t.id}/?t=${temporada.numero}&e=${e.numero}`} className="tv-ep" draggable={false}>{dentro}</Link> : <div key={e.numero} className="tv-ep">{dentro}</div>;
        })}
      </Row>
    </div>
  );
}

function Share({ title }: { title: string }) {
  const [copied, setCopied] = useState(false);
  const share = async () => {
    const url = window.location.href.split("#")[0];
    if (navigator.share) {
      try { await navigator.share({ title: `${title} en Chipiate`, url }); } catch { /* cancelado */ }
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch { /* sin portapapeles */ }
  };
  return (
    <button type="button" className="hp-icon-btn is-lg" onClick={share} aria-label={copied ? "Link copiado" : "Compartir"}>
      {copied ? (
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
      ) : (
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M14 4l7 7-7 7M21 11H10a7 7 0 00-7 7v2" /></svg>
      )}
    </button>
  );
}

/* Vimeo trae sus propios controles: la portada nuestra y, al tocar, su reproductor. */
function Vimeo({ v, title, poster, arranca, alArrancar }: { v: Trailer; title: string; poster?: string; arranca: boolean; alArrancar: () => void }) {
  const [on, setOn] = useState(arranca);
  return (
    <div className="cp">
      {on ? <iframe className="cp-vimeo" src={`https://player.vimeo.com/video/${v.id}?autoplay=1&dnt=1`} title={title} allow="autoplay; fullscreen; picture-in-picture" allowFullScreen onLoad={alArrancar} /> : (
        <div className="cp-cover" style={fondo(poster)}><button type="button" className="play-btn" onClick={() => setOn(true)} aria-label={`Ver ${title}`}><CaraPlay /></button></div>
      )}
    </div>
  );
}

export type Universo = { nombre: string; items: Ficha[] };
export default function TitleView({ t, related, universos, eventos, contenidos, fotos }: { t: Entry; related: Ficha[]; universos: Universo[]; eventos: Evento[]; contenidos: Contenido[]; fotos: Record<string, string | null> }) {
  const { has, toggle } = useMyList();
  const saved = has(t.id), disponible = t.estado === "disponible", avance = useVisto(t.id), fin = t.temporadas.at(-1);
  const entera = !!avance && terminado(avance.en[avance.ultimo]) && (!fin || avance.ultimo === `${fin.numero}-${fin.episodios.at(-1)?.numero}`), verla = entera ? "Ver de nuevo" : avance ? "Seguir viendo" : "Ver ahora";
  const kind = t.type === "serie" ? "Serie" : "Película";
  const personas = gente(t, fotos);

  const [video, setVideo] = useState<Trailer | undefined>(t.trailers[0]);
  /* El primero espera al play; elegir algo de la lista ya es pedirlo. */
  const [autoStart, setAutoStart] = useState(false);
  const [take, setTake] = useState(0);
  useEffect(() => contar("visita", t.id), [t.id]);
  const visto = useCallback(() => contar("trailer", t.id), [t.id]);

  const play = (v: Trailer) => {
    setVideo(v);
    setAutoStart(true);
    setTake((n) => n + 1);
    if (window.matchMedia("(max-width: 1100px)").matches) {
      document.getElementById("reproductor")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const meta = [t.rotulo ?? (t.type === "serie" && t.seasons ? `Serie · ${t.seasons}` : kind), t.year, t.duration].filter(Boolean).join("  ·  ");
  const portada = t.poster && posterAt(t.poster, 960), nombre = video && `tráiler de ${t.title}${video.rotulo === "Tráiler" ? "" : ` (${video.rotulo.toLowerCase()})`}`, esPrimero = video?.id === t.trailers[0]?.id;
  const ficha: [string, string][] = [
    ["Año", t.year ?? PENDIENTE], ["Género", t.genre || PENDIENTE], ...(t.type === "pelicula" ? [["Duración", t.duration ?? PENDIENTE] as [string, string]] : []), ...t.datos,
    ...(t.formato ? [["Formato", { horizontal: "Horizontal 16:9", vertical: "Vertical 9:16", ambos: "Horizontal y vertical" }[t.formato]] as [string, string]] : []),
    ["Calificación", t.clasificacion ?? (t.advisory ? "+18" : PENDIENTE)], ["País · Idioma", `${t.pais ?? "Argentina"} · ${t.idioma ?? "Español"}`],
  ];

  return (
    <>
      <FinTransicion />
      {/* Atmósfera: el afiche, muy desenfocado, tiñe la parte alta de la página. */}
      {t.poster && <div className="tv-ambient" style={fondo(posterAt(t.poster, 640))} aria-hidden="true" />}

      <div className="tv-grid">
        {/* ── REPRODUCTOR ── */}
        <div className="tv-stage" id="reproductor">
          <div className={`tv-player${video?.vertical ? " is-vertical" : ""}`} id="trailer">
            {!video ? (
              <div className={`tv-player-empty${disponible ? "" : " is-quieta"}`} style={{ ...fondo(t.poster), ...accentOf(t) }}>
                {!t.poster && <SinAfiche titulo={t.title} />}
                {disponible ? <Link href={`/ver/${t.id}/`} className="play-btn" aria-label={`${verla} ${t.title}`}><CaraPlay texto={verla} /></Link> : <span className="hp-badges"><span className="hp-badge is-gold">Próximamente</span></span>}
              </div>
            ) : video.fuente === "enlace" ? (
              /* Con restricción de edad YouTube no deja embeberlo: el iframe
                 solo mostraría su aviso. Se muestra la portada y se abre allá. */
              <a href={video.url} target="_blank" rel="noopener noreferrer" className="tv-player-ext" onClick={visto} aria-label={`Ver ${nombre} en YouTube. Contenido +18: pide verificar la edad`} style={fondo(portada)}>
                {video.rotulo !== "Tráiler" && <RotuloTrailer texto={video.rotulo} />}
                <span className="play-btn"><CaraPlay /></span>
                <span className="tv-player-hint">Se abre en YouTube · Contenido +18, pide verificar la edad</span>
              </a>
            ) : video.fuente === "vimeo" ? (
              <Vimeo key={`${video.id}-${take}`} v={video} title={nombre!} poster={portada} arranca={autoStart} alArrancar={visto} />
            ) : (
              <CinePlayer
                key={`${video.id}-${take}`}
                ytId={video.id}
                title={nombre!}
                poster={esPrimero ? portada : undefined}
                zoom={video.zoom}
                hasta={video.hasta}
                label={video.rotulo}
                autoStart={autoStart}
                trackId={esPrimero ? t.id : undefined}
                alArrancar={visto}
                final={!disponible && <BotonAvisame obra={t.id} titulo={t.title} className="hp-btn is-primary cp-final">Avisame de las novedades</BotonAvisame>}
              />
            )}
          </div>
          {video && (
            <p className="tv-now">
              <span className="tv-now-bars" aria-hidden="true"><i /><i /><i /></span>
              {video.rotulo}
              {video.hasta && <b>Se muestra una parte, a modo de adelanto</b>}
            </p>
          )}
        </div>

        {/* ── FICHA ── */}
        <div className="tv-col">
          <section className="tv-card">
            {t.poster && <div className="tv-card-thumb" style={fondo(posterAt(t.poster, 640))} aria-hidden="true" />}
            <div className="tv-card-body">
              <h1 className="tv-title">{t.title}</h1>
              {t.eslogan && <p className="tv-eslogan">{t.eslogan}</p>}
              {t.genre && <p className="tv-meta">{t.genre}</p>}
              <p className="tv-meta is-strong">
                {meta}
                <Badges item={{ estado: t.estado, estreno: t.estreno, mayores: t.clasificacion === "+18" || !!t.advisory }} />
              </p>
            </div>
            <div className="tv-actions">
              {disponible ? <Link href={`/ver/${t.id}/`} className="play-btn" aria-label={`${verla} ${t.title}`}><CaraPlay texto={verla} /></Link>
                : video?.fuente === "enlace" ? <a className="play-btn" href={video.url} target="_blank" rel="noopener noreferrer" onClick={visto} aria-label={`Ver ${nombre} en YouTube`}><CaraPlay /></a>
                : video && <button type="button" className="play-btn" onClick={() => play(video)} aria-label={`Ver ${nombre}`}><CaraPlay /></button>}
              {!disponible && <BotonAvisame obra={t.id} titulo={t.title} className="hp-btn is-primary">Avisame</BotonAvisame>}
              <button
                type="button"
                className="hp-icon-btn is-lg"
                onClick={() => toggle(t.id)}
                aria-pressed={saved}
                aria-label={saved ? "Quitar de Mi lista" : "Agregar a Mi lista"}
              >
                <ListIcon saved={saved} />
              </button>
              <Share title={t.title} />
            </div>
          </section>

          {t.about || t.synopsis ? <p className="tv-about">{t.about ?? t.synopsis}</p> : <p className="tv-about is-falta"><b>Sinopsis</b> {PENDIENTE}</p>}
          {t.advisory && (
            <p className="tv-advisory"><strong>Advertencia de contenido.</strong> {t.advisory}</p>
          )}
          {eventos.length > 0 && <section className="tv-section"><h2 className="tv-h2">Vení a verla</h2><div className="ev-grid is-una">{eventos.map((e) => <EventoCard key={e.slug} e={e} />)}</div></section>}

          <Episodios t={t} visto={avance} />

          {/* ── RELATOS ── */}
          {t.relatos.length > 0 && (
            <section className="tv-section">
              <h2 className="tv-h2">Relatos <span>{pad(t.relatos.length)}</span></h2>
              <ol className="tp-chapters">
                {t.relatos.map((c, i) => (
                  <li key={c.title}>
                    <span className="tp-roman">{ROMAN[i]}</span>
                    <div>
                      <div className="tp-chapter-head">
                        <h3>{c.title}</h3>
                        <span>{c.theme}</span>
                      </div>
                      <p>{c.text}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </section>
          )}

          {/* ── TRÁILERS ── */}
          {t.trailers.length > 1 && (
            <Row title="Tráilers y adelantos" note={pad(t.trailers.length)}>
              {t.trailers.map((v, i) => (
                <button key={v.id} type="button" className={`tv-extra${video?.id === v.id ? " is-on" : ""}`} onClick={() => play(v)} aria-label={`Ver ${v.rotulo.toLowerCase()}`}>
                  <span className="tv-extra-thumb" style={fondo(i === 0 ? portada : miniatura(v) ?? portada)} />
                  <span className="tv-extra-label">{v.rotulo}</span>
                </button>
              ))}
            </Row>
          )}
          {t.fotos.length > 0 && <Row title="Fotos" note={pad(t.fotos.length)}>{t.fotos.map((f) => <span key={f} className="tv-foto"><Poster src={f} sizes="320px" /></span>)}</Row>}

          {/* ── ELENCO Y EQUIPO ── */}
          {personas.length > 0 && <Row title="Elenco y equipo" note={pad(personas.length)}>{personas.map((p) => <Persona key={p.nombre} {...p} />)}</Row>}
          <Creditos creditos={t.creditos} gracias={t.gracias} />

          {/* ── PREMIOS ── */}
          {t.premios.length > 0 && (
            <section className="tv-section">
              <h2 className="tv-h2">Premios y festivales <span>{pad(t.premios.length)}</span></h2>
              {t.premiosNota && <p className="tp-note">{t.premiosNota}</p>}
              <ul className="tp-awards">
                {t.premios.map((a, i) => (
                  <li key={i}>
                    <span className="tp-award-label">{a.label}</span>
                    <span className="tp-award-name">{a.name}</span>
                    <span className="tp-award-detail">{a.detail}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* ── FICHA TÉCNICA ── */}
          <section className="tv-section">
            <h2 className="tv-h2">Ficha técnica</h2>
            <dl className="tp-sheet">
              {ficha.map(([dt, dd]) => <div key={dt}><dt>{dt}</dt><dd className={dd === PENDIENTE ? "is-falta" : undefined}>{dd}</dd></div>)}
            </dl>
          </section>
        </div>
      </div>

      {/* ── MÁS PARA VER ── */}
      <div className="tv-more">
        <Adentro items={contenidos} />
        {universos.map((u) => <Row key={u.nombre} title={u.nombre} note="El mismo mundo">{u.items.map((r) => <PosterCard key={r.id} item={r} />)}</Row>)}
        {related.length > 0 && (
          <Row title={esProxima({ estado: t.estado, trailer: t.trailers[0] }) ? "Mientras tanto" : "Más para ver"}>
            {related.map((r) => (
              <PosterCard key={r.id} item={r} />
            ))}
          </Row>
        )}
      </div>
    </>
  );
}
