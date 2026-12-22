/**
 * Contacto de Chipiate: la única fuente del número y de la forma de los
 * enlaces a WhatsApp.
 *
 * Todos los enlaces salen de `whatsapp()`, en un solo formato, y cada origen
 * lleva su propio mensaje: al leer el chat se sabe de dónde llegó la consulta.
 */

export const WHATSAPP_NUMERO = "5491156072460";

/** Enlace a WhatsApp con el mensaje precargado. */
export const whatsapp = (mensaje: string) =>
  `https://wa.me/${WHATSAPP_NUMERO}?text=${encodeURIComponent(mensaje)}`;

/** Nombre legible de cada página, para decir de dónde viene el mensaje. */
const SECCIONES: [RegExp, string][] = [
  [/^\/en\/?$/, "la portada (inglés)"],
  [/^\/en\/.+/, "una página de rubro (inglés)"],
  [/^\/$/, "la portada"],
  [/^\/.+/, "una página de rubro"],
];

/** "la portada", "una página de rubro"… según la ruta. Vacío si no se reconoce. */
export function seccionDe(ruta: string): string {
  return SECCIONES.find(([re]) => re.test(ruta))?.[1] ?? "";
}

/**
 * Mensaje de los contactos generales (menú, pie, botón flotante), que están
 * en todas las páginas: dice desde cuál se escribió.
 */
export function mensajeGeneral(ruta: string, lugar: "el menú" | "el pie" | "el botón de WhatsApp") {
  const seccion = seccionDe(ruta);
  return seccion
    ? `Hola Chipiate! Les escribo desde ${seccion} (${lugar}).`
    : `Hola Chipiate! Les escribo desde el sitio (${lugar}).`;
}
