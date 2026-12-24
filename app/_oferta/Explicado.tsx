/**
 * Agentes explicado para quien no es técnico: tres secciones que se suman a
 * /agentes y a cada página de rubro.
 *
 * - AsiSeUsa: la conversación de ejemplo (ChatDemo) y el botón para probarlo.
 * - Semana: lo que hacés hoy a mano y cómo queda con Chipiate.
 * - CuentaTiempo: la calculadora.
 *
 * Textos y ejemplos en app/lib/oferta-explicado.ts; cada rubro trae los suyos.
 */
import SectionTitle from "../components/ui/SectionTitle";
import Hive from "../components/immersive/Hive";
import { PLANES, demoWhatsappNumber, wa, whatsappNumber, type Lang } from "../lib/oferta";
import { TEXTOS_EXPLICADO, type Explicado, type Icono } from "../lib/oferta-explicado";
import ChatDemo from "./ChatDemo";
import Calculadora from "./Calculadora";
import FichaSemana from "./FichaSemana";
import "./explicado.css";

const Flecha = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
    <path d="M5 12h14M12 5l7 7-7 7" />
  </svg>
);

/* Íconos de línea, del mismo trazo que el resto de la página. */
const ICONOS: Record<Icono, string> = {
  diseno: "M4 20h4L19 9l-4-4L4 16v4ZM13.5 6.5l4 4",
  historias: "M12 3a9 9 0 1 0 9 9M12 3a9 9 0 0 1 6.4 2.6M9 12l2 2 4-4",
  mensajes: "M4 5h16v11H9l-5 4V5ZM8 10h8M8 13h5",
  agenda: "M4 6h16v14H4V6Zm0 4h16M8 3v5m8-5v5M8 14h3",
  cobro: "M4 7h16v10H4V7Zm8 2.5v5M10.5 11h3",
  resumen: "M5 20V10m5 10V4m5 16v-7m5 7V8",
  catalogo: "M4 4h7v7H4V4Zm9 0h7v7h-7V4ZM4 13h7v7H4v-7Zm9 0h7v7h-7v-7Z",
  video: "M4 6h11v12H4V6Zm11 4 5-3v10l-5-3",
  seguimiento: "M4 12a8 8 0 1 0 2.3-5.6M4 4v4h4M12 8v4l3 2",
  resenas: "m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9L12 3Z",
};

function Icon({ n }: { n: Icono }) {
  return (
    <svg className="ofx-sem-ic" viewBox="0 0 24 24" aria-hidden="true">
      <path d={ICONOS[n]} />
    </svg>
  );
}

/** «Así se usa», justo después del hero. */
export function AsiSeUsa({ lang, datos, rubro }: { lang: Lang; datos: Explicado; rubro: string }) {
  const u = TEXTOS_EXPLICADO[lang].uso;
  /* Mientras no haya número de demo, la prueba va al WhatsApp de Chipiate. */
  const href = wa(demoWhatsappNumber || whatsappNumber, u.demoMsj);
  return (
    <section className="ofx-sec ofx-uso" aria-labelledby="ofx-uso-t">
      <Hive />
      <div className="section-container ofx-uso-grid">
        <div className="ofx-uso-copy">
          <SectionTitle id="ofx-uso-t" eyebrow={u.eyebrow} lines={[...u.titulo]} />
          <p className="ofx-uso-eje">{u.eje}</p>
          <p className="ofx-uso-nota">{u.nota}</p>
          {href ? (
            <a className="dw-hero-btn" href={href} target="_blank" rel="noopener noreferrer" data-medir="demo_click" data-medir-item={`chat:${rubro}`}>
              {u.boton} <Flecha />
            </a>
          ) : null}
        </div>
        <ChatDemo lang={lang} chat={datos.chat} rubro={rubro} />
      </div>
    </section>
  );
}

/** «Tu semana, antes y después». */
export function Semana({ lang, datos, rubro }: { lang: Lang; datos: Explicado; rubro: string }) {
  const s = TEXTOS_EXPLICADO[lang].semana;
  const plan = PLANES.find((p) => p.destacado) ?? PLANES[0];
  const href = wa(whatsappNumber, TEXTOS_EXPLICADO[lang].empezar(plan.nombre[lang]));
  const filas = datos.semana;
  return (
    <section className="ofx-sec ofx-sec--alt" aria-labelledby="ofx-sem-t">
      <div className="section-container">
        <SectionTitle id="ofx-sem-t" eyebrow={s.eyebrow} lines={[...s.titulo]} />
        <div className="ofx-sem" style={{ "--filas": filas.length } as React.CSSProperties}>
          <FichaSemana>
            <h3>{s.hoy}</h3>
            <ul>
              {filas.map((f, i) => (
                <li key={f.hoy[lang]} style={{ "--i": i } as React.CSSProperties}><Icon n={f.icono} /><span>{f.hoy[lang]}</span></li>
              ))}
            </ul>
          </FichaSemana>
          <FichaSemana con>
            <h3>{s.con}</h3>
            <ul>
              {filas.map((f, i) => (
                <li key={f.con[lang]} style={{ "--i": i } as React.CSSProperties}><Icon n={f.icono} /><span>{f.con[lang]}</span></li>
              ))}
            </ul>
          </FichaSemana>
        </div>
        <div className="ofx-sem-cierre">
          <p>{s.cierre}</p>
          {href ? (
            <a className="dw-hero-btn" href={href} target="_blank" rel="noopener noreferrer" data-medir="quote_click" data-medir-item={`semana:${rubro}:${plan.id}`}>
              {s.boton} <Flecha />
            </a>
          ) : null}
        </div>
      </div>
    </section>
  );
}

/** «¿Cuánto tiempo te devolvemos?», después de los precios. */
export function CuentaTiempo({ lang }: { lang: Lang }) {
  const c = TEXTOS_EXPLICADO[lang].calc;
  return (
    <section className="ofx-sec" aria-labelledby="ofx-calc-t">
      <div className="section-container">
        <SectionTitle id="ofx-calc-t" eyebrow={c.eyebrow} lines={[...c.titulo]} />
        <Calculadora lang={lang} />
      </div>
    </section>
  );
}
