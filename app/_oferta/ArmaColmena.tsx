"use client";

/**
 * «Armá tu colmena»: el celular del hero de Agentes. Es un cuestionario por
 * pantallas —rubro, las preguntas de ese rubro, las universales— que termina
 * en la colmena armada para ese negocio, la elección del plan y los datos para
 * mandarla por WhatsApp.
 *
 * - Las preguntas de una sola respuesta avanzan solas al contestarlas.
 * - «Atrás», arriba a la izquierda, vuelve una pantalla con todo lo
 *   contestado a la vista, para cambiar lo que haga falta. Cambiar el rubro
 *   borra solo las respuestas propias del rubro anterior.
 * - La colmena es un panal que se presenta solo: enciende un agente por vez
 *   y abajo se lee qué hace. Tocar un hexágono lo elige y frena el recorrido.
 * - El plan va al final. Gratis apaga la colmena salvo el agente básico, y
 *   se ve: los hexágonos se apagan uno por uno. Cualquier plan pago la deja
 *   entera y suma la revisión con un experto.
 * - «Construir agentes» arma la colmena a la vista: un agente por vez, el
 *   director al final y «¡Listo!», como al firmar la cesión. A los pocos
 *   segundos pasa sola a los datos, el último paso; «Atrás» desde ahí
 *   vuelve al plan.
 * - Cada pantalla entra entera en el celular: nada se desplaza por dentro.
 *   El scroll propio del cuerpo queda solo de respaldo, para letra agrandada.
 * - El mensaje de WhatsApp lleva todo: datos, respuestas, agentes y plan.
 *
 * Preguntas, agentes, el motor y los textos viven en app/lib/arma-colmena.ts;
 * los planes pagos y sus precios, en PLANES (app/lib/oferta.ts).
 */

import { useEffect, useEffectEvent, useMemo, useRef, useState, useSyncExternalStore, type CSSProperties, type KeyboardEvent, type MouseEvent } from "react";
import {
  AUTONOMIA,
  DIRECTOR,
  INICIAL_POR_PAGINA,
  PLAN_GRATIS,
  RUBROS_HB,
  TEXTOS_HB,
  UNIVERSALES,
  componerColmena,
  limpiarCodigo,
  mensajeColmena,
  planRecomendado,
  preguntasDe,
  respondida,
  rubroHB,
  type AgenteHB,
  type Datos,
  type PreguntaHB,
  type Respuestas,
} from "../lib/arma-colmena";
import { INTERNET, MESES_ANUAL, PLANES, PROMO, T, promoVigente, usd, wa, whatsappNumber, type Lang, type Plan } from "../lib/oferta";
import { medir } from "../lib/medir";
import PunyIntro from "./PunyIntro";
import "../components/ui/boton-flujo.css";
import "./arma-colmena.css";

type Pantalla =
  | { id: "intro" }
  | { id: "rubro" }
  | { id: "preguntas"; qs: PreguntaHB[]; ultima: boolean }
  | { id: "colmena" }
  | { id: "plan" }
  | { id: "armando" }
  | { id: "datos" }
  | { id: "listo" };

/* Las cuatro etapas de la barra de progreso. */
const ETAPA: Record<Pantalla["id"], number> = { intro: 0, rubro: 0, preguntas: 0, colmena: 1, plan: 2, armando: 2, datos: 3, listo: 3 };

/** Lo que tarda en avanzar sola una pregunta de una respuesta: se llega a ver la marca. */
const AUTO_MS = 320;
/** Lo que queda encendido cada agente mientras la colmena se presenta sola. */
const GIRO_MS = 2600;
/** La construcción: lo que tarda en armarse cada agente (con Gratis se arma
    uno solo, más despacio), la espera hasta que la pantalla termina de
    entrar y lo que queda a la vista el «¡Listo!» antes de pasar a los datos. */
const RITMO_MS = 340;
const RITMO_GRATIS_MS = 700;
const ARRANQUE_MS = 350;
const LISTO_MS = 1300;

const CORONA = "M2 7.5l5.2 4.2L12 4l4.8 7.7L22 7.5l-2.3 12H4.3L2 7.5Z";
const HEXAGONO = "M7 3h10l5 9-5 9H7l-5-9 5-9Z";
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const Flecha = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <path d="M5 12h14M12 5l7 7-7 7" />
  </svg>
);

const valor = (v: Respuestas[string] | undefined) => (Array.isArray(v) ? v : v ? [v] : []);

/** Las flechas recorren las opciones de un grupo (sin elegir: elegir avanza solo). */
function flechas(e: KeyboardEvent<HTMLElement>) {
  const d = e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : e.key === "ArrowUp" || e.key === "ArrowLeft" ? -1 : 0;
  if (!d) return;
  const bs = [...e.currentTarget.querySelectorAll<HTMLElement>('[role="radio"], [role="checkbox"]')];
  const i = bs.indexOf(document.activeElement as HTMLElement);
  if (i < 0) return;
  e.preventDefault();
  bs[(i + d + bs.length) % bs.length].focus();
}

export default function ArmaColmena({ lang, pagina }: { lang: Lang; pagina?: string }) {
  const tx = TEXTOS_HB[lang];
  const tp = T[lang].planes;
  const inicial = pagina ? INICIAL_POR_PAGINA[pagina] : undefined;

  const [rubroId, setRubroId] = useState<string | null>(inicial?.rubro ?? null);
  const [resp, setResp] = useState<Respuestas>(inicial?.resp ?? {});
  const [paso, setPaso] = useState(0);
  const [dir, setDir] = useState<1 | -1>(1);
  const [planId, setPlanId] = useState<string | null>(null);
  const [anual, setAnual] = useState(false);
  const [datos, setDatos] = useState<Datos>({ nombre: "", email: "", codigo: "" });
  const [intento, setIntento] = useState(false);
  /* El agente encendido en la colmena (0 es el director) y si el panal sigue
     presentándose solo: deja de hacerlo apenas la persona toca uno. */
  const [foco, setFoco] = useState(0);
  const [solo, setSolo] = useState(true);

  const timer = useRef<number | undefined>(undefined);
  const movido = useRef(false);
  const titulo = useRef<HTMLHeadingElement>(null);
  const enviar = useRef<HTMLAnchorElement>(null);
  const caja = useRef<HTMLDivElement>(null);
  const cuerpo = useRef<HTMLDivElement>(null);
  const visible = useRef(false);

  const rubro = rubroHB(rubroId);
  const pantallas = useMemo<Pantalla[]>(() => {
    const grupos = rubro ? preguntasDe(rubro) : [];
    return [
      { id: "intro" },
      { id: "rubro" },
      ...grupos.map((qs, i): Pantalla => ({ id: "preguntas", qs, ultima: i === grupos.length - 1 })),
      { id: "colmena" },
      { id: "plan" },
      { id: "armando" },
      { id: "datos" },
      { id: "listo" },
    ];
  }, [rubro]);
  const pant = pantallas[Math.min(paso, pantallas.length - 1)];
  const colmena = useMemo(() => (rubro ? componerColmena(rubro, resp) : []), [rubro, resp]);
  const basico = colmena.find((a) => a.basico) ?? colmena[0];
  const enFoco = colmena[foco - 1] ?? DIRECTOR;
  const autonomia = AUTONOMIA.opciones?.find((o) => o.id === resp.autonomia)?.texto[lang];

  /* El plan: el que se eligió o, mientras tanto, el que conviene. */
  const recomendado = planRecomendado(resp);
  const elegido = planId ?? recomendado;
  const gratis = elegido === PLAN_GRATIS.id;
  const plan = gratis ? null : (PLANES.find((p) => p.id === elegido) ?? null);
  const planRec = PLANES.find((p) => p.id === recomendado) ?? PLANES[0];
  const mesDe = (mes: number) => (anual ? Math.round((mes * MESES_ANUAL) / 12) : mes);
  /* La promo de fundadores se mira en el navegador: vence sola el día que
     termina o al llenarse el cupo. El contador ya se ve en el inicio, que sí
     se prerenderiza: el HTML sale con el cupo (igual en servidor y cliente) y
     al hidratar se suma la fecha, sin desfasaje. */
  const promo = useSyncExternalStore(sinCambios, promoAhora, promoEnHtml);
  /* Un link de referido (?ref=, ?codigo= o ?cupon=) trae el código y completa
     el campo. Se lee de la URL al hidratar (el HTML prerenderizado no la
     conoce), sin pasar por un efecto. */
  const codigoLink = useSyncExternalStore(sinCambios, codigoDeLaUrl, sinCodigo);
  /* El campo arranca con el código del link; si la persona lo toca, manda lo suyo. */
  const [codigoEditado, setCodigoEditado] = useState(false);
  const codigo = codigoEditado ? datos.codigo : codigoLink;
  const montoDe = (p: Plan) => mesDe(promo ? p.mes : p.lista);
  const precioDe = (p: Plan) => `${usd(montoDe(p), lang)} ${tp.porMes}`;
  const antesDe = (p: Plan) => usd(mesDe(p.lista), lang);

  /* Los datos */
  const nombreOk = datos.nombre.trim().length >= 2;
  const emailOk = !datos.email.trim() || EMAIL.test(datos.email.trim());
  const href =
    rubro && nombreOk && emailOk
      ? wa(
          whatsappNumber,
          mensajeColmena(lang, {
            rubro,
            resp,
            colmena,
            plan: plan
              ? { id: plan.id, nombre: plan.nombre[lang], precio: promo ? `${precioDe(plan)} (${tx.msj.promo(antesDe(plan))})` : precioDe(plan) }
              : null,
            anual,
            datos: { ...datos, codigo },
          }),
        )
      : null;

  /* Al cambiar de pantalla, el foco va al título (solo si la persona ya tocó algo). */
  useEffect(() => {
    if (movido.current) titulo.current?.focus({ preventScroll: true });
  }, [paso]);
  useEffect(() => () => window.clearTimeout(timer.current), []);


  /* La rueda sobre el celular. El cuerpo tiene su propio scroll, y Lenis —el
     scroll suave del sitio— lo deja moverse solo mientras le quede recorrido
     hacia donde va la rueda; en el borde, la rueda vuelve a llevar la página.
     Con un data-lenis-prevent fijo, subiendo desde el pie la página se clavaba
     apenas el puntero pasaba por el celular. El oyente está en el cuerpo, así
     que corre antes que el de Lenis, que escucha en window. */
  useEffect(() => {
    const el = cuerpo.current;
    if (!el) return;
    const rueda = (e: WheelEvent) => {
      const puede = e.deltaY < 0 ? el.scrollTop > 1 : el.scrollTop + el.clientHeight < el.scrollHeight - 1;
      el.toggleAttribute("data-lenis-prevent", puede);
    };
    el.addEventListener("wheel", rueda, { passive: true });
    return () => el.removeEventListener("wheel", rueda);
  }, [paso]);

  /* Mientras el celular está en pantalla, el botón flotante de WhatsApp del
     sitio se esconde (en angostas tapaba el botón de abajo): este celular ya
     termina en WhatsApp. */
  useEffect(() => {
    const el = caja.current;
    if (!el) return;
    const html = document.documentElement;
    const io = new IntersectionObserver(
      ([e]) => {
        visible.current = e.isIntersecting;
        html.classList.toggle("ac-en-pantalla", e.isIntersecting);
      },
      { threshold: 0.25 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      html.classList.remove("ac-en-pantalla");
    };
  }, []);

  /* El recorrido de la colmena: pasa al siguiente agente solo con el celular a
     la vista y la pestaña abierta. Con movimiento reducido no gira: se toca. */
  const enColmena = pant.id === "colmena";
  const nodos = colmena.length + 1;
  useEffect(() => {
    if (!enColmena || !solo || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = window.setInterval(() => {
      if (visible.current && !document.hidden) setFoco((f) => (f + 1) % nodos);
    }, GIRO_MS);
    return () => window.clearInterval(t);
  }, [enColmena, solo, nodos]);

  const ir = (n: number, d: 1 | -1) => {
    window.clearTimeout(timer.current);
    movido.current = true;
    setDir(d);
    setPaso(n);
    setFoco(0);
    setSolo(true);
  };
  /* Desde los datos, «Atrás» vuelve al plan: la construcción no se repite sola. */
  const atras = () => ir(paso - (pantallas[paso - 1]?.id === "armando" ? 2 : 1), -1);

  /** Avanza y mide lo que hay que medir al salir de cada pantalla. */
  const avanzar = (desde: Pantalla = pant, n = paso) => {
    if (desde.id === "preguntas" && desde.ultima && rubro) medir("colmena_resultado", { rubro: rubro.id });
    if (desde.id === "plan") medir("colmena_plan", { plan: elegido, periodo: anual ? "anual" : "mensual" });
    ir(n + 1, 1);
  };
  const avanzarLuego = (desde: Pantalla, n: number) => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => avanzar(desde, n), AUTO_MS);
  };

  const empezar = () => {
    medir("colmena_inicio", { rubro: rubroId ?? "sin_rubro" });
    /* En la página de un rubro, el rubro ya está elegido: se salta. */
    ir(inicial && rubroId === inicial.rubro ? 2 : 1, 1);
  };

  const elegirRubro = (id: string) => {
    if (id !== rubroId) {
      setRubroId(id);
      /* Las respuestas del rubro anterior no sirven; las universales sí. */
      setResp((r) => {
        const quedan = Object.fromEntries(Object.entries(r).filter(([k]) => UNIVERSALES.has(k)));
        return inicial?.rubro === id ? { ...quedan, ...inicial.resp } : quedan;
      });
      setPlanId(null);
    }
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => ir(2, 1), AUTO_MS);
  };

  const responder = (q: PreguntaHB, id: string, qs: PreguntaHB[]) => {
    if (q.tipo === "varias") {
      setResp((r) => {
        const v = valor(r[q.id]);
        return { ...r, [q.id]: v.includes(id) ? v.filter((x) => x !== id) : [...v, id] };
      });
      return;
    }
    const nuevo = { ...resp, [q.id]: id };
    setResp(nuevo);
    if (qs.every((x) => x.tipo === "una" && respondida(x, nuevo[x.id]))) avanzarLuego(pant, paso);
  };

  const otraVez = () => {
    setRubroId(null);
    setResp({});
    setPlanId(null);
    setIntento(false);
    ir(1, -1);
  };

  /* Envío: si falta algo, se marca; si está todo, se abre WhatsApp. */
  const alEnviar = (e: MouseEvent<HTMLAnchorElement>) => {
    /* La campaña de origen, como en el resto de los enlaces de la página (Medicion.tsx). */
    const q = new URLSearchParams(location.search);
    const fuente = [q.get("utm_source"), q.get("utm_campaign")].filter(Boolean).join(" / ");
    if (fuente) {
      const url = new URL(e.currentTarget.href);
      url.searchParams.set("text", `${url.searchParams.get("text") ?? ""}\n[${fuente}]`);
      e.currentTarget.href = url.toString();
    }
    window.setTimeout(() => ir(pantallas.length - 1, 1), 60);
  };
  const marcarErrores = () => {
    setIntento(true);
    document.getElementById(!nombreOk ? "ac-nombre" : "ac-email")?.focus();
  };
  /* Enter en un campo: lo mismo que el botón. */
  const confirmar = () => (href ? enviar.current?.click() : marcarErrores());

  /* La barra: cuatro tramos; el primero se llena pregunta a pregunta. */
  const etapa = ETAPA[pant.id];
  /* Sin rubro todavía, la cuenta se estima con el primero: no salta de 4 a 10. */
  const tramosNegocio = 1 + preguntasDe(rubro ?? RUBROS_HB[0]).length;
  const llenado = (i: number) => (i < etapa ? 1 : i > etapa ? 0 : i === 0 ? Math.min(1, paso / tramosNegocio) : 1);
  const total = tramosNegocio + 3;

  /* El botón de abajo de cada pantalla */
  const listaPantalla = pant.id === "preguntas" && pant.qs.every((q) => respondida(q, resp[q.id]));
  let pie: React.ReactNode = null;
  if (pant.id === "rubro") {
    pie = (
      <button type="button" className="boton-flujo ac-cta" disabled={!rubro} onClick={() => ir(2, 1)}>
        {tx.continuar} <Flecha />
      </button>
    );
  } else if (pant.id === "preguntas") {
    pie = (
      <button type="button" className="boton-flujo ac-cta" disabled={!listaPantalla} onClick={() => avanzar()}>
        {pant.ultima ? tx.verColmena : tx.continuar} <Flecha />
      </button>
    );
  } else if (pant.id === "colmena") {
    pie = (
      <button type="button" className="boton-flujo ac-cta" onClick={() => avanzar()}>
        {tx.activar} <Flecha />
      </button>
    );
  } else if (pant.id === "plan") {
    pie = (
      <button type="button" className="boton-flujo ac-cta" onClick={() => avanzar()}>
        {tx.construir} <Flecha />
      </button>
    );
  } else if (pant.id === "datos") {
    pie = href ? (
      <a
        ref={enviar}
        className="boton-flujo ac-cta is-wa"
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        data-medir="lead_colmena"
        data-medir-item={`${rubro?.id}:${elegido}:${anual ? "anual" : "mensual"}`}
        onClick={alEnviar}
      >
        {tx.enviar} <Flecha />
      </a>
    ) : (
      <button type="button" className="boton-flujo ac-cta is-wa" onClick={marcarErrores}>
        {tx.enviar} <Flecha />
      </button>
    );
  }

  return (
    <div className="ac" id="arma" role="region" aria-label={tx.rotulo} ref={caja}>
      <div className="ac-pant">
        {pant.id !== "intro" && pant.id !== "armando" && pant.id !== "listo" ? (
          <div className="ac-cab">
            <button type="button" className="ac-atras" onClick={atras}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5 8 12l7 7" /></svg>
              {tx.volver}
            </button>
            <div className="ac-progreso">
              <div className="ac-progreso-tx">
                <span>{tx.etapas[etapa]}</span>
                <span aria-hidden="true">{Math.min(paso, total)}/{total}</span>
              </div>
              <div
                className="ac-tramos"
                role="progressbar"
                aria-label={tx.paso(Math.min(paso, total), total)}
                aria-valuemin={1}
                aria-valuemax={total}
                aria-valuenow={Math.min(paso, total)}
              >
                {tx.etapas.map((x, i) => (
                  <i key={x} style={{ "--p": llenado(i) } as CSSProperties} />
                ))}
              </div>
            </div>
            <span className="ac-logo" aria-hidden="true">
              <svg viewBox="0 0 24 24"><path d={HEXAGONO} /></svg>
            </span>
          </div>
        ) : null}

        <div className={`ac-cuerpo is-${pant.id}`} key={paso} data-dir={dir} ref={cuerpo}>
          {pant.id === "intro" ? (
            <div className="ac-intro">
              <PunyIntro />
              <h2 className="ac-h" ref={titulo} tabIndex={-1}>{tx.introTitulo}</h2>
              <button type="button" className="ac-cta ac-cta-play" onClick={empezar}>
                <span className="ac-play-ico" aria-hidden="true">
                  <svg viewBox="0 0 24 24"><path d="M9 6.5v11l9-5.5z" /></svg>
                </span>
                <span className="ac-play-txt">{tx.empezar}</span>
              </button>
              {promo ? <Fundadores lang={lang} /> : null}
            </div>
          ) : null}

          {pant.id === "rubro" ? (
            <>
              <h2 className="ac-h" ref={titulo} tabIndex={-1} id="ac-q-rubro">{tx.rubroTitulo}</h2>
              <div className="ac-rubros" role="radiogroup" aria-labelledby="ac-q-rubro" onKeyDown={flechas}>
                {RUBROS_HB.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    role="radio"
                    aria-checked={r.id === rubroId}
                    className={`ac-rubro${r.id === rubroId ? " is-on" : ""}`}
                    onClick={() => elegirRubro(r.id)}
                  >
                    <svg viewBox="0 0 24 24" aria-hidden="true"><path d={r.icono} /></svg>
                    <span>{r.nombre[lang]}</span>
                  </button>
                ))}
              </div>
            </>
          ) : null}

          {pant.id === "preguntas"
            ? pant.qs.map((q, n) => (
                <Pregunta
                  key={q.id}
                  q={q}
                  lang={lang}
                  valor={resp[q.id]}
                  titulo={n === 0 ? titulo : undefined}
                  varias={tx.varias}
                  onElegir={(id) => responder(q, id, pant.qs)}
                  onTexto={(v) => setResp((r) => ({ ...r, [q.id]: v }))}
                  onListo={() => listaPantalla && avanzar()}
                />
              ))
            : null}

          {pant.id === "colmena" && rubro ? (
            <>
              {/* «Tu colmena» ya lo dice la barra de arriba: acá va el rubro */}
              <p className="ac-eyebrow">{rubro.nombre[lang]}</p>
              <h2 className="ac-h" ref={titulo} tabIndex={-1}>{tx.conteo(colmena.length)}</h2>
              <Mapa
                lang={lang}
                colmena={colmena}
                foco={foco}
                rotulo={tx.mapaRotulo}
                extraDirector={autonomia ? `${tx.autonomia}: ${autonomia}.` : undefined}
                onFoco={(i) => {
                  setFoco(i);
                  setSolo(false);
                }}
              />
              {/* Lo que hace el agente encendido. Mientras la colmena gira sola,
                  la línea de abajo se llena hasta el próximo. Los lectores de
                  pantalla lo oyen en cada hexágono. */}
              <div className={`ac-foco${solo ? " is-solo" : ""}`} aria-hidden="true" style={{ "--giro": `${GIRO_MS}ms` } as CSSProperties}>
                <div className="ac-foco-in" key={foco}>
                  <p className="ac-foco-cab">
                    <b>{enFoco.nombre[lang]}</b>
                    <span>
                      {foco + 1}/{nodos}
                    </span>
                  </p>
                  <p className="ac-foco-tx">
                    {enFoco.que[lang]}
                    {foco === 0 && autonomia ? <b> {tx.autonomia}: {autonomia}.</b> : null}
                  </p>
                </div>
              </div>
              {rubro.nota ? <p className="ac-nota">{rubro.nota[lang]}</p> : null}
            </>
          ) : null}

          {pant.id === "plan" ? (
            <>
              {/* El título no se ve: el celular no tiene lugar y las monedas se
                  explican solas. Sigue nombrando al grupo y recibe el foco. */}
              <h2 className="ac-h ac-oculto" ref={titulo} tabIndex={-1} id="ac-q-plan">{tx.planTitulo}</h2>
              {promo ? <Fundadores lang={lang} /> : null}
              {/* Un solo interruptor: cada toque pasa de mensual a anual y vuelve */}
              <button
                type="button"
                role="switch"
                aria-checked={anual}
                aria-label={`${tp.periodos.anio} · ${tp.regalo}`}
                className={`ac-periodo${anual ? " is-anual" : ""}`}
                onClick={() => setAnual((a) => !a)}
              >
                <span className="ac-periodo-mes">{tp.periodos.mes}</span>
                <span className="ac-periodo-pista" aria-hidden="true"><i /></span>
                <span className="ac-periodo-anio">
                  {tp.periodos.anio} <span className="ac-regalo">{tp.regalo}</span>
                </span>
              </button>
              <div className="ac-monedas" role="radiogroup" aria-labelledby="ac-q-plan" onKeyDown={flechas}>
                <Moneda
                  metal="gratis"
                  nombre={PLAN_GRATIS.nombre[lang]}
                  monto={0}
                  lang={lang}
                  activa={gratis}
                  etiqueta={`${PLAN_GRATIS.nombre[lang]}, ${usd(0, lang)}`}
                  onElegir={() => setPlanId(PLAN_GRATIS.id)}
                  i={0}
                />
                {PLANES.map((p, i) => (
                  <Moneda
                    key={p.id}
                    metal={p.metal}
                    nombre={p.nombre[lang]}
                    monto={montoDe(p)}
                    antes={promo ? mesDe(p.lista) : undefined}
                    segmento={p.segmento[lang]}
                    lang={lang}
                    activa={p.id === elegido}
                    badge={p.id === recomendado ? tx.paraVos : undefined}
                    etiqueta={`${tp.plan(p.nombre[lang])}, ${precioDe(p)}${anual ? `, ${tp.facturado}` : ""}${p.id === recomendado ? `, ${tx.paraVos}` : ""}`}
                    onElegir={() => setPlanId(p.id)}
                    i={i + 1}
                  />
                ))}
              </div>

              <Tira colmena={colmena} apagada={gratis} />

              <div className={`ac-plan${gratis ? " is-gratis" : ` is-${plan?.metal}`}`} aria-live="polite">
                {gratis ? (
                  <>
                    <p className="ac-aviso">{tx.gratisAviso(colmena.length - 1, basico?.nombre[lang] ?? "")}</p>
                    <button type="button" className="ac-subir" onClick={() => setPlanId(planRec.id)}>
                      {tx.subir(planRec.nombre[lang], precioDe(planRec))}
                    </button>
                  </>
                ) : plan ? (
                  <>
                    <div className="ac-plan-cab">
                      <p>
                        <b>{tp.plan(plan.nombre[lang])}</b>
                        {anual ? <small>{tp.facturado}</small> : null}
                      </p>
                      {/* El internet gratis va bajo el precio, a la altura de «facturado
                          anual»: en una línea propia, el Black anual no entra en el celular */}
                      <p className="ac-plan-precio">
                        <span>{promo ? <s className="ac-plan-antes">{antesDe(plan)}</s> : null}{precioDe(plan)}</span>
                        <small className="ac-plan-internet"><i aria-hidden="true" />{INTERNET.plan[lang]}</small>
                      </p>
                    </div>
                    <p className="ac-ok">{tx.pagoOk}</p>
                    <p className="ac-texto">{tx.experto}</p>
                    {plan.agentes === "todos" ? <p className="ac-texto">{plan.texto[lang]}</p> : null}
                    <p className="ac-incluye">
                      <b>{tp.todosIncluyen}:</b> {tp.limites.join(" · ")}. {tp.herramientas}
                    </p>
                  </>
                ) : null}
              </div>
            </>
          ) : null}

          {pant.id === "armando" && rubro ? (
            <Armando
              lang={lang}
              colmena={colmena}
              gratis={gratis}
              plan={tp.plan(gratis ? PLAN_GRATIS.nombre[lang] : (plan?.nombre[lang] ?? ""))}
              basico={basico}
              titulo={titulo}
              onFin={() => ir(paso + 1, 1)}
            />
          ) : null}

          {pant.id === "datos" && rubro ? (
            <div className="ac-datos">
              <h2 className="ac-h" ref={titulo} tabIndex={-1}>{tx.datosTitulo}</h2>
              <p className="ac-resumen">
                <span>{rubro.nombre[lang]}</span>
                <span>{tx.conteo(colmena.length)}</span>
                <span>{gratis ? PLAN_GRATIS.nombre[lang] : plan ? `${plan.nombre[lang]} · ${precioDe(plan)}` : ""}</span>
              </p>
              <Campo
                id="ac-nombre"
                label={tx.nombre}
                value={datos.nombre}
                auto="name"
                error={intento && !nombreOk ? tx.errNombre : null}
                onChange={(v) => setDatos((d) => ({ ...d, nombre: v }))}
                onEnter={confirmar}
              />
              <Campo
                id="ac-email"
                label={tx.email}
                value={datos.email}
                auto="email"
                tipo="email"
                error={intento && !emailOk ? tx.errEmail : null}
                onChange={(v) => setDatos((d) => ({ ...d, email: v }))}
                onEnter={confirmar}
              />
              <Campo
                id="ac-codigo"
                label={tx.codigo}
                value={codigo}
                auto="off"
                onChange={(v) => {
                  setCodigoEditado(true);
                  setDatos((d) => ({ ...d, codigo: limpiarCodigo(v) }));
                }}
                onEnter={confirmar}
              />
            </div>
          ) : null}

          {pant.id === "listo" ? (
            <div className="ac-listo">
              <span className="ac-listo-check" aria-hidden="true">
                <svg viewBox="0 0 24 24"><path d="m5 12.5 4.2 4.2L19 7" /></svg>
              </span>
              <h2 className="ac-h" ref={titulo} tabIndex={-1}>{tx.listoTitulo(datos.nombre.trim().split(/\s+/)[0] ?? "")}</h2>
              <p className="ac-texto">{tx.listoTexto}</p>
              {href ? (
                <a className="ac-link" href={href} target="_blank" rel="noopener noreferrer">
                  {tx.reabrir}
                </a>
              ) : null}
              <button type="button" className="ac-subir" onClick={otraVez}>{tx.otraVez}</button>
            </div>
          ) : null}
        </div>

        {pie ? <div className="ac-pie">{pie}</div> : null}
      </div>
    </div>
  );
}

/* ── Una pregunta ── */

function Pregunta({
  q, lang, valor: v, titulo, varias, onElegir, onTexto, onListo,
}: {
  q: PreguntaHB;
  lang: Lang;
  valor: Respuestas[string] | undefined;
  titulo?: React.Ref<HTMLHeadingElement>;
  varias: string;
  onElegir: (id: string) => void;
  onTexto: (v: string) => void;
  onListo: () => void;
}) {
  const id = `ac-q-${q.id}`;
  const marcadas = valor(v);
  const conDetalle = q.opciones?.some((o) => o.detalle);
  const corta = !conDetalle && (q.opciones?.length ?? 0) <= 3;

  return (
    <div className="ac-preg">
      <h2 className="ac-h" ref={titulo} tabIndex={-1} id={id}>{q.titulo[lang]}</h2>
      {q.ayuda ? <p className="ac-ayuda">{q.ayuda[lang]}</p> : null}
      {q.tipo === "varias" ? <p className="ac-ayuda">{varias}</p> : null}

      {q.tipo === "texto" ? (
        <input
          className="ac-input"
          aria-labelledby={id}
          value={typeof v === "string" ? v : ""}
          placeholder={q.ejemplo?.[lang]}
          maxLength={80}
          autoComplete="off"
          onChange={(e) => onTexto(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") onListo();
          }}
        />
      ) : (
        <div
          className={`ac-ops${q.tipo === "varias" ? " is-varias" : corta ? " is-corta" : conDetalle ? " is-detalle" : ""}`}
          role={q.tipo === "varias" ? "group" : "radiogroup"}
          aria-labelledby={id}
          onKeyDown={flechas}
        >
          {q.opciones?.map((o) => {
            const on = marcadas.includes(o.id);
            return (
              <button
                key={o.id}
                type="button"
                role={q.tipo === "varias" ? "checkbox" : "radio"}
                aria-checked={on}
                className={`ac-op${on ? " is-on" : ""}`}
                onClick={() => onElegir(o.id)}
              >
                <span className="ac-marca" aria-hidden="true" />
                <span className="ac-op-tx">
                  {o.texto[lang]}
                  {o.detalle ? <small>{o.detalle[lang]}</small> : null}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* ── El mapa de la colmena: el director al centro y los agentes alrededor ──
   Cada hexágono es un botón. El que está en foco se agranda y brilla, y se
   enciende su enlace con el director; con el director en foco se encienden
   todos, porque es el que los coordina. */

const ANGULOS = [-90, -30, 30, 90, 150, 210];
/* Con cuatro o cinco agentes, los lugares se reparten parejo —las cuatro
   diagonales, y arriba el quinto— para que el panal quede centrado y no
   cargado hacia la derecha. Siempre en el sentido del reloj. */
const LUGARES: Partial<Record<number, number[]>> = { 4: [-30, 30, 150, 210], 5: [-90, -30, 30, 150, 210] };

/** Cada agente alrededor del director: su ángulo y la dirección, en radios. */
const rodear = (colmena: AgenteHB[]) => {
  const angulos = LUGARES[colmena.length] ?? ANGULOS;
  return colmena.slice(0, angulos.length).map((a, i) => {
    const rad = (angulos[i] * Math.PI) / 180;
    return { a, g: angulos[i], x: Math.cos(rad), y: Math.sin(rad) };
  });
};

/* El radio y el tamaño de los hexágonos los pone el CSS (--r, --w): acá solo
   la dirección de cada uno. */
function Mapa({
  lang, colmena, foco, rotulo, extraDirector, onFoco,
}: {
  lang: Lang;
  colmena: AgenteHB[];
  foco: number;
  rotulo: string;
  extraDirector?: string;
  onFoco: (i: number) => void;
}) {
  const nodos = rodear(colmena);
  const etiqueta = (a: Pick<AgenteHB, "nombre" | "que">, extra?: string) => `${a.nombre[lang]}: ${a.que[lang]}${extra ? ` ${extra}` : ""}`;
  return (
    <div className="ac-mapa" role="group" aria-label={rotulo}>
      {nodos.map(({ a, g }, i) => (
        <i
          key={a.id}
          className={`ac-linea${foco === 0 || foco === i + 1 ? " is-foco" : ""}`}
          style={{ "--a": `${g}deg`, "--i": i } as CSSProperties}
          aria-hidden="true"
        />
      ))}
      <button
        type="button"
        data-lumen="off"
        className={`ac-nodo${foco === 0 ? " is-foco" : ""}`}
        aria-pressed={foco === 0}
        aria-label={etiqueta(DIRECTOR, extraDirector)}
        onClick={() => onFoco(0)}
      >
        <span className="ac-hex is-director" aria-hidden="true">
          <span>{DIRECTOR.corto[lang]}</span>
        </span>
      </button>
      {nodos.map(({ a, x, y }, i) => (
        <button
          key={a.id}
          type="button"
          data-lumen="off"
          className={`ac-nodo${foco === i + 1 ? " is-foco" : ""}`}
          style={{ "--x": x, "--y": y, "--i": i } as CSSProperties}
          aria-pressed={foco === i + 1}
          aria-label={etiqueta(a)}
          onClick={() => onFoco(i + 1)}
        >
          <span className={`ac-hex${a.basico ? " is-basico" : ""}`} aria-hidden="true">
            <span>{a.corto[lang]}</span>
          </span>
        </button>
      ))}
    </div>
  );
}

/* ── La tira del plan: la misma colmena en una fila de panal, con el director
   al medio. Con Gratis se apagan todos menos el básico, uno detrás de otro. */

function Tira({ colmena, apagada }: { colmena: AgenteHB[]; apagada: boolean }) {
  const mitad = Math.ceil(colmena.length / 2);
  const fila = [...colmena.slice(0, mitad), null, ...colmena.slice(mitad)];
  return (
    <div className={`ac-tira${apagada ? " is-apagada" : ""}`} style={{ "--n": fila.length } as CSSProperties} aria-hidden="true">
      {fila.map((a, i) => (
        <span key={a?.id ?? DIRECTOR.id} className="ac-nodo" style={{ "--i": i, "--y": i % 2 } as CSSProperties}>
          <span className={`ac-hex${a ? (a.basico ? " is-basico" : "") : " is-director"}${apagada && !a?.basico ? " is-off" : ""}`} />
        </span>
      ))}
    </div>
  );
}

/* ── La construcción: del plan a los datos ──
   El panal de la colmena, armándose. Cada agente del plan espera tenue, se
   carga de abajo hacia arriba, salta encendido con su tilde y tiende su
   enlace al centro; el director cierra: se enciende, se dibuja la tilde,
   salen las ondas y llega el «¡Listo!». Con Gratis se arma solo el básico y
   el resto queda apagado, como en la tira del plan. Con movimiento reducido
   se ve armada de entrada. Al terminar avisa con onFin. */

function Armando({
  lang, colmena, gratis, plan, basico, titulo, onFin,
}: {
  lang: Lang;
  colmena: AgenteHB[];
  gratis: boolean;
  plan: string;
  basico?: AgenteHB;
  titulo: React.Ref<HTMLHeadingElement>;
  onFin: () => void;
}) {
  const tx = TEXTOS_HB[lang];
  const nodos = rodear(colmena);
  /* El orden en que se arman: los agentes, desde arriba y en el sentido del
     reloj, y el director al final. */
  const orden: Pick<AgenteHB, "id" | "nombre">[] = gratis ? (basico ? [basico] : []) : [...nodos.map(({ a }) => a), DIRECTOR];
  const pasos = orden.length;
  const ritmo = gratis ? RITMO_GRATIS_MS : RITMO_MS;
  /* Esta pantalla solo existe después de tocar «Construir agentes»: ya hay window. */
  const [quieto] = useState(() => matchMedia("(prefers-reduced-motion: reduce)").matches);
  /* Cuántos van armados; el siguiente es el que se está cargando. -1: la
     pantalla todavía está entrando. */
  const [hechos, setHechos] = useState(quieto ? pasos : -1);
  const listo = hechos >= pasos;
  const terminar = useEffectEvent(onFin);

  useEffect(() => {
    let t = 0;
    const seguir = (h: number) => {
      if (h > pasos) {
        terminar();
        return;
      }
      setHechos(h);
      t = window.setTimeout(() => seguir(h + 1), h < pasos ? ritmo : LISTO_MS);
    };
    t = window.setTimeout(() => seguir(quieto ? pasos + 1 : 0), quieto ? LISTO_MS : ARRANQUE_MS);
    return () => window.clearTimeout(t);
  }, [quieto, pasos, ritmo]);

  const estado = (id: string) => {
    const i = orden.findIndex((x) => x.id === id);
    return i < 0 ? " is-fuera" : i < hechos ? " is-hecho" : i === hechos ? " is-armando" : " is-espera";
  };
  const cuenta = Math.max(hechos, 0);
  const actual = orden[Math.min(cuenta, pasos - 1)];
  const cierre = gratis ? tx.armadoGratis(basico?.nombre[lang] ?? "") : tx.armadoTexto(colmena.length);

  return (
    <div
      className={`ac-arma${listo ? " is-listo" : ""}${gratis ? " is-gratis" : ""}`}
      style={{ "--ritmo": `${ritmo}ms`, "--pasos": pasos, "--arranque": `${ARRANQUE_MS}ms` } as CSSProperties}
    >
      <p className="ac-eyebrow">{plan}</p>
      <h2 className="ac-h" ref={titulo} tabIndex={-1}>
        {!listo ? tx.armandoTitulo : gratis ? tx.armadoTituloGratis : tx.armadoTitulo}
      </h2>

      <div className="ac-mapa" aria-hidden="true" style={{ "--avance": pasos ? cuenta / pasos : 1 } as CSSProperties}>
        {nodos.map(({ a, g }, i) => (
          <i
            key={a.id}
            className={`ac-linea${!gratis && i < hechos ? " is-hecho" : ""}${!gratis && listo ? " is-foco" : ""}`}
            style={{ "--a": `${g}deg` } as CSSProperties}
          />
        ))}
        {listo && !gratis ? (
          <span className="ac-arma-ondas">
            <i />
            <i />
            <i />
          </span>
        ) : null}
        <span className={`ac-nodo is-centro${estado(DIRECTOR.id)}`}>
          <span className={`ac-hex is-director${gratis ? " is-off" : ""}`}>
            <span>{DIRECTOR.corto[lang]}</span>
          </span>
          {gratis ? null : (
            <svg className="ac-arma-tilde" viewBox="0 0 24 24">
              <path d="m5 12.5 4.2 4.2L19 7" />
            </svg>
          )}
        </span>
        {nodos.map(({ a, x, y }) => {
          const e = estado(a.id);
          return (
            <span key={a.id} className={`ac-nodo${e}`} style={{ "--x": x, "--y": y } as CSSProperties}>
              <span className={`ac-hex${a.basico ? " is-basico" : ""}${e === " is-fuera" ? " is-off" : ""}`}>
                <span>{a.corto[lang]}</span>
              </span>
            </span>
          );
        })}
      </div>

      {/* La ficha de carga y el «¡Listo!» ocupan el mismo lugar: uno deja paso al otro */}
      <div className="ac-arma-estado" aria-hidden="true">
        <div className="ac-foco ac-arma-carga">
          <p className="ac-arma-cab">
            <span className="ac-arma-giro">
              <svg viewBox="0 0 24 24">
                <path d={HEXAGONO} />
              </svg>
            </span>
            {actual?.id === DIRECTOR.id ? tx.conectando : tx.configurando}
            <span className="ac-arma-cuenta">
              {Math.min(cuenta + 1, pasos)}/{pasos}
            </span>
          </p>
          <p className="ac-arma-nombre" key={actual?.id}>
            {actual?.nombre[lang]}
          </p>
          <p className="ac-arma-barra">
            <i />
            <span>{pasos ? Math.round((cuenta / pasos) * 100) : 100} %</span>
          </p>
        </div>
        <div className="ac-arma-listo">
          <p className="ac-arma-listo-t">{tx.listoCorto}</p>
          <p className="ac-arma-listo-s">{cierre}</p>
          {gratis ? null : <p className="ac-arma-internet">{INTERNET.corto[lang]}</p>}
        </div>
      </div>
      <p className="ac-oculto" role="status">
        {listo ? `${tx.listoCorto} ${cierre}${gratis ? "" : `. ${INTERNET.corto[lang]}.`}` : ""}
      </p>
    </div>
  );
}

/* ── Una moneda de plan ── */

function Moneda({
  metal, nombre, segmento, monto, antes, lang, activa, badge, etiqueta, onElegir, i,
}: {
  metal: string;
  nombre: string;
  /** Para quién es el plan: particular, pymes, empresas. */
  segmento?: string;
  monto: number;
  /** El precio sin la promo, tachado debajo. */
  antes?: number;
  lang: Lang;
  activa: boolean;
  badge?: string;
  etiqueta: string;
  onElegir: () => void;
  i: number;
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={activa}
      aria-label={etiqueta}
      data-lumen="off"
      className={`ofx-moneda is-${metal}${activa ? " is-activa" : ""}`}
      style={{ "--i": i } as CSSProperties}
      onClick={onElegir}
    >
      {badge ? <span className="ofx-moneda-badge">{badge}</span> : null}
      <span className="ofx-moneda-disco" key={String(activa)}>
        <span className="ofx-moneda-cara">
          <svg viewBox="0 0 24 24" className="ofx-moneda-emblema" aria-hidden="true">
            <path d={CORONA} />
          </svg>
          <span className="ofx-moneda-monto">
            <small>USD</small>
            {monto.toLocaleString(lang === "es" ? "es-AR" : "en-US")}
          </span>
        </span>
      </span>
      <span className="ofx-moneda-nombre">{nombre}</span>
      {segmento ? <span className="ofx-moneda-seg">{segmento}</span> : null}
      {antes ? <s className="ofx-moneda-antes">USD {antes.toLocaleString(lang === "es" ? "es-AR" : "en-US")}</s> : null}
    </button>
  );
}

const sinCambios = () => () => {};
const codigoDeLaUrl = () => {
  const q = new URLSearchParams(location.search);
  const c = q.get("ref") ?? q.get("codigo") ?? q.get("cupon");
  return c ? limpiarCodigo(c) : "";
};
const sinCodigo = () => "";
const promoAhora = () => promoVigente();
const promoEnHtml = () => PROMO.usuarios < PROMO.cupo;

/* ── La promo de fundadores ──────────────────────────────────────────────
   El sello del descuento y la cuenta de usuarios en tambores 3D: cada cifra
   es un cilindro de diez caras que gira hasta su número al aparecer. La
   barra muestra cuánto del cupo ya se llenó. */

const DIGITOS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

function Fundadores({ lang }: { lang: Lang }) {
  const tx = TEXTOS_HB[lang];
  const fecha = PROMO.fecha[lang];
  return (
    <div className="ac-promo" role="group" aria-label={tx.promoAria(PROMO.usuarios, PROMO.cupo, PROMO.descuento, fecha)}>
      <span className="ac-promo-off" aria-hidden="true">
        {PROMO.descuento}%<small>OFF</small>
      </span>
      <div className="ac-promo-cuenta" aria-hidden="true">
        <p className="ac-promo-tit">{tx.promoTitulo(PROMO.cupo)}</p>
        <p className="ac-promo-num">
          {String(PROMO.usuarios).split("").map((c, i) => (
            <span className="ac-tambor" key={i} style={{ "--n": Number(c), "--i": i } as CSSProperties}>
              <span className="ac-tambor-rueda">
                {DIGITOS.map((d) => <i key={d} style={{ "--k": d } as CSSProperties}>{d}</i>)}
              </span>
            </span>
          ))}
          <span className="ac-promo-cupo">/{PROMO.cupo}</span>
          <span className="ac-promo-quedan">{tx.promoQuedan(PROMO.cupo - PROMO.usuarios)}</span>
        </p>
        <span className="ac-promo-barra"><i style={{ "--p": PROMO.usuarios / PROMO.cupo } as CSSProperties} /></span>
      </div>
      <Regresiva lang={lang} />
      <p className="ac-garantia">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5 4.5 5.4v6.1c0 4.6 3.2 8.6 7.5 10 4.3-1.4 7.5-5.4 7.5-10V5.4z" /><path d="m8.6 12.2 2.4 2.4 4.6-4.8" /></svg>
        {tx.garantia}
      </p>
    </div>
  );
}

/* Cuenta regresiva hasta el fin de la promo: en el HTML va en blanco y
   el cliente la completa, así no hay desfasaje de hidratación. */
const cadaSegundo = (cb: () => void) => { const id = setInterval(cb, 1000); return () => clearInterval(id); };
const segundoAhora = () => Math.floor(Date.now() / 1000);
const segundoEnHtml = () => 0;

function Regresiva({ lang }: { lang: Lang }) {
  const tx = TEXTOS_HB[lang];
  const ahora = useSyncExternalStore(cadaSegundo, segundoAhora, segundoEnHtml);
  const resta = ahora ? Math.max(0, Math.floor(Date.parse(PROMO.hasta) / 1000) - ahora) : null;
  const partes = [
    [resta === null ? null : Math.floor(resta / 86400), tx.regDias],
    [resta === null ? null : Math.floor(resta / 3600) % 24, tx.regHoras],
    [resta === null ? null : Math.floor(resta / 60) % 60, tx.regMin],
    [resta === null ? null : resta % 60, tx.regSeg],
  ] as const;
  const escena = useRef<HTMLDivElement>(null);

  /* Giro hacia el cursor, como la cuenta de RYTMOS: variables CSS directas, sin renders. */
  useEffect(() => {
    const s = escena.current;
    if (!s) return;
    if (!matchMedia("(pointer: fine)").matches || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const mover = (e: PointerEvent) => {
      const r = s.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      s.style.setProperty("--cry", `${x * 16}deg`);
      s.style.setProperty("--crx", `${-y * 14}deg`);
      s.style.setProperty("--cgx", `${(x + 0.5) * 100}%`);
    };
    const salir = () => {
      s.style.removeProperty("--cry");
      s.style.removeProperty("--crx");
    };
    s.addEventListener("pointermove", mover);
    s.addEventListener("pointerleave", salir);
    return () => {
      s.removeEventListener("pointermove", mover);
      s.removeEventListener("pointerleave", salir);
    };
  }, []);

  return (
    <div ref={escena} className="ac-cd" aria-hidden="true">
      <div className="ac-cd-panel">
        <p className="ac-cd-bar">
          <span className="ac-cd-live" />
          {tx.regTitulo}
        </p>
        <div className="ac-cd-grid">
          {partes.map(([v, u], i) => (
            <div className="ac-cd-slot" key={u}>
              {i > 0 && (
                <span className="ac-cd-rivets">
                  <span />
                  <span />
                </span>
              )}
              <span className="ac-cd-tile">
                <span className="ac-cd-digit" key={v ?? "x"}>{v === null ? "--" : String(v).padStart(2, "0")}</span>
              </span>
              <small>{u}</small>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ── Un campo de los datos ── */

function Campo({
  id, label, value, auto, tipo = "text", error = null, onChange, onEnter,
}: {
  id: string;
  label: string;
  value: string;
  auto: string;
  tipo?: "text" | "email";
  error?: string | null;
  onChange: (v: string) => void;
  onEnter: () => void;
}) {
  return (
    <div className={`ac-campo${error ? " is-error" : ""}`}>
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        type={tipo}
        inputMode={tipo === "email" ? "email" : undefined}
        autoComplete={auto}
        value={value}
        maxLength={80}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        enterKeyHint="send"
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            onEnter();
          }
        }}
      />
      {error ? <span className="ac-error" id={`${id}-error`}>{error}</span> : null}
    </div>
  );
}
