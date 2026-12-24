/**
 * Peek Blob, sin framework: un personaje de luz que asoma por encima de un
 * borde, respira, parpadea y mira. Es PUNY en el núcleo de la colmena de la
 * home (src/home/cliente.ts).
 *
 * Basado en "Peek Blob" de Louis Studios (studios.lou15.com, vía 21st.dev).
 * Se portó del componente React a una función porque la portada es HTML
 * estático sin React; se quitaron la marca de Louis Studios, el seguimiento
 * del puntero (acá la mirada la maneja quien lo monta, con `mirar`) y el
 * respaldo en canvas 2D (sin WebGL queda el núcleo SVG que ya se ve).
 * Las formas son analíticas: se ve nítido a cualquier tamaño.
 */

export interface OpcionesPeekBlob {
  /** Color del cuerpo en su punto más profundo. */
  color: string;
  eyeColor: string;
  /** Fondo alrededor y debajo del borde. */
  background: string;
  /** Halo en el que brilla la cúpula. */
  glow: string;
  textColor: string;
  /** Rótulo chico sobre la cúpula; vacío lo oculta. */
  wordmark: string;
  font: string;
  /** 0 a 1: rebote del resorte, respiración y frecuencia de parpadeo. */
  energy: number;
  /** Franjas de color de lente, 0 a 2. */
  aberration: number;
  /** Espacio bajo el borde, en proporción al diseñado. */
  floor: number;
  /** Acerca la cámara al personaje (1 = encuadre original, con aire a los lados). */
  zoom: number;
  /** Sube los ojos y la cúpula, en unidades del cuadro (0 = asoman sobre el borde). */
  alzarOjos: number;
  /** Cuánto se desplazan los ojos al mirar (1 = original). */
  alcance: number;
  /** Intensidad del filo rosado donde la cúpula toca el borde (1 = original, 0 = sin filo). */
  borde: number;
  /** Cuadro fijo, sin animación (movimiento reducido). */
  quieto: boolean;
  /** El navegador recuperó la GPU: el motor queda apagado y hay que mostrar el respaldo. */
  alPerder?: () => void;
}

export interface PeekBlob {
  /** Hacia dónde mira, en unidades de mirada (-1 a 1; y crece hacia abajo). null: mira solo. */
  mirar(g: [number, number] | null): void;
  /** Se agacha y vuelve a asomar con rebote. */
  agachar(): void;
  parpadear(): void;
  setRunning(v: boolean): void;
  dispose(): void;
}

/* ── Geometría, medida sobre el cuadro de referencia (958 × 998, y hacia abajo) ── */
const G = {
  stageW: 958,
  stageCx: 479,
  ledgeY: 707.2263,
  gap: 291,
  topRoom: 140,
  ledgeCx: 485,
  ledgeK: 2.791e-4,
  ledgeSoft: 0.6,
  haloDrop: 5.0531,
  haloLedgeK: 1.81e-4,
  haloLedgeSoft: 2.937,
  haloCx: 485.9113,
  haloTop: 294.0528,
  haloA: 321.5422,
  haloR: 24.1414,
  haloArch: 3.664e-4,
  haloBarrel: 15.8132,
  haloSigSide: 12.2682,
  haloSigTop: 8.5797,
  bodyCx: 490.4514,
  bodyCy: 660.8353,
  bodyA: 254.5313,
  bodyB: 235.7081,
  bodySig: 40.1026,
  bodyTop: 480.4994,
  bodyBot: 710.9736,
  bodyV0: 0.388,
  eyeL: [414.9962, 654.3234, 70.9136, 97.7624, -27.1065],
  eyeR: [627.1312, 626.6387, 63.8664, 93.16, 5.9697],
  eyeSoft: 0.65,
  eyeShade: 0.36,
  eyeEdge: 0.12,
  eyeRim: 2.0,
  eyeRimW: 4,
  eyeIn: 0.25,
  eyeCyan: 0.3,
  eyeCyanW: 12,
  eyeLine: 2,
  eyeLineW: 5,
  cyanTurn: -28,
  cyanLight: 0.74,
  rimAmt: 0.8,
  rimA0: 0.12,
  rimA1: 0.25,
  rimA2: 0.45,
  rimY0: 560,
  rimY1: 680,
  rimTurn: 96,
  rimLight: 0.93,
  textCx: 480,
  textBase: 392.5,
  fontRef: 19.5,
  caCx: 485.7538,
  caKx: 0.1082,
  caCy: 586.9862,
  caKy: 0.1056,
  caBand: 0.4414,
  caPow: 2.8055,
  textKy: 0.014,
  textKx: 6.0e-3,
};

const LOOP = 10;

/* Mirada en reposo: pausas y vistazos rápidos, en unidades de mirada. */
const LOOK: [number, number, number][] = [
  [0, 0, 0], [0.55, 0, 0], [0.85, -0.8, 0.08], [2.45, -0.8, 0.08], [2.8, 0.82, -0.2], [4.55, 0.82, -0.2],
  [4.85, 0.3, 0.36], [6.4, 0.3, 0.36], [6.75, -0.45, -0.4], [8.4, -0.45, -0.4], [8.85, 0, 0], [10, 0, 0],
];

const VERT = `attribute vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }`;

const FRAG = `precision highp float;
uniform vec2 uRes;
uniform vec3 uMap;
uniform vec3 uBg;
uniform vec3 uGlow;
uniform vec3 uBody;
uniform vec3 uEye;
uniform vec3 uInk;
uniform vec4 uHalo;
uniform vec4 uHalo2;
uniform vec4 uBodyE;
uniform vec4 uBodyV;
uniform vec4 uLedge;
uniform vec3 uLedgeHalo;
uniform vec2 uEyeLc;
uniform vec4 uEyeLm;
uniform vec2 uEyeRc;
uniform vec4 uEyeRm;
uniform vec4 uEyeShade;
uniform vec4 uEyeFx;
uniform float uEyeIn;
uniform vec3 uCyan;
uniform vec3 uRimCol;
uniform vec4 uRim;
uniform vec2 uRimY;
uniform float uEyeAA;
uniform vec4 uText;
uniform float uTextOn;
uniform sampler2D uTex;
uniform vec2 uCAc;
uniform float uCAp;
uniform vec2 uK;
uniform vec2 uKt;
uniform vec3 uW[16];
uniform float uS[16];
uniform float uN;
uniform float uSeed;

float th(float x) { x = clamp(x, -9.0, 9.0); float e = exp(2.0 * x); return (e - 1.0) / (e + 1.0); }
float soft(float d, float s) { return 0.5 - 0.5 * th(0.85 * d / s); }
float gsoft(float d, float s) {
  float x = d / (s * 1.41421356);
  float x2 = x * x;
  float e = sqrt(1.0 - exp(-x2 * (1.2732395 + 0.147 * x2) / (1.0 + 0.147 * x2)));
  return 0.5 - 0.5 * sign(x) * e;
}
float ledgeY(float x) { float dx = x - uLedge.z; return uLedge.x - uLedge.y * dx * dx; }

float halo(vec2 p) {
  float x = p.x - uHalo.x;
  float top = uHalo.y + uHalo2.y * x * x;
  float yy = (p.y - 560.0) / 180.0;
  float hw = uHalo.z + uHalo2.x * max(0.0, 1.0 - yy * yy);
  float R = uHalo.w;
  vec2 q = vec2(abs(x) - (hw - R), (top + R) - p.y);
  float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - R;
  vec2 n = max(q, 0.0);
  float up = q.y > 0.0 ? (q.x > 0.0 ? n.y * n.y / max(dot(n, n), 1e-6) : 1.0) : 0.0;
  return gsoft(d, mix(uHalo2.z, uHalo2.w, up));
}

float body(vec2 p) {
  vec2 q = (p - uBodyE.xy) / uBodyE.zw;
  float r = max(length(q), 1e-4);
  vec2 g = q / uBodyE.zw / r;
  float d = (r - 1.0) / max(length(g), 1e-6);
  float t = clamp((p.y - uBodyV.y) / (uBodyV.w - uBodyV.y), 0.0, 1.0);
  return gsoft(d, uBodyV.x) * (uBodyV.z + (1.0 - uBodyV.z) * t);
}

float eye(vec2 p, vec2 c, vec4 m, out float sd, out float r, out float v, out float u) {
  vec2 q = p - c;
  vec2 l = vec2(m.x * q.x + m.y * q.y, m.z * q.x + m.w * q.y);
  r = max(length(l), 1e-4);
  vec2 g = vec2(m.x * l.x + m.z * l.y, m.y * l.x + m.w * l.y) / r;
  sd = (r - 1.0) / max(length(g), 1e-6);
  v = l.y;
  u = l.x;
  return soft(sd, uEyeAA);
}

vec3 eyeCol(float r, float v, float u) {
  vec3 tint = mix(uEye, uBody, 0.55);
  float low = smoothstep(-0.4, 0.5, v);
  float k = 0.02 + uEyeShade.x * smoothstep(-0.2, 0.6, v) + uEyeShade.y * smoothstep(0.7, 1.0, r) * low;
  k += uEyeIn * smoothstep(0.25, 1.0, dot(vec2(u, v), vec2(-0.7071, 0.7071)));
  return mix(uEye, tint, clamp(k, 0.0, 1.0));
}

vec3 haloLayer(vec2 p) {
  float hx = p.x - uLedge.z;
  float h = halo(p) * soft(p.y - (uLedge.x + uLedgeHalo.x - uLedgeHalo.z * hx * hx), uLedgeHalo.y);
  return mix(uBg, uGlow, h);
}

vec3 scene(vec2 p, vec2 pt, vec3 base) {
  vec3 col = base;
  float ly = ledgeY(p.x);
  float cb = soft(p.y - ly, uLedge.w);
  float ba = body(p) * cb;
  col = mix(col, uBody, ba);
  float sdL; float rL; float vL; float uL;
  float sdR; float rR; float vR; float uR;
  float aL = eye(p, uEyeLc, uEyeLm, sdL, rL, vL, uL) * cb;
  float aR = eye(p, uEyeRc, uEyeRm, sdR, rR, vR, uR) * cb;
  float kL = abs(uEyeLc.x - uCAc.x) / 200.0;
  float kR = abs(uEyeRc.x - uCAc.x) / 200.0;
  float oL = smoothstep(-10.0, 30.0, (p.x - uEyeLc.x) * sign(uEyeLc.x - uCAc.x)) * cb * (1.0 - aL);
  float oR = smoothstep(-10.0, 30.0, (p.x - uEyeRc.x) * sign(uEyeRc.x - uCAc.x)) * cb * (1.0 - aR);
  float rim = uEyeShade.z * cb * (exp(-max(sdL, 0.0) / uEyeShade.w) * (1.0 - aL) * smoothstep(-1.1, 0.1, vL) * (1.0 - 0.6 * oL) + exp(-max(sdR, 0.0) / uEyeShade.w) * (1.0 - aR) * smoothstep(-1.1, 0.1, vR) * (1.0 - 0.6 * oR));
  col = mix(col, col * mix(vec3(1.0), uBody, 0.25) * 0.92, clamp(rim, 0.0, 1.0));
  float wL = uEyeFx.y * kL;
  float wR = uEyeFx.y * kR;
  float lnL = (sdL - 4.0 - wL * 1.6) / uEyeFx.w;
  float lnR = (sdR - 4.0 - wR * 1.6) / uEyeFx.w;
  col = mix(col, col * 0.86, clamp(uEyeFx.z * (oL * exp(-lnL * lnL) * smoothstep(-0.9, 0.2, vL) + oR * exp(-lnR * lnR) * smoothstep(-0.9, 0.2, vR)), 0.0, 1.0));
  col = mix(col, uCyan, clamp(uEyeFx.x * (oL * exp(-max(sdL, 0.0) / max(wL, 0.5)) + oR * exp(-max(sdR, 0.0) / max(wR, 0.5))), 0.0, 1.0));
  col = mix(col, eyeCol(rL, vL, uL), aL);
  col = mix(col, eyeCol(rR, vR, uR), aR);
  if (uTextOn > 0.5) {
    vec2 t = (pt - uText.xy) / uText.zw;
    if (t.x > 0.0 && t.x < 1.0 && t.y > 0.0 && t.y < 1.0) col = mix(col, uInk, texture2D(uTex, t).a);
  }
  return col;
}

float hash(vec2 p) { p = fract(p * vec2(443.897, 441.423)); p += dot(p, p.yx + 19.19); return fract((p.x + p.y) * p.x); }

void main() {
  vec2 px = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
  vec2 p = uMap.yz + px * uMap.x;
  vec3 acc = vec3(0.0);
  vec3 base = haloLayer(p);
  vec2 d = p - uCAc;
  vec2 bend = d * pow(min(length(d), 380.0) / 200.0 + 1e-6, uCAp - 1.0);
  for (int i = 0; i < 16; i++) {
    if (float(i) >= uN) break;
    vec2 pb = p - uS[i] * uK * bend;
    vec2 pt = p - uS[i] * uKt * bend;
    acc += uW[i] * scene(pb, pt, base);
  }
  float ba = body(p) * soft(p.y - ledgeY(p.x), uLedge.w);
  float band = smoothstep(uRim.y, uRim.z, ba) * (1.0 - smoothstep(uRim.z, uRim.w, ba));
  acc = mix(acc, uRimCol, uRim.x * band * smoothstep(uRimY.x, uRimY.y, p.y));
  float n = hash(gl_FragCoord.xy + uSeed) + hash(gl_FragCoord.yx * 1.37 + uSeed + 7.1) - 1.0;
  gl_FragColor = vec4(clamp(acc + n / 255.0, 0.0, 1.0), 1.0);
}`;

type RGB = [number, number, number];

function parseColor(c: string, fallback: RGB): RGB {
  const ctx = document.createElement("canvas").getContext("2d");
  if (!ctx) return fallback;
  ctx.fillStyle = "#000000";
  ctx.fillStyle = c;
  const v = String(ctx.fillStyle);
  if (v[0] === "#" && v.length >= 7) return [parseInt(v.slice(1, 3), 16) / 255, parseInt(v.slice(3, 5), 16) / 255, parseInt(v.slice(5, 7), 16) / 255];
  const m = v.match(/[\d.]+/g);
  return m && m.length >= 3 ? [+m[0] / 255, +m[1] / 255, +m[2] / 255] : fallback;
}

/* Un color derivado del cuerpo: su tono girado, saturado, a cierta luminosidad. */
function turnHue(c: RGB, turn: number, light: number): RGB {
  const mx = Math.max(...c), mn = Math.min(...c), d = mx - mn;
  let h = 0;
  if (d > 1e-6) {
    if (mx === c[0]) h = ((c[1] - c[2]) / d + 6) % 6;
    else if (mx === c[1]) h = (c[2] - c[0]) / d + 2;
    else h = (c[0] - c[1]) / d + 4;
  }
  h = (((h * 60 + turn) % 360) + 360) % 360;
  const a = Math.min(light, 1 - light);
  const f = (n: number) => {
    const k = (n + h / 30) % 12;
    return light - a * Math.max(-1, Math.min(k - 3, 9 - k, 1));
  };
  return [f(0), f(8), f(4)];
}

const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));
const smoother = (x: number) => {
  const t = clamp(x, 0, 1);
  return t * t * t * (t * (t * 6 - 15) + 10);
};
const wrap = (t: number) => ((t % LOOP) + LOOP) % LOOP;

function lookPath(t: number): [number, number] {
  const u = wrap(t);
  for (let i = 1; i < LOOK.length; i++) {
    const a = LOOK[i - 1], b = LOOK[i];
    if (u <= b[0]) {
      const k = smoother((u - a[0]) / Math.max(1e-6, b[0] - a[0]));
      return [a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
    }
  }
  return [0, 0];
}

/* Un parpadeo: cierra rápido, sostiene, abre más lento. 0 abierto, 1 cerrado. */
function blinkShape(x: number) {
  if (x < 0 || x > 0.27) return 0;
  if (x < 0.075) return (x / 0.075) ** 2;
  if (x < 0.105) return 1;
  return 1 - smoother((x - 0.105) / 0.165);
}

/* Agacharse: baja rápido, un instante, y vuelve con rebote. */
function duckShape(x: number) {
  if (x < 0) return 0;
  if (x < 0.13) return 1 - (1 - x / 0.13) ** 3;
  if (x < 0.2) return 1;
  const y = x - 0.2;
  if (y > 2.5) return 0;
  return Math.exp(-5.2 * y) * Math.cos(8.4 * y);
}

function spectral(n: number, band: number) {
  const S: number[] = [], W: number[] = [], sum = [0, 0, 0];
  const bump = (t: number, c: number) => Math.max(0, 1 - ((t - c) / band) ** 2) ** 2;
  for (let i = 0; i < n; i++) {
    const t = n === 1 ? 0.5 : (i + 0.5) / n;
    S.push(n === 1 ? 0 : 2 * t - 1);
    const w = n === 1 ? [1, 1, 1] : [bump(t, 0.12), bump(t, 0.5), bump(t, 0.88)];
    W.push(...w);
    sum[0] += w[0]; sum[1] += w[1]; sum[2] += w[2];
  }
  for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) W[i * 3 + c] /= sum[c];
  while (S.length < 16) { S.push(0); W.push(0, 0, 0); }
  return { S, W };
}

function layoutFor(W: number, H: number, floor: number, zoom: number) {
  const yBottom = G.ledgeY + G.gap * clamp(floor, 0, 3);
  const s = Math.max(0.05, Math.min(W / G.stageW, H / Math.max(200, yBottom - G.topRoom))) * zoom;
  return { s, yBottom };
}

/* El rótulo a resolución de pantalla: tinta blanca sobre transparente, como máscara. */
function drawWordmark(text: string, font: string, cssPx: number, dpr: number) {
  const cv = document.createElement("canvas");
  const ctx = cv.getContext("2d");
  if (!ctx) return null;
  const fp = cssPx * dpr;
  const f = `800 ${fp}px ${font}`;
  ctx.font = f;
  const tw = ctx.measureText(text).width;
  const pad = Math.ceil(fp * 0.5);
  const base = pad + Math.ceil(fp * 1.05);
  cv.width = Math.max(2, Math.ceil(tw + pad * 2));
  cv.height = Math.max(2, Math.ceil(base + fp * 0.35 + pad));
  ctx.font = f;
  ctx.fillStyle = "#ffffff";
  ctx.textBaseline = "alphabetic";
  ctx.fillText(text, pad, base);
  return { canvas: cv, base };
}

interface Motion { gx: number; gy: number; vx: number; vy: number; blink: number; duck: number; breath: number }

function springStep(m: Motion, tx: number, ty: number, dt: number, omega: number, zeta: number) {
  m.vx += (omega * omega * (tx - m.gx) - 2 * zeta * omega * m.vx) * dt;
  m.vy += (omega * omega * (ty - m.gy) - 2 * zeta * omega * m.vy) * dt;
  m.gx += m.vx * dt;
  m.gy += m.vy * dt;
}

const springFor = (energy: number) => ({ omega: 10 + 8 * energy, zeta: 0.66 - 0.14 * energy });

const UNIFORMS = ["uRes", "uMap", "uBg", "uGlow", "uBody", "uEye", "uInk", "uHalo", "uHalo2", "uBodyE", "uBodyV", "uLedge", "uLedgeHalo", "uEyeLc", "uEyeLm", "uEyeRc", "uEyeRm", "uEyeShade", "uEyeFx", "uEyeIn", "uCyan", "uRimCol", "uRim", "uRimY", "uEyeAA", "uText", "uTextOn", "uTex", "uCAc", "uCAp", "uK", "uKt", "uW", "uS", "uN", "uSeed"] as const;

/** Monta el personaje en el canvas (que se dimensiona por CSS). null si no hay WebGL. */
export function crearPeekBlob(canvas: HTMLCanvasElement, o: OpcionesPeekBlob): PeekBlob | null {
  const gl = canvas.getContext("webgl", { antialias: false, alpha: false, premultipliedAlpha: false, powerPreference: "high-performance" });
  if (!gl) return null;
  const sh = (type: number, src: string) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null;
  };
  const vs = sh(gl.VERTEX_SHADER, VERT), fs = sh(gl.FRAGMENT_SHADER, FRAG);
  if (!vs || !fs) return null;
  const prog = gl.createProgram()!;
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.bindAttribLocation(prog, 0, "aPos");
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const U = Object.fromEntries(UNIFORMS.map((n) => [n, gl.getUniformLocation(prog, n)])) as Record<(typeof UNIFORMS)[number], WebGLUniformLocation | null>;
  const tex = gl.createTexture();
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
  gl.uniform1i(U.uTex, 0);

  /* Colores fijos: se leen una vez. */
  const bg = parseColor(o.background, [0.05, 0.03, 0.06]);
  const glow = parseColor(o.glow, [1, 1, 1]);
  const bodyC = parseColor(o.color, [0.49, 0.23, 0.93]);
  const eyeC = parseColor(o.eyeColor, [1, 1, 1]);
  const ink = parseColor(o.textColor, [1, 1, 1]);
  const cyan = turnHue(bodyC, G.cyanTurn, G.cyanLight);
  const rimCol = turnHue(bodyC, G.rimTurn, G.rimLight);
  const e = clamp(o.energy, 0, 1);
  const ab = clamp(o.aberration, 0, 2);

  let W = 1, H = 1, dpr = 1, quality = 1, slow = 0;
  let lay = layoutFor(1, 1, o.floor, o.zoom);
  let text = { x0: 0, y0: 0, w: 1, h: 1, on: false };
  let raf = 0, running = false, disposed = false;
  const t0 = performance.now();
  let lastT = 0;
  const live: Motion = { gx: 0, gy: 0, vx: 0, vy: 0, blink: 0, duck: 0, breath: 0 };
  let objetivo: [number, number] | null = null;
  let nextBlink = 2.2 + Math.random() * 2.5, blinkAt = -10, doubleAt = -10, duckAt = -10;

  const buildText = () => {
    if (!o.wordmark) { text = { ...text, on: false }; return; }
    const fontPx = Math.max(9, G.fontRef * lay.s);
    const d = drawWordmark(o.wordmark, o.font, fontPx, dpr);
    if (!d) return;
    const k = 1 / (dpr * lay.s);
    const w = d.canvas.width * k, h = d.canvas.height * k;
    text = { x0: G.textCx - w / 2, y0: G.textBase - d.base * k, w, h, on: true };
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, d.canvas);
  };

  const resize = () => {
    const r = canvas.getBoundingClientRect();
    W = Math.max(1, r.width);
    H = Math.max(1, r.height);
    dpr = Math.min(2, window.devicePixelRatio || 1) * quality;
    canvas.width = Math.max(1, Math.round(W * dpr));
    canvas.height = Math.max(1, Math.round(H * dpr));
    lay = layoutFor(W, H, o.floor, o.zoom);
    buildText();
  };

  const draw = (m: Motion, seconds: number) => {
    const s = lay.s, gx = m.gx, gy = m.gy, br = m.breath, dk = m.duck;
    const alza = o.alzarOjos, al = o.alcance;
    const bodyCx = G.bodyCx + gx * 9 * al;
    const bodyCy = G.bodyCy - alza * 0.6 + gy * 4 + dk * 64;
    const bodyB = G.bodyB * (1 + 0.016 * br);
    const bodyTop = G.bodyTop - alza * 0.6 - 3 * br + dk * 64;
    const haloCx = G.haloCx + gx * 3;
    const haloTop = G.haloTop - 1.2 * br + dk * 12;
    /* Los ojos se estiran con la velocidad de la mirada. */
    const vx = m.vx * 30, vy = m.vy * 20, sp = Math.hypot(vx, vy);
    const st = Math.min(0.16, (sp / 900) * (0.7 + 0.6 * e));
    const dx = sp > 1e-3 ? vx / sp : 1, dy = sp > 1e-3 ? vy / sp : 0;
    const open = Math.max(0.045, (1 - 0.955 * m.blink) * (1 - 0.32 * Math.max(0, dk)));
    const midX = (G.eyeL[0] + G.eyeR[0]) / 2;
    const eyeMat = (E: number[], side: number) => {
      const t = ((E[4] + gx * 6) * Math.PI) / 180, c = Math.cos(t), sn = Math.sin(t);
      const ax = E[2] * (1 - 0.1 * Math.max(0, side * gx));
      const ay = E[3] * (1 - 0.03 * gy);
      const pivot = 0.42 * ay;
      const cx = midX + (E[0] - midX) * (1 - 0.07 * Math.abs(gx)) + gx * 30 * al;
      const cy = E[1] - alza + gy * 20 * al - 1.6 * br + dk * 66 + pivot * (1 - open);
      const i1 = 1 / (1 + st) - 1, i2 = 1 + st - 1;
      const nx = -dy, ny = dx;
      const s00 = 1 + i1 * dx * dx + i2 * nx * nx;
      const s01 = i1 * dx * dy + i2 * nx * ny;
      const s11 = 1 + i1 * dy * dy + i2 * ny * ny;
      const b10 = s01 / open, b11 = s11 / open;
      return [cx, cy, (c * s00 + sn * b10) / ax, (c * s01 + sn * b11) / ax, (-sn * s00 + c * b10) / ay, (-sn * s01 + c * b11) / ay];
    };
    const L = eyeMat(G.eyeL, -1), R = eyeMat(G.eyeR, 1);
    const k = 1 / (s * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(U.uRes, canvas.width, canvas.height);
    gl.uniform3f(U.uMap, k, G.stageCx - W / 2 / s, lay.yBottom - H / s);
    gl.uniform3fv(U.uBg, bg);
    gl.uniform3fv(U.uGlow, glow);
    gl.uniform3fv(U.uBody, bodyC);
    gl.uniform3fv(U.uEye, eyeC);
    gl.uniform3fv(U.uInk, ink);
    gl.uniform4f(U.uHalo, haloCx, haloTop, G.haloA, G.haloR);
    gl.uniform4f(U.uHalo2, G.haloBarrel, G.haloArch, G.haloSigSide, G.haloSigTop);
    gl.uniform4f(U.uBodyE, bodyCx, bodyCy, G.bodyA, bodyB);
    gl.uniform4f(U.uBodyV, G.bodySig, bodyTop, G.bodyV0, G.bodyBot + dk * 64);
    gl.uniform4f(U.uLedge, G.ledgeY, G.ledgeK, G.ledgeCx, Math.max(G.ledgeSoft, 0.6 * k));
    gl.uniform3f(U.uLedgeHalo, G.haloDrop, G.haloLedgeSoft, G.haloLedgeK);
    gl.uniform2f(U.uEyeLc, L[0], L[1]);
    gl.uniform4f(U.uEyeLm, L[2], L[3], L[4], L[5]);
    gl.uniform2f(U.uEyeRc, R[0], R[1]);
    gl.uniform4f(U.uEyeRm, R[2], R[3], R[4], R[5]);
    gl.uniform4f(U.uEyeShade, G.eyeShade, G.eyeEdge, G.eyeRim, G.eyeRimW);
    gl.uniform4f(U.uEyeFx, G.eyeCyan, G.eyeCyanW, G.eyeLine, G.eyeLineW);
    gl.uniform1f(U.uEyeIn, G.eyeIn);
    gl.uniform3fv(U.uCyan, cyan);
    gl.uniform3fv(U.uRimCol, rimCol);
    gl.uniform4f(U.uRim, G.rimAmt * o.borde, G.rimA0, G.rimA1, G.rimA2);
    gl.uniform2f(U.uRimY, G.rimY0, G.rimY1);
    gl.uniform1f(U.uEyeAA, Math.max(G.eyeSoft, 0.55 * k));
    gl.uniform4f(U.uText, text.x0, text.y0, text.w, text.h);
    gl.uniform1f(U.uTextOn, text.on ? 1 : 0);
    const n = ab <= 0.001 ? 1 : 12;
    const sp2 = spectral(n, G.caBand);
    gl.uniform2f(U.uCAc, G.caCx, G.caCy);
    gl.uniform1f(U.uCAp, G.caPow);
    gl.uniform2f(U.uK, G.caKx * ab, G.caKy * ab);
    gl.uniform2f(U.uKt, G.textKx * ab, G.textKy * ab);
    gl.uniform3fv(U.uW, sp2.W);
    gl.uniform1fv(U.uS, sp2.S);
    gl.uniform1f(U.uN, n);
    gl.uniform1f(U.uSeed, (seconds * 60) % 97);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  const frame = (now: number) => {
    raf = 0;
    if (disposed || !running) return;
    const tSec = (now - t0) / 1000;
    const rawDt = tSec - lastT;
    /* Si los cuadros tardan, menos píxeles: el brillo es suave y no se nota. */
    if (rawDt > 0.024 && rawDt < 0.2) slow++;
    else if (rawDt <= 0.02) slow = Math.max(0, slow - 1);
    if (slow > 45 && quality > 0.55) { quality *= 0.8; slow = 0; resize(); }
    const dt = Math.min(0.05, Math.max(0, rawDt));
    lastT = tSec;
    const amp = 0.7 + 0.6 * e;
    const lp = lookPath(tSec);
    const target = objetivo ?? [lp[0] * amp, lp[1] * amp];
    const { omega, zeta } = springFor(e);
    const steps = Math.max(1, Math.ceil(dt * 240));
    for (let i = 0; i < steps; i++) springStep(live, target[0], target[1], dt / steps, omega, zeta);
    if (tSec >= nextBlink) {
      blinkAt = tSec;
      doubleAt = Math.random() < 0.18 ? tSec + 0.27 : -10;
      nextBlink = tSec + (1.8 + Math.random() * 3.6) * (1.25 - 0.5 * e);
    }
    live.blink = Math.max(blinkShape(tSec - blinkAt), blinkShape(tSec - doubleAt));
    live.duck = duckShape(tSec - duckAt);
    live.breath = Math.sin((2 * Math.PI * tSec) / 5) * (0.5 + e);
    draw(live, tSec);
    raf = requestAnimationFrame(frame);
  };

  const ro = new ResizeObserver(() => {
    resize();
    if (o.quieto || !running) draw(live, 0);
  });
  ro.observe(canvas);
  document.fonts?.ready.then(() => { if (!disposed) { buildText(); if (o.quieto) draw(live, 0); } });
  /* Sin contexto no hay nada que dibujar: se apaga y quien lo usa muestra lo de abajo. */
  const onLost = () => {
    disposed = true;
    if (raf) cancelAnimationFrame(raf);
    ro.disconnect();
    o.alPerder?.();
  };
  canvas.addEventListener("webglcontextlost", onLost);
  resize();
  draw(live, 0);

  return {
    mirar(g) { objetivo = g; },
    agachar() { duckAt = (performance.now() - t0) / 1000; },
    parpadear() { const t = (performance.now() - t0) / 1000; if (t - blinkAt > 0.4) blinkAt = t; },
    setRunning(v) {
      if (o.quieto) return;
      running = v;
      if (v && !raf && !disposed) { lastT = (performance.now() - t0) / 1000; raf = requestAnimationFrame(frame); }
    },
    dispose() {
      disposed = true;
      if (raf) cancelAnimationFrame(raf);
      ro.disconnect();
      canvas.removeEventListener("webglcontextlost", onLost);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}
