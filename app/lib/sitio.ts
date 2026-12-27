/** La dirección pública. Al tener dominio propio, cargar SITIO_URL en Vercel. */
const propio = process.env.SITIO_URL ?? (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3440");
export const SITE = propio.replace(/\/$/, "");
