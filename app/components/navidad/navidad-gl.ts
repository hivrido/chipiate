/**
 * La animación de Navidad: un cometa teje un árbol de luces, se enciende la
 * estrella, el árbol estalla y queda nevando.
 *
 * Son puntos de luz sin geometría ni texturas: cada uno calcula su lugar en el
 * vertex shader a partir de su número y del reloj, así que JavaScript solo
 * manda la hora. El lienzo es transparente y suma luz sobre lo que haya
 * debajo: primero el telón nocturno, después la página.
 */

import { createContext, createProgram, uniforms } from "../immersive/gl";
import { Governor, type Tier } from "../immersive/quality";

/* El guion, en segundos. */
const TEJE = 0.7;
const TEJIDO = 2.3;
const ESTRELLA = TEJE + TEJIDO;
const ESTALLA = 6.3;
/** Cuánto dura el estallido, hasta que solo queda la nieve. */
const ESTALLIDO = 2.4;

const VUELTAS = 5;
const ALTO = 1.55;
const BASE = -0.72;
const LEJOS = 3.4;
const CABECEO = 0.2;

const LUCES = { 1: 4200, 2: 9500 };
const COPOS = { 1: 90, 2: 170 };

const VS_LUCES = `#version 300 es
precision highp float;
uniform float uT, uE, uGiro, uPx, uAspecto, uEscala, uSube;
out vec3 vC;
out float vA;

uint pcg(uint v){ uint s = v * 747796405u + 2891336453u; uint w = ((s >> ((s >> 28u) + 4u)) ^ s) * 277803737u; return (w >> 22u) ^ w; }
float az(uint k){ return float(pcg(uint(gl_VertexID) * 8u + k)) / 4294967295.0; }
const float PI2 = 6.2831853;

void main(){
  float tipo = az(0u), a = az(1u), b = az(2u), c = az(3u), d = az(4u);
  vec3 violeta = vec3(0.486, 0.227, 0.929), magenta = vec3(1.0, 0.106, 0.553), oro = vec3(1.0, 0.76, 0.32);
  float y, rad, ang, tam, brillo = 1.0, nace;
  vec3 col;

  if (tipo < 0.62) {            // las ramas: seis pisos, más ralas arriba
    y = 1.0 - sqrt(1.0 - a);
    float piso = fract(y * 6.0);
    rad = (1.0 - y) * 0.68 * (1.0 - 0.42 * piso) * sqrt(mix(0.35, 1.0, b));
    ang = c * PI2;
    col = mix(violeta, magenta, clamp(y * 0.75 + (b - 0.4) * 0.8, 0.0, 1.0));
    tam = mix(0.010, 0.021, d);
    brillo = 0.62;
  } else if (tipo < 0.86) {     // la guirnalda dorada que deja el cometa
    y = a;
    rad = (1.0 - y) * 0.68 + 0.02 + (b - 0.5) * 0.03;
    ang = y * ${VUELTAS}.0 * PI2 + (c - 0.5) * 0.12;
    col = mix(oro, vec3(1.0, 0.95, 0.82), d * 0.6);
    tam = mix(0.011, 0.024, d * d);
  } else if (tipo < 0.885) {    // las esferas
    y = 1.0 - sqrt(1.0 - a * 0.94);
    rad = (1.0 - y) * 0.68;
    ang = c * PI2;
    col = d < 0.4 ? oro : d < 0.75 ? magenta : vec3(0.86, 0.78, 1.0);
    tam = mix(0.05, 0.08, b);
    brillo = 0.95;
  } else {                      // el remolino de luz a los pies
    y = 0.0;
    rad = 0.35 + 1.5 * sqrt(a);
    ang = b * PI2 + rad * 2.6 + uT * 0.35 / rad;
    col = mix(violeta, d < 0.25 ? oro : magenta, d);
    tam = mix(0.007, 0.017, c);
    brillo = 0.6;
  }

  /* Cada luz sale del cometa cuando pasa por su altura y se enrosca hasta su
     lugar; las del piso se abren cuando se enciende la estrella. */
  bool piso = tipo >= 0.885;
  nace = piso ? ${ESTRELLA.toFixed(2)} + rad * 0.35 : ${TEJE.toFixed(2)} + ${TEJIDO.toFixed(2)} * y + d * 0.22;
  float k = clamp((uT - nace) / (piso ? 0.9 : 1.0), 0.0, 1.0);
  float e = 1.0 - pow(1.0 - k, 3.0);
  if (piso) rad *= mix(0.2, 1.0, e);
  else {
    float cabeza = y * ${VUELTAS}.0 * PI2;
    float giro = mod(ang - cabeza + PI2 * 0.5, PI2) - PI2 * 0.5;
    ang = cabeza + giro * e;
    rad = mix((1.0 - y) * 0.68 + 0.1, rad, e) + sin(k * 3.1416) * 0.16 * b;
  }
  ang += uGiro;
  vec3 p = vec3(rad * cos(ang), ${BASE} + y * ${ALTO} + (piso ? sin(rad * 5.0 - uT * 2.0) * 0.015 : 0.0), rad * sin(ang));

  float titila = 0.62 + 0.38 * sin(uT * mix(2.0, 7.0, d) + a * 40.0);
  float luz = brillo * titila * smoothstep(0.0, 0.12, k) * (1.0 + 2.2 * (1.0 - k));
  /* El destello que recorre el árbol cuando prende la estrella */
  float ola = (uT - ${ESTRELLA.toFixed(2)}) * 1.9;
  luz *= 1.0 + 2.4 * exp(-pow((1.0 - y - ola) * 5.0, 2.0)) * step(0.0, ola);

  if (uE > 0.0) {
    vec3 hacia = normalize(vec3(p.x, p.y - 0.1, p.z) + (vec3(b, c, d) - 0.5) * 0.9);
    p += hacia * (0.7 + 2.3 * d) * (1.0 - exp(-uE * 2.4));
    p.y -= 0.24 * uE * uE;
    luz *= (1.0 + 1.6 * exp(-uE * 6.0)) * exp(-uE * 1.5) * smoothstep(${ESTALLIDO.toFixed(1)}, 1.3, uE);
  }

  float cb = cos(${CABECEO}), sb = sin(${CABECEO});
  p.yz = vec2(p.y * cb - p.z * sb, p.y * sb + p.z * cb);
  float z = ${LEJOS} - p.z;
  if (k <= 0.0 || z < 0.25) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); gl_PointSize = 0.0; vA = 0.0; vC = vec3(0.0); return; }
  float f = 2.45 * uEscala;
  gl_Position = vec4(p.x * f / z / uAspecto, p.y * f / z + uSube, 0.0, 1.0);
  gl_PointSize = clamp(tam * f / z * uPx * 1.9, 1.5, 90.0);
  vC = col;
  vA = luz * clamp(1.5 - (z - 2.6) * 0.42, 0.45, 1.3);
}`;

const FS_LUCES = `#version 300 es
precision mediump float;
in vec3 vC;
in float vA;
out vec4 o;
void main(){
  float r = length(gl_PointCoord - 0.5) * 2.0;
  float halo = exp(-r * r * 5.0) * smoothstep(1.0, 0.7, r);
  float centro = exp(-r * r * 34.0);
  /* Alfa 0 con color premultiplicado: suma luz sobre lo que hay debajo. */
  o = vec4((vC * halo * 0.75 + mix(vC, vec3(1.0), 0.6) * centro) * vA, 0.0);
}`;

const VS_NIEVE = `#version 300 es
precision highp float;
uniform float uT, uPx, uAspecto, uNieve;
out vec3 vC;
out float vA;
uint pcg(uint v){ uint s = v * 747796405u + 2891336453u; uint w = ((s >> ((s >> 28u) + 4u)) ^ s) * 277803737u; return (w >> 22u) ^ w; }
float az(uint k){ return float(pcg(uint(gl_VertexID) * 8u + k + 90001u)) / 4294967295.0; }
void main(){
  float a = az(0u), b = az(1u), c = az(2u), d = az(3u);
  float cerca = c * c;
  float x = fract(a + uT * 0.006 * (0.4 + cerca) + sin(uT * mix(0.3, 0.8, d) + b * 30.0) * 0.012);
  float y = fract(b + uT * mix(0.022, 0.075, cerca));
  gl_Position = vec4(x * 2.1 - 1.05, 1.08 - y * 2.16, 0.0, 1.0);
  gl_PointSize = mix(0.0035, 0.013, cerca) * uPx;
  vC = mix(vec3(0.82, 0.74, 1.0), vec3(1.0), d);
  vA = mix(0.28, 0.62, cerca) * uNieve * smoothstep(1.0, 0.86, y);
}`;

/* El cometa y la estrella: un destello de cuatro puntas y, al encenderse, un
   anillo de luz que se abre. */
const VS_BRILLO = `#version 300 es
uniform vec2 uC, uS;
out vec2 vP;
void main(){
  vP = vec2(float(gl_VertexID & 1), float(gl_VertexID >> 1)) * 2.0 - 1.0;
  gl_Position = vec4(uC + vP * uS, 0.0, 1.0);
}`;
const FS_BRILLO = `#version 300 es
precision highp float;
in vec2 vP;
uniform float uA, uOnda, uGira;
out vec4 o;
void main(){
  float r = length(vP);
  vec2 q = abs(vP);
  float cs = cos(0.7854 + uGira), sn = sin(0.7854 + uGira);
  vec2 g = abs(mat2(cs, sn, -sn, cs) * vP);
  float punta = exp(-q.x * 70.0 - q.y * 5.5) + exp(-q.y * 70.0 - q.x * 5.5);
  punta += 0.45 * (exp(-g.x * 90.0 - g.y * 11.0) + exp(-g.y * 90.0 - g.x * 11.0));
  float nucleo = exp(-r * r * 420.0) * 1.6 + exp(-r * 13.0) * 0.55;
  float anillo = uOnda > 0.0 ? exp(-pow((r - uOnda) * 26.0, 2.0)) * (1.0 - uOnda) * 0.8 : 0.0;
  float borde = smoothstep(1.0, 0.6, r);
  vec3 c = vec3(1.0, 0.8, 0.42) * (punta + exp(-r * 13.0) * 0.55) + vec3(1.0, 0.97, 0.88) * nucleo + vec3(1.0, 0.3, 0.68) * anillo;
  o = vec4(c * borde * uA, 0.0);
}`;

export type EscenaNavidad = {
  /** Larga la función completa. Sin esto, la escena es solo la nieve. */
  empezar(): void;
  /** Adelanta el estallido: quien visita quiere seguir. */
  saltar(): void;
  setRunning(on: boolean): void;
  dispose(): void;
};

type Opciones = {
  tier: Exclude<Tier, 0>;
  onEstrella: () => void;
  onEstallido: () => void;
  onFin: () => void;
  /** No da el equipo o se perdió la placa: hay que retirar todo. */
  onFalla: () => void;
};

const suave = (x: number) => { const c = Math.max(0, Math.min(1, x)); return c * c * (3 - 2 * c); };

export async function createNavidad(canvas: HTMLCanvasElement, opts: Opciones): Promise<EscenaNavidad | null> {
  const gl = createContext(canvas);
  if (!gl) return null;
  const [pl, pn, pb] = await Promise.all([
    createProgram(gl, VS_LUCES, FS_LUCES),
    createProgram(gl, VS_NIEVE, FS_LUCES),
    createProgram(gl, VS_BRILLO, FS_BRILLO),
  ]);
  if (!pl || !pn || !pb) return null;
  const ul = uniforms(gl, pl, ["uT", "uE", "uGiro", "uPx", "uAspecto", "uEscala", "uSube"] as const);
  const un = uniforms(gl, pn, ["uT", "uPx", "uAspecto", "uNieve"] as const);
  const ub = uniforms(gl, pb, ["uC", "uS", "uA", "uOnda", "uGira"] as const);
  gl.bindVertexArray(gl.createVertexArray());
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE);
  gl.clearColor(0, 0, 0, 0);

  let luces = LUCES[opts.tier];
  let nitidez = opts.tier === 2 ? 1.5 : 1.25;
  let aspecto = 1, escala = 1, sube = 0.2;
  let funcion = false;
  let t = 0;          // reloj de la función
  let e = 0;          // segundos desde el estallido
  let reloj = 40;     // reloj de la nieve: arranca ya repartida
  let nieve = 0;
  let prendida = false;

  const size = () => {
    const cw = canvas.clientWidth, ch = canvas.clientHeight;
    if (!cw || !ch) return;
    const k = Math.min(devicePixelRatio || 1, funcion ? nitidez : 1);
    canvas.width = Math.round(cw * k);
    canvas.height = Math.round(ch * k);
    gl.viewport(0, 0, canvas.width, canvas.height);
    aspecto = cw / ch;
    escala = Math.min(0.92, aspecto * 1.28);
    sube = 0.2;
  };

  /* La misma cámara que el vertex shader, para ubicar el cometa y la estrella. */
  const proyectar = (x: number, y: number, z: number): [number, number] => {
    const cb = Math.cos(CABECEO), sb = Math.sin(CABECEO);
    const yy = y * cb - z * sb, d = LEJOS - (y * sb + z * cb);
    const f = (2.45 * escala) / d;
    return [(x * f) / aspecto, yy * f + sube];
  };

  const brillo = ([x, y]: [number, number], tam: number, a: number, onda = 0) => {
    gl.uniform2f(ub.uC, x, y);
    gl.uniform2f(ub.uS, tam / aspecto, tam);
    gl.uniform1f(ub.uA, a);
    gl.uniform1f(ub.uOnda, onda);
    gl.uniform1f(ub.uGira, 0.12 * Math.sin(t * 1.7));
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };

  const pintar = () => {
    gl.clear(gl.COLOR_BUFFER_BIT);
    if (nieve > 0) {
      gl.useProgram(pn);
      gl.uniform1f(un.uT, reloj);
      gl.uniform1f(un.uPx, canvas.height);
      gl.uniform1f(un.uNieve, nieve);
      gl.drawArrays(gl.POINTS, 0, COPOS[opts.tier]);
    }
    if (!funcion) return;
    const giro = t * 0.55;
    gl.useProgram(pl);
    gl.uniform1f(ul.uT, t);
    gl.uniform1f(ul.uE, e);
    gl.uniform1f(ul.uGiro, giro);
    gl.uniform1f(ul.uPx, canvas.height * 0.5);
    gl.uniform1f(ul.uAspecto, aspecto);
    gl.uniform1f(ul.uEscala, escala);
    gl.uniform1f(ul.uSube, sube);
    gl.drawArrays(gl.POINTS, 0, luces);

    gl.useProgram(pb);
    const punta = proyectar(0, BASE + ALTO + 0.05, 0);
    if (t < ESTRELLA + 0.05 && e === 0) {
      /* El cometa: entra desde abajo a la izquierda y sube en espiral. */
      const h = Math.max(0, (t - TEJE) / TEJIDO);
      const ang = h * VUELTAS * Math.PI * 2 + giro;
      const r = (1 - Math.min(1, h)) * 0.68 + 0.1 * (1 - h);
      const lugar: [number, number, number] = [r * Math.cos(ang), BASE + h * (ALTO + 0.05), r * Math.sin(ang)];
      const ent = suave(t / TEJE);
      const x0 = -2.6 * Math.max(1, aspecto), y0 = -0.2;
      brillo(proyectar(x0 + (lugar[0] - x0) * ent, y0 + (lugar[1] - y0) * ent + Math.sin(ent * Math.PI) * 0.35, lugar[2] * ent), 0.42 * Math.max(0.6, escala), 1);
    } else if (e === 0) {
      const s = t - ESTRELLA;
      const pop = 1 + 1.5 * Math.exp(-s * 3.2) + 0.06 * Math.sin(t * 4);
      brillo(punta, 0.62 * Math.max(0.55, escala) * pop, 1);
      if (s < 1.3) brillo(punta, 2.6, (1 - s / 1.3) * 0.9, 0.05 + 0.95 * (1 - Math.pow(1 - s / 1.3, 2)));
    } else if (e < 1) {
      brillo(proyectar(0, 0, 0), 1.6 + e * 3, Math.pow(1 - e, 3) * 1.5, 0.05 + 0.9 * e);
    }
  };

  const governor = new Governor(1);
  let raf = 0, corre = false, rota = false, last = 0;

  const terminar = () => {
    funcion = false;
    size();
    opts.onFin();
  };

  const frame = (now: number) => {
    raf = requestAnimationFrame(frame);
    /* La función va a todo lo que dé la pantalla; la nieve sola, a 30. */
    if (!funcion && now - last < 1000 / 30 - 2) return;
    const ms = last ? now - last : 16;
    last = now;
    const dt = Math.min(ms, 100) / 1000;
    reloj += dt;
    const meta = funcion && t < ESTRELLA ? 0.35 : 1;
    nieve += (meta - nieve) * Math.min(1, dt * 1.2);
    if (funcion) {
      t += dt;
      /* Si ya saltaron, la estrella no trae de vuelta el saludo. */
      if (!prendida && e === 0 && t >= ESTRELLA) { prendida = true; opts.onEstrella(); }
      if (e > 0) e += dt;
      else if (t >= ESTALLA) estallar();
      if (e >= ESTALLIDO) terminar();
    }
    pintar();
    const fallo = governor.tick(funcion ? ms : ms / 2);
    if (fallo === "degrade") { luces = Math.round(luces * 0.5); nitidez = 1; size(); }
    /* Una función empezada se termina, aunque vaya más lenta: cortarla de golpe
       se ve peor. La nieve, en cambio, se retira si el equipo no da. */
    else if (fallo === "freeze" && !funcion) falla();
  };
  const estallar = () => { if (e === 0) { e = 0.001; opts.onEstallido(); } };
  const parar = () => { corre = false; cancelAnimationFrame(raf); };
  const falla = () => { rota = true; parar(); gl.clear(gl.COLOR_BUFFER_BIT); opts.onFalla(); };

  canvas.addEventListener("webglcontextlost", falla);
  const ro = new ResizeObserver(size);
  ro.observe(canvas);
  size();

  return {
    empezar() { funcion = true; t = 0; e = 0; prendida = false; size(); },
    saltar() { if (funcion) estallar(); },
    setRunning(v) {
      if (rota || v === corre) return;
      if (v) { corre = true; last = 0; raf = requestAnimationFrame(frame); }
      else parar();
    },
    dispose() {
      parar();
      ro.disconnect();
      canvas.removeEventListener("webglcontextlost", falla);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}
