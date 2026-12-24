"use client";

import { useEffect, useState } from "react";
import { esTemporada } from "../../lib/navidad";

/** El gorro navideño de Puny, en el magenta de la casa. Solo en temporada. */
export default function GorroPuny() {
  const [puesto, setPuesto] = useState(false);
  useEffect(() => {
    /* Después de hidratar: el HTML es estático y no sabe qué día es. */
    const id = setTimeout(() => setPuesto(esTemporada() || new URLSearchParams(location.search).has("navidad")), 0);
    return () => clearTimeout(id);
  }, []);
  if (!puesto) return null;
  return (
    <svg className="nav-gorro" viewBox="0 0 150 120" aria-hidden="true">
      <defs>
        <linearGradient id="nav-g1" x1="0" y1="0" x2="1" y2="0.6"><stop offset="0" stopColor="#ff6db6" /><stop offset="0.45" stopColor="#ff1b8d" /><stop offset="1" stopColor="#a30f63" /></linearGradient>
        <linearGradient id="nav-g2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" /><stop offset="0.55" stopColor="#f1e8ff" /><stop offset="1" stopColor="#c3aee8" /></linearGradient>
        <radialGradient id="nav-g3" cx="0.38" cy="0.32" r="0.75"><stop offset="0" stopColor="#fff" /><stop offset="0.6" stopColor="#f1e8ff" /><stop offset="1" stopColor="#bda6e6" /></radialGradient>
      </defs>
      {/* Mismas medidas que la caja de Puny: la cabeza queda entre x 54 y 102. */}
      <path d="M53 37C55 21 65 3 82-4c14-6 29 2 35 19 1 4-2 7-6 6-3-1-5-3-8-4 2 8 3 16 2 26-16 5-38 3-52-6Z" fill="url(#nav-g1)" />
      <path d="M103 17c-4-6-9-9-16-10" fill="none" stroke="#7d0a4c" strokeWidth="1.8" strokeLinecap="round" opacity="0.55" />
      <path d="M62 27c3-9 9-17 17-22" fill="none" stroke="#ffc2e0" strokeWidth="2.4" strokeLinecap="round" opacity="0.6" />
      {/* El ruedo abraza la gota: curvo, más bajo adelante. */}
      <path d="M53 37c14 9 36 12 53 7" fill="none" stroke="#2a0f52" strokeWidth="13" strokeLinecap="round" opacity="0.28" transform="translate(0 3)" />
      <path d="M53 36c14 9 36 12 53 7" fill="none" stroke="url(#nav-g2)" strokeWidth="12" strokeLinecap="round" />
      <g className="nav-pompon"><circle cx="117" cy="21" r="7.5" fill="url(#nav-g3)" /></g>
    </svg>
  );
}
