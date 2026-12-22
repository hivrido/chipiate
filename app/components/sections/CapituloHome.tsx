import type { CSSProperties, ReactNode } from "react";
import { CAPITULOS } from "../../lib/capitulos";
import ObservaDemo from "../ui/ObservaDemo";
import { whatsapp } from "../../lib/contacto";
import "../demo/app-demo.css";
/* La sección (.gd-sec y su grilla) es la de GROW DIGITAL en /diseno-web:
   las landings presentan su capítulo de la home con el mismo marco. */
import "./grow.css";
import "./marca.css";

/**
 * Un capítulo con su escena animada (`demo`) al lado del texto, que sale de
 * lib/capitulos.ts por `id`. «Qué podés contratar» monta la colmena viva.
 */
export default function CapituloHome({ id, demo, mensaje }: { id: string; demo: ReactNode; mensaje: string }) {
  const cap = CAPITULOS.find((c) => c.id === id)!;
  const tid = `cap-${id}-titulo`;
  return (
    <section className="gd-sec mn-sec" style={{ "--ac": cap.acento } as CSSProperties} aria-labelledby={tid}>
      <div className="section-container gd-grid">
        <ObservaDemo>{demo}</ObservaDemo>

        <div className="gd-copy">
          <p className="gd-kicker">
            <span className="gd-linea" aria-hidden="true" />
            {cap.n} — {cap.kicker}
          </p>
          <h2 id={tid} className="gd-titulo">{cap.titulo}</h2>
          {cap.meta && <p className="mn-meta">{cap.meta}</p>}
          <p className="gd-cuerpo">{cap.cuerpo}</p>
          <ul className="mn-tags" aria-label="Qué incluye">
            {cap.tags.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
          <a className="gd-cta" href={whatsapp(mensaje)} target="_blank" rel="noopener noreferrer">
            Pedir presupuesto
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
              <path d="M5 12h14M12 5l7 7-7 7" />
            </svg>
          </a>
        </div>
      </div>
    </section>
  );
}
