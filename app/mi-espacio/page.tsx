import type { Metadata } from "next";
import { Suspense } from "react";
import { Cargando } from "../components/play/Avisos";
import Marco from "../components/play/Marco";
import MiEspacio, { Entrar } from "../components/play/MiEspacio";
import { leer, yo, type Miembro } from "../lib/central";
import { datos } from "../lib/publico";

export const metadata: Metadata = { title: "Mi espacio | Chipiate", robots: { index: false, follow: false } };
type Props = { searchParams: Promise<{ vencido?: string }> };

async function Espacio({ searchParams }: Props) {
  const token = await yo(), m = token ? await leer<Miembro>("miembro", token) : null, d = await datos();
  return m ? <MiEspacio m={m} hayPlanes={d.planes.some((p) => !p.gratis)} hayEventos={d.eventos.some((e) => e.estado === "publicado")} /> : <Entrar vencido={!!token || !!(await searchParams).vencido} />;
}
export default function Page(p: Props) {
  return <Marco><div className="pg"><Suspense fallback={<Cargando />}><Espacio {...p} /></Suspense></div></Marco>;
}
