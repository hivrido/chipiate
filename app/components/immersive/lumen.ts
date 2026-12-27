/**
 * Lumen — la luz de los botones de todo el sitio.
 *
 * En reposo cada botón conserva su propio haz (la luz que recorre el borde,
 * en CSS). Con el puntero encima, el vidrio se enciende: flujo iridiscente
 * por dentro del borde, una onda que nace de donde entró el puntero, un
 * destello cuando llega al canto y un reflejo que sigue al cursor. Con el
 * teclado, al llegar con Tab.
 *
 * ── El clic ──
 * Al presionar, el botón lleva `.lumen-pulso` hasta un rato después de
 * soltar: lo que cada familia hacía con `:hover` (elevarse, el halo, el
 * destello) lo hace ahora con esa clase. `:active` no sirve: dura lo que
 * dura el clic y no se llegaría a ver.
 *
 * En táctil no hay puntero encima: el toque enciende la luz y el pulso juntos.
 *
 * ── Un solo lienzo para todos ──
 * Un contexto WebGL por botón no escala: los navegadores cortan alrededor de
 * 16 por página y el anillo ya usa uno. Acá hay uno solo, transparente, que
 * se posa sobre los botones encendidos con su tamaño justo y se apaga al
 * terminar: en reposo no se dibuja ni corre nada. Se crea con el primer botón
 * que se enciende.
 *
 * ── Colores ──
 * Cada familia declara su terna en CSS con `--lumen-1`, `--lumen-2` y
 * `--lumen-3` (heredables: una sección entera puede teñirse). Sin terna, los
 * de la casa: violeta, lila y oro. `--lumen-ganancia` ajusta la intensidad.
 *
 * `data-lumen` suma un elemento que el selector no alcanza y
 * `data-lumen="off"` lo excluye a él y a todo lo de adentro, salvo lo que
 * vuelva a pedirla más adentro con `data-lumen="on"`: manda el más cercano.
 * Así una pieza entera puede quedar afuera y su botón, adentro.
 */

import { reducedMotion } from "./quality";

const BOTONES = [
  "[data-lumen]",
  "button",
  "[role='button']",
  "a[class*='btn']",
  ".play-btn",
  "a[class*='Btn']",
  "a[class*='cta']",
  "a[class*='boton']",
  ".hh-haz",
  ".hp-haz",
  ".luz-borde",
].join(",");

/* Violeta, lila y oro de la casa */
const CASA: Rgb[] = [
  [0.486, 0.227, 0.929],
  [0.655, 0.545, 0.98],
  [0.91, 0.788, 0.478],
];

/* Ni íconos diminutos ni paneles enteros: lo que se usa como botón */
const ALTO_MIN = 18;
const ALTO_MAX = 140;
const ANCHO_MAX = 720;
const MAX_EFECTOS = 4;
const VIDA = 1.3; // segundos que dura la onda
const PULSO = 550; // ms que el pulso sigue después de soltar

type Rgb = [number, number, number];

type Efecto = {
  el: HTMLElement;
  fx: number; // origen de la onda, en fracción del botón
  fy: number;
  inicio: number; // performance.now() al encender
  edad: number;
  brillo: number;
  activo: boolean;
  colores: Rgb[];
  radio: number; // px CSS
  ganancia: number;
};

const VERT = `#version 300 es
void main() {
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

/* El shader de Lumen, reducido a la luz: sin el cuerpo de obsidiana, que acá
   lo pone el botón de cada familia. Lo que sale se suma a la página. */
const FRAG = `#version 300 es
precision highp float;
out vec4 outColor;

uniform vec2 uOrigen;   // esquina inferior izquierda del botón, px de dispositivo
uniform vec2 uRes;
uniform float uRadio;
uniform float uDpr;
uniform float uTime;
uniform vec2 uMouse;
uniform float uBrillo;
uniform float uPress;
uniform vec3 uClick;    // xy = origen local, z = edad (<0 = sin onda)
uniform vec3 uC1;
uniform vec3 uC2;
uniform vec3 uC3;
uniform float uGanancia;

float sdRoundBox(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}
float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}
const mat2 mRot = mat2(1.6, 1.2, -1.2, 1.6);
float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) { v += a * vnoise(p); p = mRot * p; a *= 0.5; }
  return v;
}
vec3 ramp(float t) {
  t = fract(t) * 3.0;
  float f = smoothstep(0.0, 1.0, fract(t));
  if (t < 1.0) return mix(uC1, uC2, f);
  if (t < 2.0) return mix(uC2, uC3, f);
  return mix(uC3, uC1, f);
}
float hash21(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }

void main() {
  vec2 px = gl_FragCoord.xy - uOrigen;
  vec2 p = px - uRes * 0.5;
  float H = uRes.y;

  float d = sdRoundBox(p, uRes * 0.5, min(uRadio, min(uRes.x, uRes.y) * 0.5));
  float edge = -d;
  float cover = clamp(edge + 0.5, 0.0, 1.0);
  if (cover <= 0.0) discard;

  vec2 uv = p / H;

  /* La onda: se expande desde el toque y refracta el flujo a su paso */
  float age = uClick.z;
  float ring = 0.0;
  vec2 wuv = uv;
  if (age >= 0.0) {
    float R = age * max(H * 2.6, uRes.x * 1.2);
    float w = H * 0.22;
    float dist = length(px - uClick.xy);
    ring = exp(-pow((dist - R) / w, 2.0)) * exp(-age * 2.4);
    vec2 dir = dist > 0.001 ? (px - uClick.xy) / dist : vec2(0.0);
    wuv += dir * ring * 0.10;
  }

  vec2 q = vec2(fbm(wuv + 0.05 * uTime), fbm(wuv + vec2(5.2, 1.3) + 0.06 * uTime));
  vec2 r = vec2(fbm(wuv + 4.0 * q + vec2(1.7, 9.2) + 0.07 * uTime),
                fbm(wuv + 4.0 * q + vec2(8.3, 2.8) + 0.04 * uTime));
  float f = fbm(wuv + 4.0 * r + 0.08 * uTime);
  vec3 iri = ramp(f * 1.15 + r.x * 0.6 + uTime * 0.03);

  /* El líquido por dentro del borde; el centro queda calmo para el texto */
  float rimW = H * 0.5 * (1.0 - 0.22 * uPress);
  float rim = pow(1.0 - smoothstep(0.0, rimW, edge), 1.7);
  float bias = mix(0.55, 1.0, smoothstep(0.45, -0.55, p.y / H));
  float k = rim * bias * (0.55 + 0.45 * smoothstep(0.25, 0.75, f));
  vec3 col = iri * k * 0.95 * uBrillo;
  col += iri * 0.035 * smoothstep(0.2, 0.8, f) * uBrillo;

  /* Aro de 1 px y reflejo del vidrio arriba */
  float line = 1.0 - smoothstep(0.0, 1.25 * uDpr, abs(edge - 0.75 * uDpr));
  vec3 lineColor = mix(vec3(1.0), ramp(atan(p.y, p.x) / 6.2831853 + uTime * 0.05), 0.65);
  col += lineColor * line * 0.85 * uBrillo;
  col += vec3(1.0) * line * smoothstep(0.0, 0.6, p.y / H) * 0.18 * uBrillo;

  /* Especular del líquido hacia el cursor */
  vec2 grad = vec2(dFdx(f), dFdy(f));
  vec3 n = normalize(vec3(-grad * 40.0, 1.0));
  vec3 L = normalize(vec3((uMouse - px) / H, 0.6));
  float spec = pow(max(dot(n, normalize(L + vec3(0.0, 0.0, 1.0))), 0.0), 48.0);
  col += spec * 0.22 * (0.4 + 0.6 * rim) * uBrillo;

  /* Luz de la onda y destello cuando llega al canto */
  if (age >= 0.0) {
    col += iri * ring * 0.45 * uGanancia;
    col += iri * rim * exp(-pow((age - 0.42) / 0.22, 2.0)) * 0.9 * uGanancia;
  }

  col = 1.0 - exp(-col * 1.6);
  col += (hash21(px + fract(uTime) * 91.0) - 0.5) / 255.0;
  col = max(col, 0.0);
  float a = max(col.r, max(col.g, col.b));
  outColor = vec4(col, a) * cover;
}`;

const UNIFORMS = ["uOrigen", "uRes", "uRadio", "uDpr", "uTime", "uMouse", "uBrillo", "uPress", "uClick", "uC1", "uC2", "uC3", "uGanancia"] as const;
type Uniform = (typeof UNIFORMS)[number];

/* ── Colores: lo que diga el CSS, normalizado por el 2D del navegador ── */
let lector: CanvasRenderingContext2D | null = null;
function color(valor: string, defecto: Rgb): Rgb {
  const v = valor.trim();
  if (!v) return defecto;
  lector ??= document.createElement("canvas").getContext("2d");
  if (!lector) return defecto;
  const centinela = "#010203";
  lector.fillStyle = centinela;
  lector.fillStyle = v;
  const s = String(lector.fillStyle);
  if (s === centinela) return defecto;
  if (s.startsWith("#")) {
    const n = parseInt(s.slice(1, 7), 16);
    return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
  }
  const m = s.match(/[\d.]+/g);
  return m && m.length >= 3 ? [+m[0] / 255, +m[1] / 255, +m[2] / 255] : defecto;
}

/* Sobre un relleno claro la luz se suma a un fondo que ya brilla y lava el
   centro: ahí va más tenue. Un fantasma o un vidrio oscuro la reciben entera.
   `--lumen-ganancia` lo decide la familia cuando la regla no le sirve. */
function gananciaDe(cs: CSSStyleDeclaration) {
  const propia = parseFloat(cs.getPropertyValue("--lumen-ganancia"));
  if (propia > 0) return Math.min(propia, 1.5);
  if (cs.backgroundImage.includes("gradient")) return 0.55;
  const m = cs.backgroundColor.match(/[\d.]+/g);
  if (!m) return 1;
  const alfa = m.length > 3 ? +m[3] : 1;
  const luz = (0.2126 * +m[0] + 0.7152 * +m[1] + 0.0722 * +m[2]) / 255;
  return alfa > 0.5 && luz > 0.12 ? 0.55 : 1;
}

function radioDe(cs: CSSStyleDeclaration, r: DOMRect) {
  const v = cs.borderTopLeftRadius;
  const n = parseFloat(v) || 0;
  return v.includes("%") ? (n / 100) * Math.min(r.width, r.height) : n;
}

let instalado = false;

export function instalarLumen(): () => void {
  if (instalado || typeof window === "undefined") return () => {};
  instalado = true;

  const quieto = reducedMotion();
  const efectos: Efecto[] = [];
  const pulsos = new Map<HTMLElement, ReturnType<typeof setTimeout> | 0>();
  let lienzo: HTMLCanvasElement | null = null;
  let gl: WebGL2RenderingContext | null = null;
  let u = {} as Record<Uniform, WebGLUniformLocation | null>;
  let sinGl = false;
  let dpr = 1;
  let raf = 0;
  let previo = 0;
  let tiempo = 2.3;
  let ptrX = -1e4;
  let ptrY = -1e4;

  /* ── El contexto, perezoso ── */
  function compilar(g: WebGL2RenderingContext) {
    const sh = (tipo: number, src: string) => {
      const s = g.createShader(tipo)!;
      g.shaderSource(s, src);
      g.compileShader(s);
      if (!g.getShaderParameter(s, g.COMPILE_STATUS)) {
        console.error("[lumen]", g.getShaderInfoLog(s));
        return null;
      }
      return s;
    };
    const vs = sh(g.VERTEX_SHADER, VERT);
    const fs = sh(g.FRAGMENT_SHADER, FRAG);
    if (!vs || !fs) return false;
    const prog = g.createProgram()!;
    g.attachShader(prog, vs);
    g.attachShader(prog, fs);
    g.linkProgram(prog);
    g.deleteShader(vs);
    g.deleteShader(fs);
    if (!g.getProgramParameter(prog, g.LINK_STATUS)) return false;
    g.useProgram(prog);
    u = Object.fromEntries(UNIFORMS.map((n) => [n, g.getUniformLocation(prog, n)])) as typeof u;
    g.enable(g.BLEND);
    g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA);
    return true;
  }

  function preparar() {
    if (gl || sinGl) return !!gl;
    const cv = document.createElement("canvas");
    cv.setAttribute("aria-hidden", "true");
    cv.className = "lumen-capa";
    /* Sumar la luz, no taparla: sobre un botón claro también enciende */
    const mezcla = CSS.supports("mix-blend-mode", "plus-lighter") ? "plus-lighter" : "screen";
    cv.style.cssText = `position:fixed;left:0;top:0;pointer-events:none;z-index:2147483000;mix-blend-mode:${mezcla};display:none`;
    const g = cv.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: "low-power" });
    if (!g || !compilar(g)) {
      sinGl = true;
      return false;
    }
    cv.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
      gl = null;
    });
    cv.addEventListener("webglcontextrestored", () => {
      if (compilar(g)) gl = g;
      else sinGl = true;
    });
    document.body.appendChild(cv);
    lienzo = cv;
    gl = g;
    return true;
  }

  /* El lienzo cubre solo los botones encendidos, no la pantalla: una capa con
     modo de mezcla del tamaño de la ventana se recompone entera en cada
     cuadro. El búfer crece de a 32 px para no reasignarlo con cada rebote. */
  const MARGEN = 6;
  function encuadrar(rects: DOMRect[]) {
    let l = Infinity, t = Infinity, r = -Infinity, b = -Infinity;
    for (const x of rects) {
      l = Math.min(l, x.left); t = Math.min(t, x.top);
      r = Math.max(r, x.right); b = Math.max(b, x.bottom);
    }
    l = Math.max(0, Math.floor(l - MARGEN));
    t = Math.max(0, Math.floor(t - MARGEN));
    r = Math.min(innerWidth, Math.ceil(r + MARGEN));
    b = Math.min(innerHeight, Math.ceil(b + MARGEN));
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    const cv = lienzo!;
    const w = Math.ceil(((r - l) * dpr) / 32) * 32;
    const h = Math.ceil(((b - t) * dpr) / 32) * 32;
    if (cv.width < w || cv.height < h || cv.width > w * 2 || cv.height > h * 2) {
      cv.width = Math.max(w, 32);
      cv.height = Math.max(h, 32);
    }
    /* El tamaño CSS se ajusta siempre, no solo al reasignar el búfer: el
       lienzo nace en 300×150 y, si el botón entra ahí, no se reasigna; sin
       esto se mostraba a 300×150 px CSS y con densidad > 1 (tablets, móviles,
       escala de Windows) la luz salía estirada y corrida. Lo mismo si cambia
       la densidad (zoom) con el búfer intacto. */
    const cw = `${cv.width / dpr}px`;
    const ch = `${cv.height / dpr}px`;
    if (cv.style.width !== cw) cv.style.width = cw;
    if (cv.style.height !== ch) cv.style.height = ch;
    cv.style.transform = `translate(${l}px, ${t}px)`;
    return { l, t };
  }

  /* ── Qué cuenta como botón ── */
  function botonDe(t: EventTarget | null): HTMLElement | null {
    const el = (t as Element | null)?.closest?.<HTMLElement>(BOTONES);
    if (!el || el.closest("[data-lumen]")?.getAttribute("data-lumen") === "off") return null;
    if (el.matches(":disabled, [aria-disabled='true']")) return null;
    const r = el.getBoundingClientRect();
    if (r.height < ALTO_MIN || r.height > ALTO_MAX || r.width > ANCHO_MAX) return null;
    return el;
  }

  function encender(el: HTMLElement, x: number | null, y: number | null) {
    if (efectos.some((e) => e.el === el && e.activo)) return;
    if (!preparar()) return;
    const r = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    const ef: Efecto = {
      el,
      fx: x === null ? 0.5 : (x - r.left) / r.width,
      fy: y === null ? 0.5 : (y - r.top) / r.height,
      inicio: performance.now(),
      edad: 0,
      brillo: 0,
      activo: true,
      colores: [1, 2, 3].map((i) => color(cs.getPropertyValue(`--lumen-${i}`), CASA[i - 1])),
      radio: radioDe(cs, r),
      ganancia: gananciaDe(cs),
    };
    const i = efectos.findIndex((e) => e.el === el);
    if (i >= 0) efectos.splice(i, 1);
    efectos.push(ef);
    if (efectos.length > MAX_EFECTOS) efectos.shift();
    if (!raf) {
      lienzo!.style.display = "block";
      previo = performance.now();
      raf = requestAnimationFrame(cuadro);
    }
  }

  function apagar(el?: HTMLElement) {
    for (const e of efectos) if (!el || e.el === el) e.activo = false;
  }

  /* ── El pulso del clic ── */
  function pulsar(el: HTMLElement) {
    const t = pulsos.get(el);
    if (t) clearTimeout(t);
    pulsos.set(el, 0);
    el.classList.add("lumen-pulso");
  }
  function soltarPulsos() {
    pulsos.forEach((t, el) => {
      if (t) return;
      pulsos.set(el, setTimeout(() => {
        el.classList.remove("lumen-pulso");
        pulsos.delete(el);
      }, PULSO));
    });
  }

  /* ── El cuadro ── */
  function cuadro(ahora: number) {
    /* La edad corre con el reloj y no con los cuadros: en un equipo lento la
       onda no se estira, se ve con menos cuadros y termina a tiempo. */
    const dt = Math.min(Math.max(0, (ahora - previo) / 1000), 0.25);
    previo = ahora;
    if (!quieto) tiempo += dt * 1.6;
    const g = gl;
    if (!g || !lienzo) efectos.length = 0;

    /* Primero quién sigue encendido y dónde está */
    const rects = new Map<Efecto, DOMRect>();
    for (let i = efectos.length - 1; i >= 0; i--) {
      const e = efectos[i];
      e.edad = Math.max(0, (ahora - e.inicio) / 1000);
      const meta = e.activo || e.edad < 0.3 ? 1 : 0;
      const tau = meta > e.brillo ? 0.06 : 0.3;
      e.brillo += (meta - e.brillo) * (1 - Math.exp(-dt / tau));
      const r = e.el.isConnected ? e.el.getBoundingClientRect() : null;
      /* Fuera: terminó, se desmontó, o algo lo tapó (un modal que abrió) */
      const cx = r ? r.left + r.width / 2 : 0;
      const cy = r ? r.top + r.height / 2 : 0;
      const enPantalla = r && cx >= 0 && cy >= 0 && cx < innerWidth && cy < innerHeight;
      const tapado = enPantalla && !e.el.contains(document.elementFromPoint(cx, cy));
      if (!r || !r.width || tapado || (!e.activo && e.edad > VIDA && e.brillo < 0.02)) {
        efectos.splice(i, 1);
        continue;
      }
      rects.set(e, r);
    }

    /* Después, dibujarlos en un lienzo a su medida */
    if (g && lienzo && rects.size) {
      const { l, t } = encuadrar([...rects.values()]);
      g.viewport(0, 0, lienzo.width, lienzo.height);
      g.clearColor(0, 0, 0, 0);
      g.clear(g.COLOR_BUFFER_BIT);
      rects.forEach((r, e) => dibujar(g, e, r, l, t));
    }

    if (efectos.length) {
      raf = requestAnimationFrame(cuadro);
    } else {
      raf = 0;
      if (lienzo) lienzo.style.display = "none";
    }
  }

  function dibujar(g: WebGL2RenderingContext, e: Efecto, r: DOMRect, l: number, t: number) {
    const w = r.width * dpr;
    const h = r.height * dpr;
    const ox = (r.left - l) * dpr;
    const oy = lienzo!.height - (r.bottom - t) * dpr;
    g.viewport(Math.floor(ox), Math.floor(oy), Math.ceil(w) + 1, Math.ceil(h) + 1);
    g.uniform2f(u.uOrigen, ox, oy);
    g.uniform2f(u.uRes, w, h);
    g.uniform1f(u.uRadio, e.radio * dpr);
    g.uniform1f(u.uDpr, dpr);
    g.uniform1f(u.uTime, tiempo);
    g.uniform2f(u.uMouse, (ptrX - r.left) * dpr, (r.bottom - ptrY) * dpr);
    g.uniform1f(u.uBrillo, e.brillo * e.ganancia);
    g.uniform1f(u.uGanancia, e.ganancia);
    g.uniform1f(u.uPress, e.activo ? 1 : 0);
    /* Con movimiento reducido no hay onda: solo el vidrio que se enciende */
    g.uniform3f(u.uClick, e.fx * w, (1 - e.fy) * h, quieto || e.edad > VIDA ? -1 : e.edad);
    g.uniform3f(u.uC1, ...e.colores[0]);
    g.uniform3f(u.uC2, ...e.colores[1]);
    g.uniform3f(u.uC3, ...e.colores[2]);
    g.drawArrays(g.TRIANGLES, 0, 3);
  }

  /* ── Escucha: delegada en el documento, sirve para lo que se monte después ── */
  const tactil = new Set<HTMLElement>();
  const alEntrar = (ev: PointerEvent) => {
    if (ev.pointerType === "touch") return;
    const el = botonDe(ev.target);
    if (el) encender(el, ev.clientX, ev.clientY);
  };
  const alSalir = (ev: PointerEvent) => {
    if (ev.pointerType === "touch") return;
    const el = (ev.target as Element | null)?.closest?.<HTMLElement>(BOTONES);
    if (el && !el.contains(ev.relatedTarget as Node | null)) apagar(el);
  };
  const alPresionar = (ev: PointerEvent) => {
    if (ev.button !== 0) return;
    ptrX = ev.clientX;
    ptrY = ev.clientY;
    const el = botonDe(ev.target);
    if (!el) return;
    pulsar(el);
    if (ev.pointerType === "touch") {
      tactil.add(el);
      encender(el, ev.clientX, ev.clientY);
    }
  };
  const alSoltar = () => {
    soltarPulsos();
    tactil.forEach((el) => apagar(el));
    tactil.clear();
  };
  const alMover = (ev: PointerEvent) => {
    ptrX = ev.clientX;
    ptrY = ev.clientY;
  };
  /* Con Tab, la luz; con Enter o Espacio, el pulso */
  const alEnfocar = (ev: FocusEvent) => {
    const el = botonDe(ev.target);
    if (el?.matches(":focus-visible")) encender(el, null, null);
  };
  const alDesenfocar = (ev: FocusEvent) => {
    const el = botonDe(ev.target);
    if (el && !el.matches(":hover")) apagar(el);
  };
  const alTecla = (ev: KeyboardEvent) => {
    if (ev.repeat || (ev.key !== "Enter" && ev.key !== " ")) return;
    const el = botonDe(document.activeElement);
    if (el) pulsar(el);
  };
  const alSoltarTecla = (ev: KeyboardEvent) => {
    if (ev.key === "Enter" || ev.key === " ") soltarPulsos();
  };
  const alIrse = () => {
    apagar();
    soltarPulsos();
  };

  document.addEventListener("pointerover", alEntrar, { passive: true });
  document.addEventListener("pointerout", alSalir, { passive: true });
  document.addEventListener("pointerdown", alPresionar, { passive: true });
  document.addEventListener("pointermove", alMover, { passive: true });
  document.addEventListener("pointerup", alSoltar, { passive: true });
  document.addEventListener("pointercancel", alSoltar, { passive: true });
  document.addEventListener("focusin", alEnfocar);
  document.addEventListener("focusout", alDesenfocar);
  document.addEventListener("keydown", alTecla);
  document.addEventListener("keyup", alSoltarTecla);
  window.addEventListener("blur", alIrse);

  return () => {
    instalado = false;
    cancelAnimationFrame(raf);
    document.removeEventListener("pointerover", alEntrar);
    document.removeEventListener("pointerout", alSalir);
    document.removeEventListener("pointerdown", alPresionar);
    document.removeEventListener("pointermove", alMover);
    document.removeEventListener("pointerup", alSoltar);
    document.removeEventListener("pointercancel", alSoltar);
    document.removeEventListener("focusin", alEnfocar);
    document.removeEventListener("focusout", alDesenfocar);
    document.removeEventListener("keydown", alTecla);
    document.removeEventListener("keyup", alSoltarTecla);
    window.removeEventListener("blur", alIrse);
    pulsos.forEach((t, el) => {
      if (t) clearTimeout(t);
      el.classList.remove("lumen-pulso");
    });
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
    lienzo?.remove();
  };
}
