import type { NextConfig } from "next";

/* Los tráilers se ven adentro: YouTube y Vimeo son los únicos sitios que pueden
   correr en un cuadro. Nadie puede meter este sitio en el suyo. */
const SEGURAS = [
  { key: "Content-Security-Policy", value: "frame-ancestors 'self'; base-uri 'self'; object-src 'none'; form-action 'self'; frame-src https://www.youtube.com https://www.youtube-nocookie.com https://player.vimeo.com" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()" },
];
/* Una dirección con enlace personal no viaja a ningún otro sitio ni queda guardada. */
const PERSONALES = [{ key: "Referrer-Policy", value: "no-referrer" }, { key: "X-Robots-Tag", value: "noindex, nofollow" }, { key: "Cache-Control", value: "private, no-store" }];

const PANEL = process.env.CENTRAL_URL?.replace(/\/$/, "");

const nextConfig: NextConfig = {
  trailingSlash: true,
  poweredByHeader: false,
  /* Los afiches ya vienen en 640, 960 y 1600 px (components/play/Poster.tsx). */
  images: { unoptimized: true },
  devIndicators: false,
  redirects: async () => [
    /* El catálogo es la raíz: /play/ solo existe con la ficha de una obra. */
    { source: "/play", destination: "/", permanent: true },
    { source: "/okupas/:resto*", destination: "/", permanent: true },
    { source: "/play/okupas", destination: "/", permanent: true },
  ],
  /* Los videos de prueba, con la forma de dirección del proveedor real (app/api/muestra). Sin la clave no hay nada que servir. */
  rewrites: async () => [
    ...(process.env.VIDEO_CLAVE ? [{ source: "/bcdn_token=:sello/:ruta*", destination: "/api/muestra/:sello/:ruta*" }] : []),
    /* El panel de gestión se ve en /panel, pero corre aparte (skynet/chipiate-panel). Los archivos van sin la barra final. */
    ...(PANEL ? [{ source: "/panel", destination: `${PANEL}/` }, { source: "/panel/:archivo(.*\\.\\w+)", destination: `${PANEL}/:archivo` }, { source: "/panel/:ruta*", destination: `${PANEL}/:ruta*/` }] : []),
  ],
  outputFileTracingIncludes: process.env.VIDEO_CLAVE ? { "/api/muestra/*": ["./muestra/**/*"] } : {},
  headers: async () => [
    /* El panel manda las suyas: usa la cámara para leer entradas. */
    { source: "/:ruta((?!panel(?:/|$)).*)", headers: SEGURAS },
    { source: "/images/:ruta*", headers: [{ key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=86400" }] },
    ...["/entrada/:token*", "/pagar/:token*", "/mi-espacio/:token*"].map((source) => ({ source, headers: PERSONALES })),
  ],
};

export default nextConfig;
