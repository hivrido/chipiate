import type { Metadata } from "next";
import Link from "next/link";
import Marco from "../components/play/Marco";
import Tramite from "../components/play/Tramite";
import { meta } from "../lib/meta";

export const generateMetadata = (): Promise<Metadata> => meta({ titulo: "Botón de arrepentimiento | Chipiate", texto: "Cancelá una compra hecha en Chipiate dentro de los 10 días, sin dar explicaciones.", ruta: "/arrepentimiento/" });
export default function Page() {
  return (
    <Marco>
      <div className="pg tr">
        <div>
          <header className="pg-cabeza"><h1 className="pg-titulo is-medio">Botón de arrepentimiento</h1><p className="pg-bajada">Si compraste un plan, un pase, un regalo o una entrada, podés cancelar la compra dentro de los 10 días y te devolvemos todo.</p></header>
          <ul className="tr-notas">
            <li><b>Sin explicaciones ni costo</b>No tenés que decir por qué. Alcanza con tu nombre y el contacto que usaste.</li>
            <li><b>Con comprobante</b>Al enviarlo ves un código acá mismo, y en 24 horas te respondemos por el medio que nos dejaste.</li>
            <li><b>Más rápido desde tu espacio</b>Si entrás con <Link className="fo-enlace" href="/mi-espacio/">tu enlace personal</Link>, la compra de un plan se cancela en el momento.</li>
          </ul>
        </div>
        <Tramite que="arrepentimiento" titulo="Cancelar una compra" boton="Arrepentirme de la compra" />
      </div>
    </Marco>
  );
}
