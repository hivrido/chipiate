/**
 * Contacto de Chipiate: la única fuente del número y la forma de los
 * enlaces. El WhatsApp y el Instagram son, por ahora, los de Hivrido.
 */

export const WHATSAPP_NUMERO = "5491156072460";
export const INSTAGRAM = "https://www.instagram.com/hivrido.product.x1_ok/";

/** Enlace a WhatsApp con el mensaje precargado. */
export const whatsapp = (mensaje: string) =>
  `https://wa.me/${WHATSAPP_NUMERO}?text=${encodeURIComponent(mensaje)}`;

/** Nombre legible de cada sección, para decir de dónde viene el mensaje. */
const SECCIONES: [RegExp, string][] = [
  [/^\/okupas/, "Okupas"],
  [/^\/play\//, "la ficha de una obra"],
  [/^\/$/, "la portada"],
];

/** "Diseño web", "Chipiate PLAY"… según la ruta. Vacío si no se reconoce. */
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
