"use client";

/**
 * La reserva de un evento. Quién puede, desde cuándo y con cuántos
 * acompañantes sale del plan; el lugar lo da el panel, que atiende las
 * reservas de a una para que nunca se vendan de más.
 */

import Link from "next/link";
import { useRouter } from "next/navigation";
import type { Miembro } from "../../lib/central";
import { PERMISO, PLAN } from "../../lib/etiquetas";
import { cuando, pesos } from "../../lib/formato";
import type { Evento } from "../../lib/publico";
import { BotonAvisame } from "./Avisame";
import { Campo, Falla, Mandar, Persona, Tilde, Trampa, deForm } from "./Campos";
import { useCatalogo } from "./Catalogo";
import { useEnvio } from "./enviar";

const NIVEL = ["comunidad", "chipiate", "vip"];
const Entrar = () => <p className="re-chico">¿Ya sos miembro? <Link href="/mi-espacio/" className="fo-enlace">Entrá a tu espacio</Link> y reservá con tu plan.</p>;

function Formulario({ e, quien }: { e: Evento; quien: Miembro | null }) {
  const router = useRouter(), { va, error, listo, mandar } = useEnvio<{ token: string; pagar?: string }>("reservar"), lleno = e.lugares === "espera", con = quien?.plan.acompanantes ?? 0, descuento = quien?.plan.descuento ?? 0;
  const reservar = async (ev: React.SyntheticEvent<HTMLFormElement>) => {
    ev.preventDefault();
    const f = ev.currentTarget, r = await mandar({ ...deForm(f), evento: e.slug, acompanantes: new FormData(f).getAll("acompanante").filter((x) => String(x).trim()) });
    if (r) router.push(r.pagar ? `/pagar/${r.pagar}/` : `/entrada/${r.token}/`);
  };
  return (
    <form className="fo" onSubmit={reservar}>
      <h2 className="re-titulo">{lleno ? "Lista de espera" : "Reservá tu lugar"}</h2>
      {lleno ? <p className="re-texto">Los lugares están tomados. Si alguien libera el suyo, entrás por orden.</p> : e.lugares === "pocos" && <p className="re-texto is-gold">Quedan pocos lugares.</p>}
      {quien ? <p className="re-texto">Reservás como <b>{quien.nombre}</b>, {quien.plan.nombre}.</p> : <Persona />}
      {Array.from({ length: con }, (_, i) => <Campo key={i} rotulo={con > 1 ? `Acompañante ${i + 1}` : "Con quién venís"} name="acompanante" maxLength={120} autoComplete="off" ayuda={i ? undefined : "Si venís sin compañía, dejalo vacío. Quien te acompaña recibe su propio código."} />)}
      <Tilde name="acepta" required>{PERMISO.reservar} <Link href="/privacidad/">Cómo los cuidamos</Link>.</Tilde>
      <Trampa />
      <Falla>{error}</Falla>
      <Mandar va={va || !!listo} clase="is-gold">{lleno ? "Anotarme en la lista" : e.precio > 0 ? "Seguir al pago de prueba" : "Reservar"}</Mandar>
      {e.precio > 0 && descuento > 0 && <p className="re-chico">Con {quien!.plan.nombre} tenés {descuento}% de descuento: {pesos(e.precio * (1 - descuento / 100))} por persona.</p>}
      {!quien && <Entrar />}
    </form>
  );
}

export default function Reserva({ e, quien, ahora }: { e: Evento; quien: Miembro | null; /** La hora del servidor: así se decide igual en los dos lados. */ ahora: number }) {
  const { demo } = useCatalogo(), plan = quien?.plan.codigo ?? "comunidad", abre = e.abre[plan], mia = quien?.entradas.find((x) => x.evento === e.slug);
  if (e.estado === "finalizado") return <><h2 className="re-titulo">Ya pasó</h2><p className="re-texto">Dejanos dónde escribirte y te enterás de la próxima fecha.</p><BotonAvisame obra={e.obra ?? ""} className="hp-btn is-primary">Avisame de la próxima</BotonAvisame></>;
  if (mia) return <><h2 className="re-titulo">{mia.estado === "espera" ? "Ya estás en la lista" : "Ya tenés tu lugar"}</h2><p className="re-texto">{mia.estado === "espera" ? "Si se libera un lugar, el código aparece en tu entrada." : "Tu código está en tu entrada. Mostralo en la puerta."}</p><Link href={`/entrada/${mia.token}/`} className="hp-btn is-gold">Ver mi entrada</Link></>;
  if (e.plan_minimo && NIVEL.indexOf(plan) < NIVEL.indexOf(e.plan_minimo)) return <><h2 className="re-titulo">Para miembros {PLAN[e.plan_minimo]}</h2><p className="re-texto">Este evento es parte del plan {PLAN[e.plan_minimo]}{e.plan_minimo === "vip" && ", con un acompañante"}.</p><Link href="/planes/" className="hp-btn is-gold">Ver los planes</Link>{!quien && <Entrar />}</>;
  if (e.precio > 0 && !demo) return <><h2 className="re-titulo">La venta abre pronto</h2><p className="re-texto">Te avisamos apenas se puedan comprar las entradas.</p><BotonAvisame obra={e.obra ?? ""} className="hp-btn is-gold">Avisame</BotonAvisame></>;
  if (abre && Date.parse(abre) > ahora) return <><h2 className="re-titulo">Abre el {cuando(abre)}</h2><p className="re-texto">Desde ese momento {quien ? `podés reservar con ${quien.plan.nombre}` : "reserva toda la comunidad"}.</p><BotonAvisame obra={e.obra ?? ""} className="hp-btn is-primary">Avisame</BotonAvisame>{!quien && <Entrar />}</>;
  return <Formulario e={e} quien={quien} />;
}
