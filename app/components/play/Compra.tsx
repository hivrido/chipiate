"use client";

/**
 * Sumarse a un plan, regalarlo, cambiarlo o tomar un pase. El pase se paga con Mercado
 * Pago cuando el panel tiene el cobro abierto; lo demás queda reservado, sin pagar; en la demostración sigue al pago de prueba. El precio que vale es el que
 * calcula el panel: lo de acá es para mostrarlo.
 */

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { Miembro, Periodo } from "../../lib/central";
import { PERMISO } from "../../lib/etiquetas";
import { fecha, pesos } from "../../lib/formato";
import type { Pase, Plan } from "../../lib/publico";
import { useCatalogo } from "./Catalogo";
import { Bien, Campo, Falla, Mandar, Persona, Segmentos, Tilde, Trampa, deForm } from "./Campos";
import Dialogo from "./Dialogo";
import { useEnvio } from "./enviar";

export type Que = { clase: "suscripcion" | "regalo"; plan: Plan } | { clase: "pase"; pase: Pase };
export type Pedido = { n: number; abierto: boolean; que: Que };
export const precioDe = (p: Plan, periodo: Periodo) => Number((periodo === "anio" ? p.anual : p.mensual) ?? 0);
const PERIODOS: [Periodo, string][] = [["mes", "Por mes"], ["anio", "Por año"]];

function Formulario({ que, planes, desde, quien, alCerrar }: { que: Que; planes: Plan[]; desde: Periodo; quien: Miembro | null; alCerrar: () => void }) {
  const router = useRouter(), { demo, cobra } = useCatalogo(), paga = cobra && que.clase === "pase", [periodo, setPeriodo] = useState(desde), [plan, setPlan] = useState(que.clase === "pase" ? null : que.plan);
  const cambia = que.clase === "suscripcion" && !!quien?.membresia, compra = useEnvio<{ orden: string }>("comprar"), cambio = useEnvio<{ token?: string; desde?: string }>("miembro");
  const { va, error } = cambia ? cambio : compra, pase = que.clase === "pase" ? que.pase : null, total = pase ? pase.precio : precioDe(plan!, periodo), corre = cambio.listo?.desde;
  const seguir = async (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    const d = deForm(e.currentTarget);
    if (cambia) { const r = await cambio.mandar({ que: "cambiar", datos: { plan: plan!.codigo, periodo } }); if (r?.token) router.push(`/pagar/${r.token}/`); return; }
    const r = await compra.mandar({ ...d, clase: que.clase, ...(pase ? { pase: pase.id } : { plan: plan!.codigo, periodo }) });
    if (r) router.push(`/pagar/${r.orden}/`);
  };
  return (
    <>
      <div className="co-lado">
        <span className="hp-kicker">{{ suscripcion: cambia ? "Cambio de plan" : "Tu membresía", regalo: "Para regalar", pase: "Edición limitada" }[que.clase]}</span>
        <h2 id="compra-titulo" className="co-nombre">{pase ? <>{pase.grupo}<em>{pase.nivel}</em></> : plan!.nombre}</h2>
        <p className="co-total" key={total}><b>{pesos(total)}</b>{pase ? "pago único" : que.clase === "regalo" ? (periodo === "anio" ? "por un año" : "por un mes") : periodo === "anio" ? "por año" : "por mes"}</p>
        {pase ? <ul className="pl-lista">{pase.beneficios.map((b) => <li key={b}>{b}</li>)}</ul>
          : que.clase === "suscripcion" && <p className="co-nota">{demo ? "Te" : "Cuando se abra el pago, te"} avisamos 7 días antes de renovar, con la fecha y el monto. La baja se hace en dos toques.</p>}
      </div>
      <div className="av-lado">
        {corre ? (
          <div className="av-listo" role="status"><Bien /><p className="av-titulo">Listo</p><p className="av-texto">Pasás a <b>{plan!.nombre}</b> el {fecha(corre)}. Hasta ese día seguís con tu plan de hoy.</p><button type="button" className="hp-btn is-primary" onClick={alCerrar}>Seguir mirando</button></div>
        ) : (
          <form className="fo" onSubmit={seguir}>
            {!pase && (que.clase === "regalo" ? (
              <Campo rotulo="Qué regalás" value={`${plan!.codigo} ${periodo}`} onChange={(e) => { const [c, p] = e.target.value.split(" "); setPlan(planes.find((x) => x.codigo === c)!); setPeriodo(p as Periodo); }} opciones={planes.flatMap((p) => PERIODOS.map(([v]) => <option key={p.codigo + v} value={`${p.codigo} ${v}`}>{`${p.nombre}, ${v === "anio" ? "un año" : "un mes"}: ${pesos(precioDe(p, v))}`}</option>))} />
            ) : <Segmentos nombre="cada" rotulo="Cada cuánto" valor={periodo} alCambiar={setPeriodo} opciones={PERIODOS} />)}
            {quien ? <p className="co-quien">{cambia ? <>Hoy tenés <b>{quien.membresia!.nombre}</b>. Si subís de plan, te descontamos los días que ya pagaste. Si bajás, el cambio corre desde la próxima renovación.</> : <>Comprás como <b>{quien.nombre}</b></>}</p> : <Persona />}
            {que.clase === "regalo" && <><Campo rotulo="Nombre de quien lo recibe" name="para_nombre" required minLength={2} maxLength={120} autoComplete="off" /><Campo rotulo="Su email o WhatsApp" name="para_contacto" required minLength={6} maxLength={160} autoComplete="off" /></>}
            {pase?.en_creditos && <Campo rotulo="Tu nombre en los créditos" name="nombre_creditos" maxLength={80} ayuda="Así va a aparecer. Lo podés dejar para después." />}
            {!cambia && <details className="co-cupon"><summary>Tengo un cupón</summary><Campo rotulo="Código" name="cupon" maxLength={40} autoCapitalize="characters" autoComplete="off" /></details>}
            {pase && <Tilde name="entendio" required>Leí y entiendo: {pase.aclaracion}</Tilde>}
            {!quien?.avisos && !cambia && <Tilde name="acepta">{PERMISO.comprar}</Tilde>}
            <Trampa />
            <Falla>{error}</Falla>
            <Mandar va={va || !!compra.listo || !!cambio.listo} clase="is-gold">{paga ? "Seguir al pago" : !demo ? "Reservar sin pagar" : cambia ? "Cambiar de plan" : "Seguir al pago de prueba"}</Mandar>
            <p className="co-chico">{paga ? "Pagás en Mercado Pago. Acá no se guardan tarjetas." : demo ? "Modo prueba: no se cobra nada." : "Hoy no pagás nada. Te escribimos cuando se abra el pago, y ahí decidís."} Al seguir aceptás los <Link href="/terminos/">términos</Link>.{(demo || paga) && " Tenés 10 días para arrepentirte."}</p>
          </form>
        )}
      </div>
    </>
  );
}

export default function Compra({ pedido, alCerrar, ...resto }: { pedido: Pedido | null; planes: Plan[]; desde: Periodo; quien: Miembro | null; alCerrar: () => void }) {
  return <Dialogo abierto={!!pedido?.abierto} alCerrar={alCerrar} titulo="compra-titulo" clase="is-compra">{pedido && <Formulario key={pedido.n} que={pedido.que} alCerrar={alCerrar} {...resto} />}</Dialogo>;
}
