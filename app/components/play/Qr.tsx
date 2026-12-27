import { encode } from "uqr";

/** El código de una entrada, dibujado en el servidor. Cada tramo oscuro es un rectángulo: escala sin perder filo. */
export default function Qr({ valor, rotulo }: { valor: string; rotulo: string }) {
  const { data, size } = encode(valor, { ecc: "M", border: 0 }), m = 4;
  const d = data.map((fila, y) => { let s = "", x = 0; while (x < size) { if (!fila[x]) { x++; continue; } const de = x; while (x < size && fila[x]) x++; s += `M${de + m} ${y + m}h${x - de}v1h-${x - de}z`; } return s; }).join("");
  return <svg className="en-codigo-qr" viewBox={`0 0 ${size + 2 * m} ${size + 2 * m}`} role="img" aria-label={rotulo} shapeRendering="crispEdges"><rect width="100%" height="100%" fill="#fff" /><path d={d} fill="#0a0a0b" /></svg>;
}
