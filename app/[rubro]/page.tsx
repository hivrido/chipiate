import { notFound } from "next/navigation";
import ClientShell from "../components/layout/ClientShell";
import RecuperarCarga from "../components/layout/RecuperarCarga";
import Header from "../components/layout/Header";
import Pie from "../components/layout/Pie";
import { JsonLd } from "../lib/schema";
import { RUBROS, enlacesRubros, rubroPorSlug } from "../lib/oferta";
import { PaginaRubro } from "../_oferta/Oferta";
import { ldOferta, metaOferta } from "../_oferta/seo";
import "../_oferta/oferta.css";

/** Una landing por rubro, generada desde los datos: sumar un rubro en
    app/lib/oferta.ts crea su página en el próximo build: /<rubro>/. */
export const dynamicParams = false;
export const generateStaticParams = () => RUBROS.map((r) => ({ rubro: r.slug }));

type Props = { params: Promise<{ rubro: string }> };

export async function generateMetadata({ params }: Props) {
  const rubro = rubroPorSlug((await params).rubro);
  return rubro ? metaOferta("es", rubro) : {};
}

export default async function RubroPage({ params }: Props) {
  const rubro = rubroPorSlug((await params).rubro);
  if (!rubro) notFound();
  return (
    <ClientShell lang="es" preloader={false}>
      <RecuperarCarga />
      <JsonLd data={ldOferta("es", rubro)} />
      <Header lang="es" logoDelay={300} otra={`/en/${rubro.slug}/`} />
      <main className="dw-page page-wrapper">
        <PaginaRubro lang="es" rubro={rubro} />
        <Pie ruta={`/${rubro.slug}/`} lang="es" rubros={enlacesRubros("es")} />
      </main>
    </ClientShell>
  );
}
