/**
 * El movimiento del pie (app/components/layout/Pie.tsx): una función suelta
 * que recibe el elemento y devuelve cómo desmontarse.
 *
 * El haz que atraviesa CHIPIATE: las variables las lee pie.css (.hh-pie). El
 * haz deriva con dos senos lentos que no se repiten a la vista, se inclina
 * hacia el puntero y solo corre mientras el pie está en pantalla. Con
 * movimiento reducido queda quieto; el brillo del puntero sigue, porque solo
 * se mueve si uno se mueve.
 */
export function montarPie(pie: HTMLElement, quieto: boolean): () => void {
  const letras = [...pie.querySelectorAll<HTMLElement>(".hh-pie-l")];
  if (!letras.length) return () => {};
  const ptr = { u: 0.5, x: 0, y: 0, dentro: false };
  const poner = (b: number, x: number, y: number, g: number) => {
    pie.style.setProperty("--pb", b.toFixed(2) + "%");
    pie.style.setProperty("--ppx", x.toFixed(1) + "px");
    pie.style.setProperty("--ppy", y.toFixed(1) + "px");
    pie.style.setProperty("--pg", g.toFixed(3));
  };

  /* Dónde cae cada letra dentro del pie. La cadena de offsets ignora el
     translate de la entrada: el haz ya está alineado mientras suben. */
  const ubicar = () => {
    pie.style.setProperty("--pie-w", pie.offsetWidth + "px");
    pie.style.setProperty("--pie-h", pie.offsetHeight + "px");
    letras.forEach((l, i) => {
      let x = 0;
      let y = 0;
      let el: HTMLElement | null = l;
      while (el && el !== pie) {
        x += el.offsetLeft;
        y += el.offsetTop;
        el = el.offsetParent as HTMLElement | null;
      }
      l.style.setProperty("--lx", x + "px");
      l.style.setProperty("--ly", y + "px");
      if (i === 0) {
        pie.style.setProperty("--pie-top", y + "px");
        pie.style.setProperty("--pie-bot", y + l.offsetHeight * 0.92 + "px");
      }
    });
  };
  let vivo = true;
  ubicar();
  const ro = new ResizeObserver(ubicar);
  ro.observe(pie);
  document.fonts?.ready.then(() => vivo && ubicar());

  const alPuntero = (e: PointerEvent) => {
    const r = pie.getBoundingClientRect();
    ptr.x = e.clientX - r.left;
    ptr.y = e.clientY - r.top;
    ptr.u = r.width ? ptr.x / r.width : 0.5;
    ptr.dentro = e.type !== "pointerleave";
    if (quieto) poner(58, ptr.x, ptr.y, ptr.dentro ? 1 : 0);
  };
  pie.addEventListener("pointermove", alPuntero, { passive: true });
  pie.addEventListener("pointerenter", alPuntero, { passive: true });
  pie.addEventListener("pointerleave", alPuntero, { passive: true });

  /* La letra salta al tocarla */
  const alClic = (e: MouseEvent) => {
    const l = (e.target as Element).closest?.<HTMLElement>(".hh-pie-l");
    if (!l || quieto) return;
    l.classList.remove("is-salto");
    void l.offsetWidth;
    l.classList.add("is-salto");
  };
  const alTerminar = (e: AnimationEvent) => (e.target as Element).classList?.remove("is-salto");
  pie.addEventListener("click", alClic);
  pie.addEventListener("animationend", alTerminar);

  /* Las letras suben la primera vez que se ve el pie */
  if (!quieto) pie.classList.add("is-oculto");

  const acercar = (de: number, a: number, k: number, dt: number) => a + (de - a) * Math.pow(1 - k, dt * 60);
  let raf = 0;
  let previo = 0;
  let t = performance.now() / 1000;
  let b = 58;
  let px = 0;
  let py = 0;
  let g = 0;
  const cuadro = (ahora: number) => {
    const dt = Math.min(0.1, Math.max(0, (ahora - previo) / 1000));
    previo = ahora;
    t += dt;
    const deriva = 58 + 9 * (0.7 * Math.sin(t * 0.21) + 0.3 * Math.sin(t * 0.077 + 1.3));
    const meta = ptr.dentro ? (30 + 52 * Math.min(1, Math.max(0, ptr.u))) * 0.75 + deriva * 0.25 : deriva;
    b = acercar(b, meta, 0.035, dt);
    px = acercar(px, ptr.x, 0.16, dt);
    py = acercar(py, ptr.y, 0.16, dt);
    g = acercar(g, ptr.dentro ? 1 : 0, 0.06, dt);
    poner(b, px, py, g);
    raf = requestAnimationFrame(cuadro);
  };
  const io = new IntersectionObserver(
    ([e]) => {
      if (e.isIntersecting) pie.classList.remove("is-oculto");
      if (quieto) return;
      cancelAnimationFrame(raf);
      raf = 0;
      if (e.isIntersecting) {
        previo = performance.now();
        raf = requestAnimationFrame(cuadro);
      }
    },
    { threshold: 0.12 },
  );
  io.observe(pie);

  return () => {
    vivo = false;
    cancelAnimationFrame(raf);
    io.disconnect();
    ro.disconnect();
    pie.removeEventListener("pointermove", alPuntero);
    pie.removeEventListener("pointerenter", alPuntero);
    pie.removeEventListener("pointerleave", alPuntero);
    pie.removeEventListener("click", alClic);
    pie.removeEventListener("animationend", alTerminar);
  };
}
