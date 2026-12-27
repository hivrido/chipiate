import "server-only";
import { cache } from "react";
import { BASE, COLECCIONES, aFicha, youtube, type Coleccion, type Credito, type Entry, type Estado, type Ficha, type Formato, type Gracias, type Temporada, type Trailer } from "./catalog";
import { central } from "./central";

/* Lo que se publica desde el panel, junto con la base de lib/catalog.ts.
   Si el panel no responde queda lo último que contestó, y si nunca contestó,
   la base sola: el catálogo se ve siempre. */

type Medio = { clase: string; proveedor: string | null; url: string | null; externo: string | null; titulo: string | null; formato: string | null; segundos: number | null; hasta: number | null };
type PremioPublico = { nombre: string; festival: string; anio: number | null; resultado: string };
type Obra = {
  slug: string; titulo: string; eslogan: string | null; sinopsis_corta: string | null; sinopsis: string | null; generos: string[]; anio: number | null; minutos: number | null; idioma: string | null; pais: string | null; clasificacion: string | null;
  tipo: string; formato: Formato | null; estado: Estado; estreno: string | null; planes: string[]; medios: Medio[]; temporadas: Temporada[]; creditos: Credito[]; gracias: Gracias[]; premios: PremioPublico[]; colecciones: string[];
};
export type Artista = {
  slug: string; nombre: string; foto: string | null; bio: string | null; especialidades: string[]; instagram: string | null; tiktok: string | null; youtube: string | null; imdb: string | null; sitio: string | null; reel: string | null; dalearte: string | null;
  galeria: string[]; premios: PremioPublico[]; eventos: string[];
};
export type Evento = {
  slug: string; titulo: string; clase: string; obra: string | null; bajada: string | null; detalle: string | null; afiche: string | null; sede: string | null; direccion: string | null; ciudad: string | null; mapa: string | null;
  inicio: string; puertas: string | null; fin: string | null; capacidad: number; precio: number; plan_minimo: string | null; publicidad: boolean; estado: "publicado" | "finalizado"; lugares: "hay" | "pocos" | "espera"; abre: Record<string, string | null>; cronograma: { hora: string; titulo: string }[];
};
export type Plan = { codigo: string; nombre: string; bajada: string | null; gratis: boolean; mensual: number | null; anual: number | null; acompanantes: number; descuento: number; a_la_venta: boolean };
export type Beneficio = { nombre: string; valores: Record<string, string> };
export type Pase = { id: string; grupo: string; nivel: string; obra: string | null; precio: number; cupo: number; quedan: number; beneficios: string[]; en_creditos: boolean; aclaracion: string; a_la_venta: boolean };
export type Contenido = { titulo: string; tipo: string; plan: string; en: string; publicidad: boolean; obra: string | null; artista: string | null; enlace: string | null };
type Respuesta = { demo: boolean; cobra?: string[]; obras: Obra[]; colecciones: Coleccion[]; artistas: Artista[]; eventos: Evento[]; planes: Plan[]; beneficios: Beneficio[]; pases: Pase[]; contenidos: Contenido[] };
export type Datos = Omit<Respuesta, "obras" | "cobra"> & { cobra: boolean; obras: Entry[]; fichas: Ficha[] };

export const RESULTADO: Record<string, string> = { ganador: "Ganó", mencion: "Mención", nominacion: "Nominación", seleccion: "Selección oficial" };
const ROTULO: Record<string, string> = { corto: "Cortometraje", especial: "Especial", artistas: "Contenido con artistas" };
const enHoras = (m: number) => (m < 60 ? `${m}m` : `${Math.floor(m / 60)}h${m % 60 ? ` ${m % 60}m` : ""}`);
const enMinutos = (d?: string) => Number(/(\d+)\s*h/.exec(d ?? "")?.[1] ?? 0) * 60 + Number(/(\d+)\s*m/.exec(d ?? "")?.[1] ?? 0);
export const idYoutube = (url: string) => /(?:youtu\.be\/|[?&]v=|\/(?:embed|shorts)\/)([\w-]{11})/.exec(url)?.[1] ?? null;

/** Un tráiler del panel. Solo entra lo que se sabe abrir. */
function trailer(m: Medio, zoom?: number): Trailer | [] {
  const id = m.externo ?? "", url = m.url ?? id, comun = { rotulo: m.titulo ?? "Tráiler", hasta: m.hasta ?? undefined, vertical: m.formato === "vertical" || undefined };
  if (m.proveedor === "youtube" && id) return { fuente: "youtube", id, url: youtube(id), zoom, ...comun };
  if (m.proveedor === "vimeo" && id) return { fuente: "vimeo", id, url: `https://vimeo.com/${id}`, ...comun };
  if (m.proveedor === "enlace" && /^https:\/\//.test(url)) return { fuente: "enlace", id: idYoutube(url) ?? url, url, ...comun };
  return [];
}
/** Una obra del panel sobre su ficha de acá: lo que está cargado allá manda, lo que falta queda como estaba. */
function unir(o: Obra, b?: Entry): Entry {
  const medio = (c: string) => o.medios.find((m) => m.clase === c)?.url ?? undefined, poster = medio("afiche_h") ?? b?.poster, fondo = medio("fondo"), anio = o.anio ? String(o.anio) : undefined, n = o.temporadas.length;
  const trailers = o.medios.filter((m) => m.clase === "trailer").flatMap((m) => trailer(m, b?.trailers.find((x) => x.id === m.externo)?.zoom));
  return {
    id: o.slug, href: `/play/${o.slug}`, title: o.titulo, type: o.tipo === "serie" ? "serie" : "pelicula", estado: o.estado, genre: o.generos.join(" · ") || (b?.genre ?? ""), year: anio && !b?.year?.includes(anio) ? anio : b?.year,
    synopsis: o.sinopsis_corta ?? b?.synopsis, about: o.sinopsis ?? b?.about, eslogan: o.eslogan ?? undefined, formato: o.formato ?? undefined, estreno: o.estreno ?? undefined, clasificacion: o.clasificacion ?? undefined, idioma: o.idioma ?? undefined, pais: o.pais ?? undefined,
    duration: o.minutos && o.minutos !== enMinutos(b?.duration) ? enHoras(o.minutos) : b?.duration, seasons: n ? `${n} temporada${n > 1 ? "s" : ""}` : b?.seasons,
    poster, vertical: medio("afiche_v"), logo: medio("logo"), fotos: o.medios.flatMap((m) => (m.clase === "foto" && m.url ? m.url : [])),
    hero: fondo ? { image: fondo, color: b?.hero?.color ?? "#7C3AED" } : b?.hero ? (poster === b.poster ? b.hero : { ...b.hero, image: poster! }) : undefined,
    trailers: trailers.length || o.medios.some((m) => m.clase === "trailer") ? trailers : o.estado === "proximamente" ? [] : (b?.trailers ?? []),
    creditos: o.creditos.length ? o.creditos : (b?.creditos ?? []), gracias: o.gracias.length ? o.gracias : (b?.gracias ?? []), temporadas: o.temporadas, colecciones: o.colecciones, planes: o.planes.length ? o.planes : undefined,
    /* Los del panel llegan solo con su comprobante. Hasta que los tenga, quedan los del material de cada obra. */
    premios: o.premios.length ? o.premios.map((p) => ({ label: RESULTADO[p.resultado] ?? p.resultado, name: p.festival, detail: [p.nombre, p.anio].filter(Boolean).join(" · ") })) : (b?.premios ?? []),
    premiosNota: o.premios.length ? undefined : b?.premiosNota, relatos: b?.relatos ?? [], datos: b?.datos ?? [], rotulo: b?.rotulo ?? ROTULO[o.tipo], advisory: b?.advisory,
  };
}

async function delPanel(): Promise<Respuesta | null> {
  const c = central();
  if (!c) return null;
  try {
    const r = await fetch(`${c.url}/api/sitio/publico/`, { headers: { "x-chipiate-clave": c.clave }, next: { revalidate: 60, tags: ["publico"] }, signal: AbortSignal.timeout(8000) });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    return await r.json();
  } catch (e) { console.error("[chipiate] el panel no respondió", e); return null; }
}
/** En qué trabajó una persona, obra por obra, y con qué roles. */
export const obrasDe = (d: Pick<Datos, "obras">, slug: string) => d.obras.flatMap((obra) => { const suyos = obra.creditos.filter((c) => c.artista === slug); return suyos.length ? [{ obra, roles: suyos.map((c) => (c.personaje ? `${c.personaje}` : c.rol)), creditos: suyos }] : []; });
/** Para vestir un perfil sin foto con el afiche de una obra: el de 3 A.M. va último, porque recortado no se entiende qué es. */
export const porClaridad = (a: string, b: string) => Number(a.endsWith("/3am.webp")) - Number(b.endsWith("/3am.webp"));
/** Cómo se presenta: lo que cargó en su perfil o, si no, lo que dicen sus créditos. */
export function oficio(d: Pick<Datos, "obras">, a: Artista): string {
  if (a.especialidades.length) return a.especialidades.slice(0, 2).join(" · ");
  return [...new Set(obrasDe(d, a.slug).flatMap((x) => x.creditos.map((c) => (c.departamento === "elenco" ? "Elenco" : c.rol))))].slice(0, 2).join(" · ");
}
export const datos = cache(async (): Promise<Datos> => {
  const p = await delPanel(), obras = p?.obras.length ? p.obras.map((o) => unir(o, BASE.find((b) => b.id === o.slug))) : BASE;
  return { demo: p?.demo ?? false, cobra: p?.cobra?.includes("pase") ?? false, colecciones: p?.colecciones ?? COLECCIONES, artistas: p?.artistas ?? [], eventos: p?.eventos ?? [], planes: p?.planes ?? [], beneficios: p?.beneficios ?? [], pases: p?.pases ?? [], contenidos: p?.contenidos ?? [], obras, fichas: obras.map(aFicha) };
});
