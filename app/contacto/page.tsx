import type { Metadata } from "next";
import Link from "next/link";
import Marco from "../components/play/Marco";
import Tramite from "../components/play/Tramite";
import { INSTAGRAM, whatsapp } from "../lib/contacto";
import { PENDIENTE } from "../lib/etiquetas";
import { meta } from "../lib/meta";

export const generateMetadata = (): Promise<Metadata> => meta({ titulo: "Contacto | Chipiate", texto: "Consultas, prensa, marcas y colaboraciones con Chipiate.", ruta: "/contacto/" });
export default function Page() {
  return (
    <Marco>
      <div className="pg tr">
        <div>
          <header className="pg-cabeza"><h1 className="pg-titulo">Hablemos</h1><p className="pg-bajada">Para preguntar, proponer una colaboración, pedir material de prensa o ser parte de una obra.</p></header>
          <ul className="tr-notas">
            <li><b>WhatsApp</b><a className="fo-enlace" href={whatsapp("Hola, les escribo desde Chipiate.")} target="_blank" rel="noopener noreferrer">Escribirnos</a></li>
            <li><b>Instagram</b><a className="fo-enlace" href={INSTAGRAM} target="_blank" rel="noopener noreferrer">@hivridoaudiovisual</a></li>
            <li><b>Horario de atención</b>{PENDIENTE}</li>
            <li><b>¿Es por una compra o un plan?</b>Usá el <Link className="fo-enlace" href="/arrepentimiento/">botón de arrepentimiento</Link> o el <Link className="fo-enlace" href="/baja/">botón de baja de servicio</Link>: se responden en 24 horas.</li>
          </ul>
        </div>
        <Tramite que="consulta" titulo="Escribinos" boton="Enviar" />
      </div>
    </Marco>
  );
}
