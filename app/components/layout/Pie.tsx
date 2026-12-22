"use client";

import { useEffect, useRef, type CSSProperties, type MouseEvent } from "react";
import Logo from "../ui/Logo";
import { mensajeGeneral, whatsapp } from "../../lib/contacto";
import type { Lang } from "../../lib/oferta";
import { reducedMotion } from "../immersive/quality";
import { montarPie } from "./movimiento-pie";
import "./pie.css";

/**
 * El pie: el mapa de la página, el CHIPIATE gigante que sube letra por letra
 * y el haz de luz que lo atraviesa y sigue al puntero (movimiento-pie.ts).
 *
 * Los rubros llegan como props desde la página (componente de servidor): así
 * los datos de la oferta no viajan al navegador solo para dibujar el pie.
 */

type Vars = CSSProperties & Record<`--${string}`, string | number>;
type Enlace = { label: string; href: string };

const TEXTOS = {
  es: {
    inicio: "/",
    lema: "Agentes de IA que trabajan para tu negocio. Vos aprobás todo desde WhatsApp, con VPN incluida para navegar seguro dondequiera que estés.",
    marca: "Chipiate",
    rubros: "Por rubro",
    contacto: "Contacto",
    otra: { label: "English", href: "/en/", lang: "en" },
    secciones: [
      { label: "Cómo funciona", href: "#como-funciona" },
      { label: "Qué podés contratar", href: "#oferta" },
      { label: "Armá tu colmena", href: "#arma" },
      { label: "Preguntas frecuentes", href: "#preguntas" },
    ],
    arriba: "Volver arriba ↑",
    irInicio: "Chipiate, ir al inicio",
  },
  en: {
    inicio: "/en/",
    lema: "AI agents working for your business. You approve everything from WhatsApp, with a VPN included to browse securely wherever you are.",
    marca: "Chipiate",
    rubros: "By industry",
    contacto: "Contact",
    otra: { label: "Español", href: "/", lang: "es" },
    secciones: [
      { label: "How it works", href: "#como-funciona" },
      { label: "What you can hire", href: "#oferta" },
      { label: "Build your hive", href: "#arma" },
      { label: "FAQ", href: "#preguntas" },
    ],
    arriba: "Back to top ↑",
    irInicio: "Chipiate, go to the home page",
  },
} as const;

export default function Pie({ ruta, lang = "es", rubros = [] }: { ruta: string; lang?: Lang; rubros?: Enlace[] }) {
  const pie = useRef<HTMLElement>(null);
  const t = TEXTOS[lang];

  useEffect(() => {
    if (!pie.current) return;
    return montarPie(pie.current, reducedMotion());
  }, []);

  const subir = (e: MouseEvent) => {
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: reducedMotion() ? "auto" : "smooth" });
  };

  return (
    <footer ref={pie} className="hh-pie hh-pie-suelto" data-pie>
      {/* El haz que cruza el pie y atraviesa las letras (pie.ts lo mueve) */}
      <div className="hh-pie-haz" aria-hidden="true">
        <span className="hh-pie-filo" />
      </div>
      <div className="hh-pie-in">
        <div className="hh-pie-marca">
          <a href={t.inicio} aria-label={t.irInicio} className="hh-pie-logo">
            <Logo height={28} startOnView />
          </a>
          <p>{t.lema}</p>
        </div>
        <nav className="hh-pie-mapa" aria-label={t.marca}>
          <div>
            <span className="hh-pie-rot">{t.marca}</span>
            {t.secciones.map((r) => (
              <a key={r.href} href={r.href}>
                {r.label}
              </a>
            ))}
            <a href={t.otra.href} hrefLang={t.otra.lang} lang={t.otra.lang}>{t.otra.label}</a>
          </div>
          {rubros.length > 0 && (
            <div>
              <span className="hh-pie-rot">{t.rubros}</span>
              {rubros.map((r) => (
                <a key={r.href} href={r.href} aria-current={r.href === ruta ? "page" : undefined}>
                  {r.label}
                </a>
              ))}
            </div>
          )}
          <div>
            <span className="hh-pie-rot">{t.contacto}</span>
            <a href={whatsapp(mensajeGeneral(ruta, "el pie"))} target="_blank" rel="noopener noreferrer" data-wa-origen="el pie">WhatsApp</a>
          </div>
        </nav>
      </div>
      <p className="hh-pie-agua" aria-hidden="true">
        {Array.from("CHIPIATE").map((letra, i) => (
          <span key={i} className="hh-pie-lw" style={{ "--i": i } as Vars}>
            <span className="hh-pie-l">{letra}</span>
          </span>
        ))}
      </p>
      <div className="hh-pie-base">
        <span>© 2026 Chipiate</span>
        <a href="#top" onClick={subir}>{t.arriba}</a>
      </div>
    </footer>
  );
}
