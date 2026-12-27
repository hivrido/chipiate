"use client";

/**
 * Slider de portada. Es lo primero que ve quien llega por el link de
 * un estreno, así que el arranque manda: el primer fondo lo precarga la
 * página, los demás se piden recién cuando les toca.
 *
 * En escritorio, con la página ya cargada, cada destacado con video corre su
 * tráiler en silencio detrás del contenido y se queda más tiempo en pantalla.
 * En teléfono, con ahorro de datos o con movimiento reducido no hay video:
 * queda el afiche.
 */

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { paraVer, verbo, type Ficha } from "../../lib/catalog";
import { useCatalogo } from "./Catalogo";
import { montarYouTube, type YTPlayer } from "./CinePlayer";
import { Badges, ListIcon } from "./PosterCard";
import Poster from "./Poster";
import { CaraPlay } from "../ui/BotonPlay";
import { useMyList } from "./library";

const SLIDE_MS = 8000;
const PREVIEW_MS = 24000;
const REVEAL_MS = 3500;

const hasPreview = (t: Ficha) => t.trailer?.fuente === "youtube" && !t.trailer.vertical;

function canPreview() {
  const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  return (
    document.readyState === "complete" &&
    matchMedia("(hover: hover) and (min-width: 1024px)").matches &&
    !matchMedia("(prefers-reduced-motion: reduce)").matches &&
    !conn?.saveData
  );
}

/** Tráiler mudo de fondo. Aparece recién cuando de verdad está corriendo. */
function HeroVideo({ ytId, zoom = 1, hasta }: { ytId: string; zoom?: number; hasta?: number }) {
  const mount = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(false);

  useEffect(() => {
    let player: YTPlayer | null = null;
    let dead = false;
    let reveal: ReturnType<typeof setTimeout> | undefined;
    const box = mount.current;
    if (!box) return;
    /* Si YouTube no carga, queda el afiche: el tráiler de fondo es un extra. */
    montarYouTube(box, {
      videoId: ytId,
      host: "https://www.youtube-nocookie.com",
      playerVars: {
        autoplay: 1, mute: 1, controls: 0, disablekb: 1, fs: 0, iv_load_policy: 3,
        modestbranding: 1, playsinline: 1, rel: 0, loop: 1, playlist: ytId,
        /* Los primeros segundos suelen ser placas y logos. */
        start: 6,
        ...(hasta && { end: hasta }),
      },
      events: {
        onReady: () => { player?.mute(); player?.playVideo(); },
        /* YouTube muestra sus propios controles los primeros segundos de
           reproducción, aunque se le pidan apagados. El video aparece
           recién cuando ya los escondió; hasta entonces queda el afiche. */
        onStateChange: (e) => {
          clearTimeout(reveal);
          if (e.data === 1) reveal = setTimeout(() => setOn(true), REVEAL_MS);
          else setOn(false);
        },
      },
    }).then((p) => { if (dead) p?.destroy(); else player = p; }, () => {});
    return () => {
      dead = true;
      clearTimeout(reveal);
      player?.destroy();
      box.replaceChildren();
    };
  }, [ytId, hasta]);

  return (
    /* inert además de aria-hidden: el iframe de YouTube es enfocable y, sin
       esto, el tabulador se metía en un video que nadie puede ver ni usar. */
    <div className={`hp-hero-video${on ? " is-on" : ""}`} aria-hidden="true" inert>
      <div ref={mount} className="hp-hero-video-frame" style={{ "--z": zoom } as React.CSSProperties} />
    </div>
  );
}

export default function Hero() {
  const { destacados } = useCatalogo();
  const [current, setCurrent] = useState(0);
  /* Qué fondos ya se pueden pintar: los slides ocultos igual descargan su
     imagen, así que cada uno entra cuando le toca. */
  const [painted, setPainted] = useState<number[]>([0]);
  const [preview, setPreview] = useState(false);
  /* Cuánto llevaba el slide cuando se le sumó el video: la barra arranca
     desde ahí en lugar de volver a cero. */
  const [offset, setOffset] = useState(0);
  /* Con el teclado adentro no pasa solo: se movería lo que se está leyendo. */
  const [quieto, setQuieto] = useState(false);
  const startRef = useRef(0);
  const currentRef = useRef(0);
  const { has, toggle } = useMyList();

  const total = preview ? PREVIEW_MS : SLIDE_MS;

  const show = useCallback((i: number) => {
    startRef.current = performance.now();
    currentRef.current = i;
    setCurrent(i);
    setPainted((p) => (p.includes(i) ? p : [...p, i]));
    setPreview(canPreview() && hasPreview(destacados[i]));
    setOffset(0);
  }, [destacados]);

  /* El primero: si la página termina de cargar mientras se lo mira, también
     suma su video. La barra sigue desde donde iba, no vuelve a cero. */
  useEffect(() => {
    startRef.current = performance.now();
    const onLoad = () => {
      if (!canPreview() || !destacados[0] || !hasPreview(destacados[0]) || currentRef.current !== 0) return;
      setOffset(performance.now() - startRef.current);
      setPreview(true);
    };
    if (document.readyState === "complete") onLoad();
    else window.addEventListener("load", onLoad, { once: true });
    return () => window.removeEventListener("load", onLoad);
  }, [destacados]);

  useEffect(() => {
    if (quieto || destacados.length < 2) return;
    const left = total - (performance.now() - startRef.current);
    const t = setTimeout(() => show((current + 1) % destacados.length), Math.max(left, 400));
    return () => clearTimeout(t);
  }, [current, total, show, quieto, destacados]);

  /* El siguiente fondo se precarga cuando la página ya terminó: antes
     competía con el que se está mirando. */
  useEffect(() => {
    const next = destacados[(current + 1) % destacados.length];
    const run = () => { if (next?.hero) new Image().src = next.hero.image; };
    if (document.readyState === "complete") {
      const t = setTimeout(run, 600);
      return () => clearTimeout(t);
    }
    window.addEventListener("load", run, { once: true });
    return () => window.removeEventListener("load", run);
  }, [current, destacados]);

  const f = destacados[current];
  if (!f) return null;
  const titled = !!f.hero?.titled;
  const saved = has(f.id);
  const meta = [
    f.type === "serie" ? f.seasons ?? "Serie" : f.rotulo ?? "Película",
    f.year,
    f.duration,
  ].filter(Boolean);

  return (
    <section className={`hp-hero${titled ? " is-titled" : ""}`} aria-roledescription="carrusel" aria-label="Destacados" onFocus={(e) => e.target.matches(":focus-visible") && setQuieto(true)} onBlur={() => setQuieto(false)}>
      <div className="hp-hero-stage">
        {destacados.map((item, i) => (
          <div key={item.id} className={`hp-hero-slide${i === current ? " is-active" : ""}`} aria-hidden={i !== current}>
            {/* Una imagen de verdad y no un fondo por CSS: así lleva `srcset`
                —el teléfono baja la variante de 960 px y no la de 1600— y el
                navegador la descubre al leer el HTML. Solo la primera va con
                prioridad; las demás se montan cuando les toca. */}
            {painted.includes(i) && (
              <Poster src={item.hero!.image} sizes="100vw" className="hp-hero-img" priority={i === 0} />
            )}
            {i === current && preview && item.trailer && <HeroVideo ytId={item.trailer.id} zoom={item.trailer.zoom} hasta={item.trailer.hasta} />}
          </div>
        ))}
        <div className="hp-hero-shade" />
      </div>

      <div className="hp-hero-content" key={f.id}>
        <p className="hp-kicker">
          <span className="hp-kicker-dot" />
          {f.genre}
        </p>
        {/* Si el afiche ya trae el título pintado, el texto no lo repite:
            queda para lectores de pantalla y buscadores. */}
        <h2 className={titled ? "hp-sr" : "hp-hero-title"}>{f.title}</h2>
        <p className="hp-hero-meta">
          {meta.join("  ·  ")}
          <Badges item={f} />
        </p>
        {f.synopsis && <p className="hp-hero-desc">{f.synopsis.replace(/\s*\+18\.?$/, "")}</p>}
        <div className="hp-hero-actions">
          <Link href={paraVer(f)} className="play-btn" aria-label={`${verbo(f)}${f.estado === "disponible" ? "" : " de"} ${f.title}`}>
            <CaraPlay texto={verbo(f)} />
          </Link>
          <Link href={f.href} className="hp-btn is-primary">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8h.01" /></svg>
            Más info
          </Link>
          <button
            type="button"
            className="hp-icon-btn is-lg"
            onClick={() => toggle(f.id)}
            aria-pressed={saved}
            aria-label={saved ? "Quitar de Mi lista" : "Agregar a Mi lista"}
          >
            <ListIcon saved={saved} />
          </button>
        </div>
      </div>

      {/* Sin Lumen: son líneas finas y la luz les dibujaba un recuadro encima. */}
      <div className="hp-hero-progress" role="tablist" aria-label="Elegir destacado" data-lumen="off">
        {destacados.map((item, i) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={i === current}
            aria-label={`${String(i + 1).padStart(2, "0")} ${item.title}`}
            className={`hp-hero-tick${i === current ? " is-active" : ""}${i < current ? " is-done" : ""}`}
            onClick={() => i !== current && show(i)}
          >
            <span className="hp-hero-tick-num">{String(i + 1).padStart(2, "0")}</span>
            <span className="hp-hero-tick-bar">
              {i === current && (
                <i
                  key={`${current}-${total}`}
                  style={{ animationDuration: `${total}ms`, animationDelay: `-${Math.round(offset)}ms`, animationPlayState: quieto ? "paused" : undefined }}
                />
              )}
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}
