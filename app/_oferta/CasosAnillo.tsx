"use client";

/**
 * Los casos de uso en anillo: cada uno es una tarjeta del WarpCarousel, pintada con
 * la paleta de la casa (violeta, magenta, oro sobre negro). La tarjeta lleva
 * número, nombre y etiquetas; el texto del caso que está al frente se lee
 * debajo, en HTML, porque en la tarjeta quedaría diminuto en un teléfono.
 *
 * El carrusel es WebGL de pantalla completa: se monta recién cerca de la
 * pantalla, y con la tipografía del sitio ya resuelta (el lienzo no lee
 * variables CSS).
 */

import { useEffect, useMemo, useRef, useState, type ComponentType } from "react";
import type { WarpCard, WarpCardDetail, WarpCarouselProps, WarpVia } from "../components/ui/warp-carousel";
import { deviceTier } from "../components/immersive/quality";
import { medir } from "../lib/medir";
import type { Textos } from "../lib/oferta";

/* En el orden de `casos.items` (app/lib/oferta.ts). */
const FOTOS = ["inmobiliaria", "postventa", "concesionarios", "turnos", "contenido", "reportes"];

/* Cuatro climas de la marca; cada caso toma uno en orden. */
const CLIMAS: Pick<WarpCard, "mesh" | "numeral" | "accent" | "glow">[] = [
  {
    mesh: ["#05020d", "#12062b", "#2a0d5e", "#4c1d95", "#7c3aed", "#a78bfa", "#1b0a3d", "#3b0f7a", "#6d28d9", "#c4b5fd", "#2e1065", "#0b0418"],
    numeral: ["#ddd6fe", "#ffffff"],
    accent: "#c4b5fd",
    glow: "#7c3aed",
  },
  {
    mesh: ["#0d0208", "#2b0418", "#5c0a33", "#9d174d", "#ff1b8d", "#ff7ac0", "#3a0522", "#7a0c45", "#e11d74", "#ffc2e2", "#4a0730", "#120208"],
    numeral: ["#ffe4f2", "#ff5fae"],
    accent: "#ff7ac0",
    glow: "#ff1b8d",
  },
  {
    mesh: ["#0a0703", "#2a1d08", "#5c4214", "#c9a84c", "#e8c97a", "#fff1c4", "#3d2a0c", "#8a6a24", "#d9b55c", "#6d28d9", "#2a1a3d", "#0a0704"],
    numeral: ["#fff6dc", "#e8c97a"],
    accent: "#e8c97a",
    glow: "#c9a84c",
  },
  {
    mesh: ["#07030f", "#1a0b36", "#4c1d95", "#7c3aed", "#ff1b8d", "#ff8ac9", "#120626", "#3b0f7a", "#a21caf", "#f0abfc", "#1e0a2e", "#05020a"],
    numeral: ["#f5d0fe", "#a78bfa"],
    accent: "#f0abfc",
    glow: "#a21caf",
  },
];
const DETALLES: WarpCardDetail[] = ["ring", "wave", "slider", "cross"];

/** Parte el nombre en dos renglones lo más parejos posible. */
function dosLineas(t: string) {
  const p = t.split(" ");
  if (p.length < 2) return t;
  let mejor = 1;
  for (let i = 1; i < p.length; i++) {
    const a = p.slice(0, i).join(" ").length;
    const b = p.slice(i).join(" ").length;
    const m = p.slice(0, mejor).join(" ").length;
    const n = p.slice(mejor).join(" ").length;
    if (Math.abs(a - b) < Math.abs(m - n)) mejor = i;
  }
  return `${p.slice(0, mejor).join(" ")}\n${p.slice(mejor).join(" ")}`;
}

const numero = (i: number) => String(i + 1).padStart(2, "0");

export default function CasosAnillo({ textos }: { textos: Omit<Textos["casos"], "eyebrow" | "titulo"> }) {
  const casos = textos.items;
  const ref = useRef<HTMLDivElement>(null);
  const [motor, setMotor] = useState<{ Carrusel: ComponentType<WarpCarouselProps>; font: string; fotos: boolean } | null>(null);
  const [frente, setFrente] = useState(0);
  /* El giro automático no se anuncia; lo que elige la persona, sí. */
  const [mando, setMando] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let vigente = true;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        /* El motor se baja recién acá; con ahorro de datos o un equipo muy
           justo, las tarjetas van sin foto. */
        Promise.all([import("../components/ui/warp-carousel"), document.fonts?.ready]).then(
          ([m]) => {
            if (!vigente) return;
            setMotor({ Carrusel: m.WarpCarousel, font: getComputedStyle(document.body).fontFamily, fotos: deviceTier() > 0 });
          },
          () => undefined, // sin red queda la ficha, que se lee igual
        );
      },
      { rootMargin: "600px 0px" },
    );
    io.observe(el);
    // la escena se arma en 3D recién cuando se la ve
    const entrada = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        el.classList.add("tw--in");
        entrada.disconnect();
      },
      { threshold: 0.2 },
    );
    entrada.observe(el);
    return () => {
      vigente = false;
      io.disconnect();
      entrada.disconnect();
    };
  }, []);

  const cards = useMemo<WarpCard[]>(
    () =>
      casos.map((t, i) => ({
        ...CLIMAS[i % CLIMAS.length],
        title: dosLineas(t.titulo),
        value: numero(i),
        footer: t.tags.join("  ·  "),
        detail: DETALLES[i % DETALLES.length],
        image: motor?.fotos ? `/images/casos/${FOTOS[i]}.webp` : undefined,
        labels: DETALLES[i % DETALLES.length] === "slider" ? [...textos.control] : t.tags.slice(0, 1),
      })),
    [casos, textos.control, motor],
  );

  const t = casos[frente];
  /* Solo se mide lo que hace la persona —nunca el giro automático—: alcanza
     para saber si alguien recorre los casos o mira solo el primero. */
  const ir = (i: number, via: WarpVia | "flecha" | "punto") => {
    setFrente(i);
    setMando(via !== "auto");
    if (via !== "auto") medir("casos_carrusel", { via, caso: casos[i].titulo });
  };
  const mover = (d: number) => ir((frente + d + casos.length) % casos.length, "flecha");

  return (
    <div className="tw" ref={ref} style={{ "--tw-intervalo": "4.6s" } as React.CSSProperties}>
      <div className="tw-escenario">
        {motor ? (
          <div className="tw-lienzo">
          <motor.Carrusel
            cards={cards}
            index={frente}
            onIndexChange={ir}
            step={1}
            interval={4.6}
            background="#0a0a0a"
            font={motor.font}
            ariaLabel={textos.elegir}
            roleDescription={textos.carrusel}
            className="tw-carrusel"
            style={{ aspectRatio: "auto", minHeight: 0 }}
          />
          </div>
        ) : null}
      </div>

      <div className="tw-ficha" aria-live={mando ? "polite" : "off"}>
        <div className="tw-ficha-cuerpo" key={frente}>
          <span className="tw-ficha-num">{numero(frente)}</span>
          <div>
            {/* Todos apilados: la ficha mide lo del caso más largo y no salta */}
            <div className="tw-ficha-pila">
              {casos.map((x, i) => (
                <div key={x.titulo} className={i === frente ? "is-on" : undefined}>
                  <h3 className="tw-ficha-titulo">{x.titulo}</h3>
                  <p className="tw-ficha-desc">{x.texto}</p>
                </div>
              ))}
            </div>
            <div className="web-card-tags">
              {t.tags.map((tag) => (
                <span className="web-tag" key={tag}>{tag}</span>
              ))}
            </div>
          </div>
        </div>

        <div className="tw-control">
          <button type="button" className="tw-flecha" onClick={() => mover(-1)} aria-label={textos.anterior}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><path d="M19 12H5M12 19l-7-7 7-7" /></svg>
          </button>
          <div className="tw-puntos" role="group" aria-label={textos.elegir}>
            {casos.map((x, i) => (
              <button
                key={x.titulo}
                type="button"
                aria-pressed={i === frente}
                aria-label={x.titulo}
                className={`tw-punto${i === frente ? " is-on" : ""}`}
                onClick={() => ir(i, "punto")}
              />
            ))}
          </div>
          <button type="button" className="tw-flecha" onClick={() => mover(1)} aria-label={textos.siguiente}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><path d="M5 12h14M12 5l7 7-7 7" /></svg>
          </button>
        </div>
      </div>
    </div>
  );
}
