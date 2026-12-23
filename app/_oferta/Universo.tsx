"use client";

/**
 * «Lo conectamos con lo que ya usás» como un sistema solar: Chipiate es
 * el sol y cada canal un planeta que orbita en una de tres órbitas inclinadas.
 * De los planetas salen pulsos de datos hacia el centro: todo entra a
 * Chipiate. Del sol salen ondas doradas que cubren el sistema entero: el
 * internet gratis que llega dondequiera que estés.
 *
 * Los planetas son botones reales dentro de una lista: se leen con lector de
 * pantalla y se recorren con Tab. El canvas dibuja solo el fondo (estrellas,
 * órbitas y pulsos). Puntero, toque o foco sobre un planeta frenan el giro y
 * abren su tarjeta. Fuera de pantalla no se anima nada; con movimiento
 * reducido queda un cuadro fijo.
 */
import { useEffect, useRef, useState } from "react";
import { INTEGRACIONES, INTERNET, T, type Lang } from "../lib/oferta";
import Logo from "../components/ui/Logo";

const ORBITAS = 3;
/* Radio de cada órbita (fracción del semiancho) y segundos por vuelta. */
const RADIO = [0.38, 0.64, 0.9];
/* En pantallas angostas: más aire alrededor del sol. */
const RADIO_ANGOSTO = [0.5, 0.76, 1];
const VUELTA = [46, 68, 96];
/* Las ondas del internet gratis: cuántas viajan a la vez y cuánto tarda cada
   una en ir del sol al borde. */
const ONDAS = 3;
const ONDA_MS = 3600;

type Planeta = { nombre: string; pronto: boolean; orbita: number; fase: number };

const PLANETAS: Planeta[] = (() => {
  const porOrbita = Math.ceil(INTEGRACIONES.length / ORBITAS);
  return INTEGRACIONES.map((x, i) => {
    const orbita = Math.min(ORBITAS - 1, Math.floor(i / porOrbita));
    const k = i - orbita * porOrbita;
    const n = Math.min(porOrbita, INTEGRACIONES.length - orbita * porOrbita);
    /* Cada órbita arranca corrida para que los planetas no se alineen. */
    return { nombre: x.nombre, pronto: x.status === "proximamente", orbita, fase: (k / n) * Math.PI * 2 + orbita * 0.7 };
  });
})();

type Pulso = { p: number; t0: number; dur: number };

export default function Universo({ lang }: { lang: Lang }) {
  const u = T[lang].integUniverso;
  const caja = useRef<HTMLDivElement>(null);
  const lienzo = useRef<HTMLCanvasElement>(null);
  const items = useRef<(HTMLLIElement | null)[]>([]);
  const [activo, setActivo] = useState<number | null>(null);
  const activoRef = useRef<number | null>(null);
  useEffect(() => { activoRef.current = activo; }, [activo]);

  useEffect(() => {
    const el = caja.current;
    const cv = lienzo.current;
    const ctx = cv?.getContext("2d");
    if (!el || !cv || !ctx) return;

    const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const brillo = document.createElement("canvas");
    brillo.width = brillo.height = 32;
    const bc = brillo.getContext("2d");
    if (bc) {
      const g = bc.createRadialGradient(16, 16, 0, 16, 16, 16);
      g.addColorStop(0, "rgba(255, 255, 255, 1)");
      g.addColorStop(0.18, "rgba(237, 233, 254, 0.95)");
      g.addColorStop(0.45, "rgba(167, 139, 250, 0.35)");
      g.addColorStop(1, "rgba(167, 139, 250, 0)");
      bc.fillStyle = g; bc.fillRect(0, 0, 32, 32);
    }
    let w = 0, h = 0, cx = 0, cy = 0, rx = 0, incl = 0.38, dpr = 1, angosto = false, radio = RADIO;
    let estrellas: { x: number; y: number; r: number; f: number }[] = [];
    const pulsos: Pulso[] = [];
    let raf = 0, enPantalla = false, visible = false, ultimo = 0, giro = 0, vel = 1, proxPulso = 0;
    const pos: { x: number; y: number; z: number }[] = PLANETAS.map(() => ({ x: 0, y: 0, z: 0 }));

    const medir = () => {
      const r = el.getBoundingClientRect();
      w = r.width; h = r.height;
      dpr = Math.min(2, devicePixelRatio || 1);
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
      cx = w / 2; cy = h / 2;
      angosto = w < 640;
      if (angosto) {
        /* Celular: las órbitas se estiran en vertical para usar el alto. */
        rx = Math.max(0, w / 2 - 58);
        incl = rx ? Math.min(1.8, (h / 2 - 46) / rx) : 1;
      } else {
        incl = 0.38;
        rx = Math.max(0, Math.min(w / 2 - 36, (h / 2 - 30) / incl));
      }
      radio = angosto ? RADIO_ANGOSTO : RADIO;
      const n = Math.round((w * h) / 5200);
      estrellas = Array.from({ length: n }, () => ({ x: Math.random() * w, y: Math.random() * h, r: Math.random() * 1.1 + 0.2, f: Math.random() * Math.PI * 2 }));
    };

    const ubicar = () => {
      PLANETAS.forEach((pl, i) => {
        const a = pl.fase + giro * (VUELTA[0] / VUELTA[pl.orbita]);
        const r = rx * radio[pl.orbita];
        const z = Math.sin(a); // −1 atrás, 1 adelante
        pos[i].x = cx + Math.cos(a) * r;
        pos[i].y = cy + z * r * incl;
        pos[i].z = z;
        const li = items.current[i];
        if (!li) return;
        const s = 0.78 + 0.22 * (z + 1) / 2;
        li.style.transform = `translate3d(${pos[i].x}px, ${pos[i].y}px, 0) translate(-50%, -50%) scale(${s})`;
        const capa = z > 0 ? "3" : "1";
        if (li.style.zIndex !== capa) li.style.zIndex = capa;
        li.style.opacity = String(pl.pronto ? 0.45 : 0.55 + 0.45 * (z + 1) / 2);
      });
    };

    const dibujar = (ahora: number) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      if (rx <= 0) return;
      for (const e of estrellas) {
        ctx.globalAlpha = quieto ? 0.5 : 0.25 + 0.45 * (0.5 + 0.5 * Math.sin(ahora / 900 + e.f));
        ctx.fillStyle = "#e9e2ff";
        ctx.beginPath(); ctx.arc(e.x, e.y, e.r, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
      /* Órbitas: el tramo de adelante más encendido que el de atrás. */
      for (let o = 0; o < ORBITAS; o++) {
        const r = rx * radio[o];
        ctx.lineWidth = 1;
        ctx.strokeStyle = "rgba(167, 139, 250, 0.1)";
        ctx.beginPath(); ctx.ellipse(cx, cy, r, r * incl, 0, Math.PI, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = "rgba(167, 139, 250, 0.26)";
        ctx.beginPath(); ctx.ellipse(cx, cy, r, r * incl, 0, 0, Math.PI); ctx.stroke();
      }
      /* Internet gratis: ondas que nacen detrás del sol y se abren hasta pasar
         la última órbita, cada vez más tenues. Con movimiento reducido quedan
         dos aros fijos. */
      for (let k = 0; k < ONDAS; k++) {
        const f = (ahora / ONDA_MS + k / ONDAS) % 1;
        const r = rx * (0.12 + f * 1.02);
        const a = 0.55 * (1 - f) * Math.min(1, f * 5);
        /* Un halo ancho y tenue debajo del filo: se lee como onda y no como
           otra órbita, sin el costo de shadowBlur. */
        ctx.beginPath(); ctx.ellipse(cx, cy, r, r * incl, 0, 0, Math.PI * 2);
        ctx.lineWidth = 7;
        ctx.strokeStyle = `rgba(232, 201, 122, ${a * 0.2})`;
        ctx.stroke();
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = `rgba(244, 220, 155, ${a})`;
        ctx.stroke();
      }
      /* Pulsos de datos: viajan del planeta al sol y se apagan al llegar. */
      for (let i = pulsos.length - 1; i >= 0; i--) {
        const q = pulsos[i];
        const k = (ahora - q.t0) / q.dur;
        if (k >= 1) { pulsos.splice(i, 1); continue; }
        const p = pos[q.p];
        const e = k * k * (3 - 2 * k);
        const x = p.x + (cx - p.x) * e, y = p.y + (cy - p.y) * e;
        ctx.strokeStyle = `rgba(196, 181, 253, ${0.35 * (1 - k)})`; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(x + (p.x - x) * 0.35, y + (p.y - y) * 0.35); ctx.lineTo(x, y); ctx.stroke();
        /* El brillo es un sprite pintado una vez: shadowBlur por cuadro es caro. */
        ctx.globalAlpha = 1 - k * 0.6;
        ctx.drawImage(brillo, x - 8, y - 8, 16, 16);
        ctx.globalAlpha = 1;
      }
    };

    const cuadro = (ahora: number) => {
      raf = 0;
      if (!visible) return;
      const dt = Math.min(0.05, (ahora - (ultimo || ahora)) / 1000);
      ultimo = ahora;
      /* Con un planeta abierto el sistema frena suave, y retoma igual. */
      vel += ((activoRef.current === null ? 1 : 0) - vel) * Math.min(1, dt * 4);
      giro += dt * vel * ((Math.PI * 2) / VUELTA[0]);
      if (ahora > proxPulso) {
        const libres = PLANETAS.map((p, i) => (p.pronto ? -1 : i)).filter((i) => i >= 0);
        if (libres.length) pulsos.push({ p: libres[Math.floor(Math.random() * libres.length)], t0: ahora, dur: 1100 + Math.random() * 500 });
        proxPulso = ahora + 260 + Math.random() * 320;
      }
      ubicar();
      dibujar(ahora);
      raf = requestAnimationFrame(cuadro);
    };

    const arrancar = () => { if (!raf && visible && !quieto) { ultimo = 0; raf = requestAnimationFrame(cuadro); } };

    medir(); ubicar(); dibujar(0);

    const ro = new ResizeObserver(() => { medir(); ubicar(); dibujar(performance.now()); });
    ro.observe(el);
    const actualizar = () => {
      visible = enPantalla && !document.hidden;
      if (visible) arrancar(); else if (raf) { cancelAnimationFrame(raf); raf = 0; }
    };
    const io = new IntersectionObserver(([e]) => { enPantalla = e.isIntersecting; actualizar(); }, { rootMargin: "80px" });
    io.observe(el);
    const vis = actualizar;
    document.addEventListener("visibilitychange", vis);
    return () => { ro.disconnect(); io.disconnect(); document.removeEventListener("visibilitychange", vis); if (raf) cancelAnimationFrame(raf); };
  }, []);

  const pl = activo === null ? null : PLANETAS[activo];

  return (
    <div className="ofx-uni" ref={caja} data-lumen="off" onPointerLeave={(e) => { if (e.pointerType === "mouse") setActivo(null); }}>
      <canvas ref={lienzo} className="ofx-uni-cielo" aria-hidden="true" />
      <div className="ofx-uni-sol" aria-hidden="true">
        <span className="ofx-uni-corona" />
        <Logo animate={false} height={22} />
      </div>
      <ul className="ofx-uni-planetas" aria-label={u.va}>
        {PLANETAS.map((p, i) => (
          <li key={p.nombre} ref={(n) => { items.current[i] = n; }} className={`o${p.orbita}${p.pronto ? " is-pronto" : ""}${activo === i ? " is-activo" : ""}`}>
            <button
              type="button"
              aria-label={`${p.nombre} — ${u.orbitas[p.orbita]} · ${p.pronto ? u.estados.proximamente : u.estados.disponible}`}
              aria-pressed={activo === i}
              onPointerEnter={(e) => { if (e.pointerType === "mouse") setActivo(i); }}
              onFocus={() => setActivo(i)}
              onBlur={() => setActivo(null)}
              onClick={() => setActivo((a) => (a === i ? null : i))}
            >
              <i aria-hidden="true" />
              <span>{p.nombre}</span>
            </button>
          </li>
        ))}
      </ul>
      <div className={`ofx-uni-ficha${pl ? " is-visible" : ""}`} aria-hidden="true">
        {pl ? (
          <>
            <small>{u.orbitas[pl.orbita]}</small>
            <b>{pl.nombre}</b>
            <span className={pl.pronto ? "is-pronto" : undefined}>{pl.pronto ? u.estados.proximamente : u.estados.disponible}</span>
            <em>{u.va}</em>
          </>
        ) : null}
      </div>
      <p className="ofx-uni-internet"><i aria-hidden="true" /><span>{INTERNET.corto[lang]}</span></p>
      <p className="ofx-uni-ayuda" aria-hidden="true">{u.ayuda}</p>
    </div>
  );
}
