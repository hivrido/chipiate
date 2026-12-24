"use client";

/**
 * Si la promo de fundadores sigue abierta, mirado en el navegador: así los
 * precios vuelven a los de lista el día que vence, sin esperar otro build. En
 * el HTML del build se asume abierta mientras quede cupo.
 */
import { useSyncExternalStore } from "react";
import { PROMO, promoVigente } from "../lib/oferta";

const sinCambios = () => () => {};
const promoAhora = () => promoVigente();
const promoEnHtml = () => PROMO.usuarios < PROMO.cupo;

export const usePromo = () => useSyncExternalStore(sinCambios, promoAhora, promoEnHtml);
