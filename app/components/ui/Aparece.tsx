"use client";

import { useEffect } from "react";

/**
 * Los títulos y textos de la página aparecen a medida que se llega a ellos:
 * los títulos se levantan en 3D y los párrafos, etiquetas y fichas suben en
 * cascada. Un solo observador para toda la página; lo que ya trae su propia
 * entrada (SectionTitle, PiezasOferta, el chat, el cierre) no va en la lista.
 *
 * - Solo se esconde lo que todavía está debajo de la pantalla, y lo esconde
 *   este script: sin JavaScript o con «reducir movimiento» todo queda a la vista.
 * - Se esconde con `data-ap` (globals.css), sin moverlo de lugar, y la entrada
 *   es de la Web Animations API: al terminar no deja estilos en el elemento.
 * - Los botones no van: Lumen pinta su luz en una capa aparte y se despegaría.
 */

const TITULOS = ".gd-titulo, .ofx-sub, .ofx-fund h2, .asis-mas h3, .ofx-sem-cierre p";
const TEXTOS = [
  ".ofx-uso-eje, .ofx-uso-nota, .web-lead, .ofx-intro, .ofx-aviso, .ofx-nota",
  ".gd-kicker, .mn-meta, .gd-cuerpo, .mn-tags li, .ofx-cpuntos li",
  ".asis-mas p, .ofx-fund p, .ofx-calc-campos, .ofx-calc-res, .ofx-faq details",
].join(", ");
const HERO = ".ofx-hero-marca, .dw-hero-title, .dw-hero-text, .dw-hero-proof li";

const CURVA = "cubic-bezier(0.22, 1, 0.36, 1)";
/** Milisegundos entre un elemento y el siguiente de la misma tanda. */
const PASO = 80;

function entrar(el: HTMLElement, orden: number) {
  const titulo = el.matches(`${TITULOS}, .dw-hero-title`);
  el.removeAttribute("data-ap");
  return el.animate(
    titulo
      ? [{ opacity: 0, transformOrigin: "0% 100%", transform: "perspective(900px) translateY(44px) rotateX(-38deg)" }, { transformOrigin: "0% 100%" }]
      : [{ opacity: 0, translate: "0 28px", filter: "blur(6px)" }, {}],
    { duration: titulo ? 1100 : 850, delay: Math.min(orden, 8) * PASO, easing: CURVA, fill: "backwards" },
  );
}

export default function Aparece({ raiz }: { raiz: string }) {
  useEffect(() => {
    const base = document.querySelector<HTMLElement>(raiz);
    if (!base || !("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const enCurso = new Set<Animation>();
    const lanzar = (el: HTMLElement, orden: number) => {
      const a = entrar(el, orden);
      enCurso.add(a);
      a.onfinish = () => enCurso.delete(a);
    };

    const io = new IntersectionObserver(
      (entradas) => {
        let orden = 0;
        for (const e of entradas) {
          if (!e.isIntersecting) continue;
          io.unobserve(e.target);
          lanzar(e.target as HTMLElement, orden++);
        }
      },
      /* Sin límite hacia arriba: lo que se pasa de largo con un scroll rápido o
         un salto a un ancla también cuenta como visto y no queda escondido. */
      { rootMargin: "100000px 0px -9% 0px" },
    );

    /* Lo que ya se ve al montar no se toca: esconderlo sería un parpadeo. */
    const alto = innerHeight;
    const lista = Array.from(base.querySelectorAll<HTMLElement>(`${TITULOS}, ${TEXTOS}`)).filter((el) => {
      const r = el.getBoundingClientRect();
      return r.height === 0 || r.top > alto;
    });
    lista.forEach((el) => { el.dataset.ap = "espera"; io.observe(el); });

    /* El hero entra cuando se levanta la cortina de carga; sin cortina ya está
       pintado y queda quieto. */
    const cortina = document.querySelector(".loader-wrap");
    let mo: MutationObserver | undefined;
    if (cortina && !cortina.classList.contains("hidden")) {
      mo = new MutationObserver(() => {
        if (!cortina.classList.contains("hidden")) return;
        mo?.disconnect();
        if (cortina.classList.contains("instant") || scrollY > alto / 2) return;
        base.querySelectorAll<HTMLElement>(HERO).forEach(lanzar);
      });
      mo.observe(cortina, { attributes: true, attributeFilter: ["class"] });
    }

    return () => {
      io.disconnect();
      mo?.disconnect();
      enCurso.forEach((a) => a.cancel());
      lista.forEach((el) => el.removeAttribute("data-ap"));
    };
  }, [raiz]);

  return null;
}
