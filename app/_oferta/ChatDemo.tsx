"use client";

/**
 * «Así se usa»: una conversación de WhatsApp de ejemplo, hecha con HTML y CSS,
 * que se reproduce burbuja por burbuja al entrar en pantalla: el audio del
 * dueño, la pieza para aprobar, el «dale», la confirmación y, más tarde, el
 * aviso de un turno y, si la conversación lo trae, el cobro en marcha.
 *
 * Las burbujas son texto real dentro de un figure: el lector de pantalla las
 * lee en orden, y el figcaption aclara que es un ejemplo ilustrativo. Sin
 * JavaScript o con movimiento reducido se ven todas juntas: el script recién
 * las oculta (`is-listo`) cuando puede animarlas (`is-vivo`). El espacio está
 * reservado desde el principio, así que la página no salta.
 */
import { useEffect, useRef } from "react";
import { medir } from "../lib/medir";
import type { Lang } from "../lib/oferta";
import { TEXTOS_EXPLICADO, type Conversacion, type PiezaReal } from "../lib/oferta-explicado";
import { v } from "../components/demo/demo-base";

const ondas = [5, 9, 14, 8, 12, 18, 11, 7, 15, 10, 6, 13, 17, 9, 12, 7, 10, 14, 8, 5];

/* La hora de cada burbuja, como en WhatsApp: de pedir a publicar pasan
   minutos; el turno llega horas después y el cobro sale enseguida. */
const HORA = { audio: "10:02", pieza: "10:03", dale: "10:05", publicado: "10:06", aviso: "16:41", cobro: "16:42" };
const Hora = ({ h }: { h: string }) => <time className="ofx-hora">{h}</time>;

/* La imagen del chat mide como mucho 270 px de ancho (la burbuja); en el
   teléfono, unos 80vw − 62 px (medido de 320 a 414 px). */
const TAMANO_PIEZA = "(max-width: 414px) calc(80vw - 62px), 270px";
const srcSetDe = (p: PiezaReal) =>
  p.anchos
    ? [...p.anchos.map((w) => `${p.src.replace(/\.webp$/, `-${w}.webp`)} ${w}w`), `${p.src} ${p.ancho}w`].join(", ")
    : undefined;

export default function ChatDemo({ lang, chat, rubro }: { lang: Lang; chat: Conversacion; rubro: string }) {
  const u = TEXTOS_EXPLICADO[lang].uso;
  const { pieza } = chat;
  const caja = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = caja.current;
    if (!el) return;
    const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
    /* Clases puestas a mano: son solo presentación y no deben re-renderizar. */
    if (!quieto) el.classList.add("is-listo");
    let visto = false;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting || visto) return;
        visto = true;
        medir("demo_chat_view", { rubro });
        if (!quieto) el.classList.add("is-vivo");
        io.disconnect();
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [rubro]);

  return (
    <figure className="ofx-chat" ref={caja}>
      <div className="ofx-chat-cab" aria-hidden="true">
        <span className="ofx-chat-avatar">H</span>
        <span>
          <b>{u.contacto}</b>
          <small>{u.enLinea}</small>
        </span>
        <em className="ofx-chat-ejemplo">{u.ejemplo}</em>
      </div>

      <div className="ofx-chat-hilo">
        {/* 1 · El audio del dueño */}
        <div className="ofx-burbuja is-yo" style={v({ "--d": 0.3 })}>
          <p className="sr-only">{u.vos}:</p>
          <div className="ofx-audio" aria-hidden="true">
            <span className="ofx-audio-play" />
            <span className="ofx-audio-onda">
              {ondas.map((h, i) => <i key={i} style={{ height: `${h}px` }} />)}
            </span>
            <span className="ofx-audio-dur">{chat.duracion}</span>
          </div>
          <p className="ofx-audio-tx"><small>{u.transcripcion}</small>{chat.audio[lang]}</p>
          <Hora h={HORA.audio} />
        </div>

        <div className="ofx-escribe" style={v({ "--d": 1.3 })} aria-hidden="true"><i /><i /><i /></div>

        {/* 2 · La pieza para aprobar: real, como foto de WhatsApp, o dibujada */}
        <div className={`ofx-burbuja${"src" in pieza ? " is-foto" : ""}`} style={v({ "--d": 2.4 })}>
          <p className="ofx-remite"><b>{u.agente}</b><i>{u.ia}</i></p>
          <p>{u.listo}</p>
          {"src" in pieza ? (
            // eslint-disable-next-line @next/next/no-img-element -- el sitio sirve las imágenes sin optimizar: el archivo ya viene a su tamaño
            <img
              className="ofx-pieza-img"
              src={pieza.src}
              srcSet={srcSetDe(pieza)}
              sizes={pieza.anchos ? TAMANO_PIEZA : undefined}
              width={pieza.ancho}
              height={pieza.alto}
              alt={pieza.alt[lang]}
              loading="lazy"
              decoding="async"
            />
          ) : (
            <div className="ofx-pieza" role="img" aria-label={`${pieza.titulo[lang]} — ${pieza.detalle[lang]}`}>
              <span className="ofx-pieza-marca">{u.tuMarca}</span>
              <b>{pieza.titulo[lang]}</b>
              <span className="ofx-pieza-det">{pieza.detalle[lang]}</span>
            </div>
          )}
          <p className="ofx-posteo">{chat.posteo[lang]}</p>
          <Hora h={HORA.pieza} />
        </div>

        {/* 3 · El OK */}
        <div className="ofx-burbuja is-yo is-corta" style={v({ "--d": 4.3 })}><p><span className="sr-only">{u.vos}: </span>{u.dale}<Hora h={HORA.dale} /></p></div>

        <div className="ofx-escribe" style={v({ "--d": 5 })} aria-hidden="true"><i /><i /><i /></div>

        {/* 4 · Publicado */}
        <div className="ofx-burbuja" style={v({ "--d": 5.9 })}><p className="ofx-remite"><b>{u.agente}</b><i>{u.ia}</i></p><p>{chat.publicado[lang]}</p><Hora h={HORA.publicado} /></div>

        {/* 5 · Más tarde, el aviso */}
        <p className="ofx-chat-sep" style={v({ "--d": 7.1 })}><span>{u.masTarde}</span></p>
        <div className="ofx-burbuja is-aviso" style={v({ "--d": 7.6 })}><p className="ofx-remite"><b>{u.agente}</b><i>{u.ia}</i></p><p>{chat.aviso[lang]}</p><Hora h={HORA.aviso} /></div>

        {/* 6 · El cobro, ya en marcha */}
        {chat.cobro ? (
          <>
            <div className="ofx-escribe" style={v({ "--d": 8.5 })} aria-hidden="true"><i /><i /><i /></div>
            <div className="ofx-burbuja is-aviso is-cobro" style={v({ "--d": 9.4 })}><p>{chat.cobro[lang]}</p><Hora h={HORA.cobro} /></div>
          </>
        ) : null}
      </div>

      <figcaption className="ofx-chat-pie">{u.caption}</figcaption>
    </figure>
  );
}
