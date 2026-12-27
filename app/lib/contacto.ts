/**
 * Contacto de Chipiate: la única fuente del número y la forma de los
 * enlaces. El WhatsApp y el Instagram son los de Hivrido.
 */

export const WHATSAPP_NUMERO = "5491156072460";
export const INSTAGRAM = "https://www.instagram.com/hivridoaudiovisual/";

/** Enlace a WhatsApp con el mensaje precargado. */
export const whatsapp = (mensaje: string) =>
  `https://wa.me/${WHATSAPP_NUMERO}?text=${encodeURIComponent(mensaje)}`;
