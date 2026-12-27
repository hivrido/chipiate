import "server-only";
import { cache } from "react";
import { createHmac } from "node:crypto";
import { cookies } from "next/headers";

/* La línea con el panel (skynet/chipiate-panel). Todo lo que se guarda pasa por acá:
   el navegador nunca habla con el panel ni conoce esta clave. */

const SIN = "No pudimos conectarnos. Probá de nuevo en un momento.";
export const central = () => {
  const url = process.env.CENTRAL_URL?.replace(/\/$/, ""), clave = process.env.CHIPIATE_SITIO_CLAVE;
  return url && clave ? { url, clave } : null;
};

/** Un «no» del panel, con el mensaje que se le muestra a la persona. */
export class Rechazo extends Error {
  constructor(mensaje: string, readonly estado: number) { super(mensaje); }
}
export async function pedir<T>(que: string, cuerpo: object): Promise<T> {
  const c = central();
  if (!c) throw new Rechazo(SIN, 503);
  let r: Response;
  try {
    r = await fetch(`${c.url}/api/sitio/${que}/`, { method: "POST", cache: "no-store", signal: AbortSignal.timeout(20_000), headers: { "Content-Type": "application/json", "x-chipiate-clave": c.clave }, body: JSON.stringify(cuerpo) });
  } catch (e) { console.error("[chipiate] panel", que, e); throw new Rechazo(SIN, 502); }
  const d = await r.json().catch(() => ({}));
  if (r.ok) return d as T;
  /* 401 es una clave mal puesta: es un problema nuestro, no de quien pregunta. */
  if (r.status === 401) console.error("[chipiate] el panel no acepta la clave del sitio");
  throw new Rechazo(r.status < 500 && r.status !== 401 && d.error ? d.error : SIN, r.status === 401 ? 502 : r.status);
}
/** Lo que muestra una página con enlace personal. `null`: el enlace no existe o venció. */
export async function leer<T>(que: "orden" | "entrada" | "miembro", token: string): Promise<T | null> {
  if (!esToken(token)) return null;
  try { return await pedir<T>(que, { token }); } catch (e) { if (e instanceof Rechazo && e.estado === 404) return null; throw e; }
}

export const esToken = (t: unknown): t is string => typeof t === "string" && /^[0-9a-f]{64}$/.test(t);
/** De dónde viene un pedido, sin guardar la dirección: sirve para frenar abusos y nada más. */
export function huella(h: Headers): string {
  const ip = h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",")[0].trim() ?? "sin-ip";
  return createHmac("sha256", process.env.CHIPIATE_SITIO_CLAVE ?? "").update(ip).digest("hex").slice(0, 32);
}

/** Quién es, si entró con su enlace personal. La cookie no la puede leer ningún script. */
export const COOKIE = "chi_yo";
export const YO = { httpOnly: true, sameSite: "lax", path: "/", secure: process.env.NODE_ENV === "production", maxAge: 180 * 86400 } as const;
export async function yo(): Promise<string | null> {
  const t = (await cookies()).get(COOKIE)?.value;
  return esToken(t) ? t : null;
}
/** La persona que está mirando. Sin su enlace, o si el panel no responde, nadie: la página se ve igual. */
export const quien = cache(async (): Promise<Miembro | null> => {
  const t = await yo();
  if (!t) return null;
  try { return await leer<Miembro>("miembro", t); } catch { return null; }
});

export type Periodo = "mes" | "anio";
export type EstadoEntrada = "pendiente" | "reservada" | "espera" | "usada" | "cancelada";
export type EstadoOrden = "pendiente" | "reservada" | "pagada" | "rechazada" | "vencida" | "anulada" | "reembolsada";
/** Lo que ve cada persona en su espacio. */
export type Miembro = {
  nombre: string; contacto: string; plan: { codigo: string; nombre: string; acompanantes: number; vota: boolean; descuento: number }; avisos: boolean;
  /** El plan que pagó, aunque hoy esté en pausa y use el gratis. */
  membresia: { codigo: string; nombre: string; estado: "activa" | "gracia" | "pausada"; hasta: string | null; renueva: boolean; periodo: Periodo; origen: "alta" | "regalo" | "cortesia"; siguiente: string | null; arrepentirse: boolean } | null;
  titulos: { slug: string; titulo: string }[]; entradas: { token: string; estado: EstadoEntrada; evento: string; titulo: string; inicio: string; sede: string | null }[];
  compras: { modo?: Orden["modo"]; token: string; numero: number; detalle: string; total: number; estado: EstadoOrden; en: string; clase?: Orden["clase"]; plan?: string | null; pase?: string | null }[]; pases: { grupo: string; nivel: string; beneficios: string[] }[];
  votaciones: { id: string; titulo: string; opciones: string[]; cierra: string; mio: number | null }[]; contenidos: { titulo: string; tipo: string; enlace: string | null; publicidad: boolean; en: string; artista: string | null }[];
};
export type Orden = {
  modo: "prueba" | "real"; pide_email?: boolean; en_curso?: boolean;
  numero: number; clase: "suscripcion" | "renovacion" | "cambio" | "regalo" | "pase" | "entrada"; detalle: string; bruto: number; descuento: number; total: number; vence: string; pagada: string | null; estado: EstadoOrden; rechazos: number;
  aclaracion: string | null; renueva: { fecha: string; monto: number } | null; entrada: string | null; evento: { slug: string; titulo: string; inicio: string } | null; mercadopago: boolean;
};
export type Entrada = {
  nombre: string; codigo: string; estado: EstadoEntrada; plan: string | null; token: string; titular: boolean; puesto: number | null; pagar: string | null; acompanantes: { nombre: string; token: string; estado: EstadoEntrada }[];
  evento: { slug: string; titulo: string; clase: string; inicio: string; puertas: string | null; fin: string | null; sede: string | null; direccion: string | null; ciudad: string | null; mapa: string | null; afiche: string | null; estado: string };
};
