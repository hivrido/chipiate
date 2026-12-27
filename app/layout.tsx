import type { Metadata } from "next";
import localFont from "next/font/local";
/* Todos los estilos del sitio van en una sola hoja, que se baja una vez: al
   pasar de una página a otra no hay nada que esperar. El orden importa. */
import "./globals.css";
import "./components/ui/boton-play.css";
import "./components/play/play.css";
import "./components/play/formularios.css";
import "./components/play/paginas.css";
import "./components/play/eventos.css";
import "./components/play/artistas.css";
import "./components/play/compras.css";
import "./components/play/espacio.css";
import "./components/play/legal.css";
import "./play/[id]/title.css";
import "./components/play/ver.css";
import { SITE } from "./lib/sitio";
import { datos } from "./lib/publico";
import Lumen from "./components/ui/Lumen";
import Catalogo from "./components/play/Catalogo";

/* Las fuentes viven en app/fonts (el subconjunto latino de Google Fonts, el
   mismo archivo que servía next/font/google). Locales, el build no depende de
   que Google responda: un fallo suyo llegó a tumbar un deploy. */
const orbitron = localFont({
  src: "./fonts/orbitron.woff2",
  weight: "400 900",
  variable: "--font-orbitron",
  display: "swap",
  preload: true,
});

const rubik = localFont({
  src: "./fonts/rubik.woff2",
  weight: "300 700",
  variable: "--font-rubik",
  display: "swap",
  preload: false,
});


export const viewport = {
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: "Chipiate",
  /* La C del logo. El .ico queda para los navegadores sin favicon SVG. */
  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/favicon.ico", sizes: "48x48" },
    ],
    apple: "/apple-touch-icon.png",
  },
};

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const d = await datos();
  return (
    <html
      lang="es-AR"
      className={`${orbitron.variable} ${rubik.variable}`}
      style={
        {
          "--font-display": "var(--font-orbitron)",
          "--font-body": "var(--font-rubik)",
        } as React.CSSProperties
      }
    >
      <body style={{ overflowX: "hidden" }}>
        <Lumen />
        {/* Lo decide la base: en la de demostración el cartel no se puede sacar. */}
        {d.demo && <aside className="demo-cartel" aria-label="Aviso">Datos de demostración</aside>}
        <Catalogo fichas={d.fichas} demo={d.demo} cobra={d.cobra} hay={{ eventos: d.eventos.some((e) => e.estado === "publicado"), planes: d.planes.length > 0, artistas: d.artistas.length > 0 }}>
          {children}
        </Catalogo>
      </body>
    </html>
  );
}
