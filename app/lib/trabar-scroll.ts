/* Traba el scroll de la página mientras hay un modal abierto y devuelve la
   función que lo suelta, dejando el html como estaba: sirve tal cual como
   limpieza de un useEffect.

   - Se traba el html porque es el único que desplaza la página (ver
     globals.css); trabar el body no frena nada.
   - Con barra de desplazamiento clásica (Windows), al trabar desaparece y la
     página se ensanchaba de golpe detrás del modal: se le reserva el lugar.
     Con barras superpuestas (Mac, celulares) no ocupa ancho y no se toca.
   - Lenis, el scroll suave de escritorio, no mira el overflow: SmoothScroll
     le pide que se corra mientras el html esté trabado. */
export function trabarScroll(): () => void {
  const html = document.documentElement;
  const antes = { overflow: html.style.overflow, canal: html.style.scrollbarGutter };
  const conBarra = window.innerWidth > html.clientWidth;
  html.style.overflow = "hidden";
  if (conBarra) html.style.scrollbarGutter = "stable";
  return () => {
    html.style.overflow = antes.overflow;
    html.style.scrollbarGutter = antes.canal;
  };
}

/* Lo que mira SmoothScroll en cada giro de la rueda: una lectura del estilo en
   línea, sin recalcular estilos. */
export const scrollTrabado = () => document.documentElement.style.overflow === "hidden";
