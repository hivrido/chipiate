import { leer, type Entrada } from "../../../lib/central";
import { SITE } from "../../../lib/sitio";

/** El evento para el calendario del teléfono, con aviso tres horas antes. */
const z = (d: string | number) => new Date(d).toISOString().replace(/[-:]|\.\d{3}/g, "");
const t = (s: string) => s.replace(/[\\;,]/g, "\\$&").replace(/\r?\n/g, "\\n");
/** Una línea de calendario no puede pasar los 75 bytes: sigue abajo, con un espacio adelante. */
const doblar = (l: string) => { const p: string[] = []; let a = ""; for (const c of l) { if (Buffer.byteLength(a + c) > (p.length ? 74 : 75)) { p.push(a); a = ""; } a += c; } return [...p, a].join("\r\n "); };

export async function GET(_: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params, e = await leer<Entrada>("entrada", token).catch(() => null);
  if (!e || e.estado === "cancelada") return new Response("Este enlace ya no está disponible.", { status: 404, headers: { "Content-Type": "text/plain; charset=utf-8" } });
  const v = e.evento, fin = v.fin ?? new Date(v.inicio).getTime() + 2 * 3600_000;
  const lineas = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Chipiate//Eventos//ES", "METHOD:PUBLISH", "BEGIN:VEVENT", `UID:${v.slug}@chipiate`, `DTSTAMP:${z(Date.now())}`, `DTSTART:${z(v.inicio)}`, `DTEND:${z(fin)}`, `SUMMARY:${t(v.titulo)}`, `LOCATION:${t([v.sede, v.direccion, v.ciudad].filter(Boolean).join(", "))}`, `DESCRIPTION:${t(`Tu entrada: ${SITE}/entrada/${token}/`)}`, "BEGIN:VALARM", "ACTION:DISPLAY", `DESCRIPTION:${t(v.titulo)}`, "TRIGGER:-PT3H", "END:VALARM", "END:VEVENT", "END:VCALENDAR"];
  return new Response(lineas.map(doblar).join("\r\n") + "\r\n", { headers: { "Content-Type": "text/calendar; charset=utf-8", "Content-Disposition": 'attachment; filename="chipiate.ics"', "Cache-Control": "private, no-store" } });
}
