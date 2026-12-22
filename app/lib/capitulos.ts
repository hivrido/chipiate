/**
 * El capítulo de los agentes IA —la colmena— que «Cómo funciona» muestra
 * con su escena animada (components/sections/CapituloHome.tsx).
 */

export type Capitulo = {
  id: string;
  n: string;
  titulo: string;
  kicker: string;
  meta: string;
  cuerpo: string;
  tags: string[];
  acento: string;
};

/** El id del capítulo de la colmena. */
export const COLMENA_ID = "colmena";

export const CAPITULOS: Capitulo[] = [
  {
    id: COLMENA_ID,
    n: "01",
    titulo: "AGENTES",
    kicker: "Agentes IA",
    meta: "Trabajan solos las 24 horas",
    cuerpo:
      "Colmenas de agentes IA que operan solas: atienden consultas, califican interesados, ejecutan procesos y reportan a escala. Conectados a tu CRM, tus campañas y tus canales de comunicación, trabajando mientras dormís. Es PUNY, el motor que corre dentro de Chipiate, adaptado a tu negocio.",
    tags: ["Multi-agente", "CRM", "Autónomo", "24/7"],
    acento: "#39FF88",
  },
];
