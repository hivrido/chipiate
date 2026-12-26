# CLAUDE.md — Chipiate

Sitio de Chipiate: la oferta de agentes de IA (agentes, planes, servicios,
productos digitales, planes y «Armá tu colmena») como portada, en español e
inglés, con una página por rubro. Respondé siempre en español.

## Identidad

- Todo el sitio dice **Chipiate**: textos, mensajes de WhatsApp, metadatos y
  datos estructurados. No se nombra ninguna otra marca.
- Colores, tipografías y movimiento: fondo `#0a0a0a`, violeta `#7C3AED` /
  `#A78BFA`, magenta `#FF1B8D`, dorado sutil. Orbitron para títulos y Rubik
  para texto (`app/fonts/`).
- **El verde no va** (pedido del 24/12/2026): acentos, estados y tildes van en
  violeta o magenta. Queda verde solo lo de WhatsApp: el botón flotante, el que
  manda el mensaje y los chats que lo imitan.
- Logo: las letras cromadas en celeste y magenta. El original pesado vive en
  `contenido/` (fuera del repo). En la web, `app/components/ui/Logo.tsx`
  dibuja los trazos de las 8 letras (sacados del original) y **termina en
  blanco**, a pedido; el cromado (`public/images/logo/chipiate.png`) queda
  para la imagen al compartir y los datos estructurados.
  Desde el 23/12/2026 el azul no va: el trazo y el barrido de la animación
  y el favicon son amarillos (`#FFC21A` / `#FFEAA0`), con el magenta del
  favicon intacto. El PNG cromado sigue en celeste hasta rehacerlo.
- **Valor agregado: internet gratis + VPN.** Los planes pagos incluyen datos
  móviles —internet dondequiera que estés, aunque no haya Wi-Fi— y una VPN
  (`INTERNET` y `VPN` en `app/lib/oferta.ts`). El 22/12/2026 el sitio dijo
  solo «VPN incluida», porque una VPN sola no da internet; desde que Chipiate
  contrata los datos vuelve a decir «Internet gratis dondequiera que estés».
  A pedido, el sitio no dice cómo se entregan los datos ni quién los provee.
  Vienen en paquetes con tope: **nunca decir «ilimitado»**, y la pregunta
  frecuente aclara que funciona en celulares compatibles. El internet, con
  ícono de globo, va en el lema del hero, del loader y de la imagen al
  compartir, la cinta, el universo de canales, «Armá tu colmena» (bajo el
  precio del plan pago, el final del armado y el mensaje de WhatsApp; con
  Gratis se apaga), el pie y la descripción. La VPN, con escudo, va en la
  cinta, la barra de estado de los celulares animados, el mensaje de
  WhatsApp, el pie y su pregunta frecuente. En el plan, «Internet gratis» va
  bajo el precio y sin «+ VPN»: con una línea propia o un texto más largo, el
  Black anual no entra en el celular.
- Encabezado: el botón violeta a fucsia cambia de idioma (a la misma página
  en la otra lengua). La píldora dorada es «Empezar» dentro del celular de
  «Armá tu colmena».
- WhatsApp, precios (Prueba · Oro particular 9 · Diamante PYMES 19 ·
  BlackVIP Empresas 99 USD/mes, con la promo de fundadores del 50%: sin ella
  son 18 · 38 · 198; vence el 1/1/2027 o a los 200 usuarios, ver `PROMO` en
  `app/lib/oferta.ts`) y la etiqueta de Google Ads (`app/layout.tsx`) son los mismos que
  usa la casa, a pedido: los contactos llegan al mismo número.
- No inventar datos: testimonios, cifras o escasez solo si son reales.

## Comandos

```bash
npm run dev     # puerto 3440
npm run build   # next build --webpack; prerenderiza todo
npm run start
npm run lint
```

| Atajo | Acción |
|---|---|
| `out` | `npm run build` y verificar que salga limpio |
| `dev` | `npm run dev` |
| `lint` | `npm run lint` |
| `git` | build, commit de lo pendiente y `git push origin main` |
| `vercel` | deploy a producción |
| `deploy` | `git` + `vercel` |

## Deploy

- Repo: `https://github.com/hivrido/chipiate` (público), rama `main`.
- Vercel: proyecto `chipiate` del equipo fuxxia. URL pública:
  `https://chipiate.vercel.app` (constante `SITE` en `app/lib/sitio.ts`; si
  llega un dominio propio, se cambia ahí y en Vercel).
- Antes de commitear, siempre `npm run build`. Commits en español, en
  imperativo, con prefijo (`feat:`, `fix:`, `perf:`, `chore:`) y describiendo
  el efecto para el usuario.
- Deploy manual desde una copia limpia de `HEAD` (Git Bash), para que no suba
  nada sin versionar:

  ```bash
  D=$(mktemp -d) && git archive HEAD | tar -x -C "$D" && cp -r .vercel "$D/" \
    && (cd "$D" && npx vercel deploy --prod --yes); rm -rf "$D"
  ```

## Arquitectura

- Next.js 16.5 (App Router), React 19.2, TypeScript, Tailwind 4 sin
  `tailwind.config` (tokens en `app/globals.css`). Todo `○`/`●`: estático.
- Rutas: `/` y `/en/` (portada), `/<rubro>/` y `/en/<rubro>/` (7 rubros,
  `generateStaticParams` + `dynamicParams = false`). El prefijo de cada idioma
  es `RUTA` en `app/lib/oferta.ts` (`""` y `"/en"`).
- Un solo layout raíz con `lang="es-AR"`; las páginas en inglés lo corrigen con
  `<IdiomaIngles />` (`app/lib/schema.tsx`) antes de pintar.
- Fuente única de contenido: `app/lib/oferta.ts` (oferta, rubros, textos ES/EN),
  `app/lib/arma-colmena.ts` (cuestionario y mensaje), `app/lib/oferta-explicado.ts`.
  Los componentes de `app/_oferta/` solo arman.
- Anclas del menú y del pie: `#como-funciona`, `#oferta`, `#rubros`,
  `#preguntas` y `#arma` (el celular de «Armá tu colmena»). Lenis las recorre
  con `anchors`; en táctil, `scroll-margin-top` las deja debajo del header.
- `ColmenaModulos.tsx` (panal 3D de seis módulos con su consola) cierra la
  sección «Agentes, equipo o las dos cosas», debajo de las pestañas; y
  `CasosAnillo.tsx` («Ya corren solos», `#casos`) va después de las preguntas
  frecuentes. Vienen de `/colmena-agentes` de la casa; textos en `modulos` y
  `casos` de `oferta.ts`, fotos en `public/images/casos/`. El motor del anillo
  (`app/components/ui/warp-carousel.tsx`) se baja al acercarse a la sección.
- Fondo del hero: `Plasma.tsx` + `plasma-gl.ts` (`app/components/immersive/`),
  un shader a 30 cuadros y resolución contenida que se carga con la página ya
  lista; el respaldo es un degradado en `immersive.css`. El panal (`Hive.tsx` +
  `hive-gl.ts`) va en la sección de abajo, «Así se usa», con la misma lógica.
- Navidad (`app/components/navidad/`, fechas y saludos en `app/lib/navidad.ts`):
  del 1/12 al 6/1, en las portadas, el árbol de luces en cada entrada; en los
  rubros, solo nieve. Puny lleva gorro. Se prende y se apaga sola; con
  `?navidad` en la dirección se ve siempre.
- Lumen (`app/components/immersive/lumen.ts`): la luz de los botones, un solo
  contexto WebGL. El `:hover` de un botón nuevo se escribe con `.lumen-pulso`.
- `app/components/layout/Pie.tsx` (componente) y `movimiento-pie.ts` (su
  animación) no pueden llamarse igual con distinta mayúscula: Windows no los
  distingue.

## Verificar

Después de un cambio visual, mirarlo en el navegador a 360, 390 y 1366 px, en
los dos idiomas, y recorrer «Armá tu colmena» hasta el mensaje de WhatsApp.
