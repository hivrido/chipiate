"use client";

/**
 * «Avisame»: el formulario para enterarse de un estreno. Lo abren la ficha, la
 * fila de próximas, el final de un tráiler y la invitación de la portada, y
 * hay uno solo en la página (lo monta PlayHeader). La persona queda cargada
 * una sola vez aunque se anote en varios títulos: eso lo cuida el panel.
 */

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { esProxima, type Ficha } from "../../lib/catalog";
import { PERMISO } from "../../lib/etiquetas";
import { medir } from "../../lib/medir";
import { useCatalogo } from "./Catalogo";
import { Bien, Campo, Falla, Mandar, Persona, Tilde, Trampa, deForm } from "./Campos";
import Dialogo from "./Dialogo";
import { enviar, useEnvio } from "./enviar";
import Poster, { SinAfiche } from "./Poster";

type Pedido = { obra: string; n: number; abierto: boolean } | null;
let actual: Pedido = null, turno = 0;
/** Lo que ya escribió en esta visita, para no pedírselo dos veces. No se guarda. */
let yaDijo: { nombre?: string; contacto?: string } = {};
const oyentes = new Set<() => void>(), avisar = (p: Pedido) => { actual = p; oyentes.forEach((o) => o()); };
const oir = (o: () => void) => { oyentes.add(o); return () => { oyentes.delete(o); }; };
/** Abre el formulario, con un título elegido o para todas las novedades. */
export const abrirAvisame = (obra = "") => { medir("avisame_abre", { titulo: obra || "todas" }); avisar({ obra, n: ++turno, abierto: true }); };
const cerrar = () => { if (actual?.abierto) avisar({ ...actual, abierto: false }); };

export function BotonAvisame({ obra = "", children = "Avisame", className = "hp-btn is-ghost is-sm", titulo }: { obra?: string; titulo?: string; children?: React.ReactNode; className?: string }) {
  return (
    <button type="button" className={className} onClick={() => abrirAvisame(obra)} aria-haspopup="dialog" aria-label={titulo ? `Avisame cuando haya novedades de ${titulo}` : undefined}>
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M18 8a6 6 0 10-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 01-3.4 0" /></svg>
      {children}
    </button>
  );
}

/* Anotado: se le ofrece sumar otros títulos con un toque, sin volver a escribir. */
function Listo({ nombre, obra, datos }: { nombre: string; obra?: Ficha; datos: Record<string, unknown> }) {
  const { proximas } = useCatalogo(), [sumadas, setSumadas] = useState<string[]>([]), [falla, setFalla] = useState("");
  const sumar = async (id: string) => {
    setFalla(""); setSumadas((s) => [...s, id]);
    try { await enviar("aviso", { ...datos, obra: id }); } catch (e) { setSumadas((s) => s.filter((x) => x !== id)); setFalla((e as Error).message); }
  };
  const otras = proximas.filter((t) => t.id !== obra?.id).slice(0, 5);
  return (
    <div className="av-listo" role="status">
      <Bien />
      <h2 id="avisame-titulo" className="av-titulo">Listo, {nombre.split(" ")[0]}</h2>
      <p className="av-texto">{obra ? <>Te avisamos cuando haya novedades de <b>{obra.title}</b>.</> : "Te avisamos de cada tráiler, estreno y evento."}</p>
      {otras.length > 0 && (
        <>
          <p className="av-otras">¿Te anotamos en otra?</p>
          <div className="av-chips">
            {otras.map((t) => { const si = sumadas.includes(t.id); return <button key={t.id} type="button" className={`hp-chip${si ? " is-active" : ""}`} aria-pressed={si} disabled={si} onClick={() => sumar(t.id)}>{si ? "✓ " : "+ "}{t.title}</button>; })}
          </div>
        </>
      )}
      <Falla>{falla}</Falla>
      <button type="button" className="hp-btn is-primary" onClick={cerrar}>Seguir mirando</button>
    </div>
  );
}

function Formulario({ pedido }: { pedido: { obra: string } }) {
  const { fichas } = useCatalogo(), [elegida, setElegida] = useState(pedido.obra), { va, error, listo, mandar } = useEnvio("aviso"), [datos, setDatos] = useState<Record<string, unknown>>({});
  const obra = fichas.find((t) => t.id === elegida), proximas = fichas.filter(esProxima), conTrailer = fichas.filter((t) => !esProxima(t));
  const enviarlo = async (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    const d = deForm(e.currentTarget);
    if (!(await mandar(d))) return;
    yaDijo = { nombre: String(d.nombre), contacto: String(d.contacto) }; setDatos(d); medir("avisame_listo", { titulo: elegida || "todas" });
  };
  return (
    <>
      <div className="av-arte" aria-hidden="true">
        {obra?.poster ? <Poster key={obra.id} src={obra.poster} sizes="(max-width: 760px) 100vw, 380px" className="av-img" /> : <SinAfiche key={elegida} titulo={obra?.title ?? "Hacete la película"} />}
      </div>
      <div className="av-lado">
        {listo ? <Listo nombre={String(datos.nombre ?? "")} obra={obra} datos={datos} /> : (
          <form className="fo" onSubmit={enviarlo}>
            <h2 id="avisame-titulo" className="av-titulo">Avisame</h2>
            <p className="av-texto">Dejanos dónde escribirte y te enterás primero.</p>
            <Persona {...yaDijo} />
            <Campo rotulo="Título" name="obra" value={elegida} onChange={(e) => setElegida(e.target.value)} opciones={<>
              <option value="">Todas las novedades</option>
              {proximas.length > 0 && <optgroup label="Próximamente">{proximas.map((t) => <option key={t.id} value={t.id}>{t.title}</option>)}</optgroup>}
              {conTrailer.length > 0 && <optgroup label="Con tráiler">{conTrailer.map((t) => <option key={t.id} value={t.id}>{t.title}</option>)}</optgroup>}
            </>} />
            <Tilde name="acepta" required>{PERMISO.aviso} <Link href="/privacidad/" onClick={cerrar}>Cómo los cuidamos</Link>.</Tilde>
            <Trampa />
            <Falla>{error}</Falla>
            <Mandar va={va}>Avisame</Mandar>
          </form>
        )}
      </div>
    </>
  );
}

export default function Avisame() {
  const pedido = useSyncExternalStore(oir, () => actual, () => null);
  return <Dialogo abierto={!!pedido?.abierto} alCerrar={cerrar} titulo="avisame-titulo">{pedido && <Formulario key={pedido.n} pedido={pedido} />}</Dialogo>;
}
