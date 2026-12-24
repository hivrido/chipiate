import type { Lang } from "./oferta";

/**
 * La temporada de fiestas: del 1 de diciembre al 6 de enero, según el reloj de
 * quien visita. Fuera de esas fechas no se carga nada. Con `?navidad` en la
 * dirección la animación se ve siempre, para revisarla.
 */
export const esTemporada = (d = new Date()) => d.getMonth() === 11 || (d.getMonth() === 0 && d.getDate() <= 6);

const SALUDOS = {
  navidad: { es: "Feliz Navidad", en: "Merry Christmas" },
  fiestas: { es: "Felices Fiestas", en: "Happy Holidays" },
} satisfies Record<string, Record<Lang, string>>;

/** «Feliz Navidad» hasta el 25; después, «Felices Fiestas». */
export const saludo = (lang: Lang, d = new Date()) =>
  SALUDOS[d.getMonth() === 11 && d.getDate() <= 25 ? "navidad" : "fiestas"][lang];

export const SALTAR: Record<Lang, string> = { es: "Saltar", en: "Skip" };
