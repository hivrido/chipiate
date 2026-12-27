"use client";

import Link from "next/link";
import LogoAnimated from "../ui/LogoAnimated";
import { INSTAGRAM } from "../../lib/contacto";
import { useLinks } from "./links";

/** Pie del sitio, el mismo en todas las páginas. Los dos botones legales van a
    la vista y con su nombre completo, sin entrar a ningún lado para verlos. */
export default function PlayFooter() {
  const links = useLinks();
  return (
    <footer className="hp-footer">
      <div className="hp-footer-brand">
        <div className="hp-logo hp-footer-mark">
          <Link href="/" aria-label="Chipiate, inicio" className="hp-logo-mark">
            <LogoAnimated height={34} startOnView />
          </Link>
        </div>
        <p className="hp-footer-lema">Hacete la película.</p>
        <p>Cine y series hechos en Argentina.</p>
      </div>
      <nav className="hp-footer-cols" aria-label="Pie de página">
        <div>
          <span className="hp-footer-label">Explorar</span>
          {links.slice(1).map((l) => <Link key={l.href} href={l.href}>{l.label}</Link>)}
        </div>
        <div>
          <span className="hp-footer-label">Chipiate</span>
          <Link href="/mi-espacio/">Mi espacio</Link>
          <Link href="/contacto/">Contacto</Link>
          <a href={INSTAGRAM} target="_blank" rel="noopener noreferrer">Instagram</a>
          <a href="https://hivrido.com/web/" target="_blank" rel="noopener noreferrer">Hivrido, la productora</a>
        </div>
        <div>
          <span className="hp-footer-label">Legales</span>
          <Link href="/terminos/">Términos</Link>
          <Link href="/privacidad/">Privacidad</Link>
          <Link href="/arrepentimiento/" className="hp-footer-boton">Botón de arrepentimiento</Link>
          <Link href="/baja/" className="hp-footer-boton">Botón de baja de servicio</Link>
        </div>
      </nav>
      <p className="hp-footer-legal">© 2026 Chipiate</p>
    </footer>
  );
}
