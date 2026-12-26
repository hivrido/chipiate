"use client";
import { useCallback, useState } from "react";
import Loader from "./Loader";
import Cursor from "../ui/Cursor";
import SmoothScroll from "../ui/SmoothScroll";
import WhatsAppBtn from "../ui/WhatsAppBtn";
import Navidad from "../navidad/Navidad";
import type { Lang } from "../../lib/oferta";

/**
 * `preloader={false}` en las rutas que entran directo desde buscadores y
 * anuncios: la cortina se renderiza opaca desde el servidor y tapa la página
 * hasta que hidrata y corre su segundo y pico, que en un teléfono medio es
 * todo el FCP y el LCP.
 *
 * Las portadas la conservan: en las fiestas, la cortina tapa la página hasta
 * que entra el árbol (Navidad.tsx); sin ella asomaría y se volvería a tapar.
 */
export default function ClientShell({
  children,
  lang = "es",
  preloader = true,
}: {
  children: React.ReactNode;
  /** El idioma del lema del loader. */
  lang?: Lang;
  preloader?: boolean;
}) {
  const [, forceUpdate] = useState(0);
  const handleDone = useCallback(() => forceUpdate(n => n + 1), []);

  return (
    <>
      <SmoothScroll />
      <Cursor />
      {preloader && <Loader lang={lang} onDone={handleDone} />}
      <WhatsAppBtn />
      <Navidad lang={lang} />
      <div id="main" className="visible">
        {children}
      </div>
    </>
  );
}
