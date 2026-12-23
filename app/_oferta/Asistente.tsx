/**
 * «¿Qué puede hacer Chipiate?»: las funciones destacadas de Chipiate como
 * asistente, debajo de «Tu semana». Componente de servidor: todo el texto
 * llega con el HTML (FUNCIONES y T.asistente, en app/lib/oferta.ts). La vida
 * 3D —la órbita de íconos que se arrastra, la entrada de las tarjetas desde
 * el fondo, la inclinación con el puntero y el giro que muestra el ejemplo—
 * la pone AsistenteVivo. Sin JavaScript se lee igual, quieta.
 */

import SectionTitle from "../components/ui/SectionTitle";
import AsistenteVivo from "./AsistenteVivo";
import FondoFicha, { type TipoFondo } from "../components/ui/FondoFicha";
import { FUNCIONES, wa, whatsappNumber, type Lang, type Textos } from "../lib/oferta";
import "./asistente.css";

const MARCA = "Chipiate";

const ICONOS: Record<string, React.ReactNode> = {
  preguntas: (
    <>
      <path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z" />
      <path d="M10 9.5a2 2 0 1 1 2.8 1.8c-.5.3-.8.7-.8 1.2v.5M12 15.5h.01" />
    </>
  ),
  tareas: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="m8 12.5 2.5 2.5L16 9.5" />
    </>
  ),
  navegar: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" />
    </>
  ),
  compras: (
    <>
      <circle cx="9" cy="20" r="1.4" />
      <circle cx="18" cy="20" r="1.4" />
      <path d="M2.5 3.5h3l2.4 11.2a1.5 1.5 0 0 0 1.5 1.2h8.4a1.5 1.5 0 0 0 1.5-1.1L21 8H6.3" />
    </>
  ),
  vuelos: (
    <path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z" />
  ),
  ofertas: (
    <>
      <path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8z" />
      <circle cx="8" cy="8" r="1.5" />
    </>
  ),
  "seguro-auto": (
    <>
      <path d="M5 17H3v-5l2-5h14l2 5v5h-2" />
      <path d="M3 12h18" />
      <circle cx="7.5" cy="17" r="2" />
      <circle cx="16.5" cy="17" r="2" />
      <path d="M9.5 17h5" />
    </>
  ),
  "seguro-medico": (
    <>
      <path d="M12 21s-8-3.5-8-10V5l8-3 8 3v6c0 6.5-8 10-8 10z" />
      <path d="M12 8v6M9 11h6" />
    </>
  ),
  "obra-social": (
    <>
      <rect x="5" y="4" width="14" height="17" rx="2" />
      <path d="M9 4V2.8h6V4" />
      <path d="M12 9.5v6M9 12.5h6" />
    </>
  ),
  imagenes: (
    <>
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <circle cx="9" cy="9" r="2" />
      <path d="m21 15-5-5L5 21" />
    </>
  ),
  documentos: (
    <>
      <path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z" />
      <path d="M14 3v6h6M8 13h8M8 17h5" />
    </>
  ),
  conectores: <path d="M9 2v6M15 2v6M6 8h12v3a6 6 0 0 1-12 0zM12 17v5" />,
  recordatorios: (
    <>
      <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
      <path d="M10.3 21a1.9 1.9 0 0 0 3.4 0" />
    </>
  ),
  objetivos: (
    <>
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="5" />
      <circle cx="12" cy="12" r="1" />
    </>
  ),
  monitoreo: <path d="M22 12h-4l-3 9L9 3l-3 9H2" />,
};

/* El dibujo animado de fondo de cada tarjeta (FondoFicha), elegido por lo que
   cuenta la función y para que dos vecinas no repitan. */
const FONDO: Record<string, TipoFondo> = {
  preguntas: "ondas",
  tareas: "columnas",
  navegar: "red",
  compras: "panal",
  vuelos: "orbita",
  ofertas: "grafico",
  "seguro-auto": "trazos",
  "seguro-medico": "ondas",
  "obra-social": "columnas",
  imagenes: "trazos",
  documentos: "panal",
  conectores: "red",
  recordatorios: "ondas",
  objetivos: "orbita",
  monitoreo: "grafico",
};

function Trazo({ id, size = 24 }: { id: string; size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="url(#asis-grad)" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {ICONOS[id]}
    </svg>
  );
}

const Flecha = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
    <path d="M5 12h14M12 5l7 7-7 7" />
  </svg>
);

export default function Asistente({ lang, t }: { lang: Lang; t: Textos }) {
  const a = t.asistente;
  const href = wa(whatsappNumber, t.msj.asistente);
  return (
    <section className="ofx-sec asis" id="asistente" aria-labelledby="asis-t">
      {/* El degradé violeta a magenta que comparten los trazos de los íconos */}
      <svg width="0" height="0" className="asis-defs" aria-hidden="true">
        <defs>
          <linearGradient id="asis-grad" x1="0" y1="0" x2="24" y2="24" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#c4b5fd" />
            <stop offset="1" stopColor="#ff1b8d" />
          </linearGradient>
        </defs>
      </svg>
      <div className="asis-piso" aria-hidden="true" />
      <AsistenteVivo>
        <div className="section-container">
          <div className="asis-cab">
            <div>
              <SectionTitle id="asis-t" eyebrow={a.eyebrow} lines={[...a.titulo]} />
              <p className="web-lead asis-lead">{a.texto}</p>
            </div>

            {/* La órbita: las funciones giran alrededor del núcleo. */}
            <div className="asis-orbita" data-orbita>
              <span className="asis-pista" aria-hidden="true" />
              <div className="asis-nucleo" aria-hidden="true">
                <span className="asis-nucleo-onda" />
                <span className="asis-nucleo-onda" />
                <span className="asis-nucleo-aro" />
                <b>{MARCA}</b>
              </div>
              {FUNCIONES.map((f, i) => (
                <button
                  key={f.id}
                  type="button"
                  className="asis-chip"
                  data-chip={i}
                  data-nombre={f.nombre[lang]}
                  data-lumen="off"
                  aria-label={f.nombre[lang]}
                >
                  <Trazo id={f.id} size={22} />
                </button>
              ))}
              <p className="asis-ahora" data-ahora aria-hidden="true">{FUNCIONES[0].nombre[lang]}</p>
              <p className="asis-orbita-ayuda" aria-hidden="true">{a.orbitaAyuda}</p>
            </div>
          </div>

          <ul className="asis-grilla" data-grilla>
            {FUNCIONES.map((f, i) => (
              <li key={f.id} className="asis-item" style={{ "--i": i } as React.CSSProperties}>
                <button type="button" className={`asis-carta${f.fondo ? " is-fondo" : ""}`} data-carta={i} data-lumen="off" aria-pressed="false">
                  <span className="asis-cara asis-frente">
                    <FondoFicha tipo={FONDO[f.id] ?? "orbita"} className="asis-ff" />
                    <span className="asis-luz" aria-hidden="true" />
                    <span className="asis-icono"><Trazo id={f.id} /></span>
                    <span className="asis-titulo">{f.nombre[lang]}</span>
                    <span className="asis-texto">{f.texto[lang]}</span>
                    <span className="asis-pie">
                      {f.fondo ? <span className="asis-fondo"><i aria-hidden="true" />{a.fondo}</span> : null}
                      <span className="asis-girar">{a.girar}</span>
                    </span>
                  </span>
                  <span className="asis-cara asis-dorso">
                    <span className="asis-burbuja is-vos"><small>{a.vos}</small>{f.pedido[lang]}</span>
                    <span className="asis-burbuja is-bot"><small>{MARCA}</small>{f.respuesta[lang]}</span>
                    <span className="asis-volver">↺ {a.volver}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>

          <div className="asis-mas">
            <div>
              <h3>{a.mas}</h3>
              <p>{a.masTexto}</p>
            </div>
            {href ? (
              <a className="dw-hero-btn" href={href} target="_blank" rel="noopener noreferrer" data-medir="demo_click" data-medir-item="asistente">
                {a.cta} <Flecha />
              </a>
            ) : null}
          </div>
        </div>
      </AsistenteVivo>
    </section>
  );
}
