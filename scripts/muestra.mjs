/* Los videos de prueba del reproductor, armados con los afiches del catálogo:
     node scripts/muestra.mjs            (--afiches: solo el afiche)
   Salen en muestra/ (fuera de git) con «VIDEO DE PRUEBA» grabado en la imagen.
   Los sirve app/api/muestra, y solo si el sitio tiene VIDEO_CLAVE. Pide ffmpeg. */
import { spawn } from "node:child_process";
import { mkdir, rm, writeFile } from "node:fs/promises";
import { posix as path } from "node:path";

const AFICHES = ["series/cuchillo-paz.webp", "peliculas/matanza.webp", "peliculas/rectangulo-v2.webp", "peliculas/virreyes.webp", "series/elmonarco.jpg", "peliculas/mia.webp", "peliculas/3am.webp", "peliculas/armario-de-dani.webp", "peliculas/esnob.webp"];
const FUENTE = (process.env.FUENTE ?? "C:/Windows/Fonts/impact.ttf").replace(":", "\\:"), EPISODIOS = 5, TOMAS = 6, DURA = 4, LARGO = TOMAS * DURA;
const FORMATOS = [{ id: "v", w: 720, h: 1280, calidades: [[540, 960], [360, 640]] }, { id: "h", w: 1280, h: 720, calidades: [[960, 540], [640, 360]] }];
const FRASES = ["Este es un video de prueba.", "Está armado con los afiches del catálogo.", "Los subtítulos se prenden y se apagan.", "La imagen se acomoda a tu conexión.", "Podés compartir este momento exacto.", "Cuando termina, sigue el próximo."];

const correr = (args) => new Promise((bien, mal) => { const p = spawn("ffmpeg", args, { stdio: ["ignore", "ignore", "inherit"] }); p.on("error", mal); p.on("exit", (c) => (c ? mal(new Error(`ffmpeg ${c}`)) : bien())); });
const hora = (s) => `00:00:${String(Math.floor(s)).padStart(2, "0")}.${String(Math.round((s % 1) * 1000)).padStart(3, "0")}`;

async function hacer(n, f) {
  const dir = path.join("muestra", `prueba-${f.id}-${String(n).padStart(2, "0")}`), tomas = Array.from({ length: TOMAS }, (_, i) => AFICHES[(n * 2 + i) % AFICHES.length]);
  await rm(dir, { recursive: true, force: true });
  await mkdir(path.join(dir, "captions"), { recursive: true });
  const texto = (t, extra) => `drawtext=fontfile='${FUENTE}':text='${t}':fontcolor=white:${extra}`, alto = f.id === "v" ? f.h : Math.round(f.h * 1.3);
  const filtro = [
    /* Cada toma recorre el afiche de punta a punta, una para cada lado. */
    ...tomas.map((_, i) => `[${i}:v]scale=-2:${alto},crop=${f.w}:${f.h}:x='(iw-ow)*${i % 2 ? `(0.86-0.18*t)` : `(0.14+0.18*t)`}':y='(ih-oh)*(0.2+0.15*t)',setsar=1,fps=25,fade=t=in:d=0.24[t${i}]`),
    `${tomas.map((_, i) => `[t${i}]`).join("")}concat=n=${TOMAS}:v=1:a=0,eq=contrast=1.08:saturation=1.12:brightness=-0.05,vignette=PI/4.4,noise=alls=5:allf=t,${[
      texto("VIDEO DE PRUEBA", `fontsize=30:fontcolor=0x1a0f00:box=1:boxcolor=0xffaa3b:boxborderw=14:x=(w-tw)/2:y=h*0.13`),
      texto("EPISODIO", `fontsize=64:x=(w-tw)/2:y=h*0.34:enable='lt(t,2.8)':alpha='min(1,min(t*3,(2.8-t)*3))'`),
      texto(String(n), `fontsize=${f.id === "v" ? 420 : 300}:x=(w-tw)/2:y=h*0.41:enable='lt(t,2.8)':alpha='min(1,min(t*3,(2.8-t)*3))'`),
      texto("%{eif\\:trunc(t)\\:d\\:2}", `fontsize=${f.id === "v" ? 190 : 150}:x=(w-tw)/2:y=h*0.4:enable='gte(t,2.8)':alpha=0.82`),
    ].join(",")},format=yuv420p,split=2[x][y]`,
    ...f.calidades.map(([w, h], i) => `[${"xy"[i]}]scale=${w}:${h}[q${i}]`),
  ].join(";");
  const nota = 49 * 2 ** ((n * 2) / 12), sonido = `0.2*sin(2*PI*${nota}*t)+0.13*sin(2*PI*${nota * 1.5}*t)*(0.6+0.4*sin(PI*t/2))+0.16*sin(2*PI*${nota * 4}*t)*exp(-3.2*mod(t\\,${DURA}))`;
  await correr(["-y", "-loglevel", "error", ...tomas.flatMap((a) => ["-loop", "1", "-framerate", "25", "-t", String(DURA), "-i", path.join("public/images", a)]), "-f", "lavfi", "-t", String(LARGO), "-i", `aevalsrc=${sonido}:s=44100,afade=t=in:d=0.4,afade=t=out:st=${LARGO - 0.8}:d=0.8`,
    "-filter_complex", filtro, "-map", "[q0]", "-map", `${TOMAS}:a`, "-map", "[q1]", "-map", `${TOMAS}:a`, "-c:v", "libx264", "-preset", "veryfast", "-profile:v", "main", "-crf", "25", "-maxrate:v:0", "1300k", "-bufsize:v:0", "2600k", "-maxrate:v:1", "550k", "-bufsize:v:1", "1100k", "-g", "50", "-keyint_min", "50", "-sc_threshold", "0", "-c:a", "aac", "-b:a", "64k", "-ac", "1",
    "-f", "hls", "-hls_time", "4", "-hls_playlist_type", "vod", "-hls_flags", "independent_segments", "-var_stream_map", "v:0,a:0,name:alta v:1,a:1,name:baja", "-master_pl_name", "playlist.m3u8", "-hls_segment_filename", path.join(dir, "%v", "v%02d.ts"), path.join(dir, "%v", "video.m3u8")]);
  await writeFile(path.join(dir, "captions", "es.vtt"), `WEBVTT\n\n${FRASES.map((t, i) => `${hora(i * DURA + 0.4)} --> ${hora(i * DURA + 3.7)}\n${t}`).join("\n\n")}\n`);
  console.log(dir);
}
/* Un muro con los afiches, inclinado y en penumbra, con el nombre encima. */
async function afiche(nombre, w, h, letra) {
  const c = w > h ? [3, 4] : [2, 6], cual = (i) => AFICHES[(i * 4 + 1) % AFICHES.length], n = c[0] * c[1], aw = Math.ceil((w * 1.45) / c[0] / 2) * 2, ah = Math.round((aw * 9) / 32) * 2;
  const filtro = [...Array.from({ length: n }, (_, i) => `[${i}:v]scale=${aw}:${ah},pad=${aw}+16:${ah}+16:8:8:black,setsar=1[a${i}]`), `${Array.from({ length: n }, (_, i) => `[a${i}]`).join("")}xstack=inputs=${n}:layout=${Array.from({ length: n }, (_, i) => `${(i % c[0]) * (aw + 16)}_${Math.floor(i / c[0]) * (ah + 16)}`).join("|")},rotate=-9*PI/180:c=black,crop=${w}:${h},eq=brightness=-0.13:contrast=1.1:saturation=1.1,colorbalance=rs=0.06:bs=0.16:bm=0.05,vignette=PI/3.2,drawbox=x=0:y=ih*0.52:w=iw:h=ih*0.48:color=0x0a0a0b@0.55:t=fill,drawtext=fontfile='${FUENTE}':text='SERIE DE':fontcolor=white:fontsize=${letra}:x=w*0.06:y=h*0.94-${Math.round(letra * 1.92)},drawtext=fontfile='${FUENTE}':text='PRUEBA':fontcolor=0xffaa3b:fontsize=${letra}:x=w*0.06:y=h*0.94-${Math.round(letra * 0.94)}`].join(";");
  await correr(["-y", "-loglevel", "error", ...Array.from({ length: n }, (_, i) => ["-i", path.join("public/images", cual(i))]).flat(), "-filter_complex", filtro, "-frames:v", "1", "-c:v", "libwebp", "-quality", "82", path.join("muestra", nombre)]);
  console.log(nombre);
}
await mkdir("muestra", { recursive: true });
await Promise.all([afiche("afiche-h.webp", 1600, 900, 210), afiche("afiche-v.webp", 900, 1600, 210)]);
if (process.argv.includes("--afiches")) process.exit();
const cola = Array.from({ length: EPISODIOS }, (_, i) => FORMATOS.map((f) => [i + 1, f])).flat();
await Promise.all([0, 1, 2].map(async () => { for (let x; (x = cola.shift()); ) await hacer(...x); }));
