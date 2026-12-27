import PlayFooter from "./PlayFooter";
import PlayHeader from "./PlayHeader";
import { playFonts } from "./fonts";

/** Lo que envuelve a cada página: tipografías, header, pie y el contenido en su `main`. */
export default function Marco({ clase = "", style, children }: { clase?: string; style?: React.CSSProperties; children: React.ReactNode }) {
  return (
    <div className={`mp-app hp ${clase} ${playFonts}`} style={style}>
      <a href="#contenido" className="hp-salto">Ir al contenido</a>
      <PlayHeader />
      <main id="contenido" tabIndex={-1}>{children}</main>
      <PlayFooter />
    </div>
  );
}
