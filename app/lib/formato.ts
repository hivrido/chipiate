/* Precios y fechas, iguales en el servidor y en el navegador. Todo en hora de Buenos Aires. */

const ZONA = "America/Argentina/Buenos_Aires";
export const pesos = (n: number) => `$${Number(n).toLocaleString("es-AR", { maximumFractionDigits: 2 })}`;
export const cuantos = (n: number) => Number(n).toLocaleString("es-AR");
const f = (o: Intl.DateTimeFormatOptions) => { const x = new Intl.DateTimeFormat("es-AR", { timeZone: ZONA, ...o }); return (d: string | number | Date) => x.format(new Date(d)).replace(/\./g, ""); };
const soloDia = f({ day: "numeric" }), soloMes = f({ month: "long" }), semana = f({ weekday: "long" }), hm = f({ hour: "2-digit", minute: "2-digit", hourCycle: "h23" }), anio = f({ year: "numeric" });
/** Una fecha sin hora (AAAA-MM-DD) se toma al mediodía, así no se corre de día. */
const dia = (d: string) => (/^\d{4}-\d{2}-\d{2}$/.test(d) ? `${d}T12:00:00-03:00` : d);
export const hora = (d: string) => `${hm(d)}\u00a0h`;
export const diaNum = (d: string) => soloDia(dia(d));
export const mes = (d: string) => soloMes(dia(d));
/** "sábado 16 de enero" */
export const diaLargo = (d: string) => `${semana(dia(d))} ${soloDia(dia(d))} de ${soloMes(dia(d))}`;
/** "16 de enero de 2027" */
export const fecha = (d: string) => `${soloDia(dia(d))} de ${soloMes(dia(d))} de ${anio(dia(d))}`;
/** "16 de enero, 21:00 h" */
export const cuando = (d: string) => `${soloDia(d)} de ${soloMes(d)}, ${hora(d)}`;
export const minSeg = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
/** "en 16 días", "mañana", "hoy". Cuenta días de calendario, no horas. */
export function faltan(d: string, ahora = Date.now()): string {
  const n = Math.round((Date.parse(enISO(d)) - Date.parse(enISO(ahora))) / 86_400_000);
  return n <= 0 ? "hoy" : n === 1 ? "mañana" : `en ${n} días`;
}
const iso = new Intl.DateTimeFormat("en-CA", { timeZone: ZONA }), enISO = (d: string | number) => iso.format(new Date(d));
export const comoLlegar = (donde: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(donde)}`;
