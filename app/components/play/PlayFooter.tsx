import Link from "next/link";
import LogoAnimated from "../ui/LogoAnimated";
import WaGeneral from "../../components/ui/WaGeneral";

/** Pie de PLAY, el mismo en la portada y en las fichas. */
export default function PlayFooter() {
  return (
    <footer className="hp-footer">
      <div className="hp-footer-brand">
        <div className="hp-logo hp-footer-mark">
          <Link href="/" aria-label="Chipiate, inicio" className="hp-logo-mark">
            <LogoAnimated height={34} startOnView />
          </Link>
        </div>
        <p>Cine y series hechos en Argentina.</p>
      </div>
      <nav className="hp-footer-cols" aria-label="Pie de página">
        <div>
          <span className="hp-footer-label">Explorar</span>
          <Link href="/">Catálogo</Link>
          <Link href="/#series">Series</Link>
          <Link href="/#peliculas">Películas</Link>
          <Link href="/#proximamente">Próximamente</Link>
        </div>
        <div>
          <span className="hp-footer-label">Chipiate</span>
          <a href="https://hivrido.com/web/" target="_blank" rel="noopener noreferrer">Productora</a>
          <WaGeneral lugar="el pie">Contacto</WaGeneral>
        </div>
        <div>
          <span className="hp-footer-label">Redes</span>
          <a href="https://www.instagram.com/hivrido.product.x1_ok/" target="_blank" rel="noopener noreferrer">Instagram</a>
        </div>
      </nav>
      <p className="hp-footer-legal">© 2026 Chipiate PLAY</p>
    </footer>
  );
}
