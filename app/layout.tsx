import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import Medicion from "./components/analytics/Medicion";
import Lumen from "./components/ui/Lumen";
import { SITE } from "./lib/sitio";

/* Cuenta de Google Ads. La etiqueta es global porque los botones de WhatsApp
   —que son la conversión— están en todas las rutas, no solo en la landing. */
const GOOGLE_ADS_ID = "AW-18174991826";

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
  themeColor: "#0a0a0a",
};

/* Lo propio de cada página —título, descripción, canonical, Open Graph— lo
   arma _oferta/seo.ts; acá queda lo común a todas. */
export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  applicationName: "Chipiate",
  /* La C del logo. El .ico queda para los navegadores sin favicon SVG y el
     PNG para la pantalla de inicio del iPhone. */
  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/favicon.ico", sizes: "48x48" },
    ],
    apple: "/apple-touch-icon.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    // Las páginas en inglés cambian `lang` en <html> desde un script en línea,
    // antes de hidratar (IdiomaIngles en lib/schema.tsx): sin esto, React lo
    // reporta como un error de hidratación en cada visita.
    <html
      suppressHydrationWarning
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
        <Medicion id={GOOGLE_ADS_ID} />
        <Lumen />
        {children}
        {/* Sin JavaScript el sitio se lee igual: todo el contenido viene en el
            HTML. Antes había acá un cartel a pantalla completa ("Este sitio
            requiere JavaScript") que lo tapaba entero. Lo único que hace falta
            es retirar la cortina de carga y mostrar lo que espera a una
            animación para aparecer. */}
        <noscript>
          <style>{`.loader-wrap{display:none!important}#main{display:block!important;opacity:1!important}.svc-desc,.fcar-card,.fcar-card-body,.fan-ig,[data-reveal]{opacity:1!important;transform:none!important;visibility:visible!important}`}</style>
        </noscript>
      </body>
    </html>
  );
}
