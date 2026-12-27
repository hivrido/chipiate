import { createHmac, timingSafeEqual } from "node:crypto";
import { readFile } from "node:fs/promises";
import path from "node:path";

/* Hace de proveedor de video donde todavía no hay uno: sirve los videos de
   prueba de scripts/muestra.mjs y revisa el mismo sello que Bunny Stream. Sin
   VIDEO_CLAVE no existe. next.config.ts trae hasta acá las direcciones selladas. */

const TIPOS: Record<string, string> = { webp: "image/webp", m3u8: "application/vnd.apple.mpegurl", ts: "video/mp2t", vtt: "text/vtt; charset=utf-8" };
const no = (estado: number) => new Response(null, { status: estado, headers: { "Cache-Control": "no-store" } });

async function dar(partes: string[], tipo: string, guarda: string) {
  try { return new Response(await readFile(path.join(process.cwd(), "muestra", ...partes)), { headers: { "Content-Type": tipo, "Cache-Control": guarda, "Access-Control-Allow-Origin": "*" } }); } catch { return no(404); }
}

export async function GET(_: Request, { params }: { params: Promise<{ ruta: string[] }> }) {
  const clave = process.env.VIDEO_CLAVE;
  if (!clave) return no(404);
  const [crudo, ...partes] = (await params).ruta;
  /* Los afiches son públicos, como los de cualquier obra. */
  if (/^afiche-[hv]\.webp$/.test(crudo) && !partes.length) return dar([crudo], TIPOS.webp, "public, max-age=86400");
  const q = new URLSearchParams(decodeURIComponent(crudo).replace(/^([^&]*)/, "sello=$1"));
  const carpeta = q.get("token_path") ?? "", vence = q.get("expires") ?? "", archivo = `/${partes.join("/")}`, tipo = TIPOS[archivo.split(".").pop() ?? ""];
  const bien = Buffer.from(`HS256-${createHmac("sha256", clave).update(`${carpeta}${vence}token_path=${carpeta}`).digest("base64url")}`), dado = Buffer.from(q.get("sello") ?? "");
  if (bien.length !== dado.length || !timingSafeEqual(bien, dado) || !(Number(vence) * 1000 > Date.now()) || !carpeta.endsWith("/") || !archivo.startsWith(carpeta)) return no(403);
  if (!tipo || partes.some((p) => !/^[\w-]+(\.\w+)?$/.test(p))) return no(404);
  return dar(partes, tipo, "private, max-age=3600");
}
