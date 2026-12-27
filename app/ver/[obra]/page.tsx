import type { Metadata, Viewport } from "next";
import { notFound, redirect } from "next/navigation";
import Ver from "../../components/play/Ver";
import { playFonts } from "../../components/play/fonts";
import { esGratis } from "../../lib/catalog";
import { quien } from "../../lib/central";
import { datos } from "../../lib/publico";

/* La sala de una obra disponible. Las que hoy tienen solo su tráiler no llegan
   hasta acá: van a su ficha. */

type Props = { params: Promise<{ obra: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#050506" };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { obra } = await params, t = (await datos()).obras.find((o) => o.id === obra);
  return { title: t ? `${t.title} | Chipiate` : "Chipiate", robots: { index: false, follow: true }, alternates: t && { canonical: `${t.href}/` } };
}

export default async function Page({ params, searchParams }: Props) {
  const { obra } = await params, q = await searchParams, d = await datos(), t = d.obras.find((o) => o.id === obra);
  if (!t) notFound();
  if (t.estado !== "disponible") redirect(`${t.href}/`);
  const n = (k: string) => { const x = Number(q[k]); return Number.isInteger(x) && x > 0 && x < 1e6 ? x : undefined; };
  const suyo = (await quien())?.plan.codigo, plan = d.planes.find((p) => p.codigo === suyo), libre = !!plan && !plan.gratis && (!t.planes || t.planes.includes(plan.codigo));
  const episodios = t.temporadas.flatMap((s) => s.episodios.filter((e) => e.listo).map((e) => ({ t: s.numero, e: e.numero, titulo: e.titulo, segundos: e.segundos, gratis: esGratis(t, s.numero, e.numero) })));
  return (
    <main className={`mp-app ve ${playFonts}`} data-lumen="off" style={{ "--tp-accent": t.hero?.color ?? "#7C3AED" } as React.CSSProperties}>
      <Ver
        obra={{ id: t.id, title: t.title, href: t.href, poster: t.poster, vertical: t.vertical, synopsis: t.synopsis, formato: t.formato, color: t.hero?.color ?? "#7C3AED" }}
        pasos={episodios.length ? episodios : [{ t: null, e: null, titulo: t.title, gratis: false }]} libre={libre} planes={d.planes.length > 0}
        pedido={{ t: n("t"), e: n("e"), s: n("s"), f: q.f === "vertical" || q.f === "horizontal" ? q.f : undefined }}
      />
    </main>
  );
}
