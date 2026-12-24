"use client";

/**
 * Las fiestas en Chipiate (lib/navidad.ts dice cuándo).
 *
 * En las portadas, cuando se levanta la cortina de carga, un cometa teje un
 * árbol de luces, se enciende la estrella con el saludo y el árbol estalla
 * para dejar ver la página. Una vez por día; en las páginas de rubro, y en las
 * visitas siguientes, solo cae la nieve sobre la primera pantalla.
 *
 * No traba a nadie: cualquier toque, tecla o scroll adelanta el final. Con
 * movimiento reducido, ahorro de datos, poca batería o sin WebGL no aparece,
 * y si la escena no está lista a tiempo el telón se retira solo.
 */

import { useEffect, useRef, useState } from "react";
import type { Lang } from "../../lib/oferta";
import { SALTAR, esTemporada, saludo } from "../../lib/navidad";
import { deviceTier, lowBattery, reducedMotion, whenIdle } from "../immersive/quality";
import Logo from "../ui/Logo";
import type { EscenaNavidad } from "./navidad-gl";
import "./navidad.css";

const VISTA = "chipiate_navidad";
/** Lo que se espera a la escena con el telón puesto y la cortina ya arriba. */
const PACIENCIA = 1500;
const GESTOS = ["pointerdown", "wheel", "touchmove", "keydown"] as const;

type Fase = "nada" | "nieve" | "telon" | "saludo" | "abre";

const vistaHoy = () => {
  try {
    const hoy = new Date().toDateString();
    if (localStorage.getItem(VISTA) === hoy) return true;
    localStorage.setItem(VISTA, hoy);
    return false;
  } catch {
    return true;
  }
};

/** El fondo del hero descansa mientras el telón lo tapa (Plasma.tsx). */
const avisar = (puesto: boolean) => {
  document.documentElement.classList.toggle("con-telon", puesto);
  dispatchEvent(new Event("chipiate:telon"));
};

export default function Navidad({ lang }: { lang: Lang }) {
  const cv = useRef<HTMLCanvasElement>(null);
  const escena = useRef<EscenaNavidad | null>(null);
  const [fase, setFase] = useState<Fase>("nada");
  const activa = fase !== "nada";

  /* Qué toca en esta visita. */
  useEffect(() => {
    const forzada = new URLSearchParams(location.search).has("navidad");
    if (!forzada && !esTemporada()) return;
    if (reducedMotion() || deviceTier() === 0) return;
    /* La cortina decide en su primer cuadro si se muestra; sin ella la página
       ya está a la vista y taparla de golpe sería un susto. */
    const id = setTimeout(() => {
      const cortina = document.querySelector(".loader-wrap");
      const tapada = !!cortina && !cortina.classList.contains("hidden");
      const portada = /^\/(en\/?)?$/.test(location.pathname);
      setFase(forzada || (tapada && portada && !vistaHoy()) ? "telon" : "nieve");
    }, 90);
    return () => clearTimeout(id);
  }, []);

  useEffect(() => {
    const canvas = cv.current;
    if (!activa || !canvas) return;
    const conFuncion = fase === "telon";
    let muerta = false;
    let enFuncion = conFuncion;
    let espera = 0;
    let cancelar = () => {};
    let mo: MutationObserver | undefined;

    const arriba = () => scrollY < innerHeight * 1.1;
    const sync = () => {
      const ver = !document.hidden && (enFuncion || arriba());
      canvas.style.visibility = enFuncion || arriba() ? "visible" : "hidden";
      escena.current?.setRunning(ver);
    };
    const saltar = () => escena.current?.saltar();
    const soltar = () => GESTOS.forEach((g) => removeEventListener(g, saltar));
    const retirar = () => { enFuncion = false; soltar(); avisar(false); };

    const crear = async () => {
      if (!conFuncion && (await lowBattery())) return null;
      const { createNavidad } = await import("./navidad-gl");
      if (muerta) return null;
      const s = await createNavidad(canvas, {
        tier: deviceTier() === 2 ? 2 : 1,
        onEstrella: () => setFase("saludo"),
        onEstallido: () => { soltar(); avisar(false); setFase("abre"); },
        onFin: () => { enFuncion = false; setFase("nieve"); sync(); },
        onFalla: () => { retirar(); setFase("nada"); },
      });
      if (muerta) { s?.dispose(); return null; }
      escena.current = s;
      return s;
    };

    if (conFuncion) {
      avisar(true);
      const lista = crear().catch(() => null);
      const empezar = async () => {
        const s = await Promise.race([lista, new Promise<null>((r) => { espera = window.setTimeout(() => r(null), PACIENCIA); })]);
        clearTimeout(espera);
        if (muerta) return;
        if (!s) { muerta = true; retirar(); setFase("nada"); return; }
        s.empezar();
        sync();
        GESTOS.forEach((g) => addEventListener(g, saltar, { passive: true }));
      };
      const cortina = document.querySelector(".loader-wrap");
      if (!cortina || cortina.classList.contains("hidden")) empezar();
      else {
        mo = new MutationObserver(() => {
          if (!cortina.classList.contains("hidden")) return;
          mo?.disconnect();
          empezar();
        });
        mo.observe(cortina, { attributes: true, attributeFilter: ["class"] });
      }
    } else {
      cancelar = whenIdle(() => { crear().then(sync, () => {}); }, { waitForGesture: deviceTier() < 2 });
    }

    addEventListener("scroll", sync, { passive: true });
    document.addEventListener("visibilitychange", sync);
    return () => {
      muerta = true;
      clearTimeout(espera);
      cancelar();
      mo?.disconnect();
      soltar();
      if (conFuncion) avisar(false);
      removeEventListener("scroll", sync);
      document.removeEventListener("visibilitychange", sync);
      escena.current?.dispose();
      escena.current = null;
    };
    /* La escena se arma una vez; los cambios de fase los dispara ella. */
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activa]);

  if (!activa) return null;
  const telon = fase !== "nieve";
  const palabras = saludo(lang).split(" ");
  return (
    <div className={`nav${telon ? ` is-${fase}` : ""}`}>
      {telon ? <div className="nav-telon" aria-hidden="true" /> : null}
      <canvas ref={cv} className="nav-gl" aria-hidden="true" />
      {fase === "saludo" || fase === "abre" ? (
        <div className="nav-saludo" role="status" lang={lang}>
          <p className="nav-titulo" aria-label={palabras.join(" ")}>
            {palabras.map((p, i) => (
              <span className="nav-palabra" key={p} aria-hidden="true">
                {Array.from(p).map((l, j) => (
                  <span className="nav-letra" key={j} style={{ "--i": i * 5 + j } as React.CSSProperties}>{l}</span>
                ))}
              </span>
            ))}
          </p>
          <span className="nav-logo"><Logo delay={500} height={30} /></span>
        </div>
      ) : null}
      {fase === "telon" || fase === "saludo" ? (
        <button type="button" className="nav-saltar" data-lumen="off" onClick={() => escena.current?.saltar()}>{SALTAR[lang]}</button>
      ) : null}
    </div>
  );
}
