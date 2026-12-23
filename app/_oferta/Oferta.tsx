/**
 * Las páginas de Chipiate, en los dos idiomas: la principal (/, /en/) y
 * las de cada rubro. Componentes de servidor: todo el
 * texto llega con el HTML y sale de app/lib/oferta.ts.
 *
 * Usan las piezas de la casa —hero .dw-*, cinta, SectionTitle, ScrollReveal,
 * el cierre de las landings, la colmena de fondo— para que se lean como una
 * página más del sitio. Lo propio va en oferta.css bajo `.ofx`.
 */

import SectionTitle from "../components/ui/SectionTitle";
import ScrollReveal from "../components/ui/ScrollReveal";
import CierreServicio from "../components/sections/CierreServicio";
import Hive from "../components/immersive/Hive";
import Pestanas from "./Pestanas";
import DemoAgentes from "./DemoAgentes";
import DemoControl from "./DemoControl";
import Universo from "./Universo";
import { AsiSeUsa, CuentaTiempo, Semana } from "./Explicado";
import { EXPLICADO_GENERAL, explicadoDe } from "../lib/oferta-explicado";
import FichasAgentes from "./FichasAgentes";
import ArmaColmena from "./ArmaColmena";
import PiezasOferta, { type PiezaOferta } from "./PiezasOferta";
import type { TipoFondo } from "../components/ui/FondoFicha";
import ColmenaViva from "./ColmenaViva";
import ObservaDemo from "../components/ui/ObservaDemo";
import CapituloHome from "../components/sections/CapituloHome";
import { Colmena } from "../components/colmena/colmena-html";
import { COLMENA_ID } from "../lib/capitulos";
import "../components/demo/app-demo.css";
import "../components/sections/grow.css";
import "../components/sections/marca.css";
import "../components/colmena/colmena.css";
import Medicion from "./Medicion";
import Asistente from "./Asistente";
import {
  AREAS,
  FAQ,
  INTERNET,
  PAQUETES,
  PRODUCTOS,
  RUBROS,
  RUTA,
  SERVICIOS,
  T,
  VPN,
  ahorro,
  demoWhatsappNumber,
  foundersOffer,
  testimonials,
  usd,
  wa,
  whatsappNumber,
  type Lang,
  type Pregunta,
  type Rubro,
  type Textos,
} from "../lib/oferta";

type P = { lang: Lang; t: Textos };

const Flecha = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
    <path d="M5 12h14M12 5l7 7-7 7" />
  </svg>
);

const dos = (i: number) => String(i + 1).padStart(2, "0");

/** Enlace externo a WhatsApp con su medición; no se pinta si el número está vacío. */
function BotonWa({
  href, children, className, medida, nombre,
}: { href: string | null; children: React.ReactNode; className: string; medida?: string; nombre?: string }) {
  if (!href) return null;
  return (
    <a className={className} href={href} target="_blank" rel="noopener noreferrer" data-medir={medida} data-medir-item={nombre}>
      {children}
    </a>
  );
}

/* ── Hero ── */

function Hero({ lang, t, titulo, texto, pagina }: P & { titulo: string; texto: string; pagina?: string }) {
  const demo = wa(demoWhatsappNumber, t.msj.demo);
  const agendar = wa(whatsappNumber, t.msj.agendar);
  return (
    <section className="dw-hero dw-hero--agente ofx-hero">
      <Hive />
      <div className="section-container">
        <div className="ofx-hero-top">
          <p className="dw-hero-eyebrow ofx-hero-marca">
            <b>{t.heroEyebrow[0]}</b>
            <span>{t.heroEyebrow[1]}</span>
          </p>
        </div>
        <div className="ofx-hero-grid">
          <div className="ofx-hero-copy">
            <h1 className="dw-hero-title">{titulo}</h1>
            <p className="dw-hero-text">{texto}</p>
            <div className="dw-hero-actions">
              <BotonWa href={demo} className="dw-hero-btn" medida="demo_click" nombre="recepcion">
                {t.ctaDemo} <Flecha />
              </BotonWa>
              <BotonWa href={agendar} className={demo ? "dw-hero-link" : "dw-hero-btn"} medida="demo_click" nombre="agendar">
                {t.ctaAgendar} {demo ? null : <Flecha />}
              </BotonWa>
            </div>
            <ul className="dw-hero-proof">
              {t.prueba.map((x) => <li key={x}>{x}</li>)}
            </ul>
          </div>
          {/* El celular que arma la colmena del negocio y la manda por WhatsApp */}
          <ArmaColmena lang={lang} pagina={pagina} />
        </div>
      </div>
    </section>
  );
}

/* La cinta de agentes. El valor agregado se cuela dos veces por vuelta, en
   dorado: al arrancar, el internet gratis con su globo; a la mitad, la VPN con
   su escudo. */
function Cinta({ lang }: { lang: Lang }) {
  const agentes = AREAS.flatMap((a) => a.agentes.filter((g) => g.status === "disponible").map((g) => g.nombre[lang]));
  const mitad = Math.ceil(agentes.length / 2);
  const internet = INTERNET.corto[lang];
  const vpn = VPN.corto[lang];
  const items = [internet, ...agentes.slice(0, mitad), vpn, ...agentes.slice(mitad)];
  return (
    <div className="web-ticker" aria-hidden>
      <div className="web-ticker-track">
        {[0, 1].map((c) => (
          <div className="web-ticker-run" key={c}>
            {items.map((x, i) => (
              <span className={`web-ticker-item${x === internet ? " is-internet" : x === vpn ? " is-vpn" : ""}`} key={i}>{x}<i className="web-ticker-dot" /></span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

/* ── Cómo funciona ── */

/* «Cómo funciona» con el marco de los capítulos de la home (GROW DIGITAL
   en /diseno-web): el celular que cuenta el pedido, la aprobación y el
   reporte, y el texto con sus pasos como etiquetas. */
function ComoFunciona({ lang, t }: P) {
  const c = t.como;
  const href = wa(whatsappNumber, t.msj.general);
  return (
    <section className="gd-sec mn-sec ofx-cap" id="como-funciona" aria-labelledby="ofx-como-t">
      <div className="section-container gd-grid">
        <ObservaDemo>
          <DemoAgentes lang={lang} href="#oferta" />
        </ObservaDemo>
        <div className="gd-copy">
          <p className="gd-kicker"><span className="gd-linea" aria-hidden="true" />{c.kicker}</p>
          <h2 id="ofx-como-t" className="gd-titulo">{c.titulo}</h2>
          <p className="mn-meta">{c.meta}</p>
          <p className="gd-cuerpo">{c.cuerpo}</p>
          <ul className="mn-tags" aria-label={c.kicker}>
            {c.tags.map((x) => <li key={x}>{x}</li>)}
          </ul>
          {href ? (
            <a className="gd-cta" href={href} target="_blank" rel="noopener noreferrer">
              {c.cta}
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
                <path d="M5 12h14M12 5l7 7-7 7" />
              </svg>
            </a>
          ) : null}
        </div>
      </div>
    </section>
  );
}

/* ── Paneles de la oferta ── */

/* Los agentes: en español, el capítulo de la colmena viva (su texto vive en
   lib/capitulos.ts, solo en español); después, las áreas como piezas de
   catálogo, con Ver y Contratar. */
function Agentes({ lang, t }: P) {
  return (
    <>
      {lang === "es" ? (
        <div className="ofx-colmena">
          <CapituloHome id={COLMENA_ID} demo={<ColmenaViva><Colmena /></ColmenaViva>} mensaje={t.msj.general} />
        </div>
      ) : null}
      <div className="ofx-fichas">
        <h3 className="ofx-sub">{t.fichas.titulo}</h3>
        <p className="ofx-fichas-p">{t.fichas.texto}</p>
        <FichasAgentes lang={lang} />
      </div>
    </>
  );
}

/* Paquetes, servicios y productos: piezas 3D de la casa (PiezasOferta), de
   la misma familia que las fichas de las áreas. */
function Paquetes({ lang, t, recomendado }: P & { recomendado?: string }) {
  const items: PiezaOferta[] = PAQUETES.map((p) => {
    const esReco = recomendado ? p.id === recomendado : !!p.destacado;
    const etiqueta = recomendado ? (esReco ? t.recomendado : undefined) : p.destacado ? t.masElegido : undefined;
    const ah = ahorro(p);
    const href = p.status === "disponible" ? wa(whatsappNumber, t.msj.paquete(p.nombre[lang])) : null;
    const tags = [p.instalacion ? `${t.instalacion}: ${usd(p.instalacion, lang)}` : t.sinInstalacion];
    if (ah) tags.push(t.ahorras(usd(ah.mes, lang), ah.instalacion ? usd(ah.instalacion, lang) : ""));
    return {
      id: p.id,
      titulo: p.nombre[lang],
      texto: p.incluye[lang],
      cifra: usd(p.mes, lang),
      cifraSub: t.porMes,
      etiqueta: p.status === "proximamente" ? t.fichas.pronto : etiqueta,
      tags,
      destacado: esReco,
      pronto: p.status === "proximamente",
      fondo: "panal",
      cta: href ? { href, label: t.contratar, medir: "quote_click", item: `paquete:${p.id}` } : null,
    };
  });
  return (
    <div className="ofx-paquetes-bloque" data-precios>
      <h3 className="ofx-sub">{t.paquetesTitulo}</h3>
      <PiezasOferta items={items} />
    </div>
  );
}

/* Los servicios del equipo alternan dibujos: no hay uno por servicio. */
const FONDOS_SERVICIO: TipoFondo[] = ["trazos", "ondas", "red", "grafico", "orbita", "columnas"];

function Servicios({ lang, t }: P) {
  const items: PiezaOferta[] = SERVICIOS.map((s, i) => {
    const href = s.status === "disponible" ? wa(whatsappNumber, t.msj.servicio(s.nombre[lang])) : null;
    return {
      id: s.id,
      titulo: s.nombre[lang],
      texto: s.incluye[lang],
      etiqueta: s.status === "proximamente" ? t.fichas.pronto : undefined,
      tags: [t.aCotizar],
      pronto: s.status === "proximamente",
      fondo: FONDOS_SERVICIO[i % FONDOS_SERVICIO.length],
      cta: href ? { href, label: t.pedirCotizacion, medir: "quote_click", item: `servicio:${s.id}` } : null,
    };
  });
  return (
    <>
      <p className="ofx-intro">{t.serviciosTexto}</p>
      <PiezasOferta items={items} />
    </>
  );
}

function Productos({ lang, t }: P) {
  const items: PiezaOferta[] = PRODUCTOS.map((p, i) => {
    const href = p.status === "disponible" ? wa(whatsappNumber, t.msj.producto(p.nombre[lang])) : null;
    return {
      id: p.id,
      titulo: p.nombre[lang],
      texto: p.texto[lang],
      cifra: p.precio != null ? usd(p.precio, lang) : undefined,
      etiqueta: p.status === "proximamente" ? t.fichas.pronto : undefined,
      tags: p.precio != null || p.status === "proximamente" ? undefined : [t.consultar],
      pronto: p.status === "proximamente",
      fondo: i % 2 ? "grafico" : "columnas",
      cta: href
        ? { href, label: p.precio != null ? t.contratar : t.consultar, medir: "quote_click", item: `producto:${p.id}` }
        : null,
    };
  });
  return (
    <>
      <p className="ofx-intro">{t.productosTexto}</p>
      <PiezasOferta items={items} />
    </>
  );
}

function Oferta({ lang, t, recomendado }: P & { recomendado?: string }) {
  return (
    <section className="ofx-sec ofx-sec--alt" id="oferta" aria-label={t.ofertaEyebrow}>
      <div className="section-container">
        <SectionTitle eyebrow={t.ofertaEyebrow} lines={[...t.ofertaTitulo]} />
        <Pestanas
          paneles={[
            {
              slug: t.tabSlug.agentes,
              label: t.tabs.agentes,
              contenido: (
                <>
                  <Agentes lang={lang} t={t} />
                  <Paquetes lang={lang} t={t} recomendado={recomendado} />
                </>
              ),
            },
            { slug: t.tabSlug.servicios, label: t.tabs.servicios, contenido: <Servicios lang={lang} t={t} /> },
            { slug: t.tabSlug.productos, label: t.tabs.productos, contenido: <Productos lang={lang} t={t} /> },
          ]}
        />
      </div>
    </section>
  );
}

/* ── Rubros ── */

function Rubros({ lang, t, excepto }: P & { excepto?: string }) {
  const lista = RUBROS.filter((r) => r.slug !== excepto);
  return (
    <section className="ofx-sec" id="rubros" aria-label={t.rubrosEyebrow}>
      <div className="section-container">
        {excepto ? (
          <h2 className="ofx-sub ofx-sub--sec">{t.otrosRubros}</h2>
        ) : (
          <SectionTitle eyebrow={t.rubrosEyebrow} lines={[...t.rubrosTitulo]} />
        )}
        <PiezasOferta
          items={lista.map((r) => ({
            id: r.slug,
            titulo: r.nombre[lang],
            texto: r.subtitulo[lang],
            fondo: "orbita",
            cta: { href: `${RUTA[lang]}/${r.slug}/`, label: t.verRubro, medir: "rubro_click", item: r.slug, interno: true },
          }))}
        />
        <p className="ofx-oro">
          <BotonWa href={wa(whatsappNumber, t.msj.general)} className="ofx-oro-link">{t.rubrosCierre}</BotonWa>
        </p>
      </div>
    </section>
  );
}

/* ── Integraciones, confianza, fundadores, testimonios, FAQ ── */

/* «Lo conectamos con lo que ya usás»: los canales como planetas alrededor del
   Chipiate (Universo.tsx). */
function Integraciones({ lang, t }: P) {
  return (
    <section className="ofx-sec ofx-sec--alt ofx-integ-sec" aria-label={t.integEyebrow}>
      <div className="section-container">
        <SectionTitle eyebrow={t.integEyebrow} lines={[...t.integTitulo]} />
        <p className="web-lead">{t.integTexto}</p>
        <Universo lang={lang} />
      </div>
    </section>
  );
}

/* «Vos dirigís, ellos ejecutan»: el control contado con el celular —la
   revisión humana, tu OK y el registro— y los cuatro compromisos numerados.
   Va espejado respecto de «Cómo funciona»: el celular primero. */
function Confianza({ lang, t }: P) {
  const c = t.control;
  return (
    <section className="gd-sec mn-sec ofx-cap is-inv" aria-labelledby="ofx-conf-t">
      <div className="section-container gd-grid">
        <ObservaDemo>
          <DemoControl lang={lang} href="#oferta" />
        </ObservaDemo>
        <div className="gd-copy">
          <p className="gd-kicker"><span className="gd-linea" aria-hidden="true" />{t.confEyebrow}</p>
          <h2 id="ofx-conf-t" className="gd-titulo">{t.confTitulo.join(" ")}</h2>
          <p className="mn-meta">{c.meta}</p>
          <p className="gd-cuerpo">{c.cuerpo}</p>
          <ol className="ofx-cpuntos">
            {t.confianza.map(([titulo, texto], i) => (
              <li key={titulo}>
                <span className="ofx-cpuntos-n" aria-hidden="true">{dos(i)}</span>
                <div><h3>{titulo}</h3><p>{texto}</p></div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

function Fundadores({ t }: P) {
  if (!foundersOffer.active) return null;
  return (
    <section className="ofx-sec ofx-sec--alt" aria-label={t.fundEyebrow}>
      <div className="section-container">
        <div className="ofx-fund">
          <span className="ofx-eyebrow">{t.fundEyebrow}</span>
          <h2>{t.fundTitulo}</h2>
          <p>{t.fundTexto}</p>
          {typeof foundersOffer.spotsLeft === "number" ? (
            <p className="ofx-fund-lugares">{t.fundLugares(foundersOffer.spotsLeft)}</p>
          ) : null}
          <BotonWa href={wa(whatsappNumber, t.msj.fundador)} className="dw-hero-btn" medida="quote_click" nombre="fundador">
            {t.fundCta} <Flecha />
          </BotonWa>
        </div>
      </div>
    </section>
  );
}

function Testimonios({ lang, t }: P) {
  if (!testimonials.length) return null;
  return (
    <section className="ofx-sec" aria-label={t.testEyebrow}>
      <div className="section-container">
        <SectionTitle eyebrow={t.testEyebrow} lines={[...t.testTitulo]} />
        <ul className="ofx-grilla">
          {testimonials.map((x) => (
            <li key={x.nombre} className="ofx-card">
              <p>“{x.texto[lang]}”</p>
              <p className="ofx-card-precio">{x.nombre} · {x.negocio}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Faq({ lang, t, preguntas }: P & { preguntas: Pregunta[] }) {
  return (
    <section className="ofx-sec ofx-sec--alt" id="preguntas" aria-label={t.faqEyebrow}>
      <div className="section-container">
        <SectionTitle eyebrow={t.faqEyebrow} lines={[...t.faqTitulo]} />
        <div className="ofx-faq">
          {preguntas.map((q) => (
            <details key={q.p[lang]}>
              <summary>{q.p[lang]}</summary>
              <p>{q.r[lang]}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

function Cierre({ t, mensaje }: P & { mensaje: string }) {
  const href = wa(whatsappNumber, mensaje);
  return (
    <>
      {href ? (
        <CierreServicio garantias={t.cierreGarantias} title={t.cierreTitulo} text={t.cierreTexto} href={href} boton={t.cierreBoton} />
      ) : null}
      <p className="ofx-nota">{t.notaPie}</p>
    </>
  );
}

/* ── Páginas ── */

export function PaginaOferta({ lang }: { lang: Lang }) {
  const t = T[lang];
  const p = { lang, t };
  return (
    <div className="ofx" lang={lang}>
      <Medicion />
      <Hero {...p} titulo={t.heroTitulo} texto={t.heroTexto} />
      <AsiSeUsa lang={lang} datos={EXPLICADO_GENERAL} rubro="general" />
      <Semana lang={lang} datos={EXPLICADO_GENERAL} rubro="general" />
      <Asistente {...p} />
      <Cinta lang={lang} />
      <ComoFunciona {...p} />
      <Oferta {...p} />
      <CuentaTiempo lang={lang} />
      <Rubros {...p} />
      <Integraciones {...p} />
      <Confianza {...p} />
      <Fundadores {...p} />
      <Testimonios {...p} />
      <Faq {...p} preguntas={FAQ} />
      <Cierre {...p} mensaje={t.msj.general} />
    </div>
  );
}

export function PaginaRubro({ lang, rubro }: { lang: Lang; rubro: Rubro }) {
  const t = T[lang];
  const p = { lang, t };
  const explicado = explicadoDe(rubro.slug);
  return (
    <div className="ofx" lang={lang}>
      <Medicion />
      <Hero
        {...p}
        titulo={rubro.titulo[lang]}
        texto={rubro.subtitulo[lang]}
        pagina={rubro.slug}
      />
      <AsiSeUsa lang={lang} datos={explicado} rubro={rubro.slug} />
      <Semana lang={lang} datos={explicado} rubro={rubro.slug} />
      <Asistente {...p} />
      <Cinta lang={lang} />

      <section className="ofx-sec" aria-label={rubro.nombre[lang]}>
        <div className="section-container">
          <a className="ofx-volver" href={`${RUTA[lang]}/`}>← {t.eyebrow}</a>
          <div className="ofx-rubro-dos">
            <div>
              <h2 className="ofx-sub">{t.problemasTitulo}</h2>
              <ol className="ofx-lista is-problemas">
                {rubro.problemas.map((x, i) => (
                  <ScrollReveal tag="li" key={x[lang]} delay={i * 0.06}><span className="ofx-num">{dos(i)}</span>{x[lang]}</ScrollReveal>
                ))}
              </ol>
            </div>
            <div>
              <h2 className="ofx-sub">{t.ejemplosTitulo}</h2>
              <ol className="ofx-lista">
                {rubro.ejemplos.map((x, i) => (
                  <ScrollReveal tag="li" key={x[lang]} delay={i * 0.06}><span className="ofx-nodo" aria-hidden />{x[lang]}</ScrollReveal>
                ))}
              </ol>
            </div>
          </div>
          {rubro.nota ? <p className="ofx-aviso">{rubro.nota[lang]}</p> : null}
          <p>
            <BotonWa href={wa(whatsappNumber, t.msj.rubro(rubro.nombre[lang]))} className="dw-hero-btn" medida="quote_click" nombre={`rubro:${rubro.slug}`}>
              {t.cierreBoton} <Flecha />
            </BotonWa>
          </p>
        </div>
      </section>

      <ComoFunciona {...p} />
      <Oferta {...p} recomendado={rubro.recomendado} />
      <CuentaTiempo lang={lang} />
      <Integraciones {...p} />
      <Confianza {...p} />
      <Fundadores {...p} />
      <Testimonios {...p} />
      <Faq {...p} preguntas={[...rubro.faq, ...FAQ]} />
      <Rubros {...p} excepto={rubro.slug} />
      <Cierre {...p} mensaje={t.msj.rubro(rubro.nombre[lang])} />
    </div>
  );
}
