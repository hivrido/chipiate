import type { Metadata } from "next";
import { datos } from "./publico";

/* Las etiquetas de cada página: título, canónica y lo que se ve al compartirla.
   La base de demostración no se indexa. */

/* 1200x630 es la proporción 1,91:1 que piden Facebook, Instagram y LinkedIn,
   con el logo al centro para que sobreviva al recorte cuadrado de WhatsApp. */
const TAPA = { url: "/images/share/chipiate.jpg", type: "image/jpeg", width: 1200, height: 630, alt: "Chipiate. Hacete la película." };
export async function meta(o: { titulo: string; texto?: string; ruta: string; imagen?: { url: string; width?: number; height?: number; alt: string }; tipo?: "website" | "profile" | "video.movie" | "video.tv_show"; indexar?: boolean }): Promise<Metadata> {
  const { demo } = await datos(), si = o.indexar !== false && !demo;
  return {
    title: o.titulo, description: o.texto, alternates: { canonical: o.ruta }, applicationName: "Chipiate",
    robots: si ? { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 } } : { index: false, follow: false },
    openGraph: { title: o.titulo, description: o.texto, url: o.ruta, siteName: "Chipiate", locale: "es_AR", type: o.tipo ?? "website", images: [o.imagen ?? TAPA] },
    twitter: { card: "summary_large_image" },
  };
}
