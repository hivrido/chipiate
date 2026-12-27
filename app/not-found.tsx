import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Página no encontrada | Chipiate",
  robots: { index: false },
};

const boton: React.CSSProperties = {
  display: "inline-block",
  padding: "14px 26px",
  border: "1px solid rgba(167, 139, 250, 0.55)",
  borderRadius: 999,
  color: "#fff",
  fontSize: 15,
  textDecoration: "none",
};

export default function NoEncontrada() {
  return (
    <main
      style={{
        minHeight: "100svh",
        display: "grid",
        placeContent: "center",
        justifyItems: "center",
        gap: 20,
        padding: 24,
        textAlign: "center",
        color: "#f0f0f0",
        fontFamily: "var(--font-body)",
        background: "radial-gradient(60% 50% at 50% 40%, rgba(124, 58, 237, 0.28), transparent), #0a0a0a",
      }}
    >
      <p style={{ margin: 0, fontFamily: "var(--font-display)", fontWeight: 900, fontSize: "clamp(5rem, 22vw, 12rem)", lineHeight: 1, color: "#a78bfa" }}>404</p>
      <h1 style={{ margin: 0, fontFamily: "var(--font-display)", fontSize: "clamp(1.2rem, 4vw, 2rem)" }}>Esta página no existe</h1>
      <p style={{ margin: 0, maxWidth: "36ch", lineHeight: 1.6, color: "rgba(255, 255, 255, 0.72)" }}>El link puede haber cambiado o estar mal escrito.</p>
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 12, marginTop: 8 }}>
        <Link href="/" className="btn-404" style={boton}>Ver Chipiate PLAY</Link>
      </div>
    </main>
  );
}
