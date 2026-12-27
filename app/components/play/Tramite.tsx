"use client";

/**
 * Consultas, arrepentimiento, baja y pedidos sobre datos personales. Cada uno
 * entra a Atención con su plazo y devuelve un código en la misma pantalla. No
 * hace falta tener cuenta ni explicar nada.
 */

import { useState } from "react";
import Link from "next/link";
import { cuando } from "../../lib/formato";
import { Bien, Campo, Falla, Mandar, Persona, Trampa, aLaVista, deForm } from "./Campos";
import { useEnvio } from "./enviar";

const TEMAS: [string, string, string][] = [["consulta", "", "Una consulta"], ["consulta", "Prensa", "Prensa"], ["consulta", "Marcas y colaboraciones", "Marcas y colaboraciones"], ["consulta", "Quiero ser parte de una obra", "Quiero ser parte de una obra"], ["datos", "", "Mis datos personales"]];
export default function Tramite({ que, titulo, boton }: { que: "consulta" | "arrepentimiento" | "baja"; titulo: string; boton: string }) {
  const { va, error, listo, mandar } = useEnvio<{ codigo?: string; vence?: string }>("tramite"), [tema, setTema] = useState(0), pide = que === "consulta" ? TEMAS[tema][0] : que;
  if (listo) return (
    <div className="es-caja" role="status" ref={aLaVista}>
      <Bien />
      <h2 className="re-titulo">Lo recibimos</h2>
      {listo.codigo && <p className="tr-codigo">{listo.codigo}</p>}
      <p className="co-nota">Guardá este código: es tu comprobante.{listo.vence && ` Te respondemos antes del ${cuando(listo.vence)}, por el medio que nos dejaste.`}</p>
      <Link href="/" className="hp-btn is-primary">Volver a la portada</Link>
    </div>
  );
  return (
    <form className="es-caja fo" onSubmit={(e) => { e.preventDefault(); const d = deForm(e.currentTarget), t = TEMAS[tema][1]; delete d.tema; void mandar({ ...d, que: pide, ...(que === "consulta" && t ? { detalle: `[${t}] ${d.detalle ?? ""}` } : {}) }); }}>
      <h2 className="re-titulo">{titulo}</h2>
      {que === "consulta" && <Campo rotulo="Sobre qué" name="tema" value={tema} onChange={(e) => setTema(Number(e.target.value))} opciones={TEMAS.map(([, , t], i) => <option key={t} value={i}>{t}</option>)} />}
      <Persona />
      {que !== "consulta" && <Campo rotulo="Qué compraste (si lo tenés a mano)" name="compra" maxLength={80} placeholder={que === "baja" ? "Chipiate VIP" : "Número de compra, plan o evento"} />}
      <Campo rotulo={pide === "consulta" ? "Contanos" : "Algo que quieras sumar (opcional)"} name="detalle" area required={pide === "consulta"} minLength={pide === "consulta" ? 5 : undefined} maxLength={1800} />
      <Trampa />
      <Falla>{error}</Falla>
      <Mandar va={va} clase="is-gold">{boton}</Mandar>
    </form>
  );
}
