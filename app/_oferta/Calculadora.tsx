"use client";

/**
 * «¿Cuánto tiempo te devolvemos?»: tres datos —horas por semana, precio de un
 * servicio y plan— y dos resultados que se recalculan al escribir. La cuenta
 * es `cuentaTiempo` (oferta-explicado.ts); los planes y precios salen de
 * PLANES. Es una estimación y lo dice: no promete resultados.
 *
 * `calculator_used` se mide una vez por visita, al primer cambio.
 */
import { useId, useRef, useState } from "react";
import { usePromo } from "./usePromo";
import { medir } from "../lib/medir";
import { PLANES, T, usd, wa, whatsappNumber, type Lang } from "../lib/oferta";
import { CALCULADORA, TEXTOS_EXPLICADO, cuentaTiempo } from "../lib/oferta-explicado";

const numero = (s: string) => (s.trim() === "" ? NaN : Number(s.replace(",", ".")));

export default function Calculadora({ lang }: { lang: Lang }) {
  const c = TEXTOS_EXPLICADO[lang].calc;
  const tp = T[lang].planes;
  const id = useId();
  const [horas, setHoras] = useState(String(CALCULADORA.horasSemana));
  const [precio, setPrecio] = useState(String(CALCULADORA.precioServicio));
  const [planId, setPlanId] = useState((PLANES.find((p) => p.destacado) ?? PLANES[0]).id);
  const usada = useRef(false);
  const promo = usePromo();

  const plan = PLANES.find((p) => p.id === planId) ?? PLANES[0];
  const { horasMes, servicios } = cuentaTiempo(numero(horas), numero(precio), promo ? plan.mes : plan.lista);
  const href = wa(whatsappNumber, TEXTOS_EXPLICADO[lang].empezar(plan.nombre[lang]));

  const cambio = (fn: (x: string) => void) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    fn(e.target.value);
    if (!usada.current) {
      usada.current = true;
      medir("calculator_used");
    }
  };

  const h = horasMes !== null ? c.horasRes(horasMes) : null;
  const s = servicios !== null ? c.serviciosRes(servicios) : null;

  return (
    <div className="ofx-calc">
      <div className="ofx-calc-campos">
        <label className="ofx-campo" htmlFor={`${id}-h`}>
          <span>{c.horas}</span>
          <input id={`${id}-h`} type="number" inputMode="decimal" min={0} max={168} step={1} value={horas} onChange={cambio(setHoras)} />
        </label>
        <label className="ofx-campo" htmlFor={`${id}-p`}>
          <span>{c.precio}</span>
          <input id={`${id}-p`} type="number" inputMode="decimal" min={0} step={1} value={precio} onChange={cambio(setPrecio)} />
        </label>
        <label className="ofx-campo" htmlFor={`${id}-pl`}>
          <span>{c.plan}</span>
          <select id={`${id}-pl`} value={planId} onChange={cambio(setPlanId)}>
            {PLANES.map((p) => (
              <option key={p.id} value={p.id}>
                {tp.plan(p.nombre[lang])} · {usd(promo ? p.mes : p.lista, lang)} {tp.porMes}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="ofx-calc-res" aria-live="polite" aria-atomic="true">
        {h && s ? (
          <>
            <p className="ofx-calc-linea">{h[0]}<b>{h[1]}</b>{h[2]}</p>
            <p className="ofx-calc-linea">{s[0]}<b>{s[1]}</b>{s[2]}</p>
          </>
        ) : (
          <p className="ofx-calc-linea is-vacia">{c.completar}</p>
        )}
        <p className="ofx-calc-nota">{c.nota}</p>
        {href ? (
          <a className="dw-hero-btn" href={href} target="_blank" rel="noopener noreferrer" data-medir="quote_click" data-medir-item={`calc:${plan.id}`}>
            {c.boton}
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
              <path d="M5 12h14M12 5l7 7-7 7" />
            </svg>
          </a>
        ) : null}
      </div>
    </div>
  );
}
