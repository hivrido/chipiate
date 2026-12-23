"use client";

import CatalogoRubros, { type TextosCatalogo } from "../components/catalogo/CatalogoRubros";
import type { Icono, Rubro } from "../components/catalogo/reservas";
import type { TipoFondo } from "../components/ui/FondoFicha";
import { AREAS, FUNCIONES, GRUPOS_FUNCIONES, T, type Lang } from "../lib/oferta";

/**
 * Todo lo que hace Chipiate, en un solo catálogo dentro de «¿Qué puede
 * hacer…?» (Asistente.tsx): primero las funciones del asistente, por grupo,
 * y después las áreas de agentes con lo que hacen como conjunto. Son las
 * piezas 3D del catálogo de GROW DIGITAL (/diseno-web): cada una abre su
 * modal; las funciones traen ahí su ejemplo de chat. Es cliente porque el
 * catálogo recibe una función (el mensaje), que no puede cruzar desde un
 * componente de servidor.
 */

const MARCA = "Chipiate";

/* Cada pieza con su dibujo de fondo, sin que dos vecinas lo repitan. */
const FONDO: Record<string, TipoFondo> = {
  asistente: "orbita",
  ahorro: "panal",
  crea: "grafico",
  ventas: "ondas",
  creatividad: "trazos",
  redes: "red",
  administracion: "columnas",
  inteligencia: "grafico",
};

const ICONO: Record<string, Icono> = {
  asistente: "chat",
  ahorro: "etiqueta",
  crea: "enlace",
  ventas: "reloj",
  creatividad: "capas",
  redes: "avion",
  administracion: "tarjeta",
  inteligencia: "pulso",
};

export default function Capacidades({ lang }: { lang: Lang }) {
  const t = T[lang];
  const unidad = t.fichas.unidadFunciones;
  const funcion = new Map(FUNCIONES.map((f) => [f.id, f]));

  const grupos: Rubro[] = GRUPOS_FUNCIONES.map((g) => ({
    rubro: g.nombre[lang],
    icono: ICONO[g.id] ?? "capas",
    fondo: FONDO[g.id],
    unidad,
    sistemas: g.funciones.flatMap((id) => {
      const f = funcion.get(id);
      if (!f) return [];
      const nombre = f.fondo ? `${f.nombre[lang]} · ${t.asistente.fondo}` : f.nombre[lang];
      return [[nombre, f.texto[lang], [f.pedido[lang], f.respuesta[lang]]] as Rubro["sistemas"][number]];
    }),
  }));

  const areas: Rubro[] = AREAS.map((a) => ({
    rubro: a.nombre[lang],
    icono: ICONO[a.id] ?? "capas",
    fondo: FONDO[a.id],
    unidad,
    sistemas: [
      ...a.agentes.map((g): Rubro["sistemas"][number] => [
        g.status === "proximamente" ? `${g.nombre[lang]} · ${t.fichas.pronto}` : g.nombre[lang],
        g.texto[lang],
      ]),
      ...(a.funciones ?? []).map((f): Rubro["sistemas"][number] => [f.nombre[lang], f.texto[lang]]),
    ],
  }));

  const textos: TextosCatalogo = { ...t.fichas, mensaje: t.msj.area, vos: t.asistente.vos, marca: MARCA };
  return <CatalogoRubros items={[...grupos, ...areas]} textos={textos} />;
}
