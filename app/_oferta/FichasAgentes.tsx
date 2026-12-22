"use client";

import CatalogoRubros, { type TextosCatalogo } from "../components/catalogo/CatalogoRubros";
import type { Icono, Rubro } from "../components/catalogo/reservas";
import type { TipoFondo } from "../components/ui/FondoFicha";
import { AREAS, T, type Lang } from "../lib/oferta";

/**
 * Las áreas de agentes como las piezas 3D del catálogo de GROW DIGITAL
 * (/diseno-web): cada área abre su modal con los agentes y el botón para
 * contratarla por WhatsApp. Es cliente porque el catálogo recibe una función
 * (el mensaje), que no puede cruzar desde un componente de servidor.
 */

/* Cada área con su dibujo de fondo: lo que hace, contado en movimiento. */
const FONDO: Record<string, TipoFondo> = {
  ventas: "ondas",
  creatividad: "trazos",
  redes: "red",
  administracion: "columnas",
  inteligencia: "grafico",
};

const ICONO: Record<string, Icono> = {
  ventas: "reloj",
  creatividad: "capas",
  redes: "avion",
  administracion: "tarjeta",
  inteligencia: "pulso",
};

export default function FichasAgentes({ lang }: { lang: Lang }) {
  const t = T[lang];
  const items: Rubro[] = AREAS.map((a) => ({
    rubro: a.nombre[lang],
    icono: ICONO[a.id] ?? "capas",
    fondo: FONDO[a.id],
    sistemas: a.agentes.map((g) => [
      g.status === "proximamente" ? `${g.nombre[lang]} · ${t.fichas.pronto}` : g.nombre[lang],
      g.texto[lang],
    ]),
  }));
  const textos: TextosCatalogo = { ...t.fichas, mensaje: t.msj.area };
  return <CatalogoRubros items={items} textos={textos} />;
}
