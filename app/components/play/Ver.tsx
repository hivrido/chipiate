"use client";

/**
 * La sala: donde se mira una obra disponible. En vertical se desliza de un
 * episodio al siguiente; en horizontal es una pantalla de cine. Una obra con
 * los dos formatos se cambia sin perder el episodio ni el segundo.
 */

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import Avisame, { BotonAvisame } from "./Avisame";
import Poster from "./Poster";
import { anotarVisto, clavePaso, leerVisto, terminado, useMyList, useVisto, type Visto } from "./library";
import { pedirVideo, useVideo, type Modo, type Respuesta, type Video } from "./useVideo";
import { minSeg } from "../../lib/formato";

export type Paso = { t: number | null; e: number | null; titulo: string; segundos?: number | null; gratis: boolean };
export type Obra = { id: string; title: string; href: string; poster?: string; vertical?: string; synopsis?: string; formato?: Modo | "ambos"; color: string };
type Props = { obra: Obra; pasos: Paso[]; /** Con su plan se ve entera. */ libre: boolean; planes: boolean; pedido: { t?: number; e?: number; s?: number; f?: Modo } };

const useMontado = () => useSyncExternalStore(() => () => {}, () => true, () => false);
function useMedia(q: string) {
  return useSyncExternalStore((o) => { const m = matchMedia(q); m.addEventListener("change", o); return () => m.removeEventListener("change", o); }, () => matchMedia(q).matches, () => false);
}
const quieto = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

const DIBUJO: Record<string, React.ReactNode> = {
  volver: <path d="M15 5l-7 7 7 7" />, cerrar: <path d="M18 6L6 18M6 6l12 12" />, arriba: <path d="M6 15l6-6 6 6" />, abajo: <path d="M6 9l6 6 6-6" />,
  va: <path d="M7 5h3.4v14H7zM13.6 5H17v14h-3.4z" fill="currentColor" stroke="none" />, ver: <path d="M8 5v14l11-7z" fill="currentColor" stroke="none" />,
  lista: <path d="M4 6h16M4 12h16M4 18h10" />, mas: <path d="M12 5v14M5 12h14" />, listo: <path d="M5 12.5l4.5 4.5L19 7.5" />, compartir: <path d="M14 4l7 7-7 7M21 11H10a7 7 0 00-7 7v2" />,
  frases: <><rect x="3" y="5" width="18" height="14" rx="3" /><path d="M7 11h4M7 15h7M14 11h3" /></>, suena: <><path d="M11 5L6 9H2.5v6H6l5 4z" fill="currentColor" /><path d="M15.5 8.5a5 5 0 010 7M18.6 5.4a9.3 9.3 0 010 13.2" /></>, mudo: <><path d="M11 5L6 9H2.5v6H6l5 4z" fill="currentColor" /><path d="M22 9l-6 6M16 9l6 6" /></>,
  candado: <><rect x="5" y="11" width="14" height="9" rx="2.4" /><path d="M8 11V8a4 4 0 018 0v3" /></>, calidad: <><path d="M4 7h9M17 7h3M4 17h3M11 17h9" /><circle cx="15" cy="7" r="2" /><circle cx="9" cy="17" r="2" /></>, todo: <path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5" />,
  atras: <><path d="M4 12a8 8 0 108-8H7" /><path d="M10 1L7 4l3 3" /></>, adelante: <><path d="M20 12a8 8 0 11-8-8h5" /><path d="M14 1l3 3-3 3" /></>, sigue: <path d="M6 5v14l9-7zM18 5v14" />,
  vertical: <rect x="7" y="3" width="10" height="18" rx="2.4" />, horizontal: <rect x="3" y="7" width="18" height="10" rx="2.4" />,
};
const Ico = ({ de, t = 20 }: { de: string; t?: number }) => <svg width={t} height={t} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{DIBUJO[de]}</svg>;

/** Por dónde se empieza: lo que pide el enlace, lo último que se miró o el principio. */
function arranque(pasos: Paso[], pide: Props["pedido"], visto?: Visto): number {
  const n = pide.e ? pasos.findIndex((p) => p.e === pide.e && (p.t ?? 1) === (pide.t ?? 1)) : -1, u = visto ? pasos.findIndex((p) => clavePaso(p) === visto.ultimo) : -1;
  if (n >= 0) return n;
  if (u < 0) return 0;
  return terminado(visto!.en[visto!.ultimo]) ? (u + 1) % pasos.length : u;
}

type Refs = { vRef: React.RefObject<HTMLVideoElement | null>; salaRef: React.RefObject<HTMLDivElement | null> };
function useSala({ obra, pasos, libre, planes, pedido }: Props, { vRef, salaRef }: Refs) {
  const abre = useCallback((p: Paso) => libre || p.gratis, [libre]), cerrado = pasos.findIndex((p) => !abre(p)), hasta = cerrado < 0 ? pasos.length : cerrado; // la última parada: el cierre, o donde hace falta un plan
  const [modo, setModo] = useState<Modo>(() => pedido.f ?? (obra.formato === "ambos" ? (matchMedia("(orientation: portrait)").matches ? "vertical" : "horizontal") : (obra.formato ?? "horizontal")));
  const [i, setI] = useState(() => Math.min(arranque(pasos, pedido, leerVisto(obra.id)), hasta)), [vez, setVez] = useState(0), [res, setRes] = useState<{ k: string; r: Respuesta; desde: number } | null>(null);
  const [lista, setLista] = useState(false), [frases, setFrases] = useState(true), [mudo, setMudo] = useState(false), [aviso, setAviso] = useState("");
  const paso = pasos[i] as Paso | undefined, proximo = pasos[i + 1] as Paso | undefined, clave = `${modo}/${i}/${vez}`, actual = res?.k === clave ? res : null, r = actual?.r ?? null;
  const salto = useRef({ k: clave, s: pedido.s }), caidas = useRef(0), { has, toggle } = useMyList();

  const pedir = useCallback((p: Paso, fresco = false) => pedirVideo({ obra: obra.id, temporada: p.t, episodio: p.e, formato: modo }, fresco), [obra.id, modo]);
  const ir = useCallback((n: number) => { caidas.current = 0; setVez(0); setI(Math.max(0, Math.min(n, hasta))); }, [hasta]);
  const anotar = useCallback(() => { const x = vRef.current; if (paso && x && x.duration > 0 && x.currentTime > 1) anotarVisto(obra.id, paso, x.currentTime, x.duration, i, pasos.length); }, [obra.id, paso, i, pasos.length, vRef]);

  /* Cada parada pide su dirección. Retoma donde quedó, salvo que ya la haya terminado. */
  useEffect(() => {
    if (!paso) return;
    let vivo = true;
    const g = leerVisto(obra.id)?.en[clavePaso(paso)], desde = (salto.current.k === clave ? salto.current.s : undefined) ?? (g && !terminado(g) && g[0] > 3 ? g[0] : 0), poner = (x: Respuesta) => { if (vivo) setRes({ k: clave, r: x, desde }); };
    pedir(paso, vez > 0).then(poner, (e: Error) => poner({ puede: false, motivo: "red", mensaje: e.message }));
    return () => { vivo = false; };
  }, [obra.id, paso, clave, vez, pedir]);
  const video = useVideo(vRef, r?.puede ? r.fuente : null, {
    desde: actual?.desde ?? 0,
    alTerminar: () => { anotar(); ir(i + 1); },
    /* Una caída puede ser una dirección vencida: se pide otra y se sigue desde ahí. A la segunda, se dice. */
    alCaer: () => { if (caidas.current++) return setRes({ k: clave, r: { puede: false, motivo: "proveedor" }, desde: 0 }); salto.current = { k: `${modo}/${i}/${vez + 1}`, s: vRef.current?.currentTime }; setVez(vez + 1); },
  });

  useEffect(() => { if (!video.va) return; const t = setInterval(anotar, 4000); return () => { clearInterval(t); anotar(); }; }, [video.va, anotar]);
  useEffect(() => { addEventListener("pagehide", anotar); return () => removeEventListener("pagehide", anotar); }, [anotar]);
  /* Mientras se mira, el panel sabe que esta pantalla sigue en uso. */
  useEffect(() => {
    if (!video.va || !paso || paso.gratis) return;
    const t = setInterval(() => { pedir(paso, true).then((x) => { if (x.puede) return; vRef.current?.pause(); setRes({ k: clave, r: x, desde: vRef.current?.currentTime ?? 0 }); }).catch(() => {}); }, 120_000);
    return () => clearInterval(t);
  }, [video.va, paso, pedir, clave, vRef]);
  useEffect(() => { if (video.vio && proximo && abre(proximo)) pedir(proximo).catch(() => {}); }, [video.vio, proximo, abre, pedir]);

  const donde = useCallback((s?: number) => { const q = new URLSearchParams(); if (paso?.e) { q.set("t", String(paso.t ?? 1)); q.set("e", String(paso.e)); } if (s) q.set("s", String(s)); if (obra.formato === "ambos") q.set("f", modo); return `${location.pathname}${q.size ? `?${q}` : ""}`; }, [paso, modo, obra.formato]);
  useEffect(() => history.replaceState(history.state, "", donde()), [donde]);
  const reloj = useRef<ReturnType<typeof setTimeout>>(undefined), decir = useCallback((t: string) => { clearTimeout(reloj.current); setAviso(t); reloj.current = setTimeout(() => setAviso(""), 2600); }, []);
  const compartir = useCallback(async () => {
    const s = Math.floor(vRef.current?.currentTime ?? 0), url = location.origin + donde(s);
    if (navigator.share && matchMedia("(pointer: coarse)").matches) { try { await navigator.share({ title: obra.title, text: `Mirá este momento de ${obra.title}`, url }); } catch { /* cancelado */ } return; }
    try { await navigator.clipboard.writeText(url); decir(s ? `Enlace copiado: arranca en ${minSeg(s)}` : "Enlace copiado"); } catch { decir("No se pudo copiar el enlace"); }
  }, [donde, decir, obra.title, vRef]);
  const alternarMudo = useCallback(() => { const x = vRef.current; if (x) x.muted = !x.muted; }, [vRef]);
  const cambiarModo = useCallback((m: Modo) => { if (m === modo) return; salto.current = { k: `${m}/${i}/0`, s: vRef.current?.currentTime }; caidas.current = 0; anotar(); setVez(0); setModo(m); }, [modo, i, anotar, vRef]);
  const pantallaCompleta = useCallback(() => {
    const d = salaRef.current, x = vRef.current as (HTMLVideoElement & { webkitEnterFullscreen?: () => void }) | null;
    if (document.fullscreenElement) void document.exitFullscreen();
    else if (d?.requestFullscreen) d.requestFullscreen().then(() => (screen.orientation as ScreenOrientation & { lock?: (o: string) => Promise<void> })?.lock?.("landscape")).catch(() => {});
    else x?.webkitEnterFullscreen?.(); // iPhone: solo el video
  }, [vRef, salaRef]);

  /* En la pantalla bloqueada y en los auriculares también se sabe qué se mira. */
  useEffect(() => {
    if (!("mediaSession" in navigator) || !paso) return;
    const m = navigator.mediaSession, arte = obra.poster ?? obra.vertical;
    m.metadata = new MediaMetadata({ title: paso.e ? `E${paso.e} · ${paso.titulo}` : obra.title, artist: obra.title, album: "Chipiate", artwork: arte ? [{ src: arte }] : [] });
    m.setActionHandler("nexttrack", i < hasta ? () => ir(i + 1) : null); m.setActionHandler("previoustrack", i > 0 ? () => ir(i - 1) : null);
    return () => { m.metadata = null; m.setActionHandler("nexttrack", null); m.setActionHandler("previoustrack", null); };
  }, [paso, obra, i, hasta, ir]);

  const { alternar, mover } = video;
  useEffect(() => {
    const f = (e: KeyboardEvent) => {
      const en = e.target as HTMLElement, x = vRef.current, barra = en.matches("input[type=range]");
      if (e.ctrlKey || e.metaKey || e.altKey || en.closest("dialog, input:not([type=range]), textarea, select")) return;
      const corre = (s: number) => () => mover((x?.currentTime ?? 0) + s), sube = (n: number) => () => { if (!x) return; x.muted = false; x.volume = Math.min(1, Math.max(0, x.volume + n)); };
      const hace: Record<string, (() => void) | false | undefined> = {
        k: alternar, " ": !en.closest("button, a, summary") && alternar, m: alternarMudo, c: () => setFrases((y) => !y), n: () => ir(i + 1), Escape: lista && (() => setLista(false)),
        ArrowLeft: !barra && corre(-10), ArrowRight: !barra && corre(10), PageDown: () => ir(i + 1), PageUp: () => ir(i - 1),
        ...(modo === "vertical" ? { ArrowDown: !barra && (() => ir(i + 1)), ArrowUp: !barra && (() => ir(i - 1)) } : { f: pantallaCompleta, ArrowUp: !barra && sube(0.1), ArrowDown: !barra && sube(-0.1) }),
      }, h = hace[e.key.length === 1 ? e.key.toLowerCase() : e.key];
      if (h) { e.preventDefault(); h(); }
    };
    addEventListener("keydown", f);
    return () => removeEventListener("keydown", f);
  }, [i, ir, modo, lista, alternar, mover, alternarMudo, pantallaCompleta, vRef]);

  return {
    obra, pasos, i, hasta, paso, proximo, abre, modo, r, video, planes, lista, frases, mudo, aviso, ir, setLista, compartir, alternarMudo, cambiarModo, pantallaCompleta, conCierre: cerrado < 0,
    guardada: has(obra.id), guardar: () => toggle(obra.id), alternarFrases: () => setFrases((y) => !y), alOir: () => setMudo(!!vRef.current?.muted), reintentar: () => { caidas.current = 0; setVez(vez + 1); },
  };
}
type Sala = ReturnType<typeof useSala>;

/* ── PIEZAS ── */

function Barra({ x }: { x: Video }) {
  const l = x.largo || 1;
  return <input type="range" className="ve-barra" min={0} max={l} step={0.1} value={Math.min(x.tiempo, l)} onChange={(e) => x.mover(Number(e.target.value))} aria-label="Posición del video" aria-valuetext={`${minSeg(x.tiempo)} de ${minSeg(x.largo)}`} style={{ "--va": `${(x.tiempo / l) * 100}%`, "--hay": `${(x.cargado / l) * 100}%` } as React.CSSProperties} />;
}
/** El video y, encima, toda la superficie como botón de pausa. */
function Pantalla({ s, vRef, alTocar }: { s: Sala; vRef: Refs["vRef"]; alTocar?: (e: React.MouseEvent<HTMLButtonElement>) => void }) {
  const f = s.r?.puede ? s.r.fuente : null;
  return (
    <>
      <video ref={vRef} playsInline onVolumeChange={s.alOir} aria-label={s.paso?.titulo} />
      {f?.tipo === "hls" && <button type="button" className="ve-toque" onClick={alTocar ?? s.video.alternar} aria-label={s.video.va ? "Pausar" : "Reproducir"}>{!s.video.va && !s.video.espera && <span className="ve-pausa"><Ico de="ver" t={40} /></span>}</button>}
      {f && f.tipo !== "hls" && <iframe className="ve-externo" title={s.paso?.titulo} src={f.tipo === "youtube" ? `https://www.youtube-nocookie.com/embed/${f.url}?autoplay=1&playsinline=1&rel=0` : `https://player.vimeo.com/video/${f.url}?autoplay=1&dnt=1`} allow="autoplay; fullscreen; picture-in-picture" allowFullScreen />}
      {(!s.r || (f?.tipo === "hls" && s.video.espera)) && s.paso && <span className="ve-gira" role="status"><span className="hp-sr">Cargando el video</span></span>}
    </>
  );
}
function Arte({ obra, numero, callada }: { obra: Obra; numero?: number | null; /** Encima va un mensaje: el nombre no se escribe. */ callada?: boolean }) {
  const a = obra.vertical ?? obra.poster;
  return <div className="ve-arte" aria-hidden="true">{a ? <Poster src={a} sizes="(min-width: 960px) 60vh, 178vh" /> : !callada && <span>{obra.title}</span>}{!!numero && <b>{numero}</b>}</div>;
}
function Formato({ s }: { s: Sala }) {
  if (s.obra.formato !== "ambos") return null;
  return <div className="ve-formato" role="group" aria-label="Formato">{(["vertical", "horizontal"] as const).map((m) => <button key={m} type="button" aria-pressed={s.modo === m} aria-label={m === "vertical" ? "Vertical" : "Horizontal"} onClick={() => s.cambiarModo(m)}><Ico de={m} t={18} /><span>{m === "vertical" ? "Vertical" : "Horizontal"}</span></button>)}</div>;
}
const Volver = ({ s }: { s: Sala }) => <Link href={`${s.obra.href}/`} className="hp-icon-btn is-lg" aria-label={`Volver a la ficha de ${s.obra.title}`}><Ico de="volver" /></Link>;

/** Por qué no se puede ver, y qué hacer. */
function Corte({ s }: { s: Sala }) {
  if (!s.r || s.r.puede) return null;
  const { motivo, tope, mensaje } = s.r, g = s.pasos.filter((p) => p.gratis).length, pago = motivo === "entrar" || motivo === "plan";
  const [titulo, texto] = {
    entrar: g ? ["Seguí la historia", `Los primeros ${g} episodios son para todos. Del ${g + 1} en adelante, para miembros.`] : ["Para miembros", "Esta obra se ve con un plan."],
    plan: g ? ["Seguí la historia", `Los primeros ${g} episodios son para todos. Del ${g + 1} en adelante, tu plan no los incluye.`] : ["Para miembros", "Tu plan de hoy no incluye esta obra."],
    pantallas: ["Ya estás mirando en otra pantalla", `Tu plan permite ${tope ?? 1} a la vez. Cerrá el video en la otra y probá de nuevo en tres minutos.`],
    todavia: ["Todavía no salió", "Este video no está cargado. Te avisamos cuando se pueda ver."],
    proveedor: ["El video no pudo arrancar", "Es de nuestro lado, no de tu conexión. Probá de nuevo en un momento."],
    red: ["No pudimos cargarlo", mensaje ?? "Revisá tu conexión y probá de nuevo."],
  }[motivo];
  return (
    <div className="ve-corte" role="alert">
      {pago && <span className="ve-corte-ico"><Ico de="candado" t={26} /></span>}
      <h2>{titulo}</h2>
      <p>{texto}</p>
      <div className="ve-corte-hace">
        {pago && (s.planes ? <Link href="/planes/" prefetch={false} className="hp-btn is-gold">Ver los planes</Link> : <BotonAvisame obra={s.obra.id} titulo={s.obra.title} className="hp-btn is-gold">Avisame cuando abran</BotonAvisame>)}
        {motivo === "entrar" && <Link href="/mi-espacio/" prefetch={false} className="hp-btn is-ghost">Ya soy miembro</Link>}
        {motivo === "todavia" && <BotonAvisame obra={s.obra.id} titulo={s.obra.title} className="hp-btn is-gold" />}
        {["pantallas", "proveedor", "red"].includes(motivo) && <button type="button" className="hp-btn is-gold" onClick={s.reintentar}>Probar de nuevo</button>}
      </div>
    </div>
  );
}
function Cierre({ s }: { s: Sala }) {
  return (
    <div className="ve-corte">
      <h2>Hasta acá, por ahora</h2>
      <p>{s.pasos.length > 1 ? `Viste los ${s.pasos.length} episodios de ${s.obra.title}.` : `Eso fue ${s.obra.title}.`}<br />¿Te avisamos de lo que viene?</p>
      <div className="ve-corte-hace">
        <BotonAvisame obra={s.obra.id} titulo={s.obra.title} className="hp-btn is-gold" />
        <button type="button" className="hp-btn is-ghost" onClick={() => s.ir(0)}>Verla de nuevo</button>
      </div>
    </div>
  );
}
function Lista({ s, fija }: { s: Sala; fija: boolean }) {
  const visto = useVisto(s.obra.id), abierta = fija || s.lista, temporadas = new Set(s.pasos.map((p) => p.t)).size > 1;
  if (s.pasos.length < 2) return null;
  return (
    <>
      {!fija && s.lista && <button type="button" className="ve-velo" aria-label="Cerrar la lista" tabIndex={-1} onClick={() => s.setLista(false)} />}
      <aside className={`ve-lista${abierta ? " is-abierta" : ""}${fija ? " is-fija" : ""}${s.pasos.length > 24 ? " is-muchos" : ""}`} inert={!abierta} aria-label="Lista de episodios">
        <header>
          <h2>Episodios</h2>
          {fija ? <span className="ve-flechas"><button type="button" className="hp-icon-btn" onClick={() => s.ir(s.i - 1)} disabled={s.i === 0} aria-label="Episodio anterior"><Ico de="arriba" t={17} /></button><button type="button" className="hp-icon-btn" onClick={() => s.ir(s.i + 1)} disabled={s.i >= s.hasta} aria-label="Episodio siguiente"><Ico de="abajo" t={17} /></button></span>
            : <button type="button" className="hp-icon-btn" onClick={() => s.setLista(false)} aria-label="Cerrar"><Ico de="cerrar" t={15} /></button>}
        </header>
        <ol>
          {s.pasos.map((p, n) => {
            const g = visto?.en[clavePaso(p)], ya = terminado(g), abre = s.abre(p);
            return (
              <li key={clavePaso(p)}>
                <button type="button" className={`ve-fila${n === s.i ? " is-on" : ""}${abre ? "" : " is-cerrada"}`} aria-current={n === s.i || undefined} onClick={() => { s.ir(n); s.setLista(false); }}>
                  <b>{p.e}</b>
                  <span>{p.titulo}<small>{[temporadas && `Temporada ${p.t}`, p.segundos && minSeg(p.segundos), ya ? "Visto" : !abre ? "Para miembros" : p.gratis ? "Gratis" : null].filter(Boolean).join(" · ")}</small></span>
                  {!abre ? <Ico de="candado" t={16} /> : n === s.i && s.video.va ? <span className="ve-late" aria-hidden="true"><i /><i /><i /></span> : ya ? <Ico de="listo" t={16} /> : null}
                  {g && !ya && <em style={{ width: `${(g[0] / g[1]) * 100}%` }} aria-hidden="true" />}
                </button>
              </li>
            );
          })}
        </ol>
      </aside>
    </>
  );
}

/* ── VERTICAL ── Un cuadro por episodio y un solo video, que se muda al que está a la vista. */
function Vertical({ s, vRef, ancho }: { s: Sala; vRef: Refs["vRef"]; ancho: boolean }) {
  const { i, ir, paso, video, obra } = s, rollo = useRef<HTMLDivElement>(null), cual = useRef(-1), reloj = useRef<ReturnType<typeof setTimeout>>(undefined);
  useLayoutEffect(() => {
    const c = rollo.current!, lejos = Math.abs(c.scrollTop - i * c.clientHeight), primera = cual.current < 0;
    cual.current = i;
    if (lejos > 1) c.scrollTo({ top: i * c.clientHeight, behavior: primera || lejos > c.clientHeight * 1.2 || quieto() ? "instant" : "smooth" });
  }, [i]);
  /* Si cambia el alto (la barra del navegador, girar el teléfono) el episodio sigue en su lugar. */
  useEffect(() => { const c = rollo.current!, o = new ResizeObserver(() => c.scrollTo({ top: cual.current * c.clientHeight, behavior: "instant" })); o.observe(c); return () => { o.disconnect(); clearTimeout(reloj.current); }; }, []);
  const alDeslizar = () => { clearTimeout(reloj.current); reloj.current = setTimeout(() => { const c = rollo.current; if (!c) return; const n = Math.round(c.scrollTop / c.clientHeight); if (n !== cual.current) ir(n); }, 110); };
  const cuadros = s.pasos.slice(0, s.hasta + 1), corta = !!s.r && !s.r.puede;
  return (
    <>
      <div className="ve-lado">
        <Volver s={s} />
        <div>
          <p className="ve-titulo">{obra.title}</p>
          {paso?.e && <p className="ve-lado-ep"><b>Episodio {paso.e}</b> de {s.pasos.length}</p>}
          {obra.synopsis && <p className="ve-lado-texto">{obra.synopsis}</p>}
          <Formato s={s} />
        </div>
      </div>
      <div className="ve-escena">
        <div ref={rollo} className="ve-rollo" onScroll={alDeslizar} tabIndex={0} role="region" aria-label={`Episodios de ${obra.title}`}>
          {cuadros.map((p, n) => <section key={clavePaso(p)} className="ve-cuadro" aria-label={p.e ? `Episodio ${p.e}: ${p.titulo}` : obra.title} aria-hidden={n !== i || undefined}><Arte obra={obra} numero={p.e} callada={!s.abre(p) || (n === i && corta)} /></section>)}
          {s.conCierre && <section className="ve-cuadro" inert={!!paso}><Arte obra={obra} callada /><Cierre s={s} /></section>}
          <div className={`ve-video${video.vio ? " is-vio" : ""}`} style={{ top: `${i * 100}%` }} hidden={!paso || corta}><Pantalla s={s} vRef={vRef} /></div>
        </div>
        <div className="ve-arriba"><Volver s={s} /><Formato s={s} /></div>
        {corta && <Corte s={s} />}
        {paso && (
          <>
            {!corta && video.callado && <button type="button" className="hp-btn is-gold is-sm ve-oir" onClick={s.alternarMudo}><Ico de="mudo" t={16} />Tocá para escuchar</button>}
            <div className="ve-rail">
              {s.pasos.length > 1 && !ancho && <button type="button" onClick={() => s.setLista(true)} aria-expanded={s.lista}><Ico de="lista" />Episodios</button>}
              <button type="button" onClick={s.guardar} aria-pressed={s.guardada}><Ico de={s.guardada ? "listo" : "mas"} />Mi lista</button>
              <button type="button" onClick={s.compartir}><Ico de="compartir" />Compartir</button>
              {!corta && s.r?.puede && s.r.fuente.subtitulos && <button type="button" onClick={s.alternarFrases} aria-pressed={s.frases}><Ico de="frases" />Subtítulos</button>}
              {!corta && <button type="button" onClick={s.alternarMudo} aria-pressed={!s.mudo}><Ico de={s.mudo ? "mudo" : "suena"} />Sonido</button>}
            </div>
            <div className="ve-pie">
              {s.frases && video.frase && !corta && <p className="ve-frase"><span>{video.frase}</span></p>}
              <p className="ve-obra">{obra.title}</p>
              {paso.e && <p className="ve-ep" key={i}><b>E{paso.e}</b> {paso.titulo}</p>}
              {!corta && <Barra x={video} />}
            </div>
          </>
        )}
      </div>
    </>
  );
}

/* ── HORIZONTAL ── Los controles se van solos mientras corre y vuelven con el mouse, el teclado o un toque. */
function Cine({ s, vRef }: { s: Sala; vRef: Refs["vRef"] }) {
  const { video, paso, obra, proximo, i } = s, [activo, setActivo] = useState(true), [vuelta, setVuelta] = useState(0), ultimo = useRef(0), dedo = useRef(false);
  useEffect(() => { if (!activo) return; const t = setTimeout(() => setActivo(false), 2800); return () => clearTimeout(t); }, [activo, vuelta]);
  useEffect(() => { const f = () => { setActivo(true); setVuelta((n) => n + 1); }; addEventListener("keydown", f); return () => removeEventListener("keydown", f); }, []);
  const despertar = () => { const ya = performance.now(); if (activo && ya - ultimo.current < 400) return; ultimo.current = ya; setActivo(true); setVuelta((n) => n + 1); };
  const corta = !!s.r && !s.r.puede, propio = s.r?.puede && s.r.fuente.tipo === "hls", seVe = activo || !video.va || s.lista, falta = video.largo - video.tiempo;
  const tocar = () => { if (!dedo.current) return video.alternar(); if (!video.va) { video.alternar(); return despertar(); } if (seVe) setActivo(false); else despertar(); };
  return (
    <div className={`ve-cine${seVe ? "" : " is-sola"}`} onPointerMove={(e) => { if (e.pointerType === "mouse") despertar(); }} onPointerDown={(e) => { dedo.current = e.pointerType === "touch"; }} onFocus={despertar}>
      {!video.vio && <Arte obra={obra} callada={corta || !paso} />}
      <div className={`ve-video${video.vio ? " is-vio" : ""}`} hidden={!paso || corta} onDoubleClick={() => { if (!dedo.current) s.pantallaCompleta(); }}><Pantalla s={s} vRef={vRef} alTocar={tocar} /></div>
      {!paso && <Cierre s={s} />}
      <Corte s={s} />
      {s.frases && video.frase && propio && <p className="ve-frase"><span>{video.frase}</span></p>}
      <div className="ve-arriba">
        <Volver s={s} />
        <p className="ve-que"><b>{obra.title}</b>{paso?.e && <span>E{paso.e} · {paso.titulo}</span>}</p>
        <Formato s={s} />
      </div>
      {propio && paso && (
        <>
          {video.callado && <button type="button" className="hp-btn is-gold is-sm ve-oir" onClick={s.alternarMudo}><Ico de="mudo" t={16} />Tocá para escuchar</button>}
          {proximo && falta < 8 && video.largo > 20 && s.abre(proximo) && (
            <button type="button" className="ve-sigue" onClick={() => s.ir(i + 1)}><small>Sigue en {Math.max(1, Math.ceil(falta))}</small><b>E{proximo.e} · {proximo.titulo}</b><i style={{ width: `${Math.min(100, (1 - falta / 8) * 100)}%` }} /></button>
          )}
          <div className="ve-abajo">
            <div className="ve-tiempo"><time>{minSeg(video.tiempo)}</time><Barra x={video} /><time>{minSeg(video.largo)}</time></div>
            <div className="ve-botones">
              <button type="button" onClick={video.alternar} aria-label={video.va ? "Pausar" : "Reproducir"}><Ico de={video.va ? "va" : "ver"} t={24} /></button>
              <button type="button" onClick={() => video.mover(video.tiempo - 10)} aria-label="Diez segundos atrás"><Ico de="atras" /></button>
              <button type="button" onClick={() => video.mover(video.tiempo + 10)} aria-label="Diez segundos adelante"><Ico de="adelante" /></button>
              {proximo && <button type="button" onClick={() => s.ir(i + 1)} aria-label="Episodio siguiente"><Ico de="sigue" /></button>}
              <button type="button" onClick={s.alternarMudo} aria-pressed={!s.mudo} aria-label="Sonido"><Ico de={s.mudo ? "mudo" : "suena"} /></button>
              <span className="ve-aire" />
              {s.pasos.length > 1 && <button type="button" onClick={() => s.setLista(true)} aria-expanded={s.lista} aria-label="Episodios"><Ico de="lista" /><span>Episodios</span></button>}
              <button type="button" onClick={s.compartir} aria-label="Compartir este momento"><Ico de="compartir" /></button>
              {s.r?.puede && s.r.fuente.subtitulos && <button type="button" onClick={s.alternarFrases} aria-pressed={s.frases} aria-label="Subtítulos"><Ico de="frases" /></button>}
              {video.calidades.length > 1 && (
                <>
                  <button type="button" className="ve-abre-calidad" popoverTarget="calidad" aria-label="Calidad"><Ico de="calidad" /></button>
                  <div id="calidad" popover="auto" className="ve-calidad" role="radiogroup" aria-label="Calidad">
                    {[-1, ...video.calidades.map((_, n) => video.calidades.length - 1 - n)].map((n) => <button key={n} type="button" role="radio" aria-checked={video.calidad === n} onClick={(e) => { video.elegirCalidad(n); e.currentTarget.closest<HTMLElement>("[popover]")?.hidePopover(); }}>{n < 0 ? "Automática" : `${video.calidades[n]}p`}</button>)}
                  </div>
                </>
              )}
              <button type="button" onClick={s.pantallaCompleta} aria-label="Pantalla completa"><Ico de="todo" /></button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function LaSala(p: Props) {
  const vRef = useRef<HTMLVideoElement>(null), salaRef = useRef<HTMLDivElement>(null), s = useSala(p, { vRef, salaRef }), ancho = useMedia("(min-width: 960px)");
  return (
    <div ref={salaRef} className={`ve-sala is-${s.modo}`}>
      <h1 className="hp-sr">{s.obra.title}</h1>
      {s.modo === "vertical" ? <Vertical s={s} vRef={vRef} ancho={ancho} /> : <Cine s={s} vRef={vRef} />}
      <Lista s={s} fija={s.modo === "vertical" && ancho} />
      <p className="ve-aviso" role="status">{s.aviso}</p>
      <Avisame />
    </div>
  );
}
/* Por dónde iba cada uno lo sabe su navegador: hasta tenerlo, la sala espera a oscuras. */
export default function Ver(p: Props) {
  const montado = useMontado(), clave = useMemo(() => JSON.stringify(p.pasos.map(clavePaso)), [p.pasos]);
  const fondo = p.obra.vertical ?? p.obra.poster;
  return (
    <>
      <div className="ve-ambiente" style={fondo ? { backgroundImage: `url('${fondo}')` } : undefined} aria-hidden="true" />
      {montado ? <LaSala key={`${p.obra.id}/${clave}`} {...p} /> : <span className="ve-gira" />}
    </>
  );
}
