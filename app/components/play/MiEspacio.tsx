"use client";

/**
 * El espacio de cada persona. Entra con su enlace, sin contraseña, y desde acá
 * maneja todo: su plan, sus entradas, los títulos que sigue, los votos y sus
 * datos. Cada cambio lo hace el panel; al terminar se vuelve a leer.
 */

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { Miembro } from "../../lib/central";
import { PERMISO, TIPO_CONTENIDO } from "../../lib/etiquetas";
import { cuando, diaNum, fecha, hora, mes, pesos } from "../../lib/formato";
import { BotonAvisame } from "./Avisame";
import { Campo, Falla, Mandar, Tilde, Trampa, aLaVista, deForm } from "./Campos";
import { enviar, useEnvio } from "./enviar";

/* ── Entrar ── */
export function Entrar({ vencido }: { vencido: boolean }) {
  const { va, error, listo, mandar } = useEnvio("enlace");
  return (
    <div className="es-entrar">
      <header className="pg-cabeza">
        <h1 className="pg-titulo">Tu espacio</h1>
        <p className="pg-bajada">Tus entradas, tu plan, tus votos y lo que seguís. Se entra con tu enlace personal, sin contraseñas.</p>
      </header>
      <div className="es-caja">
        {listo ? (
          <div className="fo" role="status" ref={aLaVista}><h2 className="re-titulo">Fijate en tus mensajes</h2><p className="co-nota">Si ese contacto está anotado, le mandamos el enlace. Si no te llega hoy, <Link href="/contacto/" className="fo-enlace">escribinos</Link>.</p></div>
        ) : (
          <form className="fo" onSubmit={(e) => { e.preventDefault(); void mandar(deForm(e.currentTarget)); }}>
            <h2 className="re-titulo">{vencido ? "Ese enlace ya no sirve" : "Pedí tu enlace"}</h2>
            <p className="co-nota">{vencido ? "Pedí uno nuevo con el email o el WhatsApp que nos dejaste." : "Con el email o el WhatsApp que usaste para anotarte, reservar o comprar."}</p>
            <Campo rotulo="Email o WhatsApp" name="contacto" autoComplete="email" required minLength={6} maxLength={160} />
            <Trampa />
            <Falla>{error}</Falla>
            <Mandar va={va} clase="is-gold">Mandame el enlace</Mandar>
          </form>
        )}
        <div className="tk-corte" aria-hidden="true" />
        <p className="co-nota">¿Primera vez por acá? Sumarte es gratis.</p>
        <BotonAvisame className="hp-btn is-ghost">Quiero sumarme</BotonAvisame>
      </div>
    </div>
  );
}

/* ── Adentro ── */
/** Un pedido al panel y, si salió bien, la página al día. */
function useHacer() {
  const router = useRouter(), { va, error, mandar, limpiar } = useEnvio<{ token?: string; desde?: string }>("miembro"), [refresca, empezar] = useTransition();
  const hacer = async (que: string, datos: object = {}) => {
    const r = await mandar({ que, datos });
    if (r?.token) router.push(`/pagar/${r.token}/`); else if (r) empezar(() => router.refresh());
    return r;
  };
  return { va: va || refresca, error, hacer, limpiar };
}

const ESTADO_PLAN = { activa: "Activo", gracia: "Por renovar", pausada: "En pausa" };
function Plan({ m, hayPlanes }: { m: Miembro; hayPlanes: boolean }) {
  const s = m.membresia, { va, error, hacer, limpiar } = useHacer(), [pide, setPide] = useState<"baja" | "arrepentirse" | null>(null), cerrar = () => { setPide(null); limpiar(); };
  const confirmar = async (e: React.SyntheticEvent<HTMLFormElement>) => { e.preventDefault(); if (await hacer(pide!, deForm(e.currentTarget))) setPide(null); };
  const cuandoSigue = !s ? "Es gratis y no vence." : s.estado === "pausada" ? "Está en pausa. Los días que te quedan te esperan." : s.estado === "gracia" ? `Venció. Tenés hasta el ${fecha(s.hasta!)} para renovarlo sin perder nada.`
    : s.renueva ? <>Se renueva el {fecha(s.hasta!)}{s.siguiente && <>, como <b>{s.siguiente}</b></>}. Te avisamos siete días antes.</> : `Lo usás hasta el ${fecha(s.hasta!)} y no se renueva.`;
  return (
    <section className={`es-plan${(s ?? m.plan).codigo === "vip" ? " is-vip" : ""}`} aria-label="Tu plan">
      <p className="es-rotulo">Tu plan{s && <span className={`es-estado is-${s.estado}`}>{!s.renueva && s.estado === "activa" ? "Hasta el final del período" : ESTADO_PLAN[s.estado]}</span>}</p>
      <h2 className="pl-nombre">{(s ?? m.plan).nombre}</h2>
      <p className="co-nota">{cuandoSigue}</p>
      <Falla>{error}</Falla>
      {pide ? (
        <form className="fo es-confirma" onSubmit={confirmar}>
          <p><b>{pide === "baja" ? (s!.estado === "activa" ? `Seguís hasta el ${fecha(s!.hasta!)} y no se renueva más.` : "Tu plan termina hoy.") : "Te devolvemos todo lo que pagaste y el plan termina hoy."}</b></p>
          {pide === "baja" && <Campo rotulo="¿Nos contás por qué? (si querés)" name="motivo" maxLength={300} />}
          <div className="es-botones"><button type="submit" className="hp-btn is-peligro" disabled={va}>{va ? "Un segundo…" : pide === "baja" ? "Confirmar la baja" : "Confirmar y devolver"}</button><button type="button" className="hp-btn is-ghost" onClick={cerrar}>Mejor no</button></div>
        </form>
      ) : (
        <div className="es-botones">
          {s?.estado === "gracia" && m.compras.some((c) => c.estado === "pendiente") && <Link href={`/pagar/${m.compras.find((c) => c.estado === "pendiente")!.token}/`} className="hp-btn is-gold">Renovar ahora</Link>}
          {hayPlanes && s?.estado !== "gracia" && <Link href="/planes/" className={`hp-btn ${s ? "is-ghost" : "is-gold"}`}>{s ? "Cambiar de plan" : "Ver los planes"}</Link>}
          {s?.estado === "pausada" && <button type="button" className="hp-btn is-gold" disabled={va} onClick={() => hacer("reanudar")}>Retomar</button>}
          {s?.estado === "activa" && s.renueva && <button type="button" className="hp-btn is-ghost" disabled={va} onClick={() => hacer("pausar")}>Pausar</button>}
          {s && !s.renueva && s.origen === "alta" && <button type="button" className="hp-btn is-gold" disabled={va} onClick={() => hacer("reactivar")}>Quiero seguir</button>}
        </div>
      )}
      {!pide && s && (s.renueva || s.arrepentirse) && <p className="es-salidas">{s.renueva && <button type="button" className="fo-enlace" onClick={() => setPide("baja")}>Darme de baja</button>}{s.arrepentirse && <button type="button" className="fo-enlace" onClick={() => setPide("arrepentirse")}>Me arrepentí de la compra</button>}</p>}
    </section>
  );
}

/** Lo que reservó y todavía no se cobra. */
function Reservas({ m }: { m: Miembro }) {
  const { va, error, hacer } = useHacer(), [suelta, setSuelta] = useState(""), l = m.compras.filter((c) => c.estado === "reservada");
  if (!l.length) return null;
  return (
    <section className="es-caja" aria-label="Tus reservas">
      <h2 className="ev-h2">Tus reservas</h2>
      <p className="co-nota">No pagaste nada. Te escribimos cuando se abra el pago, y ahí decidís.</p>
      <ul className="es-lista">{l.map((c) => <li key={c.token}><Link href={`/pagar/${c.token}/`}><span><b>{c.detalle}</b><small>Reservada el {fecha(c.en)}</small></span><span className="es-monto">{pesos(c.total)}</span></Link></li>)}</ul>
      <Falla>{error}</Falla>
      {l.map((c) => suelta === c.token
        ? <div key={c.token} className="es-confirma"><p><b>Se cancela {c.detalle} y tu lugar queda libre.</b></p><div className="es-botones"><button type="button" className="hp-btn is-peligro" disabled={va} onClick={() => hacer("soltar", { orden: c.token })}>{va ? "Un segundo…" : "Cancelar la reserva"}</button><button type="button" className="hp-btn is-ghost" onClick={() => setSuelta("")}>Mejor no</button></div></div>
        : <p key={c.token} className="es-salidas"><button type="button" className="fo-enlace" onClick={() => setSuelta(c.token)}>Cancelar {c.detalle}</button></p>)}
    </section>
  );
}

const TICKET: Record<string, string> = { reservada: "Confirmada", espera: "Lista de espera", pendiente: "Falta el pago", usada: "Ya entraste" };
function Entradas({ m, hayEventos }: { m: Miembro; hayEventos: boolean }) {
  return (
    <section className="es-caja" aria-label="Tus entradas">
      <h2 className="ev-h2">Tus entradas</h2>
      {m.entradas.length ? <ul className="es-tickets">{m.entradas.map((e) => <li key={e.token}><Link href={`/entrada/${e.token}/`}><span className="es-dia"><b>{diaNum(e.inicio)}</b>{mes(e.inicio).slice(0, 3)}</span><span><b>{e.titulo}</b><small>{[hora(e.inicio), e.sede].filter(Boolean).join(", ")}</small></span><i className={`es-estado is-${e.estado}`}>{TICKET[e.estado]}</i></Link></li>)}</ul>
        : <><p className="co-nota">Todavía no reservaste ninguna.</p>{hayEventos && <Link href="/eventos/" className="hp-btn is-primary">Ver los eventos</Link>}</>}
    </section>
  );
}

function Votacion({ v }: { v: Miembro["votaciones"][number] }) {
  const { va, error, hacer } = useHacer(), [elige, setElige] = useState(v.mio);
  const votar = async (n: number) => { const antes = elige; setElige(n); if (!(await hacer("votar", { votacion: v.id, opcion: n }))) setElige(antes); };
  return (
    <fieldset className="es-voto" disabled={va}>
      <legend>{v.titulo}</legend>
      <div>{v.opciones.map((o, i) => <label key={o}><input type="radio" name={v.id} checked={elige === i + 1} onChange={() => votar(i + 1)} /><span>{o}</span></label>)}</div>
      <p className="co-chico">{elige ? "Tu voto está guardado. Lo podés cambiar" : "Podés votar"} hasta el {cuando(v.cierra)}.</p>
      <Falla>{error}</Falla>
    </fieldset>
  );
}

function Titulos({ m }: { m: Miembro }) {
  const { va, error, hacer } = useHacer();
  return (
    <section className="es-caja" aria-label="Lo que seguís">
      <h2 className="ev-h2">Lo que seguís</h2>
      {m.titulos.length ? <ul className="es-sigue">{m.titulos.map((t) => <li key={t.slug}><Link href={`/play/${t.slug}/`}>{t.titulo}</Link><button type="button" onClick={() => hacer("quitar", { titulo: t.slug })} disabled={va} aria-label={`Dejar de seguir ${t.titulo}`}><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" aria-hidden="true"><path d="M18 6L6 18M6 6l12 12" /></svg></button></li>)}</ul>
        : <p className="co-nota">Cuando toques «Avisame» en una obra, queda anotada acá.</p>}
      <Falla>{error}</Falla>
    </section>
  );
}

const COMPRA: Record<string, string> = { reservada: "Reservada, sin pagar", pendiente: "Sin terminar", pagada: "Pagada, de prueba", rechazada: "Rechazada", vencida: "Venció", reembolsada: "Devuelta", anulada: "Anulada" };
function Datos({ m }: { m: Miembro }) {
  const router = useRouter(), { va, error, hacer } = useHacer(), [borrar, setBorrar] = useState(false), [falla, setFalla] = useState("");
  const bajar = async () => {
    setFalla("");
    try {
      const d = await enviar<object>("miembro", { que: "datos", datos: {} }), a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([JSON.stringify(d, null, 2)], { type: "application/json" })); a.download = "mis-datos-chipiate.json"; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    } catch (e) { setFalla((e as Error).message); }
  };
  const salir = async () => { await enviar("salir").catch(() => {}); router.push("/"); router.refresh(); };
  return (
    <section className="es-caja es-datos" aria-label="Tus datos">
      <h2 className="ev-h2">Tus datos</h2>
      <p className="co-nota">{m.nombre}, {m.contacto}</p>
      <Tilde name="avisos" checked={m.avisos} disabled={va} onChange={(e) => hacer("avisos", { si: e.target.checked, texto: PERMISO.aviso })}>Quiero que me avisen de estrenos, eventos y novedades.</Tilde>
      <Falla>{error || falla}</Falla>
      {borrar ? (
        <div className="es-confirma"><p><b>Se borran tu nombre, tu contacto, tus títulos y tus votos, y se cancelan tu plan y tus entradas. No se puede deshacer.</b></p><div className="es-botones"><button type="button" className="hp-btn is-peligro" disabled={va} onClick={() => hacer("borrar")}>{va ? "Un segundo…" : "Borrar todo"}</button><button type="button" className="hp-btn is-ghost" onClick={() => setBorrar(false)}>Mejor no</button></div></div>
      ) : <p className="es-salidas"><button type="button" className="fo-enlace" onClick={bajar}>Descargar mis datos</button><button type="button" className="fo-enlace" onClick={() => setBorrar(true)}>Borrar mis datos</button><button type="button" className="fo-enlace" onClick={salir}>Salir de este dispositivo</button></p>}
    </section>
  );
}

export default function MiEspacio({ m, hayPlanes, hayEventos }: { m: Miembro; hayPlanes: boolean; hayEventos: boolean }) {
  const pendiente = m.compras.find((c) => c.estado === "pendiente"), compras = m.compras.filter((c) => c.estado !== "reservada");
  return (
    <>
      <header className="pg-cabeza">
        <h1 className="pg-titulo">Hola, {m.nombre.split(" ")[0]}</h1>
        {pendiente && m.membresia?.estado !== "gracia" && <p className="pg-bajada">Dejaste una compra sin terminar: {pendiente.detalle}. <Link href={`/pagar/${pendiente.token}/`} className="fo-enlace">Terminarla</Link></p>}
      </header>
      <div className="es">
        <div className="es-col">
          <Plan m={m} hayPlanes={hayPlanes} />
          <Reservas m={m} />
          {m.pases.map((p) => <section key={p.grupo + p.nivel} className="es-pase"><p className="es-rotulo">{p.grupo}</p><h2>{p.nivel}</h2><ul>{p.beneficios.map((b) => <li key={b}>{b}</li>)}</ul></section>)}
        </div>
        <div className="es-col">
          <Entradas m={m} hayEventos={hayEventos} />
          {m.votaciones.length > 0 && <section className="es-caja" aria-label="Votaciones"><h2 className="ev-h2">Tu voto cuenta</h2>{m.votaciones.map((v) => <Votacion key={v.id} v={v} />)}</section>}
          {m.contenidos.length > 0 && (
            <section className="es-caja" aria-label="Desde adentro"><h2 className="ev-h2">Desde adentro</h2>
              <ul className="es-lista">{m.contenidos.slice(0, 12).map((c) => { const dentro = <><span><b>{c.titulo}{c.publicidad && <i className="hp-aviso">Publicidad</i>}</b><small>{[TIPO_CONTENIDO[c.tipo], c.artista, fecha(c.en)].filter(Boolean).join(", ")}</small></span>{c.enlace && <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg>}</>; return <li key={c.titulo + c.en}>{c.enlace ? <a href={c.enlace} target="_blank" rel="noopener noreferrer">{dentro}</a> : <div>{dentro}</div>}</li>; })}</ul>
            </section>
          )}
          <Titulos m={m} />
          {compras.length > 0 && <section className="es-caja" aria-label="Tus compras"><h2 className="ev-h2">Tus compras</h2><ul className="es-lista">{compras.map((c) => <li key={c.token}><Link href={`/pagar/${c.token}/`}><span><b>{c.detalle}</b><small>{c.modo === "real" && c.estado === "pagada" ? "Pagada" : COMPRA[c.estado]}, {fecha(c.en)}</small></span><span className="es-monto">{pesos(c.total)}</span></Link></li>)}</ul></section>}
          <Datos m={m} />
        </div>
      </div>
    </>
  );
}
