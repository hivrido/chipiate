"use client";

/**
 * Lo que el sitio recuerda de cada visitante: su lista y por dónde iba en cada
 * video. No hay cuentas, así que vive en el navegador. Si el almacenamiento
 * no está disponible (ventana privada, sitio bloqueado) todo sigue andando:
 * las filas personales simplemente no aparecen.
 */

import { useCallback, useMemo, useSyncExternalStore } from "react";

const LIST = "hp:list";
const HISTORY = "hp:history";
const HISTORY_MAX = 20;

export type Progress = { id: string; pos: number; dur: number; at: number };

const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

function subscribe(l: () => void) {
  listeners.add(l);
  /* Otra pestaña cambió la lista: esta se entera. */
  window.addEventListener("storage", l);
  return () => {
    listeners.delete(l);
    window.removeEventListener("storage", l);
  };
}

function readRaw(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function parse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* Sin almacenamiento no hay nada que guardar. */
  }
  emit();
}

/* El snapshot es el texto crudo: es un primitivo, así que React lo compara por
   valor y no re-renderiza si nada cambió. En el servidor no hay nada. */
function useStored(key: string) {
  return useSyncExternalStore(subscribe, () => readRaw(key), () => null);
}

export function useMyList() {
  const raw = useStored(LIST);
  const ids = useMemo(() => parse<string[]>(raw, []), [raw]);
  const has = useCallback((id: string) => ids.includes(id), [ids]);
  const toggle = useCallback((id: string) => {
    const now = parse<string[]>(readRaw(LIST), []);
    write(LIST, now.includes(id) ? now.filter((x) => x !== id) : [id, ...now]);
  }, []);
  return { ids, has, toggle };
}

/** Lo empezado y sin terminar, lo más reciente primero. */
export function useHistory() {
  const raw = useStored(HISTORY);
  return useMemo(
    () =>
      parse<Progress[]>(raw, [])
        .filter((p) => p.dur > 0 && p.pos / p.dur > 0.02 && p.pos / p.dur < 0.95)
        .sort((a, b) => b.at - a.at),
    [raw],
  );
}

export function getProgress(id: string): Progress | undefined {
  return parse<Progress[]>(readRaw(HISTORY), []).find((p) => p.id === id);
}

export function saveProgress(id: string, pos: number, dur: number) {
  if (!dur) return;
  const rest = parse<Progress[]>(readRaw(HISTORY), []).filter((p) => p.id !== id);
  write(HISTORY, [{ id, pos, dur, at: Date.now() }, ...rest].slice(0, HISTORY_MAX));
}

/* Por dónde va cada obra con episodios: cuál fue el último y el segundo de cada uno. */
const VISTO = "chi:visto";
export type Visto = { ultimo: string; en: Record<string, [pos: number, dur: number]> };
/** "1-3": temporada 1, episodio 3. Una película es "0-0". */
export const clavePaso = (p: { t: number | null; e: number | null }) => `${p.t ?? 0}-${p.e ?? 0}`;
export const terminado = (v?: [number, number]) => !!v && v[0] / v[1] > 0.95;
export const leerVisto = (obra: string): Visto | undefined => parse<Record<string, Visto>>(readRaw(VISTO), {})[obra];
export function useVisto(obra: string): Visto | undefined {
  const raw = useStored(VISTO);
  return useMemo(() => parse<Record<string, Visto>>(raw, {})[obra], [raw, obra]);
}
/** Guarda el segundo de un episodio y, para «Seguir viendo», cuánto va de toda la obra. */
export function anotarVisto(obra: string, paso: { t: number | null; e: number | null }, pos: number, dur: number, lugar: number, total: number) {
  if (!dur) return;
  const todo = parse<Record<string, Visto>>(readRaw(VISTO), {}), k = clavePaso(paso);
  write(VISTO, { ...todo, [obra]: { ultimo: k, en: { ...todo[obra]?.en, [k]: [Math.round(pos * 10) / 10, Math.round(dur * 10) / 10] } } });
  saveProgress(obra, lugar + pos / dur, total);
}
