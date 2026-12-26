import ClientShell from "./components/layout/ClientShell";
import RecuperarCarga from "./components/layout/RecuperarCarga";
import Header from "./components/layout/Header";
import Pie from "./components/layout/Pie";
import { JsonLd } from "./lib/schema";
import { enlacesRubros } from "./lib/oferta";
import { PaginaOferta } from "./_oferta/Oferta";
import { ldOferta, metaOferta } from "./_oferta/seo";
import "./_oferta/oferta.css";

/** La portada de Chipiate, en español. La versión en inglés vive en /en/. */
export const metadata = metaOferta("es");

export default function Portada() {
  return (
    <ClientShell lang="es">
      <RecuperarCarga />
      <JsonLd data={ldOferta("es")} />
      <Header lang="es" logoDelay={300} />
      <main className="dw-page page-wrapper">
        <PaginaOferta lang="es" />
        <Pie ruta="/" lang="es" rubros={enlacesRubros("es")} />
      </main>
    </ClientShell>
  );
}
