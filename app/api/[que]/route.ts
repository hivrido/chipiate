import type { NextRequest } from "next/server";
import { COOKIE, Rechazo, YO, esToken, huella, pedir, yo } from "../../lib/central";
import { PERMISO } from "../../lib/etiquetas";

/* La puerta de los formularios. Revisa que el pedido salga de este sitio,
   deja pasar solo los campos que corresponden y le suma lo que el navegador
   no decide: quién es, desde dónde y qué texto aceptó. */

export const maxDuration = 30;
type Datos = Record<string, unknown>;
const no = (error: string, status = 400) => Response.json({ error }, { status, headers: { "Cache-Control": "no-store" } });
const si = (d: unknown = {}, cookie?: string) => Response.json(d, { headers: { "Cache-Control": "no-store", ...(cookie !== undefined ? { "Set-Cookie": cookie } : {}) } });
const galleta = (t: string) => `${COOKIE}=${t}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${t ? YO.maxAge : 0}${YO.secure ? "; Secure" : ""}`;

const PERSONA = ["nombre", "contacto", "canal", "codigo", "acepta"], POR_DATOS: Record<string, string[]> = {
  aviso: [...PERSONA, "obra"], reservar: [...PERSONA, "evento", "acompanantes"], tramite: ["que", "nombre", "contacto", "detalle", "compra"], paso: ["paso", "obra", "canal", "codigo"],
  comprar: [...PERSONA, "clase", "plan", "periodo", "pase", "entendio", "nombre_creditos", "cupon", "para_nombre", "para_contacto"],
};
const elegir = (d: Datos, campos: string[]) => Object.fromEntries(campos.flatMap((c) => (d[c] === undefined ? [] : [[c, typeof d[c] === "string" ? (d[c] as string).slice(0, 2000) : d[c]]])));

/** Lo que solo puede hacer quien entró con su enlace. */
async function conSuEnlace(que: string, d: Datos) {
  const token = await yo();
  if (!token) throw new Rechazo("Entrá con tu enlace personal para seguir.", 401);
  return pedir(que, { token, que: d.que, datos: typeof d.datos === "object" && d.datos ? d.datos : {} });
}
const HACE: Record<string, (d: Datos, h: string) => Promise<Response>> = {
  enlace: async (d, h) => si(await pedir("enlace", { huella: h, contacto: d.contacto })),
  ver: async (d) => si(await pedir("ver", { token: await yo(), obra: d.obra, temporada: d.temporada, episodio: d.episodio, aparato: d.aparato, formato: d.formato })),
  pagar: async (d) => (esToken(d.token) && ["aprobar", "rechazar", "mercadopago"].includes(d.como as string) ? si(await pedir("pagar", { token: d.token, como: d.como, email: typeof d.email === "string" ? d.email.slice(0, 160) : undefined })) : no("Este enlace ya no está disponible.", 404)),
  "entrada-cancelar": async (d) => (esToken(d.token) ? si(await pedir("entrada-cancelar", { token: d.token })) : no("Este enlace ya no está disponible.", 404)),
  miembro: async (d) => { const r = await conSuEnlace("miembro-hacer", d); return d.que === "borrar" ? si(r, galleta("")) : si(r); },
  salir: async () => si({}, galleta("")),
  comprar: async (d, h) => {
    const r = await pedir<{ orden: string; espacio?: string }>("comprar", { huella: h, datos: { ...elegir(d, POR_DATOS.comprar), yo: await yo(), texto: PERMISO.comprar } });
    /* Quien compra por primera vez ya queda adentro de su espacio. El enlace no pasa por la página. */
    return si({ orden: r.orden }, r.espacio ? galleta(r.espacio) : undefined);
  },
  reservar: async (d, h) => si(await pedir("reservar", { huella: h, datos: { ...elegir(d, POR_DATOS.reservar), yo: await yo(), texto: PERMISO.reservar } })),
  aviso: async (d, h) => si(await pedir("aviso", { huella: h, datos: { ...elegir(d, POR_DATOS.aviso), texto: PERMISO.aviso } })),
  tramite: async (d, h) => si(await pedir("tramite", { huella: h, datos: elegir(d, POR_DATOS.tramite) })),
  paso: async (d, h) => si(await pedir("paso", { huella: h, datos: elegir(d, POR_DATOS.paso) })),
};

/** Un formulario de otro sitio no puede mandar nada en nombre de quien nos visita. */
function deAca(req: NextRequest) {
  const de = req.headers.get("origin"), sitio = req.headers.get("sec-fetch-site");
  if (sitio && sitio !== "same-origin") return false;
  try { return !!de && new URL(de).host === req.headers.get("host"); } catch { return false; }
}
export async function POST(req: NextRequest, { params }: { params: Promise<{ que: string }> }) {
  const { que } = await params, hace = Object.hasOwn(HACE, que) ? HACE[que] : null;
  if (!hace) return no("Pedido inválido.", 404);
  if (!deAca(req)) return no("Pedido inválido.", 403);
  const crudo = await req.text();
  if (crudo.length > 8000) return no("Es demasiado largo.", 413);
  let d: Datos;
  try { d = JSON.parse(crudo); if (!d || typeof d !== "object" || Array.isArray(d)) throw 0; } catch { return no("Pedido inválido."); }
  /* Un campo que las personas no ven. Si viene lleno, lo llenó un programa: se le dice que sí y no se guarda nada. */
  if (d.web) return si();
  try { return await hace(d, huella(req.headers)); } catch (e) {
    if (e instanceof Rechazo) return no(e.message, e.estado);
    console.error("[chipiate] puerta", que, e);
    return no("Algo falló de nuestro lado. Probá de nuevo en un momento.", 500);
  }
}
