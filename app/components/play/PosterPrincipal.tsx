"use client";

/** El afiche grande de una página: se pide ya y con prioridad. Se arma del lado
    del navegador para que precargar un enlace no baje también su imagen. */

import Poster from "./Poster";

export default function PosterPrincipal(p: { src: string; sizes: string; className?: string }) {
  return <Poster {...p} priority />;
}
