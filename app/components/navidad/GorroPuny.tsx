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
    <svg className="nav-gorro" viewBox="0 0 120 96" aria-hidden="true">
      <defs>
        <linearGradient id="nav-g1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ff5fae" /><stop offset="0.5" stopColor="#ff1b8d" /><stop offset="1" stopColor="#a30f63" /></linearGradient>
        <linearGradient id="nav-g2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" /><stop offset="1" stopColor="#d9c8f5" /></linearGradient>
      </defs>
      <path d="M18 74C22 40 40 12 66 10c22-1 38 14 42 38-9-8-18-10-26-7 6 9 9 20 10 33Z" fill="url(#nav-g1)" />
      <path d="M70 41c7-6 16-6 25-1" fill="none" stroke="#7d0a4c" strokeWidth="3" strokeLinecap="round" opacity="0.55" />
      <g className="nav-pompon"><circle cx="108" cy="54" r="11" fill="url(#nav-g2)" /></g>
      <rect x="8" y="68" width="92" height="22" rx="11" fill="url(#nav-g2)" />
    </svg>
  );
}
