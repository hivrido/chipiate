"use client";

/**
 * Cómo habla el sitio con su servidor, y de dónde vino cada visita. El canal y
 * el código (el enlace propio de un influencer o de una campaña) se recuerdan
 * 30 días en el navegador y viajan con cada formulario. No hay cookies de
 * seguimiento ni datos de la persona.
 */

import { useCallback, useRef, useState } from "react";

const ORIGEN = "chi:origen", DIAS = 30 * 86_400_000;
type Origen = { canal: string; codigo?: string };
const CANALES = ["instagram", "tiktok", "youtube", "whatsapp", "anuncio", "influencer", "prensa", "evento", "referido"];
const POR_SITIO: [RegExp, string][] = [[/instagram|ig\.me/, "instagram"], [/tiktok/, "tiktok"], [/youtu/, "youtube"], [/whatsapp|wa\.me/, "whatsapp"]];

/** Se llama al entrar. El primer canal que trajo a la persona manda; un código nuevo lo reemplaza. */
export function anotarOrigen() {
  try {
    const q = new URLSearchParams(location.search), codigo = (q.get("c") ?? "").trim().slice(0, 40).toUpperCase(), fuente = (q.get("utm_source") ?? "").toLowerCase(), medio = (q.get("utm_medium") ?? "").toLowerCase(), de = document.referrer && new URL(document.referrer).host !== location.host ? new URL(document.referrer).host : "";
    const canal = CANALES.find((c) => c === fuente || c === medio) ?? (/cpc|ads|paid|anuncio/.test(medio) ? "anuncio" : undefined) ?? POR_SITIO.find(([re]) => re.test(fuente) || re.test(de))?.[1] ?? (codigo ? "influencer" : "");
    if (!codigo && (!canal || leerOrigen())) return;
    localStorage.setItem(ORIGEN, JSON.stringify({ canal: canal || "web", codigo: codigo || undefined, en: Date.now() }));
  } catch { /* sin almacenamiento o un referrer raro: cuenta como visita directa */ }
}
function leerOrigen(): Origen | null {
  try { const o = JSON.parse(localStorage.getItem(ORIGEN) ?? "null"); return o && Date.now() - o.en < DIAS ? { canal: o.canal, codigo: o.codigo } : null; } catch { return null; }
}

export async function enviar<T = Record<string, never>>(que: string, datos: object = {}): Promise<T> {
  let r: Response;
  try { r = await fetch(`/api/${que}/`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ canal: "web", ...leerOrigen(), ...datos }) }); } catch { throw new Error("No hay conexión. Revisala y probá de nuevo."); }
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(d.error ?? "Algo falló de nuestro lado. Probá de nuevo en un momento.");
  return d as T;
}

/** Cuenta una visita a una ficha o un tráiler visto, una vez por sesión. Si falla, no pasa nada. */
export function contar(paso: "visita" | "trailer", obra: string) {
  const k = `chi:${paso}:${obra}`;
  try { if (sessionStorage.getItem(k)) return; sessionStorage.setItem(k, "1"); } catch { /* sin almacenamiento se cuenta igual: la base no repite en el día */ }
  fetch("/api/paso/", { method: "POST", keepalive: true, headers: { "Content-Type": "application/json" }, body: JSON.stringify({ paso, obra, canal: "web", ...leerOrigen() }) }).catch(() => {});
}

/** El estado de un envío: en curso, con error o listo. Un segundo toque mientras viaja no manda dos veces. */
export function useEnvio<T = Record<string, never>>(que: string) {
  const [estado, setEstado] = useState<{ va: boolean; error: string; listo: T | null }>({ va: false, error: "", listo: null }), yendo = useRef(false);
  const mandar = useCallback(async (datos: object) => {
    if (yendo.current) return null;
    yendo.current = true; setEstado((e) => ({ ...e, va: true, error: "" }));
    try { const listo = await enviar<T>(que, datos); setEstado({ va: false, error: "", listo }); return listo; } catch (e) { setEstado({ va: false, error: (e as Error).message, listo: null }); return null; } finally { yendo.current = false; }
  }, [que]);
  const limpiar = useCallback(() => setEstado({ va: false, error: "", listo: null }), []);
  return { ...estado, mandar, limpiar };
}
