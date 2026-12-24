/**
 * El fondo del hero: un haz de líneas de plasma que ondula, con puntos de luz
 * que lo recorren. Adaptado de «Shader Background» de @minhxthanh (21st.dev)
 * a los colores de Chipiate —violeta a magenta, sin azul— y aligerado:
 *
 * - La onda que comparten las líneas se calcula una vez por píxel, no una por
 *   línea, y la posición de los puntos llega ya resuelta desde JavaScript.
 * - La grilla del original no se dibujaba nunca: no está.
 * - Se dibuja a resolución contenida (`PIXELES`) y a 30 cuadros, y solo
 *   mientras está en pantalla: es atmósfera, no necesita más.
 * - El fondo es transparente: debajo se ve el degradado del hero.
 */

import { FULLSCREEN_VS, createContext, createProgram, uniforms } from "./gl";
import { Governor, type Tier } from "./quality";

/** Tope de píxeles y cantidad de líneas en equipos livianos (1) y completos (2). */
const PIXELES = { 1: 320_000, 2: 1_000_000 };
const LINEAS = { 1: 10, 2: 16 };

const VELOCIDAD = 0.2;
const FRECUENCIA = 0.2;

const fragment = (lineas: number) => `#version 300 es
precision highp float;
in vec2 vUv;
uniform vec2 uRes;
uniform float uTime;
uniform vec2 uPunto[${lineas}];
out vec4 o;

const float SUAVE = 0.015;

float onda(float t){ return (cos(t) + cos(t * 1.3 + 1.3) + cos(t * 1.4 + 1.4)) / 3.0; }

void main(){
  /* En vertical el hero es muy alto: se mide contra el alto para que el haz
     no quede como una franja finita, y sube hasta el texto: en el medio lo
     taparía el celular. */
  vec2 p = (vUv - vec2(0.5, uRes.y > uRes.x ? 0.69 : 0.5)) * uRes / max(uRes.x, uRes.y * 0.55) * 10.0;
  float fx = 0.5 - 0.5 * cos(vUv.x * 6.2832);
  float fy = 0.5 - 0.5 * cos(vUv.y * 6.2832);

  p.y += onda(p.x * 0.5 + uTime * 0.04) * (0.5 + fx);
  p.x += onda(p.y * 0.5 + uTime * 0.04 + 2.0) * fx;

  float base = onda(p.x * ${FRECUENCIA} + uTime * ${VELOCIDAD}) * fx;
  float t = uTime * ${(1.33 * VELOCIDAD).toFixed(3)};
  float ancho = mix(0.6, 2.0, fx);
  vec3 violeta = vec3(0.486, 0.227, 0.929);
  vec3 magenta = vec3(1.0, 0.106, 0.553);

  vec3 c = mix(vec3(0.13, 0.05, 0.28), vec3(0.28, 0.03, 0.17), vUv.x) * fy;
  for (int l = 0; l < ${lineas}; l++) {
    float n = float(l) / ${lineas}.0;
    float q = float(l) + p.x * 0.5;
    float r = onda(q + t) * 0.5 + 0.5;
    float medio = mix(0.01, 0.2, r * fx) * 0.5;
    float corre = onda(q + t * (1.0 + n)) * ancho;
    float d = abs(base + corre - p.y);
    float luz = smoothstep(medio, 0.0, d) * 0.5 + smoothstep(medio * 0.15 + SUAVE, medio * 0.15, d);
    vec2 punto = vec2(uPunto[l].x, uPunto[l].y * fx + corre);
    luz += smoothstep(0.01 + SUAVE, 0.01, length(p - punto)) * 4.0;
    c += luz * r * mix(violeta, magenta, n * 0.6 + vUv.x * 0.4) * 0.62;
  }

  /* Se apaga arriba y abajo para fundirse con la página. */
  c *= smoothstep(0.0, 0.18, vUv.y) * smoothstep(1.0, 0.86, vUv.y);
  c = min(c, 1.0);
  o = vec4(c, max(c.r, max(c.g, c.b)));
}`;

export type EscenaPlasma = { setRunning(on: boolean): void; dispose(): void };

type Opciones = {
  tier: Exclude<Tier, 0>;
  /** Un solo cuadro, quieto (movimiento reducido). */
  still: boolean;
  onReady: () => void;
  /** El navegador se llevó la placa de video: vuelve el respaldo en CSS. */
  onLost: () => void;
};

const onda = (t: number) => (Math.cos(t) + Math.cos(t * 1.3 + 1.3) + Math.cos(t * 1.4 + 1.4)) / 3;

export async function createPlasma(canvas: HTMLCanvasElement, opts: Opciones): Promise<EscenaPlasma | null> {
  const gl = createContext(canvas);
  if (!gl) return null;
  const lineas = LINEAS[opts.tier];
  const prog = await createProgram(gl, FULLSCREEN_VS, fragment(lineas));
  if (!prog) return null;
  const u = uniforms(gl, prog, ["uRes", "uTime", "uPunto"] as const);
  gl.bindVertexArray(gl.createVertexArray());
  gl.useProgram(prog);

  const puntos = new Float32Array(lineas * 2);
  let tope = PIXELES[opts.tier];
  /* Arranca con el haz ya abierto, no en el instante cero. */
  let time = 12;

  const draw = () => {
    for (let l = 0; l < lineas; l++) {
      const x = ((l * (16 / lineas) + time * VELOCIDAD) % 25) - 12;
      puntos[l * 2] = x;
      puntos[l * 2 + 1] = onda(x * FRECUENCIA + time * VELOCIDAD);
    }
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform1f(u.uTime, time);
    gl.uniform2fv(u.uPunto, puntos);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  const size = () => {
    const cw = canvas.clientWidth, ch = canvas.clientHeight;
    if (!cw || !ch) return;
    const k = Math.min(devicePixelRatio || 1, 1, Math.sqrt(tope / (cw * ch)));
    const w = Math.max(2, Math.round(cw * k)), h = Math.max(2, Math.round(ch * k));
    if (w === canvas.width && h === canvas.height) return;
    canvas.width = w;
    canvas.height = h;
    gl.viewport(0, 0, w, h);
    gl.uniform2f(u.uRes, w, h);
    /* Cambiar el tamaño vacía el lienzo: se vuelve a pintar ahí mismo. */
    draw();
  };

  const governor = new Governor(1);
  let raf = 0, running = false, frozen = false, last = 0, ready = false;
  const STEP = 1000 / 30;
  const frame = (now: number) => {
    raf = requestAnimationFrame(frame);
    if (now - last < STEP - 2) return;
    const dt = last ? now - last : STEP;
    last = now;
    time += Math.min(dt, 100) / 1000;
    draw();
    if (!ready) { ready = true; opts.onReady(); }
    // El gobernador espera ~60 fps; acá el objetivo es 30, así que se le pasa la mitad.
    const verdict = governor.tick(dt / 2);
    if (verdict === "degrade") { tope *= 0.4; size(); }
    else if (verdict === "freeze") { frozen = true; stop(); }
  };
  const start = () => { if (running || frozen || opts.still) return; running = true; last = 0; raf = requestAnimationFrame(frame); };
  const stop = () => { running = false; cancelAnimationFrame(raf); };

  const onLost = () => { frozen = true; stop(); opts.onLost(); };
  canvas.addEventListener("webglcontextlost", onLost);

  size();
  const ro = new ResizeObserver(size);
  ro.observe(canvas);
  if (opts.still) { draw(); opts.onReady(); }

  return {
    setRunning(v) { if (v) start(); else stop(); },
    dispose() {
      stop();
      ro.disconnect();
      canvas.removeEventListener("webglcontextlost", onLost);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}
