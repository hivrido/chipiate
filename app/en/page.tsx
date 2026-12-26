import ClientShell from "../components/layout/ClientShell";
import RecuperarCarga from "../components/layout/RecuperarCarga";
import Header from "../components/layout/Header";
import Pie from "../components/layout/Pie";
import { IdiomaIngles, JsonLd } from "../lib/schema";
import { enlacesRubros } from "../lib/oferta";
import { PaginaOferta } from "../_oferta/Oferta";
import { ldOferta, metaOferta } from "../_oferta/seo";
import "../_oferta/oferta.css";

/** Chipiate in English. Same components and data as the Spanish home. */
export const metadata = metaOferta("en");

export default function Home() {
  return (
    <ClientShell lang="en">
      <RecuperarCarga />
      <IdiomaIngles />
      <JsonLd data={ldOferta("en")} />
      <Header lang="en" logoDelay={300} />
      <main className="dw-page page-wrapper">
        <PaginaOferta lang="en" />
        <Pie ruta="/en/" lang="en" rubros={enlacesRubros("en")} />
      </main>
    </ClientShell>
  );
}
