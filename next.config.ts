import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  trailingSlash: true,
  /* Los afiches ya vienen en 640, 960 y 1600 px (components/play/Poster.tsx). */
  images: { unoptimized: true },
  devIndicators: false,
  /* El catálogo es la raíz: /play/ solo existe con la ficha de una obra. */
  redirects: async () => [{ source: "/play", destination: "/", permanent: true }],
  headers: async () => [
    { source: "/images/:ruta*", headers: [{ key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=86400" }] },
  ],
};

export default nextConfig;
