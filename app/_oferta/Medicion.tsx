"use client";

/**
 * Medición y origen de las páginas de Agentes. No pinta nada.
 *
 * - Si la URL trae `utm_source` o `utm_campaign`, se suma al mensaje de cada
 *   enlace de WhatsApp de la página: al leer el chat se sabe de qué campaña
 *   vino la consulta.
 * - `pricing_view`: una vez por visita, cuando los precios entran en pantalla.
 * - `faq_open`: al abrir una pregunta.
 *
 * `whatsapp_click` ya lo emite WhatsAppConversion para cualquier enlace a
 * WhatsApp del sitio, y `demo_click` / `quote_click` salen de los
 * `data-medir` de cada botón: acá no se repiten.
 */

import { useEffect } from "react";
import { medir } from "../lib/medir";

export default function Medicion() {
  useEffect(() => {
    const raiz = document.querySelector<HTMLElement>(".ofx");
    if (!raiz) return;

    const q = new URLSearchParams(location.search);
    const fuente = [q.get("utm_source"), q.get("utm_campaign")].filter(Boolean).join(" / ");
    if (fuente) {
      raiz.querySelectorAll<HTMLAnchorElement>('a[href*="wa.me/"]').forEach((a) => {
        const url = new URL(a.href);
        url.searchParams.set("text", `${url.searchParams.get("text") ?? ""} [${fuente}]`.trim());
        a.href = url.toString();
      });
    }

    const precios = raiz.querySelector("[data-precios]");
    let io: IntersectionObserver | undefined;
    if (precios) {
      io = new IntersectionObserver(([e]) => {
        if (!e.isIntersecting) return;
        medir("pricing_view");
        io?.disconnect();
      }, { threshold: 0.3 });
      io.observe(precios);
    }

    const alAbrir = (e: Event) => {
      const d = e.target as HTMLDetailsElement;
      if (d.matches?.(".ofx-faq details") && d.open) {
        medir("faq_open", { pregunta: d.querySelector("summary")?.textContent?.slice(0, 80) ?? "" });
      }
    };
    raiz.addEventListener("toggle", alAbrir, true);

    return () => {
      io?.disconnect();
      raiz.removeEventListener("toggle", alAbrir, true);
    };
  }, []);

  return null;
}
