import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  trailingSlash: true,
  poweredByHeader: false,
  images: {
    /* Las imágenes ya están dimensionadas a mano (public/images) y los fondos
       se pintan por CSS: el optimizador no tendría nada que hacer. */
    unoptimized: true,
  },
  devIndicators: false,
};

export default nextConfig;
