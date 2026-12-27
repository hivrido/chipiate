"use client";

/**
 * Lo que mueve un `<video>`: pide la dirección firmada, la conecta (con hls.js,
 * o directo donde el navegador ya sabe) y cuenta en qué anda. Quién puede ver
 * qué lo decide el panel en cada pedido; acá no hay nada que saltarse.
 */

import { useCallback, useEffect, useRef, useState } from "react";
import type Hls from "hls.js";
import { enviar } from "./enviar";

export type Modo = "vertical" | "horizontal";
export type Fuente = { tipo: "hls" | "youtube" | "vimeo"; url: string; vence: number | null; subtitulos: string | null };
export type Motivo = "todavia" | "entrar" | "plan" | "pantallas" | "proveedor" | "red";
export type Respuesta = { puede: true; fuente: Fuente; formato: Modo } | { puede: false; motivo: Motivo; tope?: number; mensaje?: string };
type Pedido = { obra: string; temporada: number | null; episodio: number | null; formato: Modo };

/** Un código al azar por navegador: con eso se cuentan las pantallas de un plan. No dice quién es. */
function aparato(): string {
  const nuevo = () => Array.from(crypto.getRandomValues(new Uint8Array(12)), (n) => n.toString(16).padStart(2, "0")).join("");
  try { const k = "chi:aparato", a = localStorage.getItem(k) ?? nuevo(); localStorage.setItem(k, a); return a; } catch { return nuevo(); }
}
const guardados = new Map<string, { r: Respuesta; hasta: number }>();
/** La dirección de un video. Se recuerda diez minutos, para que el próximo episodio arranque ya. */
export async function pedirVideo(p: Pedido, fresco = false): Promise<Respuesta> {
  const k = JSON.stringify(p), g = guardados.get(k);
  if (!fresco && g && g.hasta > Date.now()) return g.r;
  const r = await enviar<Respuesta>("ver", { ...p, aparato: aparato() });
  if (r.puede) guardados.set(k, { r, hasta: Date.now() + 600_000 }); else guardados.delete(k);
  return r;
}

type Estado = { va: boolean; espera: boolean; /** Ya mostró imagen. */ vio: boolean; tiempo: number; largo: number; cargado: number; calidades: number[]; calidad: number; frase: string; /** El navegador no dejó arrancar con sonido. */ callado: boolean };
const CERO: Estado = { va: false, espera: true, vio: false, tiempo: 0, largo: 0, cargado: 0, calidades: [], calidad: -1, frase: "", callado: false };

export function useVideo(ref: React.RefObject<HTMLVideoElement | null>, fuente: Fuente | null, o: { desde: number; alTerminar: () => void; alCaer: () => void }) {
  const url = fuente?.tipo === "hls" ? fuente.url : "", subtitulos = fuente?.subtitulos ?? null, [e, setE] = useState<Estado & { url: string }>({ ...CERO, url: "" }), hls = useRef<Hls | null>(null), al = useRef(o);
  useEffect(() => { al.current = o; });

  useEffect(() => {
    const v = ref.current;
    if (!v || !url) return;
    let vivo = true, h: Hls | null = null, golpes = 0;
    const fin = new AbortController(), pon = (x: Partial<Estado>) => { if (vivo) setE((y) => ({ ...(y.url === url ? y : CERO), ...x, url })); };
    const en = (que: string, f: () => void) => v.addEventListener(que, f, { signal: fin.signal }), caer = () => { if (vivo) al.current.alCaer(); };
    const andar = async () => {
      try { await v.play(); } catch (x) {
        /* Sin un toque previo el navegador no deja sonar: arranca callado y se ofrece el sonido. */
        if ((x as DOMException).name !== "NotAllowedError" || v.muted || !vivo) return;
        v.muted = true; pon({ callado: true }); await v.play().catch(() => pon({ espera: false }));
      }
    };
    en("play", () => pon({ va: true })); en("pause", () => pon({ va: false })); en("waiting", () => pon({ espera: true })); en("playing", () => pon({ va: true, espera: false, vio: true }));
    en("timeupdate", () => pon({ tiempo: v.currentTime })); en("seeking", () => pon({ tiempo: v.currentTime })); en("durationchange", () => pon({ largo: Number.isFinite(v.duration) ? v.duration : 0 }));
    en("progress", () => pon({ cargado: v.buffered.length ? v.buffered.end(v.buffered.length - 1) : 0 })); en("volumechange", () => { if (!v.muted) pon({ callado: false }); }); en("ended", () => al.current.alTerminar());

    if (subtitulos && new URL(subtitulos, location.href).origin !== location.origin) v.crossOrigin = "anonymous";
    const pista = subtitulos ? v.appendChild(Object.assign(document.createElement("track"), { kind: "subtitles", srclang: "es", label: "Español", src: subtitulos })) : null;
    /* Los textos los dibuja la página: así van donde no tapan nada y se ven igual en todos lados. */
    if (pista) { pista.track.mode = "hidden"; pista.track.oncuechange = () => pon({ frase: [...(pista.track.activeCues ?? [])].map((c) => (c as VTTCue).text.replace(/<[^>]+>/g, "")).join("\n") }); }

    const desde = al.current.desde;
    import("hls.js/light").then(({ default: H }) => {
      if (!vivo) return;
      if (H.isSupported()) {
        h = hls.current = new H({ startPosition: desde || -1, capLevelToPlayerSize: true, maxBufferLength: 20, backBufferLength: 15 });
        h.on(H.Events.MANIFEST_PARSED, (_, d) => { pon({ calidades: d.levels.map((l) => Math.min(l.width, l.height)) }); void andar(); });
        h.on(H.Events.ERROR, (_, d) => { if (!d.fatal) return; if (d.type === H.ErrorTypes.MEDIA_ERROR && golpes++ < 2) h?.recoverMediaError(); else caer(); });
        h.loadSource(url); h.attachMedia(v);
      } else {
        en("error", caer); en("loadedmetadata", () => { if (desde) v.currentTime = desde; });
        v.src = url; void andar();
      }
    }, caer);
    return () => { vivo = false; fin.abort(); h?.destroy(); hls.current = null; pista?.remove(); v.pause(); v.removeAttribute("src"); v.load(); };
  }, [ref, url, subtitulos]);

  const alternar = useCallback(() => { const v = ref.current; if (!v?.currentSrc) return; if (v.paused) void v.play().catch(() => {}); else v.pause(); }, [ref]);
  const mover = useCallback((s: number) => { const v = ref.current; if (v?.duration) v.currentTime = Math.min(Math.max(0, s), v.duration - 0.05); }, [ref]);
  const elegirCalidad = useCallback((n: number) => { if (!hls.current) return; hls.current.nextLevel = n; setE((y) => ({ ...y, calidad: n })); }, []);
  return { ...(e.url === url && url ? e : CERO), alternar, mover, elegirCalidad };
}
export type Video = ReturnType<typeof useVideo>;
