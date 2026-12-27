# Chipiate

Plataforma argentina de series y películas propias: catálogo, artistas, eventos
con entrada, planes y el espacio de cada persona. Nació como copia de Hivrido PLAY
(`skynet/hivrido`): son dos copias, un cambio en una no llega a la otra.

- Next 16.5, React 19, Tailwind 4. Puerto 3440: `npm run dev`, `npm run build`, `npm run start`, `npm run lint`.
- **El único nombre visible es «Chipiate»**, sin «PLAY». Eslogan: «Chipiate. Hacete la película.»
- **Okupas no va en ningún lado**, a pedido (27/12/2026). Sus direcciones viejas llevan a la portada (`next.config.ts`).
- **Desde el 26/12/2026 Chipiate es la plataforma y Suvidon la oferta de agentes** (antes era al revés; el tag `antes-del-intercambio` guarda lo anterior). Los dos sitios no se enlazan ni se redirigen entre sí, a pedido.
- Está en prelanzamiento. Desde el 27/12/2026 el **Pase Fundador se paga de verdad con Mercado Pago** (lo abre y lo cierra el panel: `crm.cobro_real`) y los **planes y regalos se reservan sin pagar**: la reserva ocupa su cupo, no activa nada y se cancela desde `/mi-espacio/`. El pago de prueba solo existe si la base dice `demo`.

## Lo que se muestra y de dónde sale

Todo lo que se guarda vive en el panel (`skynet/chipiate-panel`, que se abre en `/panel`), y el navegador
nunca le habla: pasa siempre por el servidor de este sitio.

| Qué | Dónde |
|---|---|
| Catálogo de base: obras, créditos, tráilers | `app/lib/catalog.ts` |
| Lo que publica el panel, encima de esa base (se relee cada minuto) | `app/lib/publico.ts`. Si el panel no contesta, el catálogo se ve igual |
| La línea con el panel: clave, errores, quién está mirando | `app/lib/central.ts` |
| La puerta de los formularios, las compras y las entradas | `app/api/[que]/route.ts`: revisa el origen y deja pasar solo los campos que corresponden |
| Textos de permiso, estados y clases de evento | `app/lib/etiquetas.ts` |
| Páginas | `/`, `/play/<obra>/`, `/artistas/`, `/eventos/`, `/planes/`, `/mi-espacio/`, `/entrada/<enlace>/`, `/pagar/<enlace>/`, `/ver/<obra>/`, `/contacto/`, `/arrepentimiento/`, `/baja/`, `/terminos/`, `/privacidad/` |

- **No inventar datos.** Lo que falta dice «Pendiente de carga», y una obra con solo tráiler nunca dice que se puede ver entera.
- Quien entra con su enlace personal queda con la cookie `chi_yo`, que ningún script puede leer. No hay contraseñas.
- Un afiche nuevo necesita sus variantes `-640.webp` y `-960.webp` y su línea en `CON_VARIANTES` (`app/components/play/Poster.tsx`). Una obra sin afiche usa `SinAfiche`; los afiches grandes van con `PosterPrincipal`, para que el navegador no los baje antes de tiempo.
- **Los estilos se importan todos juntos y en orden en `app/layout.tsx`**: si una página importa el suyo, el orden cambia según por dónde se entra.
- Los títulos grandes usan `--hp-titular` (`play.css`): con menos interlineado, la tilde de una mayúscula pisa el renglón de arriba.
- Contacto: `app/lib/contacto.ts`. Sin mail propio todavía. El WhatsApp y el Instagram son los de Hivrido.
- Logo: el arte de `public/images/logo/CHIPIATE_logo-final.svg` tal cual (letras blancas con volumen y la A en degradé), servido en `chipiate-logo.webp`. `app/components/ui/LogoAnimated.tsx` lo separa por letra y le suma los trazos en amarillo `#FFC21A`; animación en `.hv-logo` (`app/globals.css`). Íconos: la C (`favicon.svg`, `apple-touch-icon.png`, `images/logo/chipiate-512.png`). El azul no va.
- Una página que muestra quién entró (`quien()`) lleva `await connection()` arriba: si se genera sin planes ni eventos queda fija y no se entera cuando se publica el primero.
- `/artistas/` va por grupos; quien no tiene foto lleva ficha compacta, sin afiche repetido.
- Los números 01 a 05 del destacado no llevan recuadro de luz, a pedido.
- Sin analítica de terceros: la etiqueta de Google Ads de Hivrido no se copió a propósito. El recorrido (visita, tráiler, interesado) se cuenta en el panel, sin cookies y sin guardar quién fue.
- Los textos de `/terminos/`, `/privacidad/`, `/arrepentimiento/` y `/baja/` son **borradores para que los revise un abogado**, y así lo dicen.

## Botones de ver

- Es siempre la píldora dorada (`app/components/ui/BotonPlay.tsx`, clase `play-btn`). Con solo tráiler dice **«Ver tráiler»**; «Ver ahora» queda para una obra completa con video. Nunca «Play».
- El tráiler se ve adentro del sitio. Si el dueño del video no lo permite (YouTube con edad), se avisa y se abre allá.
- «Más info» y «Ver ficha» van en violeta con haz (`hp-btn is-primary`).

## Variables (`.env.example`)

`CENTRAL_URL` y `CHIPIATE_SITIO_CLAVE` conectan con el panel, `SITIO_URL` fija la
dirección pública (canonical, sitemap y tarjetas para compartir) y `VIDEO_CLAVE`
sirve los videos de prueba. Sin las dos primeras el sitio anda, pero los
formularios contestan que no pudieron conectarse.

`node scripts/muestra.mjs` arma los videos de prueba en `muestra/` (fuera de git,
pide ffmpeg). Llevan «VIDEO DE PRUEBA» grabado en la imagen.

## Publicar

Repo público `https://github.com/hivrido/chipiate`, rama `main`; el push no
publica. Proyecto `chipiate` de Vercel (equipo fuxxia), en
https://chipiate.vercel.app: se publica desde una copia limpia de `HEAD`.
`vercel.json` declara `nextjs`. Un cambio que toca a los
dos va **primero en el panel y después acá**. La plataforma está en producción
desde el 27/12/2026, con `CENTRAL_URL`, `CHIPIATE_SITIO_CLAVE` y `SITIO_URL` en Vercel.
El menú muestra planes, eventos y artistas recién cuando hay alguno publicado.

**El panel de gestión se abre en `/panel`** (`next.config.ts` le pasa esos pedidos al
proyecto `chipiate-panel`). No tiene nada que ver con el CRM de Hivrido. Ya no hay
demostración aparte: `chipiate-demo` redirige acá.
