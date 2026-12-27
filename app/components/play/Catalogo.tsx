"use client";

/** El catálogo publicado, para todas las piezas del navegador. Lo lee el layout en el servidor. */

import { createContext, useContext, useEffect, useMemo } from "react";
import { armar, type Ficha } from "../../lib/catalog";
import { anotarOrigen } from "./enviar";

type Base = { fichas: Ficha[]; demo: boolean; /** El Pase Fundador se paga de verdad; si no, se reserva. */ cobra: boolean; hay: { eventos: boolean; planes: boolean; artistas: boolean } };
const Contexto = createContext<Base & ReturnType<typeof armar>>(null!);
export const useCatalogo = () => useContext(Contexto);

export default function Catalogo({ fichas, demo, cobra, hay, children }: Base & { children: React.ReactNode }) {
  const valor = useMemo(() => ({ fichas, demo, cobra, hay, ...armar(fichas) }), [fichas, demo, cobra, hay]);
  useEffect(anotarOrigen, []);
  return <Contexto value={valor}>{children}</Contexto>;
}
