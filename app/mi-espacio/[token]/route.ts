import { NextResponse, type NextRequest } from "next/server";
import { COOKIE, YO, leer } from "../../lib/central";

/** El enlace personal: guarda quién es y sigue en su espacio, con la dirección ya limpia. */
export async function GET(req: NextRequest, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params, m = await leer("miembro", token).catch(() => undefined);
  /* Sin respuesta del panel no se da por vencido: se entra igual y la página avisa. */
  const r = NextResponse.redirect(new URL(m === null ? "/mi-espacio/?vencido=1" : "/mi-espacio/", req.nextUrl.origin), 303);
  if (m) r.cookies.set(COOKIE, token, YO);
  r.headers.set("Cache-Control", "private, no-store"); r.headers.set("Referrer-Policy", "no-referrer");
  return r;
}
