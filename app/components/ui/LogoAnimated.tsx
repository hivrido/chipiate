"use client";
import { useEffect, useId, useRef } from "react";
import { preload } from "react-dom";

/* El logo es el arte original (public/images/logo/CHIPIATE_logo-final.svg, que
   por dentro es una imagen de 2120 × 239), en una copia liviana. Se pinta tal
   cual; lo de abajo solo sirve para animarlo letra por letra. */
const ARTE = "/images/logo/chipiate-logo.webp";
const ARTE_W = 2120;
const ARTE_H = 239;

/* La zona de cada letra dentro del arte. Los cortes pasan por los huecos; el de
   la A y la T va en diagonal porque una se mete debajo de la otra. */
const ZONAS = [
  "0,0 340,0 340,239 0,239", // C
  "340,0 670,0 670,239 340,239", // H
  "670,0 772,0 772,239 670,239", // I
  "772,0 1090,0 1090,239 772,239", // P
  "1090,0 1215,0 1215,239 1090,239", // I
  "1215,0 1550,0 1675,239 1215,239", // A
  "1550,0 1868,0 1868,239 1675,239", // T
  "1868,0 2120,0 2120,239 1868,239", // E
];

/* El contorno de cada letra, calcado del arte: es lo que dibuja el trazo. */
const PATHS = [
  // C
  "M 115 2 C 44.5 8.9 -4.9 67.9 1 138.3 C 5.4 192 35.2 227.7 83.5 237.2 C 91 238.6 329.5 238.3 332.3 236.9 C 336.2 234.8 335.8 234 315.1 205 C 309 196.5 301.7 186.1 299 181.9 L 294 174.3 279.3 173.7 C 271.1 173.4 235.9 173.2 201 173.1 C 131.7 173.1 130.9 173 118.7 167.3 C 85.3 151.6 80.3 104.5 109.6 82.1 C 125.1 70.2 127.2 70 217.1 70 L 289.8 70 294.7 63.3 C 297.3 59.6 301.5 53.6 304 50 C 306.5 46.3 314.2 35 321.3 24.8 C 334.8 5 335.5 3.5 331.4 2 C 328.4 0.8 126.7 0.9 115 2",
  // H
  "M 347 4.9 C 344.9 8.9 345.7 234.4 347.8 236.3 C 350.4 238.7 424.4 238.9 427.6 236.6 C 429.4 235.2 429.5 233.4 429.8 193.1 L 430.1 151 501.5 151 L 573 151 573.2 159.8 C 573.3 164.6 573.4 183.5 573.4 201.8 C 573.5 233.6 573.6 235.2 575.4 236.6 C 578.8 239 658.1 238.7 660.3 236.2 C 662 234.4 662.2 204.1 662 15.3 C 662 1.8 666.1 3 618.2 3 C 595.8 3 576.9 3.4 576.2 3.9 C 573.6 5.5 573 13 573 48.3 L 573 84 503.1 84 C 464.6 84 432.5 83.7 431.6 83.4 C 430.2 82.9 430 78.5 430 45.1 C 430 12.6 429.8 7.1 428.4 5.2 C 426.2 2 348.8 1.7 347 4.9",
  // I
  "M 679.7 4.8 C 677.2 7.5 677.1 232.3 679.6 235.8 C 681.6 238.7 757.6 239.3 761.8 236.4 C 765 234.2 765.4 7.5 762.2 4.7 C 759.2 2 682.1 2.2 679.7 4.8",
  // P
  "M 781.7 4.8 C 779 7.8 779.1 233.9 781.8 236.3 C 784.5 238.8 860 238.9 862.4 236.4 C 863.8 235.1 864 230.7 864 204 L 864 173.1 939.3 172.8 C 1013.4 172.4 1014.6 172.4 1022.2 170.2 C 1061.8 158.8 1082.5 133.1 1084.6 93 C 1087.2 44.8 1060.3 10.2 1015.7 4.1 C 1000.1 1.9 783.6 2.6 781.7 4.8 M 867.2 66.7 C 864 67.1 864 67.1 864.2 88.8 L 864.5 110.5 920 110.8 C 988.6 111.1 989.2 111 995.3 99 C 1001.3 87.3 997.3 75.4 985.5 69.5 C 979.5 66.5 979.5 66.5 925 66.4 C 895 66.3 869 66.5 867.2 66.7",
  // I
  "M 1097.8 4.1 C 1095 5.7 1095 233.8 1097.8 236.3 C 1101.2 239.4 1173.9 238.8 1176.7 235.8 C 1179.9 232.2 1180.2 8.7 1177 5.2 C 1174.7 2.7 1101.8 1.7 1097.8 4.1",
  // A
  "M 1440 2.6 C 1426.9 4.7 1417 8.9 1409.1 15.7 C 1404.2 19.9 1396.1 30.6 1375.3 60.5 C 1370.3 67.7 1360.3 82 1352.9 92.5 C 1345.6 103 1334.9 118.3 1329.2 126.5 C 1314.8 147.1 1304.3 162 1299 169.3 C 1296.6 172.7 1292.1 179.1 1289.1 183.5 C 1286.1 187.9 1281.5 194.7 1278.9 198.5 C 1276.3 202.3 1271.1 209.6 1267.5 214.5 C 1255.8 230.4 1251.7 237.2 1253.2 238.1 C 1256.4 240.3 1340.6 238.7 1343.7 236.4 C 1346.2 234.6 1354.8 222.7 1376.6 191 C 1396.9 161.4 1406.5 147.5 1412.1 139.5 C 1415.5 134.6 1420.5 127.3 1423.2 123.5 C 1447.7 88.2 1444.1 87.9 1470.5 127 C 1482.5 144.8 1534 219.8 1539.5 227.4 C 1548.5 240.1 1542.8 239 1600.3 239 C 1633.4 239 1649 238.7 1649 238 C 1649 236.9 1646.3 233 1637.5 221.2 C 1634.7 217.5 1629.5 210.4 1625.9 205.5 C 1622.4 200.5 1617.6 194 1615.2 191 C 1612.9 188 1606.7 179.7 1601.5 172.5 C 1596.2 165.3 1589.7 156.6 1587 153 C 1584.3 149.4 1578.3 141.4 1573.8 135.1 C 1569.2 128.9 1563.3 120.7 1560.5 116.9 C 1557.8 113.1 1551.7 104.7 1547 98.3 C 1492.1 22.1 1485.7 14.3 1473.6 8.6 C 1464.6 4.3 1447.8 1.3 1440 2.6",
  // T
  "M 1591.9 2.9 C 1588.8 3.6 1589 3.9 1605.1 25.2 C 1609.8 31.4 1618.8 43.3 1624.9 51.5 C 1631.1 59.8 1636.9 67 1637.8 67.5 C 1638.8 68.1 1652.3 68.7 1669.8 69 L 1700 69.5 1700 151.7 C 1700 232.8 1700 234 1702 236 C 1705 239 1777.7 239.1 1780.3 236.2 C 1781.9 234.5 1782 227.2 1782 151.7 L 1782 69 1820.3 69 C 1858.7 69 1858.7 69 1860.8 66.7 C 1864.1 63.2 1864.2 7.4 1860.9 4.4 C 1858.9 2.6 1600.2 1.1 1591.9 2.9",
  // E
  "M 1904.6 2.8 C 1881.3 3 1877.4 3.3 1875.8 4.7 C 1873 7.2 1873 233.8 1875.8 236.3 C 1879.1 239.3 2114.9 238.8 2117.6 235.9 C 2120.4 232.8 2120.3 179.1 2117.5 176 C 2115.8 174.1 2113.1 174.1 2036.8 173.8 C 1968 173.5 1957.8 173.3 1956.9 172 C 1955.9 170.6 1956.3 151.4 1957.2 150.4 C 1957.5 150.2 1989.3 149.9 2027.9 149.7 C 2092.7 149.4 2098.2 149.3 2099.8 147.7 C 2102.9 144.5 2103 95.9 2099.8 92.8 C 2097.2 90.2 2093.4 90.1 1989.9 90 L 1957.3 90 1956.8 82.3 C 1956.6 78 1956.6 72.6 1956.8 70.3 L 1957.2 66 2033.4 66 C 2095.2 66 2110 65.7 2111.4 64.7 C 2114.6 62.3 2114.8 8.8 2111.6 4.5 C 2110.5 2.9 1991 1.9 1904.6 2.8",
];

/* El arte dentro del lienzo de la animación: las letras quedan del alto que
   tenían las anteriores, con aire arriba y abajo para el barrido. */
const LIENZO_W = 1360;
const LIENZO_H = 266;
const ESCALA = 150 / ARTE_H;
const UBICACION = `translate(${(LIENZO_W - ARTE_W * ESCALA) / 2} ${(LIENZO_H - 150) / 2}) scale(${ESCALA})`;

/**
 * El logotipo, que se dibuja solo: trazo letra a letra, un barrido de luz y
 * el relleno.
 *
 * La coreografía es CSS puro (reglas `.hv-logo` en globals.css). Antes la
 * corría GSAP, y como el logo está en el header de todas las rutas, cada
 * página bajaba y evaluaba la librería entera —y dejaba su reloj corriendo en
 * cada cuadro— para una animación de dos segundos: en la portada de PLAY eran
 * ~2 s de hilo principal en un teléfono medio. Además el estado inicial era
 * invisible, así que sin JavaScript no había logo.
 *
 * Ahora el reposo es el logo lleno: la animación parte de ahí hacia atrás
 * (`animation-fill-mode: backwards`), y si no corre —movimiento reducido, sin
 * JS— el logo se ve igual.
 */
export default function LogoAnimated({
  delay = 300,
  height = 44,
  /** Trazo y barrido. Por defecto, el amarillo de la marca. */
  accent = "#FFC21A",
  /** El centro del barrido, un punto más claro que los extremos. */
  accentBright = "#FFEAA0",
  /**
   * Arranca al entrar en pantalla en lugar de por reloj. Para el logo del pie:
   * con un retardo fijo se dibujaría mientras nadie lo está mirando.
   */
  startOnView = false,
  /** Apagado, el logo se pinta lleno y quieto. */
  animate = true,
}: {
  delay?: number;
  height?: number;
  accent?: string;
  accentBright?: string;
  startOnView?: boolean;
  animate?: boolean;
}) {
  // Los ids del <defs> tienen que ser únicos por instancia: el logo se monta
  // dos veces a la vez (loader y header).
  const uid = useId().replace(/:/g, "");
  const gradientId = `hv-sweep-${uid}`;
  const zonaId = (i: number) => `hv-zona-${uid}-${i}`;
  // La imagen tiene que estar lista antes de que las letras se llenen.
  preload(ARTE, { as: "image" });
  const svgRef = useRef<SVGSVGElement>(null);

  /* El del pie se dibuja cada vez que vuelve a entrar en pantalla, no una
     sola vez por visita: con un único disparo, quien volvía al pie ya no lo
     veía animarse nunca más. */
  useEffect(() => {
    const el = svgRef.current;
    if (!startOnView || !animate || !el) return;
    let corriendo = false;
    const dibujar = () => {
      if (corriendo) return;
      corriendo = true;
      el.classList.remove("is-go");
      // Un reflow entre sacar y poner la clase reinicia las animaciones CSS.
      void el.getBoundingClientRect();
      el.classList.add("is-go");
    };
    const termino = (e: AnimationEvent) => {
      if (e.animationName === "hv-logo-stroke" && (e.target as Element).matches(".hv-logo-stroke:last-of-type")) corriendo = false;
    };
    const io = new IntersectionObserver(([entry]) => entry.isIntersecting && dibujar(), { threshold: 0.4 });
    io.observe(el);
    el.addEventListener("animationend", termino);
    return () => {
      io.disconnect();
      el.removeEventListener("animationend", termino);
    };
  }, [animate, startOnView]);

  const aspect = LIENZO_W / LIENZO_H;
  const mode = !animate ? "" : startOnView ? " hv-logo--view" : " hv-logo--draw";
  const item = (i: number) => ({ "--i": i }) as React.CSSProperties;

  return (
    <svg
      ref={svgRef}
      className={`hv-logo${mode}`}
      width={height * aspect}
      height={height}
      viewBox={`0 0 ${LIENZO_W} ${LIENZO_H}`}
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="CHIPIATE"
      style={{ "--hv-logo-delay": `${delay}ms`, "--hv-logo-accent": accent } as React.CSSProperties}
    >
      <defs>
        {ZONAS.map((puntos, i) => (
          <clipPath key={i} id={zonaId(i)}>
            <polygon points={puntos} />
          </clipPath>
        ))}
        {animate && (
          <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor={accent} stopOpacity={0} />
            <stop offset="50%" stopColor={accentBright} stopOpacity={1} />
            <stop offset="100%" stopColor={accent} stopOpacity={0} />
          </linearGradient>
        )}
      </defs>
      <g transform={UBICACION}>
        {ZONAS.map((_, i) => (
          <image key={`f${i}`} className="hv-logo-fill" href={ARTE} width={ARTE_W} height={ARTE_H} clipPath={`url(#${zonaId(i)})`} style={item(i)} />
        ))}
        {animate &&
          PATHS.map((d, i) => (
            <path key={`s${i}`} className="hv-logo-stroke" d={d} pathLength={1} fill="none" stroke={accent} strokeWidth="4" style={item(i)} />
          ))}
      </g>
      {animate && <rect className="hv-logo-sweep" width="120" height={LIENZO_H} fill={`url(#${gradientId})`} />}
    </svg>
  );
}
