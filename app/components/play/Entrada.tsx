"use client";

/** Lo que se hace con una entrada: agendarla, compartir la del acompañante, imprimirla o liberar el lugar. */

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { Entrada } from "../../lib/central";
import { Falla } from "./Campos";
import { useEnvio } from "./enviar";

function Compartir({ nombre, token, evento }: { nombre: string; token: string; evento: string }) {
  const [copiado, setCopiado] = useState(false);
  const mandar = async () => {
    const url = `${location.origin}/entrada/${token}/`;
    if (navigator.share) { try { await navigator.share({ title: `Entrada de ${nombre}`, text: `Tu entrada para ${evento}`, url }); } catch { /* cancelado */ } return; }
    try { await navigator.clipboard.writeText(url); setCopiado(true); setTimeout(() => setCopiado(false), 2200); } catch { /* sin portapapeles */ }
  };
  return <button type="button" className="hp-btn is-ghost is-sm" onClick={mandar}>{copiado ? "Enlace copiado" : "Mandarle su entrada"}</button>;
}

export function Acciones({ e, vale, mapa, puedeCancelar }: { e: Entrada; vale: boolean; mapa: string | null; puedeCancelar: boolean }) {
  const router = useRouter(), { va, error, mandar } = useEnvio("entrada-cancelar"), [seguro, setSeguro] = useState(false);
  /* Con el código a la vista, la pantalla no se apaga en la fila. */
  useEffect(() => {
    if (!vale || !("wakeLock" in navigator)) return;
    let traba: WakeLockSentinel | null = null, vivo = true;
    const pedir = () => { if (document.visibilityState === "visible") navigator.wakeLock.request("screen").then((t) => { if (vivo) traba = t; else void t.release(); }).catch(() => {}); };
    pedir(); document.addEventListener("visibilitychange", pedir);
    return () => { vivo = false; document.removeEventListener("visibilitychange", pedir); void traba?.release(); };
  }, [vale]);
  const cancelar = async () => { if (await mandar({ token: e.token })) { setSeguro(false); router.refresh(); } };
  return (
    <>
      {vale && (
        <div className="en-botones">
          <a className="hp-btn is-gold" href={`/entrada/${e.token}/calendario.ics`} download="chipiate.ics">Agendarlo</a>
          {mapa && <a className="hp-btn is-ghost" href={mapa} target="_blank" rel="noopener noreferrer">Cómo llegar</a>}
          <button type="button" className="hp-btn is-ghost en-imprimir" onClick={() => print()}>Imprimir</button>
        </div>
      )}
      {e.acompanantes.length > 0 && (
        <section className="en-con">
          <h3>Vas con</h3>
          <ul>{e.acompanantes.map((a) => <li key={a.token}><span><b>{a.nombre}</b><small>{a.estado === "usada" ? "Ya entró" : a.estado === "espera" ? "En lista de espera" : "Con su propio código"}</small></span>{a.estado === "reservada" && <Compartir nombre={a.nombre} token={a.token} evento={e.evento.titulo} />}</li>)}</ul>
        </section>
      )}
      {puedeCancelar && (
        <div className="en-cancelar">
          <Falla>{error}</Falla>
          {seguro ? (
            <div role="group" aria-label="Confirmar"><p>¿Liberamos tu lugar{e.acompanantes.length > 0 && " y el de quien te acompaña"}? Se lo damos a quien sigue en la lista.</p><button type="button" className="hp-btn is-peligro is-sm" onClick={cancelar} disabled={va}>{va ? "Un segundo…" : "Sí, cancelar"}</button><button type="button" className="hp-btn is-ghost is-sm" onClick={() => setSeguro(false)}>Me lo quedo</button></div>
          ) : <button type="button" className="fo-enlace" onClick={() => setSeguro(true)}>No voy a poder ir</button>}
        </div>
      )}
    </>
  );
}
