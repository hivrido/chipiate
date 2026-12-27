# Chipiate PLAY

Plataforma de series y películas. Es el catálogo de Hivrido PLAY (`skynet/hivrido`)
como sitio propio, con la marca Chipiate. Son dos copias: un cambio en una no llega a la otra.

- Next 16.5, React 19, Tailwind 4. Puerto 3440: `npm run dev`, `npm run build`, `npm run start`, `npm run lint`.
- `/` es el catálogo, `/play/<id>/` la ficha de cada obra, `/okupas/` la serie con sus episodios.
- **Todo el contenido sale de `app/lib/catalog.ts`**: filas, slider, buscador, fichas y sitemap se derivan de esa lista. No inventar datos: lo que falta va con `isPlaceholder`.
- Un afiche nuevo necesita sus variantes `-640.webp` y `-960.webp` y su línea en `CON_VARIANTES` (`app/components/play/Poster.tsx`).
- Contacto: `app/lib/contacto.ts`. Sin mail propio todavía. El WhatsApp y el Instagram hoy son los de Hivrido; el enlace de Instagram también está escrito en `PlayFooter.tsx`.
- Logo: el arte de `public/images/logo/CHIPIATE_logo-final.svg` tal cual (letras blancas con volumen y la A en degradé), servido en `chipiate-logo.webp`. `app/components/ui/LogoAnimated.tsx` lo separa por letra y le suma los trazos en amarillo `#FFC21A`; animación en `.hv-logo` (`app/globals.css`). Íconos: la C (`favicon.svg`, `apple-touch-icon.png`, `images/logo/chipiate-512.png`). El azul no va.
- **Desde el 26/12/2026 Chipiate es la plataforma y Suvidon la oferta de agentes** (antes era al revés; el tag `antes-del-intercambio` guarda lo anterior). Los dos sitios no se enlazan ni se redirigen entre sí, a pedido.
- La dirección pública sale de `SITIO_URL` (`app/lib/sitio.ts`) o, sin ella, de la de Vercel.
- Sin analítica: la etiqueta de Google Ads de Hivrido no se copió a propósito.

## Publicar

Repo público `https://github.com/hivrido/chipiate`, rama `main`; el push no
publica. Proyecto `chipiate` de Vercel (equipo fuxxia), en
https://chipiate.vercel.app: se publica desde una copia limpia de `HEAD`.
`vercel.json` declara `nextjs`.

## Botones de reproducir

- Todo botón de ver es la píldora dorada PLAY (`app/components/ui/BotonPlay.tsx`,
  clase `play-btn`, 40 px). No va en el logo. El `aria-label` dice qué se ve.
- Si es un tráiler o teaser, lo aclara `RotuloTrailer` aparte, nunca el botón.
- «Más info» y «Ver ficha» van en violeta con haz (`hp-btn is-primary`).
