"use client";

/**
 * El pago de un pase con Mercado Pago, la reserva de lo que todavía no se cobra y el pago de prueba de la demostración. En el de prueba, aprobar o rechazar hace el mismo recorrido que un cobro
 * real: el aviso firmado llega al panel y el panel decide. Acá no se piden ni
 * se guardan tarjetas.
 */

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { Orden } from "../../lib/central";
import { cuando, fecha, minSeg, pesos } from "../../lib/formato";
import { Bien, Campo, Falla } from "./Campos";
import { useEnvio } from "./enviar";

/** Lo que falta para que venza. Al llegar a cero la página pregunta de nuevo cómo quedó.
    El tope cubre un reloj atrasado en el equipo de quien mira. */
function Reloj({ hasta, alVencer }: { hasta: string; alVencer: () => void }) {
  const [quedan, setQuedan] = useState<number | null>(null);
  useEffect(() => {
    let t: ReturnType<typeof setTimeout>;
    const ver = () => { const s = Math.min(1800, Math.max(0, Math.ceil((new Date(hasta).getTime() - Date.now()) / 1000))); setQuedan(s); if (s) t = setTimeout(ver, 1000); else alVencer(); };
    ver();
    return () => clearTimeout(t);
  }, [hasta, alVencer]);
  return quedan === null ? null : <time aria-label="Tiempo para terminar">{minSeg(quedan)}</time>;
}

type Texto = { titulo: string; texto: React.ReactNode; ir: [string, string][] };
function listo(o: Orden): Texto {
  const sigue = o.renueva && <> Se renueva el {fecha(o.renueva.fecha)} por {pesos(o.renueva.monto)}, y te avisamos siete días antes.</>;
  if (o.clase === "entrada") return { titulo: "Nos vemos ahí", texto: <>Tu lugar para <b>{o.evento?.titulo}</b> está confirmado{o.evento && <>: {cuando(o.evento.inicio)}</>}.</>, ir: o.entrada ? [["Ver mi entrada", `/entrada/${o.entrada}/`]] : [] };
  if (o.clase === "regalo") return { titulo: "Regalo listo", texto: "Ya quedó a su nombre. No se renueva solo.", ir: [["Volver a la portada", "/"]] };
  if (o.clase === "pase") return { titulo: "Sos parte del comienzo", texto: <>Tu <b>{o.detalle}</b> ya está a tu nombre. Los beneficios aparecen en tu espacio.</>, ir: [["Ir a mi espacio", "/mi-espacio/"]] };
  return { titulo: "Ya sos parte", texto: <>Tu plan está activo.{sigue}</>, ir: [["Ir a mi espacio", "/mi-espacio/"], ["Ver los eventos", "/eventos/"]] };
}
function queDice(o: Orden): Texto {
  const volver: [string, string][] = o.evento ? [["Volver al evento", `/eventos/${o.evento.slug}/`]] : [["Volver a los planes", "/planes/"]];
  const real = o.modo === "real";
  if (o.en_curso && (o.estado === "pendiente" || o.estado === "vencida")) return { titulo: "Tu pago está en revisión", texto: "Mercado Pago lo está confirmando. No hace falta que pagues de nuevo: apenas se apruebe, aparece acá y en tu espacio.", ir: [["Ir a mi espacio", "/mi-espacio/"]] };
  switch (o.estado) {
    case "reservada": return { titulo: "Tu lugar está reservado", texto: <>No pagaste nada. Te escribimos cuando se abra el pago y ahí decidís. La reserva se ve y se cancela desde tu espacio.</>, ir: [["Ir a mi espacio", "/mi-espacio/"], ["Volver a la portada", "/"]] };
    case "pagada": return listo(o);
    case "reembolsada": return { titulo: "Compra devuelta", texto: "Te arrepentiste a tiempo: se devolvió el total y no queda nada pendiente.", ir: volver };
    case "vencida": return { titulo: "Se pasó el tiempo", texto: "Esta compra venció y no se cobró nada. Podés empezar otra cuando quieras.", ir: volver };
    case "anulada": case "rechazada": return { titulo: "Esta compra se cerró", texto: "Ya no se puede pagar, y no se cobró nada.", ir: volver };
    default: if (real) return { titulo: o.rechazos ? "El pago no salió" : "Un paso más", texto: o.rechazos ? "Mercado Pago no lo aprobó y no se cobró nada. Tu lugar sigue guardado: probá de nuevo o con otro medio." : "Terminás el pago en Mercado Pago y volvés acá. Tu lugar queda guardado mientras tanto.", ir: [] };
      return { titulo: o.rechazos ? "El pago no salió" : "Un paso más", texto: o.rechazos ? "La prueba fue rechazada y no se cobró nada. Tu compra sigue abierta: probá de nuevo." : "Esta pantalla ocupa el lugar del medio de pago. Elegí qué responde y mirá qué pasa. No se cobra nada ni se piden tarjetas.", ir: [] };
  }
}

export default function Pagar({ o, token }: { o: Orden; token: string }) {
  const router = useRouter(), { va, error, mandar } = useEnvio<{ ir?: string }>("pagar"), [como, setComo] = useState(""), refrescar = router.refresh, d = queDice(o), real = o.modo === "real", abierta = o.estado === "pendiente" && !o.en_curso, reservada = o.estado === "reservada", paso = `${o.estado}${o.rechazos}${o.en_curso ?? ""}`, dice = useRef<HTMLDivElement>(null), visto = useRef(paso);
  /* En el teléfono los botones quedan debajo del título: al cambiar, la respuesta se trae a la vista. */
  useEffect(() => { if (visto.current === paso) return; visto.current = paso; dice.current?.scrollIntoView({ block: "center", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); }, [paso]);
  /* En revisión, la página vuelve a preguntar sola. */
  useEffect(() => { if (!o.en_curso) return; const t = setInterval(refrescar, 15000); return () => clearInterval(t); }, [o.en_curso, refrescar]);
  /* Quien vuelve atrás desde Mercado Pago encuentra el botón listo, no girando. */
  useEffect(() => { const v = (e: PageTransitionEvent) => { if (e.persisted) location.reload(); }; addEventListener("pageshow", v); return () => removeEventListener("pageshow", v); }, []);
  const pagar = async (c: string, email?: string) => { setComo(c); const r = await mandar({ token, como: c, email }); if (r?.ir) location.assign(r.ir); else refrescar(); };
  const boton = (c: string, texto: string, clase: string) => <button type="button" className={`hp-btn ${clase}`} disabled={va} aria-busy={va && como === c} onClick={() => pagar(c)}>{va && como === c ? <><span className="fo-gira" aria-hidden="true" />Un segundo…</> : texto}</button>;
  return (
    <div className="pa">
      <div className="pa-que" key={paso} ref={dice} role="status">
        {(o.estado === "pagada" || reservada) && <Bien />}
        <h1>{d.titulo}</h1>
        <p>{d.texto}</p>
        {d.ir.length > 0 && <div className="hp-hero-actions">{d.ir.map(([t, a], i) => <Link key={a} href={a} className={`hp-btn ${i ? "is-ghost" : "is-gold"}`}>{t}</Link>)}</div>}
      </div>
      <section className="pa-caja" aria-label="Detalle de la compra">
        <p className="pa-modo">{reservada ? "RESERVA SIN PAGAR" : real ? "MERCADO PAGO" : "MODO PRUEBA"}{abierta && <Reloj hasta={o.vence} alVencer={refrescar} />}</p>
        <dl>
          <div><dt>{o.detalle}</dt><dd>{pesos(o.bruto)}</dd></div>
          {o.descuento > 0 && <div><dt>Descuento</dt><dd>-{pesos(o.descuento)}</dd></div>}
        </dl>
        <div className="tk-corte" aria-hidden="true" />
        <dl><div className="is-total"><dt>{o.estado === "pagada" ? real ? "Pagado" : "Pagado, de prueba" : reservada ? "Precio" : "Total"}</dt><dd>{pesos(o.total)}</dd></div></dl>
        {abierta && (
          <>
            {o.renueva && <p className="pa-chico">Se renueva el {fecha(o.renueva.fecha)} por {pesos(o.renueva.monto)}. Te avisamos siete días antes y la baja se hace en dos toques.</p>}
            {o.aclaracion && <p className="pa-chico">{o.aclaracion}</p>}
            <Falla>{error}</Falla>
            {real ? (
              <form className="pa-botones" onSubmit={(e) => { e.preventDefault(); pagar("mercadopago", String(new FormData(e.currentTarget).get("email") ?? "")); }}>
                {o.pide_email && <Campo rotulo="Tu email" name="email" type="email" required maxLength={160} autoComplete="email" ayuda="Mercado Pago te manda ahí el comprobante." />}
                <button className="hp-btn is-gold" disabled={va} aria-busy={va}>{va ? <><span className="fo-gira" aria-hidden="true" />Abriendo Mercado Pago…</> : `Pagar ${pesos(o.total)}`}</button>
                <p className="pa-chico">Se abre Mercado Pago. Tenés 10 días para arrepentirte y te devolvemos todo.</p>
              </form>
            ) : <div className="pa-botones">
              {boton("aprobar", "Aprobar el pago de prueba", "is-gold")}
              {boton("rechazar", "Rechazar el pago de prueba", "is-ghost")}
              {o.mercadopago && boton("mercadopago", "Probar con Mercado Pago", "is-primary")}
            </div>}
          </>
        )}
        {reservada && o.aclaracion && <p className="pa-chico">{o.aclaracion}</p>}
        <p className="pa-chico">{reservada ? "Reserva" : "Compra"} n.º {o.numero}{o.pagada && `, ${cuando(o.pagada)}`}</p>
      </section>
    </div>
  );
}
