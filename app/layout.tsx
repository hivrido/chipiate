import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { SITE } from "./lib/sitio";
import Lumen from "./components/ui/Lumen";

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
  title: "Chipiate PLAY",
  /* La C del logo. El .ico queda para los navegadores sin favicon SVG. */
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
        {children}
      </body>
    </html>
  );
}
