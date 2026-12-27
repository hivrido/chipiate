import type { Metadata } from "next";
import Link from "next/link";
import Marco from "./components/play/Marco";

export const metadata: Metadata = { title: "Esta página no existe | Chipiate", robots: { index: false } };
export default function NoEncontrada() {
  return (
    <Marco>
      <div className="pg">
        <header className="pg-cabeza">
          <h1 className="pg-titulo">Esta escena no está</h1>
          <p className="pg-bajada">El enlace puede haber cambiado o estar mal escrito.</p>
          <div className="hp-hero-actions"><Link href="/" className="hp-btn is-primary">Volver a la portada</Link></div>
        </header>
      </div>
    </Marco>
  );
}
