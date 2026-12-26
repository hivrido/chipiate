/**
 * El personaje brillante de Mascot Cards (Louis Studios), separado de las
 * tarjetas: el sombreador, su renderer y la paleta. Lo usan las tarjetas de
 * las landings (mascot-cards.tsx) y los agentes sueltos de la portada
 * (src/home/agentes.ts), que no corre React.
 */

/** One built in character body. */
export type MascotShape = "cloud" | "sprout" | "pebble" | "drop";

/** Lo que el personaje necesita de una ficha: su color y, si hay, su terna. */
export interface MascotColor {
  color: string;
  colors?: [string, string, string];
}

/* ---------------------------------------------------------------- colour helpers */
export function hexRgb(hex: string): [number, number, number] {
  const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec((hex || "").trim());
  if (!m) return [0.6, 0.4, 1];
  let h = m[1];
  if (h.length === 3) h = h.split("").map((c) => c + c).join("");
  const n = parseInt(h, 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}
function rgbHex(c: [number, number, number]) {
  return "#" + c.map((v) => Math.round(Math.max(0, Math.min(1, v)) * 255).toString(16).padStart(2, "0")).join("");
}
function shiftHue(hex: string, deg: number, light = 0): string {
  const [r, g, b] = hexRgb(hex);
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
  let h = 0, s = 0;
  const l = (mx + mn) / 2;
  if (mx !== mn) {
    const d = mx - mn;
    s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
    h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
    h *= 60;
  }
  h = (h + deg + 360) % 360;
  const L = Math.max(0, Math.min(1, l + light));
  const q = L < 0.5 ? L * (1 + s) : L + s - L * s;
  const p = 2 * L - q;
  const f = (t: number) => {
    t = (t + 1) % 1;
    return t < 1 / 6 ? p + (q - p) * 6 * t : t < 1 / 2 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p;
  };
  return rgbHex([f(h / 360 + 1 / 3), f(h / 360), f(h / 360 - 1 / 3)]);
}
export function paletteOf(card: MascotColor): [string, string, string] {
  if (card.colors && card.colors.length >= 3) return [card.colors[0], card.colors[1], card.colors[2]];
  return [shiftHue(card.color, 0, -0.08), shiftHue(card.color, 48, 0.05), shiftHue(card.color, -70, 0.05)];
}
export const SHAPES: Record<MascotShape, number> = { cloud: 0, sprout: 1, pebble: 2, drop: 3 };

/* ---------------------------------------------------------------- the glossy character shader */
const VERT = "attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}";
const FRAG = `
precision highp float;
uniform vec2 uRes;
uniform float uShape;
uniform float uPhase;
uniform vec2 uLook;
uniform float uBlink;
uniform float uSquish;
uniform float uBob;
uniform float uHue;
uniform float uGlint;
uniform vec3 uColA;
uniform vec3 uColB;
uniform vec3 uColC;

mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float smin(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}
float sdE(vec3 p,vec3 r){float k0=length(p/r);float k1=length(p/(r*r));return k0*(k0-1.)/k1;}
float sdS(vec3 p,float r){return length(p)-r;}
float sdCap(vec3 p,vec3 a,vec3 b,float r){vec3 pa=p-a,ba=b-a;float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);return length(pa-ba*h)-r;}

vec3 toObj(vec3 p){
  p.y-=uBob*.05;
  p.xz=rot(-uLook.x*.32+.06*sin(uPhase*4.+1.3))*p.xz;
  p.yz=rot(uLook.y*.22)*p.yz;
  float s=uSquish*.11;
  p.y=(p.y+.78)/(1.-s)-.78;
  p.xz/=(1.+s*.8);
  return p;
}

float body(vec3 p){
  float d;
  if(uShape<.5){
    vec3 q=p;q.z*=1.22;
    d=sdS(q-vec3(0.,-.06,0.),.55);
    d=smin(d,sdS(q-vec3(-.52,-.2,0.),.38),.2);
    d=smin(d,sdS(q-vec3(.52,-.2,0.),.38),.2);
    d=smin(d,sdS(q-vec3(-.27,.33,0.),.4),.2);
    d=smin(d,sdS(q-vec3(.25,.39,0.),.44),.2);
    d=smin(d,sdE(q-vec3(0.,-.36,0.),vec3(.84,.32,.5)),.22);
    d/=1.22;
  }else if(uShape<1.5){
    d=sdE(p-vec3(0.,-.1,0.),vec3(.56,.64,.5));
    d=smin(d,sdE(p-vec3(-.25,-.7,.06),vec3(.17,.12,.17)),.12);
    d=smin(d,sdE(p-vec3(.25,-.7,.06),vec3(.17,.12,.17)),.12);
    d=smin(d,sdE(p-vec3(-.56,-.18,.02),vec3(.12,.17,.12)),.1);
    d=smin(d,sdE(p-vec3(.56,-.18,.02),vec3(.12,.17,.12)),.1);
    d=smin(d,sdCap(p,vec3(0.,.45,0.),vec3(.02,.7,0.),.055),.08);
    vec3 l=p-vec3(-.22,.78,0.);l.xy=rot(.55)*l.xy;
    d=smin(d,sdE(l,vec3(.26,.1,.075)),.05);
    vec3 r=p-vec3(.25,.83,0.);r.xy=rot(-.6)*r.xy;
    d=smin(d,sdE(r,vec3(.3,.115,.075)),.05);
  }else if(uShape<2.5){
    d=sdE(p-vec3(0.,-.16,0.),vec3(.74,.54,.58));
    d=smin(d,sdS(p-vec3(-.47,.3,-.02),.18),.13);
    d=smin(d,sdS(p-vec3(.47,.3,-.02),.18),.13);
    d=smin(d,sdE(p-vec3(-.74,-.26,.06),vec3(.17,.13,.13)),.1);
    d=smin(d,sdE(p-vec3(.74,-.26,.06),vec3(.17,.13,.13)),.1);
    d=smin(d,sdE(p-vec3(-.32,-.68,.08),vec3(.16,.11,.15)),.1);
    d=smin(d,sdE(p-vec3(.32,-.68,.08),vec3(.16,.11,.15)),.1);
  }else{
    vec3 q=p;q.z*=1.12;
    d=sdS(q-vec3(0.,-.24,0.),.58);
    d=smin(d,sdS(q-vec3(.03,.2,0.),.38),.26);
    d=smin(d,sdS(q-vec3(.08,.48,0.),.22),.18);
    d=smin(d,sdS(q-vec3(.17,.66,0.),.13),.14);
    d=smin(d,sdS(q-vec3(.27,.77,0.),.075),.1);
    d=smin(d,sdS(q-vec3(.37,.81,0.),.045),.07);
    d=smin(d,sdE(q-vec3(-.6,-.32,.05),vec3(.15,.11,.11)),.1);
    d=smin(d,sdE(q-vec3(.6,-.32,.05),vec3(.15,.11,.11)),.1);
    d/=1.12;
  }
  return d;
}
float map(vec3 p){return body(toObj(p))*.92;}
vec3 calcN(vec3 p){vec2 e=vec2(.0015,-.0015);return normalize(e.xyy*map(p+e.xyy)+e.yyx*map(p+e.yyx)+e.yxy*map(p+e.yxy)+e.xxx*map(p+e.xxx));}
float calcAO(vec3 p,vec3 n){float o=0.,s=1.;for(int i=1;i<=5;i++){float h=.04*float(i);o+=(h-map(p+n*h))*s;s*=.7;}return clamp(1.-2.4*o,0.,1.);}
float sbox(vec2 p,vec2 b,float k){vec2 d=abs(p)-b;float o=length(max(d,0.))+min(max(d.x,d.y),0.);return 1.-smoothstep(-k,k,o);}
vec3 film(float f){
  f=fract(f)*3.;
  return f<1.?mix(uColA,uColB,smoothstep(0.,1.,f)):f<2.?mix(uColB,uColC,smoothstep(0.,1.,f-1.)):mix(uColC,uColA,smoothstep(0.,1.,f-2.));
}
vec3 spectral(float x){return .5+.5*cos(6.2832*(x+vec3(0.,.33,.67)));}
float envLight(vec3 r){
  float u=atan(r.x,r.z);float v=r.y;
  float sky=smoothstep(-.3,1.,v)*.05;
  float b1=sbox(vec2(u+.62,v-.42),vec2(.1,.26),.09);
  float b2=sbox(vec2(u+.34,v-.46),vec2(.06,.22),.08);
  float b3=sbox(vec2(u-.6,v-.6),vec2(.26,.1),.12);
  float fl=smoothstep(.35,-.9,v)*.03;
  return sky+1.5*b1+1.1*b2+.55*b3+fl;
}

void main(){
  vec2 uv=(gl_FragCoord.xy-.5*uRes)/uRes.y;
  float fov=.57;
  vec3 ro=vec3(0.,0.,3.4);
  vec3 rd=normalize(vec3(uv*fov,-1.));
  float px=fov/uRes.y;
  float t=2.2;float hit=-1.;float minR=1e9;float tMin=t;
  for(int i=0;i<110;i++){
    vec3 p=ro+rd*t;float d=map(p);
    float r=d/(t*px);
    if(r<minR){minR=r;tMin=t;}
    if(d<.0004*t){hit=t;break;}
    t+=d;
    if(t>4.8)break;
  }
  float a=hit>0.?1.:clamp(1.-minR,0.,1.);
  if(a<=0.){gl_FragColor=vec4(0.);return;}
  float tt=hit>0.?hit:tMin;
  vec3 p=ro+rd*tt;
  vec3 N=calcN(p);
  vec3 V=-rd;
  vec3 q=toObj(p);
  float ndv=max(dot(N,V),0.);
  float fres=pow(1.-ndv,2.6);
  vec3 L=normalize(vec3(-.55,.78,.6));
  float dif=clamp(dot(N,L)*.5+.5,0.,1.);
  float ao=calcAO(p,N);

  float band=.08*sin(uPhase*2.+q.y*4.2+q.x*2.6)+.05*sin(uPhase*3.-q.x*5.+q.y*2.);
  float f=.4*N.x+.5*N.y+.45*fres+uHue+band;
  vec3 base=film(f);
  vec3 deep=film(f+.4);

  vec3 col=base*(.1+1.*dif*dif*dif)+deep*.34*(1.-dif)*ndv;
  col+=base*base*1.05*pow(ndv,2.2);
  col*=mix(.3,1.,ao);
  float edge=smoothstep(.3,.9,1.-ndv);
  vec3 rim=spectral(f*1.3+fres*1.1+.12);
  col=mix(col,rim*1.3+base*.15,edge*.86*mix(.45,1.,ao));
  vec3 R=reflect(rd,N);
  float env=envLight(R);
  col+=vec3(1.)*env*(.16+.85*fres)*mix(.45,1.,ao);
  col+=vec3(1.)*pow(max(dot(R,L),0.),80.)*1.2;
  col+=rim*pow(max(dot(R,normalize(vec3(.8,-.25,.5))),0.),14.)*.4;

  float front=smoothstep(.12,.3,q.z);
  vec2 fx=q.xy;
  vec3 eyeCol=vec3(.035,.03,.07);
  vec3 blushCol=vec3(1.,.42,.62);
  vec3 glowCol=vec3(.75,1.,1.);
  vec2 eyeC;vec2 eyeR;float mouthY;float blush=0.;
  if(uShape<.5){eyeC=vec2(.19,.06);eyeR=vec2(.068,.098);mouthY=-.12;blush=1.;}
  else if(uShape<1.5){eyeC=vec2(.18,.04);eyeR=vec2(.064,.094);mouthY=-.15;}
  else if(uShape<2.5){eyeC=vec2(.22,-.04);eyeR=vec2(.07,.092);mouthY=-.2;blush=1.;}
  else{eyeC=vec2(.18,-.12);eyeR=vec2(.075,.075);mouthY=-.3;}
  vec2 look=vec2(uLook.x,-uLook.y)*.035;
  float sx=fx.x<0.?-1.:1.;
  vec2 e=fx-vec2(sx*eyeC.x,eyeC.y)-look;
  if(uShape<2.5){
    vec2 er=vec2(eyeR.x,eyeR.y*max(.08,1.-uBlink));
    float ed=length(e/er);
    float em=(1.-smoothstep(.82,1.,ed))*front;
    vec3 eye=eyeCol+vec3(1.)*env*.55+vec3(.3,.35,.5)*fres;
    vec2 cl=e/er-vec2(-.32,.38);
    eye+=vec3(1.)*(1.-smoothstep(.2,.32,length(cl)))*(1.-uBlink);
    eye+=vec3(1.)*(1.-smoothstep(.08,.14,length(e/er-vec2(.3,-.36))))*.6*(1.-uBlink);
    col=mix(col,eye,em);
  }else{
    float ad=abs(length(e+vec2(0.,.03))-.07);
    float up=smoothstep(-.045,-.015,e.y);
    float am=(1.-smoothstep(.012,.026,ad))*up*front;
    col=mix(col,eyeCol,am*.85);
    col+=glowCol*am*1.2;
    col+=glowCol*.3*(1.-smoothstep(0.,.05,ad))*up*front*(1.-smoothstep(.06,.12,length(e)));
  }
  vec2 mc=fx-vec2(look.x,mouthY+.055+look.y);
  float md=abs(length(mc)-.055);
  float mm=(1.-smoothstep(.01,.022,md))*step(mc.y,-.018)*front;
  col=mix(col,eyeCol,mm*.9);
  if(blush>.5){
    vec2 bc=vec2(abs(fx.x)-eyeC.x-.13,fx.y-eyeC.y+.12)-look;
    col+=blushCol*.32*exp(-dot(bc,bc)/.006)*front;
  }
  vec3 pearl=vec3(.94,.93,.97)+rim*.12*(1.-ndv)+vec3(1.)*env*.3;
  col=mix(col,pearl,uGlint*.7*smoothstep(.15,.7,ndv));
  col=1.-exp(-col*1.35);
  col=max(mix(vec3(dot(col,vec3(.299,.587,.114))),col,1.2),0.);
  col=pow(col,vec3(.96));
  gl_FragColor=vec4(col*a,a);
}`;

export interface CharParams {
  shape: number;
  phase: number;
  look: [number, number];
  blink: number;
  squish: number;
  bob: number;
  hue: number;
  glint: number;
  cols: [number, number, number][];
}

export class GlossRenderer {
  canvas: HTMLCanvasElement;
  gl: WebGLRenderingContext;
  u: Record<string, WebGLUniformLocation | null> = {};
  /** El navegador recuperó la GPU (pestaña dormida, muchos lienzos): quien lo usa vuelve al respaldo en 2D. */
  alPerder: (() => void) | null = null;

  /**
   * Compila sin trabar la página: con KHR_parallel_shader_compile el
   * navegador compila en otro hilo y acá solo se pregunta si terminó, una vez
   * por cuadro. Sin la extensión, la consulta de estado bloquea igual que
   * antes, pero recién en el cuadro siguiente al pedido. null si no hay WebGL
   * o el sombreador no compila: quien lo usa cae al respaldo en 2D.
   */
  static async crear(): Promise<GlossRenderer | null> {
    /* Con la placa de video ocupada o el contexto perdido a mitad de camino,
       WebGL devuelve null y la compilación tira: también es "sin motor". */
    try {
      return await GlossRenderer.compilar();
    } catch {
      return null;
    }
  }

  private static async compilar(): Promise<GlossRenderer | null> {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl", { premultipliedAlpha: true, alpha: true, antialias: false, preserveDrawingBuffer: false, powerPreference: "low-power" }) as WebGLRenderingContext | null;
    if (!gl) return null;
    const sh = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };
    const pr = gl.createProgram()!;
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, VERT));
    gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(pr);
    const par = gl.getExtension("KHR_parallel_shader_compile");
    const cuadro = () => new Promise<void>((r) => requestAnimationFrame(() => r()));
    if (par) {
      while (!gl.isContextLost() && !gl.getProgramParameter(pr, par.COMPLETION_STATUS_KHR)) await cuadro();
    } else {
      await cuadro();
    }
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
    return new GlossRenderer(canvas, gl, pr);
  }

  private constructor(canvas: HTMLCanvasElement, gl: WebGLRenderingContext, pr: WebGLProgram) {
    this.canvas = canvas;
    this.gl = gl;
    canvas.addEventListener("webglcontextlost", () => this.alPerder?.());
    gl.useProgram(pr);
    const b = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(pr, "a");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    for (const n of ["uRes", "uShape", "uPhase", "uLook", "uBlink", "uSquish", "uBob", "uHue", "uGlint", "uColA", "uColB", "uColC"]) this.u[n] = gl.getUniformLocation(pr, n);
  }
  draw(c: CharParams, w: number, h: number) {
    const gl = this.gl;
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w;
      this.canvas.height = h;
    }
    gl.viewport(0, 0, w, h);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(this.u.uRes, w, h);
    gl.uniform1f(this.u.uShape, c.shape);
    gl.uniform1f(this.u.uPhase, c.phase);
    gl.uniform2f(this.u.uLook, c.look[0], c.look[1]);
    gl.uniform1f(this.u.uBlink, c.blink);
    gl.uniform1f(this.u.uSquish, c.squish);
    gl.uniform1f(this.u.uBob, c.bob);
    gl.uniform1f(this.u.uHue, c.hue);
    gl.uniform1f(this.u.uGlint, c.glint);
    gl.uniform3fv(this.u.uColA, c.cols[0]);
    gl.uniform3fv(this.u.uColB, c.cols[1]);
    gl.uniform3fv(this.u.uColC, c.cols[2]);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  dispose() {
    this.alPerder = null;
    const ext = this.gl.getExtension("WEBGL_lose_context");
    if (ext) ext.loseContext();
  }
}

/* Fallback when WebGL is missing: layered gradients, still glossy. */
export function drawFallback(ctx: CanvasRenderingContext2D, w: number, h: number, pal: [string, string, string], squish: number, bob: number) {
  ctx.clearRect(0, 0, w, h);
  const s = h / 300;
  ctx.save();
  ctx.translate(w / 2, h / 2 - bob * 6 * s);
  ctx.scale(1 + squish * 0.08, 1 - squish * 0.1);
  const r = 110 * s;
  const g = ctx.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.1, 0, 0, r);
  g.addColorStop(0, pal[1]);
  g.addColorStop(0.55, pal[0]);
  g.addColorStop(1, pal[2]);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(0, 0, r, r * 0.86, 0, 0, Math.PI * 2);
  ctx.fill();
  const hl = ctx.createRadialGradient(-r * 0.4, -r * 0.45, 0, -r * 0.4, -r * 0.45, r * 0.45);
  hl.addColorStop(0, "rgba(255,255,255,0.85)");
  hl.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = hl;
  ctx.fill();
  ctx.fillStyle = "#0b0a12";
  for (const x of [-0.24, 0.24]) {
    ctx.beginPath();
    ctx.ellipse(x * r, -0.02 * r, 0.085 * r, 0.12 * r, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

