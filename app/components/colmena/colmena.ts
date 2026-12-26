/**
 * La colmena del capítulo 01 (Agentes IA): elegir un agente, llenar su ficha,
 * encender sus vecinos y PUNY en el núcleo. La usan la portada (cliente.ts) y
 * /agentes (app/agentes/_oferta/ColmenaViva.tsx) sobre el mismo HTML
 * (`Colmena` en secciones.tsx); el estilo está en colmena.css.
 */

import { deviceTier } from "../immersive/quality";
import { importarConReintento } from "../../lib/importar";

/* ── La colmena del capítulo de agentes ──
   La onda es CSS; acá, elegir un agente, llenar su ficha y encender sus
   vecinos. Hay dos panales (ancho y vertical) con los mismos agentes: todo
   va por data-i, así que tocar en cualquiera de los dos es lo mismo. */
type Agente = { id: number; label: string; headline: string; desc: string; stat: string; statLabel: string; energy: number; connected: string[]; wa: string };

export function montarColmena(caja: HTMLElement) {
  if (caja.dataset.montada) return;
  caja.dataset.montada = "1";
  const datos = JSON.parse(caja.querySelector("[data-agentes]")?.textContent || "[]") as Agente[];
  const ficha = caja.querySelector<HTMLElement>("[data-ficha]")!;
  const nodos = [...caja.querySelectorAll<SVGGElement>(".hh-col-nodo")];
  const puentes = [...caja.querySelectorAll<SVGGElement>(".hh-col-puente")];
  const indice = (n: Element) => Number(n.getAttribute("data-i"));
  const idDe = (i: number) => String(datos[i]?.id);
  /* Puentes que tocan al agente i y agentes con los que trabaja. */
  const marcar = (i: number, clase: string) => {
    const id = idDe(i);
    puentes.forEach((l) => l.classList.toggle(clase, i >= 0 && (l.dataset.a === id || l.dataset.b === id)));
    const rel = i >= 0 ? datos[i].connected : [];
    nodos.forEach((n) => n.classList.toggle(clase, rel.includes(datos[indice(n)].label)));
  };
  const campo = (k: string) => ficha.querySelector<HTMLElement>(`[data-f="${k}"]`)!;
  let sel = -1;
  /* El agente bajo el puntero: PUNY lo mira. */
  let apuntado = -1, apuntadoDesde = 0;

  const elegir = (i: number) => {
    sel = sel === i ? -1 : i;
    nodos.forEach((n) => n.setAttribute("aria-pressed", String(indice(n) === sel)));
    marcar(sel, "is-sel");
    caja.classList.toggle("is-abierta", sel >= 0);
    ficha.hidden = sel < 0;
    if (sel < 0) return;
    const a = datos[sel];
    campo("rot").textContent = `Agente · ${a.label}`;
    campo("headline").textContent = a.headline;
    // Cada oración en su renglón (white-space: pre-line en home.css)
    campo("desc").textContent = a.desc.replace(/\.\s+/g, ".\n");
    campo("stat").textContent = a.stat;
    campo("statLabel").textContent = a.statLabel;
    campo("energy").textContent = `${a.energy}%`;
    const barra = campo("barra");
    barra.style.width = "0";
    requestAnimationFrame(() => requestAnimationFrame(() => { barra.style.width = `${a.energy}%`; }));
    (campo("wa") as HTMLAnchorElement).href = a.wa;
    campo("connected").replaceChildren(...a.connected.map((nombre) => {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = nombre;
      b.addEventListener("click", () => { sel = -1; elegir(datos.findIndex((d) => d.label === nombre)); });
      return b;
    }));
  };

  nodos.forEach((n) => {
    const i = indice(n);
    n.addEventListener("click", () => elegir(i));
    n.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); elegir(i); }
    });
    n.addEventListener("mouseenter", () => { apuntado = i; apuntadoDesde = performance.now(); marcar(i, "is-on"); });
    n.addEventListener("mouseleave", () => { apuntado = -1; marcar(-1, "is-on"); });
  });
  ficha.querySelector("[data-cerrar]")?.addEventListener("click", () => { sel = -1; elegir(-1); nodos.find((n) => n.getClientRects().length)?.focus({ preventScroll: true }); });
  /* Despliegue: las celdas salen del núcleo la primera vez que se ve. */
  const mueve = !matchMedia("(prefers-reduced-motion: reduce)").matches;
  /* El agente bajo el puntero distrae a PUNY un momento; después vuelve a su trabajo. */
  montarPuny(caja, nodos, () => (performance.now() - apuntadoDesde < 1400 ? apuntado : -1), mueve);
  if (mueve) caja.classList.add("is-lista");
  new IntersectionObserver(([e]) => {
    caja.classList.toggle("is-viendo", e.isIntersecting);
    if (e.isIntersecting && e.intersectionRatio > 0.25) caja.classList.add("is-desplegada");
  }, { threshold: [0, 0.3] }).observe(caja);

  /* El panal se inclina hacia el puntero (solo mouse: en táctil no hay hover). */
  if (mueve && matchMedia("(hover: hover) and (pointer: fine)").matches) {
    let cuadro = 0;
    caja.addEventListener("pointermove", (e) => {
      if (cuadro) return;
      cuadro = requestAnimationFrame(() => {
        cuadro = 0;
        const r = caja.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        caja.style.setProperty("--ry", `${(x * 9).toFixed(2)}deg`);
        caja.style.setProperty("--rx", `${(-y * 7).toFixed(2)}deg`);
      });
    });
    caja.addEventListener("pointerleave", () => { caja.style.removeProperty("--rx"); caja.style.removeProperty("--ry"); });
  }
}

/* ── PUNY en el núcleo de la colmena ──
   El motor (app/components/ui/peek-blob.ts) llega aparte, la primera vez que
   la colmena se ve. La mirada no es libre: lee el reloj de la coreografía
   CSS (la animación del haz) y en cada fase mira al agente que trabaja.
   0–50 %: sigue al haz de celda en celda, y en el medio levanta la vista
   (razona) y parpadea cuando el núcleo late. 57–84 %: sigue el eco que
   vuelve. Resto: vigila por su cuenta. El agente bajo el puntero manda. */
const CICLO = 6000;

function montarPuny(caja: HTMLElement, nodos: SVGGElement[], apuntado: () => number, mueve: boolean) {
  const cv = caja.querySelector<HTMLCanvasElement>(".hh-col-puny");
  if (!cv || deviceTier() === 0) return;
  type Celda = { i: number; x: number; y: number; d: number };
  let celdas: Celda[] = [];
  let eje: "x" | "y" = "x";
  let haz: Element | null = null;
  let puny: import("../ui/peek-blob").PeekBlob | null = null;
  let visible = false, raf = 0, faseAntes = 0, vueltas = 0;

  /* Dónde está cada agente visto desde PUNY, en tamaños de núcleo. */
  const medir = () => {
    const svg = [...caja.querySelectorAll<SVGSVGElement>(".hh-colmena-svg")].find((s) => s.getClientRects().length);
    if (!svg) return;
    eje = svg.classList.contains("is-alto") ? "y" : "x";
    haz = svg.querySelector(".hh-col-haz");
    const c = cv.getBoundingClientRect();
    const cx = c.left + c.width / 2, cy = c.top + c.height / 2;
    celdas = nodos.filter((n) => svg.contains(n)).map((n) => {
      const r = n.getBoundingClientRect();
      return { i: Number(n.dataset.i), x: (r.left + r.width / 2 - cx) / c.width, y: (r.top + r.height / 2 - cy) / c.height, d: 0 };
    });
    const v = (k: Celda) => (eje === "x" ? k.x : k.y);
    const min = Math.min(...celdas.map(v), 0), max = Math.max(...celdas.map(v), 0);
    celdas.forEach((k) => { k.d = (v(k) - min) / (max - min); });
  };
  /* Mirada hacia una celda: a lo largo del flujo, de -1 (primera) a 1
     (última); de través, según su fila o columna. */
  const hacia = (k: Celda): [number, number] => {
    const ancho = Math.max(...celdas.map((c) => Math.abs(eje === "x" ? c.y : c.x)), 1e-3);
    const traves = ((eje === "x" ? k.y : k.x) / ancho) * 0.85;
    const largo = k.d * 2 - 1;
    return eje === "x" ? [largo, traves] : [traves, largo];
  };
  /* La celda que se enciende en ese avance; entre las de una misma columna
     alterna de una vuelta a otra. */
  const enAvance = (d: number) => {
    const cerca = [...celdas].sort((a, b) => Math.abs(a.d - d) - Math.abs(b.d - d));
    const empate = cerca.filter((k) => Math.abs(k.d - cerca[0].d) < 0.02);
    return empate[vueltas % empate.length];
  };
  /* Siguiendo la información: a lo largo del flujo va pegado al haz (o al
     eco), sin saltos; de través, mira la fila de la celda que se enciende. */
  const siguiendo = (d: number): [number, number] => {
    const [x, y] = hacia(enAvance(d));
    const largo = d * 2 - 1;
    return eje === "x" ? [largo, y] : [x, largo];
  };

  const dirigir = () => {
    raf = 0;
    if (!puny || !visible) return;
    const t = Number(haz?.getAnimations()[0]?.currentTime ?? 0);
    const fase = (t % CICLO) / CICLO;
    if (fase < faseAntes) vueltas++;
    if (faseAntes < 0.25 && fase >= 0.25) puny.parpadear();
    faseAntes = fase;
    const marcado = celdas.find((k) => k.i === apuntado());
    let g: [number, number] = [0, 0];
    if (marcado) g = hacia(marcado);
    else if (fase < 0.5) g = siguiendo(fase / 0.5);
    else if (fase >= 0.57 && fase < 0.84) g = siguiendo(1 - (fase - 0.57) / 0.267);
    puny.mirar(g);
    raf = requestAnimationFrame(dirigir);
  };
  const sync = () => {
    puny?.setRunning(visible && !document.hidden);
    if (visible && !raf && mueve) raf = requestAnimationFrame(dirigir);
  };

  let pedido = false;
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible && !pedido) {
      pedido = true;
      importarConReintento(() => import("../ui/peek-blob")).then((m) => {
        if (!m) return;
        puny = m.crearPeekBlob(cv, {
          color: "#7c3aed", eyeColor: "#ffffff", background: "#7c3aed", glow: "#7c3aed", borde: 0,
          textColor: "#ffd1ea", wordmark: "PUNY", font: '"Orbitron", system-ui, sans-serif',
          energy: 0.62, aberration: 1.1, floor: 0.3, zoom: 1.85, alzarOjos: 80, alcance: 2.3, quieto: !mueve,
          alPerder: () => { puny = null; caja.classList.remove("is-puny"); },
        });
        if (!puny) return;
        caja.classList.add("is-puny");
        medir();
        setTimeout(medir, 2200); // ya desplegadas
        new ResizeObserver(medir).observe(caja);
        caja.querySelectorAll("[data-nucleo]").forEach((n) => n.addEventListener("click", () => puny?.agachar()));
        sync();
      });
    }
    sync();
  }).observe(caja);
  document.addEventListener("visibilitychange", sync);
}

