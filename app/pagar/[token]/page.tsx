import type { Metadata } from "next";
import { Suspense } from "react";
import { Cargando, NoEsta } from "../../components/play/Avisos";
import Marco from "../../components/play/Marco";
import Pagar from "../../components/play/Pagar";
import { leer, type Orden } from "../../lib/central";

export const metadata: Metadata = { title: "Tu reserva | Chipiate", robots: { index: false, follow: false } };
type Props = { params: Promise<{ token: string }> };

async function Compra({ params }: Props) {
  const { token } = await params, o = await leer<Orden>("orden", token);
  return o ? <Pagar o={o} token={token} /> : <NoEsta />;
}
export default function Page(p: Props) {
  return <Marco><div className="pg"><Suspense fallback={<Cargando />}><Compra {...p} /></Suspense></div></Marco>;
}
