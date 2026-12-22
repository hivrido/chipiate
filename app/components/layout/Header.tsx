"use client";
import { useState } from "react";
import Logo from "../ui/Logo";
import ScrambleLink from "../ui/ScrambleLink";
import WaGeneral from "../ui/WaGeneral";
import type { Lang } from "../../lib/oferta";
import "./header-home.css";

/* El menú es el mapa de la página: sus secciones, en el orden en que
   aparecen, y la otra lengua al final. Las anclas existen en la portada y en
   cada página de rubro (Oferta.tsx), así que el mismo menú sirve en todas. */
const TEXTOS = {
  es: {
    inicio: "/",
    otra: "/en/",
    empezar: "Empezar",
    empezarAria: "Empezar: armá tu colmena de agentes",
    menu: "Menú",
    abrir: "Menu",
    cerrar: "Cerrar",
    navegacion: "Navegación",
    contacto: "+ Contacto",
    items: [
      { label: "Inicio", href: "/" },
      { label: "Cómo funciona", href: "#como-funciona" },
      { label: "Qué podés contratar", href: "#oferta" },
      { label: "Por rubro", href: "#rubros" },
      { label: "Preguntas frecuentes", href: "#preguntas" },
      { label: "English", href: "/en/", lang: "en" },
    ],
  },
  en: {
    inicio: "/en/",
    otra: "/",
    empezar: "Start",
    empezarAria: "Start: build your agent hive",
    menu: "Menu",
    abrir: "Menu",
    cerrar: "Close",
    navegacion: "Navigation",
    contacto: "+ Contact",
    items: [
      { label: "Home", href: "/en/" },
      { label: "How it works", href: "#como-funciona" },
      { label: "What you can hire", href: "#oferta" },
      { label: "By industry", href: "#rubros" },
      { label: "FAQ", href: "#preguntas" },
      { label: "Español", href: "/", lang: "es" },
    ],
  },
} as const;

/**
 * El header: el logo que se dibuja, la píldora dorada que lleva al celular de
 * «Armá tu colmena» y el menú lateral.
 *
 * @param logoDelay Retardo del dibujo del logo: el valor por defecto espera al
 *   preloader; en una página sin él hay que acortarlo o el header se ve vacío.
 */
export default function Header({ lang = "es", logoDelay }: { lang?: Lang; logoDelay?: number }) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  const t = TEXTOS[lang];

  return (
    <>
      <header className="main-header">
        <a href={t.inicio} className="logo-holder" onClick={close} aria-label="Chipiate">
          <Logo delay={logoDelay} />
        </a>

        <div className="header-right">
          <div className="header-social">
            <a href="#arma" className="play-btn" aria-label={t.empezarAria}>
              <span className="play-btn-ico" aria-hidden="true">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M9 6.5v11l9-5.5z" fill="currentColor" /></svg>
              </span>
              <span className="play-btn-txt" aria-hidden="true">{t.empezar}</span>
            </a>
          </div>
          <div
            className={`nav-btn-wrap${open ? " open" : ""}`}
            onClick={() => setOpen((v) => !v)}
            onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setOpen((v) => !v); } }}
            role="button"
            tabIndex={0}
            aria-label={t.menu}
            aria-expanded={open}
          >
            <span className="nav-btn-text">{open ? t.cerrar : t.abrir}</span>
            <div className="nav-btn-lines">
              <span />
              <span />
              <span />
            </div>
          </div>
        </div>
      </header>

      <div className={`nav-overlay-bg${open ? " open" : ""}`} onClick={close} />

      <nav className={`nav-drawer nav-drawer-home${open ? " open" : ""}`} aria-label={t.navegacion}>
        <div className="nav-title-dec">{t.navegacion}</div>
        <ul className="nav-menu">
          {t.items.map((item, i) => (
            <li key={item.href}>
              <ScrambleLink
                label={item.label}
                href={item.href}
                index={i}
                delay={open ? `${i * 0.05 + 0.1}s` : "0s"}
                onClick={close}
              />
            </li>
          ))}
        </ul>
        <div className="nav-cta">
          <WaGeneral lugar="el menú">{t.contacto}</WaGeneral>
        </div>
      </nav>
    </>
  );
}
