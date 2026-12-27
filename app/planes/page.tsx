import type { Metadata } from "next";
import { connection } from "next/server";
import Link from "next/link";
import { BotonAvisame } from "../components/play/Avisame";
import Marco from "../components/play/Marco";
import Planes from "../components/play/Planes";
import { quien } from "../lib/central";
import { meta } from "../lib/meta";
import { datos } from "../lib/publico";

export const generateMetadata = (): Promise<Metadata> => meta({ titulo: "Planes | Chipiate", texto: "Sumarte a Chipiate es gratis. Los planes suman catálogo, preventa de eventos y contenido con los artistas.", ruta: "/planes/" });

const TRATO = [
  ["Avisamos antes", "Siete días antes de renovar te llega la fecha y el monto."],
  ["La baja, en dos toques", "Desde tu espacio o con el botón de baja. Seguís hasta el último día pago."],
  ["Diez días para pensarlo", "Si te arrepentís de la compra, te devolvemos todo."],
  ["Sin monedas ni vueltas", "Un precio en pesos. Lo que ves es lo que pagás."],
];
const preguntas = (cobra: boolean): [string, React.ReactNode][] => [
  ["¿Tengo que pagar ahora?", <>{cobra ? "El Pase Fundador se paga una sola vez, con Mercado Pago, y queda a tu nombre en el momento. Los planes todavía no se pagan: los reservás." : "No. Hoy reservás y no pagás nada."} Cuando se abra el pago te escribimos y decidís. La reserva la cancelás cuando quieras desde <Link className="fo-enlace" href="/mi-espacio/">tu espacio</Link>.</>],
  ["¿Qué puedo ver hoy?", "Los tráilers, la ficha de cada obra y los perfiles de quienes la hacen. Las obras completas se van a ir habilitando, y te avisamos con cada una."],
  ["¿Qué pasa cuando vence?", "Te avisamos siete días antes. Cuando vence tenés cinco días para renovar sin perder nada, y si no querés seguir, termina ahí."],
  ["¿Puedo cambiar de plan?", <>Cuando quieras, desde <Link className="fo-enlace" href="/mi-espacio/">tu espacio</Link>. Si subís, te descontamos los días que ya pagaste. Si bajás, el cambio corre desde la próxima renovación.</>],
  ["¿Cómo me doy de baja?", <>Desde tu espacio o con el <Link className="fo-enlace" href="/baja/">botón de baja de servicio</Link>, sin explicar por qué. Seguís con tu plan hasta el último día que pagaste.</>],
  ["¿Y si me arrepiento?", <>Dentro de los diez días de la compra te devolvemos todo. Está en tu espacio y en el <Link className="fo-enlace" href="/arrepentimiento/">botón de arrepentimiento</Link>.</>],
];

export default async function Page() {
  /* Siempre en el momento: muestra quién entró. Generada sin planes ni eventos, quedaría fija al publicar el primero. */
  await connection();
  const d = await datos(), hay = d.planes.some((p) => !p.gratis), yo = hay ? await quien() : null;
  return (
    <Marco>
      <div className="pg">
        <header className="pg-cabeza">
          <h1 className="pg-titulo">{hay ? "Elegí tu lugar" : "Los planes están en camino"}</h1>
          <p className="pg-bajada">{hay ? "Sumarte es gratis. Los planes te dejan entrar antes a los eventos, votar en las historias y estar cerca de quienes las hacen." : "Mientras tanto, sumarte es gratis: te enterás primero de cada tráiler, estreno y evento."}</p>
          {!hay && <div className="hp-hero-actions"><BotonAvisame className="hp-btn is-gold">Quiero sumarme</BotonAvisame></div>}
        </header>
        {hay && (
          <>
            <Planes planes={d.planes} beneficios={d.beneficios} pases={d.pases} quien={yo} />
            <ul className="pl-trato">{TRATO.map(([t, x]) => <li key={t}><b>{t}</b><span>{x}</span></li>)}</ul>
            <section className="pg-bloque pg-preguntas">
              <h2 className="pg-h2">Antes de sumarte</h2>
              <div>{preguntas(d.cobra).map(([p, r]) => <details key={p} name="preguntas"><summary>{p}</summary><p>{r}</p></details>)}</div>
            </section>
          </>
        )}
      </div>
    </Marco>
  );
}
