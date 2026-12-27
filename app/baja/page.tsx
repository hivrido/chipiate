import type { Metadata } from "next";
import Link from "next/link";
import Marco from "../components/play/Marco";
import Tramite from "../components/play/Tramite";
import { meta } from "../lib/meta";

export const generateMetadata = (): Promise<Metadata> => meta({ titulo: "Botón de baja de servicio | Chipiate", texto: "Dá de baja tu plan de Chipiate en un paso, sin dar explicaciones.", ruta: "/baja/" });
export default function Page() {
  return (
    <Marco>
      <div className="pg tr">
        <div>
          <header className="pg-cabeza"><h1 className="pg-titulo is-medio">Botón de baja de servicio</h1><p className="pg-bajada">Para terminar tu plan o dejar de recibir avisos. Sin llamadas, sin encuestas y sin vueltas.</p></header>
          <ul className="tr-notas">
            <li><b>Seguís hasta el final</b>Usás tu plan hasta el último día que pagaste y no se renueva más.</li>
            <li><b>Con comprobante</b>Al enviarlo ves un código acá mismo, y en 24 horas te confirmamos la baja.</li>
            <li><b>En el momento, desde tu espacio</b>Con <Link className="fo-enlace" href="/mi-espacio/">tu enlace personal</Link> la baja se hace en dos toques.</li>
          </ul>
        </div>
        <Tramite que="baja" titulo="Dar de baja" boton="Pedir la baja" />
      </div>
    </Marco>
  );
}
