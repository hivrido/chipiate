"use client";

/**
 * Los planes: tarjetas, comparación, Pase Fundador y regalo. Precios,
 * beneficios y cupos los pone el panel. Lo que destaca cada tarjeta sale de
 * comparar cada plan con el anterior.
 */

import { useState } from "react";
import type { Miembro, Periodo } from "../../lib/central";
import { cuantos, pesos } from "../../lib/formato";
import type { Beneficio, Pase, Plan } from "../../lib/publico";
import { BotonAvisame } from "./Avisame";
import { Segmentos } from "./Campos";
import { useCatalogo } from "./Catalogo";
import Compra, { precioDe, type Pedido, type Que } from "./Compra";

/** La luz de la tarjeta sigue al puntero (compras.css). Con movimiento reducido no la usa. */
const sigue = (e: React.PointerEvent<HTMLElement>) => {
  if (e.pointerType !== "mouse") return;
  const c = e.currentTarget, r = c.getBoundingClientRect();
  c.style.setProperty("--px", String((e.clientX - r.left) / r.width)); c.style.setProperty("--py", String((e.clientY - r.top) / r.height));
};
const suelta = (e: React.PointerEvent<HTMLElement>) => { e.currentTarget.style.removeProperty("--px"); e.currentTarget.style.removeProperty("--py"); };

const Si = () => <svg className="pl-si" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>;
function Valor({ v = "No" }: { v?: string }) {
  if (v === "No") return <><span className="pl-no" aria-hidden="true" /><span className="hp-sr">No</span></>;
  if (v === "Sí") return <><Si /><span className="hp-sr">Sí</span></>;
  return v.startsWith("Sí, ") ? <><Si /><span className="hp-sr">Sí, </span>{v.slice(4)}</> : <>{v}</>;
}
/** Lo que un plan suma sobre el anterior. */
const suma = (beneficios: Beneficio[], codigo: string, antes?: string) =>
  beneficios.flatMap((b) => { const v = b.valores[codigo] ?? "No"; return v === "No" || (antes && b.valores[antes] === v) ? [] : [v === "Sí" ? b.nombre : `${b.nombre}: ${v.replace(/^Sí, /, "").toLowerCase()}`]; });

/** Una butaca por pase: encendidas las que quedan. */
function Sala({ cupo, quedan }: { cupo: number; quedan: number }) {
  const porFila = cupo <= 20 ? 10 : cupo <= 80 ? 20 : 25, filas = Math.ceil(cupo / porFila);
  return (
    <svg className="pf-sala" viewBox={`0 0 ${porFila * 10} ${filas * 11}`} preserveAspectRatio="xMinYMid" role="img" aria-label={`Quedan ${quedan} de ${cupo}`}>
      {Array.from({ length: cupo }, (_, i) => <path key={i} d={`M${(i % porFila) * 10 + 1.2} ${Math.floor(i / porFila) * 11 + 9.4}v-5a3.8 3.8 0 017.6 0v5z`} className={i < cupo - quedan ? "is-de-alguien" : undefined} style={{ animationDelay: `${(i % porFila) * 18 + Math.floor(i / porFila) * 60}ms` }} />)}
    </svg>
  );
}

export default function Planes({ planes, beneficios, pases, quien }: { planes: Plan[]; beneficios: Beneficio[]; pases: Pase[]; quien: Miembro | null }) {
  const { demo, cobra } = useCatalogo(), reservado = quien?.compras.filter((c) => c.estado === "reservada") ?? [], [periodo, setPeriodo] = useState<Periodo>("mes"), [pedido, setPedido] = useState<Pedido | null>(null), pagos = planes.filter((p) => !p.gratis);
  const abrir = (que: Que) => setPedido((p) => ({ n: (p?.n ?? 0) + 1, abierto: true, que })), cerrar = () => setPedido((p) => p && { ...p, abierto: false });
  const ahorro = Math.max(0, ...pagos.map((p) => 1 - Number(p.anual ?? 0) / (12 * Number(p.mensual || 1)))), propuesto = pagos.some((p) => !p.a_la_venta), mio = (quien?.membresia ?? quien?.plan)?.codigo;
  return (
    <>
      <div className="pl-cada"><Segmentos nombre="periodo" rotulo="Precio por mes o por año" valor={periodo} alCambiar={setPeriodo} opciones={[["mes", "Por mes"], ["anio", <>Por año{ahorro > 0.01 && <small>{Math.round(ahorro * 100)}% menos</small>}</>]]} /></div>
      <div className="pl-tres">
        {planes.map((p, i) => {
          const antes = planes[i - 1], total = precioDe(p, periodo), ahorra = periodo === "anio" ? 12 * precioDe(p, "mes") - total : 0;
          return (
            <article key={p.codigo} className={`pl${i === planes.length - 1 ? " is-vip" : ""}${i === 0 ? " is-libre" : ""}`} onPointerMove={sigue} onPointerLeave={suelta}>
              <header>
                <h2 className="pl-nombre">{p.nombre}</h2>
                {p.bajada && <p className="pl-bajada">{p.bajada}</p>}
              </header>
              <p className="pl-precio" key={`${p.codigo}${periodo}`}><b>{p.gratis ? "Gratis" : pesos(total)}</b>{!p.gratis && <span>{periodo === "anio" ? "por año" : "por mes"}</span>}</p>
              <p className="pl-nota">{p.gratis ? "Siempre" : <>{p.a_la_venta ? "Precio final" : "Precio propuesto, final"}{ahorra > 0 && <b>Ahorrás {pesos(ahorra)}</b>}</>}</p>
              <div className="tk-corte" aria-hidden="true" />
              <p className="pl-mas">{antes ? `Todo lo de ${antes.nombre}, y además` : "Para empezar"}</p>
              <ul className="pl-lista">{suma(beneficios, p.codigo, antes?.codigo).map((x) => <li key={x}><Si />{x}</li>)}</ul>
              {mio === p.codigo ? <p className="pl-tuyo">{p.gratis ? "Ya sos parte" : "Es tu plan"}</p>
                : reservado.some((c) => c.plan === p.codigo && c.clase !== "regalo") ? <p className="pl-tuyo">Lo tenés reservado</p>
                : p.gratis ? !quien && <BotonAvisame className="hp-btn is-ghost">Sumarme gratis</BotonAvisame>
                : <button type="button" className={`hp-btn ${i === planes.length - 1 ? "is-gold" : "is-primary"}`} onClick={() => abrir({ clase: "suscripcion", plan: p })} aria-haspopup="dialog">{quien?.membresia ? `Cambiar a ${p.nombre}` : `Quiero ${p.nombre}`}</button>}
            </article>
          );
        })}
      </div>
      {!demo && pagos.length > 0 && <p className="pl-prueba"><b>{cobra ? "Los planes todavía no se pagan." : "Hoy no pagás nada."}</b> Reservás tu lugar y te escribimos cuando se abra el pago.</p>}
      {demo && propuesto && <p className="pl-prueba"><b>Modo prueba.</b> Los precios son una propuesta y las compras no cobran nada.</p>}

      {beneficios.length > 0 && (
        <section className="pg-bloque">
          <h2 className="pg-h2">Uno al lado del otro</h2>
          <table className="pl-tabla" role="table">
            <caption className="hp-sr">Qué incluye cada plan</caption>
            <thead role="rowgroup"><tr role="row"><td role="cell" />{planes.map((p) => <th key={p.codigo} scope="col" role="columnheader">{p.nombre}</th>)}</tr></thead>
            <tbody role="rowgroup">{beneficios.map((b) => <tr key={b.nombre} role="row"><th scope="row" role="rowheader">{b.nombre}</th>{planes.map((p) => <td key={p.codigo} role="cell"><Valor v={b.valores[p.codigo]} /></td>)}</tr>)}</tbody>
          </table>
        </section>
      )}

      {[...new Set(pases.map((p) => p.grupo))].map((grupo) => {
        const suyos = pases.filter((p) => p.grupo === grupo), [, nombre, obra] = /^(.*\S)\s+(\S+)$/.exec(grupo) ?? [, "", grupo];
        return (
          <section key={grupo} className="pf" id="fundador">
            <header className="pf-cabeza">
              <span className="hp-kicker">Edición limitada, pago único</span>
              <h2 className="pf-titulo"><small>{nombre}</small>{obra}</h2>
              <p>{suyos[0].aclaracion}</p>
            </header>
            <div className="pf-tres">
              {suyos.map((p) => (
                <article key={p.id} className="pf-t">
                  <div className="pf-talon"><h3>{p.nivel}</h3><p className="pl-precio"><b>{pesos(p.precio)}</b></p></div>
                  <ul className="pl-lista">{p.beneficios.map((b) => <li key={b}><Si />{b}</li>)}</ul>
                  <div className="pf-cupo">
                    <Sala cupo={p.cupo} quedan={p.quedan} />
                    <p>{p.quedan > 0 ? <><b>{cuantos(p.quedan)}</b> de {cuantos(p.cupo)} disponibles</> : "Agotado"}</p>
                    {quien?.pases.some((x) => x.grupo === p.grupo && x.nivel === p.nivel) ? <p className="pl-tuyo">Ya es tuyo</p>
                      : reservado.some((c) => c.pase === p.id) ? <p className="pl-tuyo">Lo tenés reservado</p>
                      : <button type="button" className="hp-btn is-gold" disabled={p.quedan < 1} onClick={() => abrir({ clase: "pase", pase: p })} aria-haspopup="dialog">Ser {p.nivel}</button>}
                  </div>
                </article>
              ))}
            </div>
          </section>
        );
      })}

      {pagos.length > 0 && (
        <section className="pg-bloque pl-regalo">
          <div><h2 className="pg-h2">¿Es para alguien más?</h2><p>Regalá un mes o un año. Queda a su nombre y no se renueva solo.</p></div>
          <button type="button" className="hp-btn is-ghost" onClick={() => abrir({ clase: "regalo", plan: pagos[0] })} aria-haspopup="dialog">Regalar Chipiate</button>
        </section>
      )}
      <Compra pedido={pedido} planes={pagos} desde={periodo} quien={quien} alCerrar={cerrar} />
    </>
  );
}
