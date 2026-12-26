import { notFound } from "next/navigation";
import ClientShell from "../../components/layout/ClientShell";
import RecuperarCarga from "../../components/layout/RecuperarCarga";
import Header from "../../components/layout/Header";
import Pie from "../../components/layout/Pie";
import { IdiomaIngles, JsonLd } from "../../lib/schema";
import { RUBROS, enlacesRubros, rubroPorSlug } from "../../lib/oferta";
import { PaginaRubro } from "../../_oferta/Oferta";
import { ldOferta, metaOferta } from "../../_oferta/seo";
import "../../_oferta/oferta.css";

/** One landing page per industry, in English, generated from the data. */
export const dynamicParams = false;
export const generateStaticParams = () => RUBROS.map((r) => ({ rubro: r.slug }));

type Props = { params: Promise<{ rubro: string }> };

export async function generateMetadata({ params }: Props) {
  const rubro = rubroPorSlug((await params).rubro);
  return rubro ? metaOferta("en", rubro) : {};
}

export default async function IndustryPage({ params }: Props) {
  const rubro = rubroPorSlug((await params).rubro);
  if (!rubro) notFound();
  return (
    <ClientShell lang="en" preloader={false}>
      <RecuperarCarga />
      <IdiomaIngles />
      <JsonLd data={ldOferta("en", rubro)} />
      <Header lang="en" logoDelay={300} otra={`/${rubro.slug}/`} />
      <main className="dw-page page-wrapper">
        <PaginaRubro lang="en" rubro={rubro} />
        <Pie ruta={`/en/${rubro.slug}/`} lang="en" rubros={enlacesRubros("en")} />
      </main>
    </ClientShell>
  );
}
