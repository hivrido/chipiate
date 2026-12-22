# Chipiate

Agentes de IA que trabajan para tu negocio: crean contenido, publican, hacen la
pauta, atienden clientes y ordenan la administración. Vos aprobás todo desde
WhatsApp.

Sitio en español (`/`) e inglés (`/en/`), con una página por rubro
(`/<rubro>/` y `/en/<rubro>/`).

## Stack

- Next.js 16 (App Router), React 19 y TypeScript
- Tailwind CSS 4 (los tokens viven como variables en `app/globals.css`)
- GSAP y Lenis para el movimiento; WebGL propio para el fondo de colmena, la
  luz de los botones y PUNY
- Publicado en Vercel; todas las páginas se generan en el build

## Comandos

```bash
npm install
npm run dev     # http://localhost:3440
npm run build   # compila y prerenderiza las 16 páginas
npm run start   # sirve el build en el puerto 3440
npm run lint
```

## Dónde se edita cada cosa

| Qué | Dónde |
|---|---|
| Precios, planes, agentes, rubros, textos ES/EN | `app/lib/oferta.ts` |
| Preguntas de «Armá tu colmena» y el mensaje de WhatsApp | `app/lib/arma-colmena.ts` |
| Ejemplos de uso, semana y calculadora | `app/lib/oferta-explicado.ts` |
| Número de WhatsApp | `app/lib/contacto.ts` |
| Dirección pública del sitio (canonical, sitemap) | `app/lib/sitio.ts` |
| Menú y pie | `app/components/layout/Header.tsx`, `Pie.tsx` |
| Logo | `app/components/ui/Logo.tsx` + `public/images/logo/` |

## Estructura

```
app/
  page.tsx, [rubro]/page.tsx        portada y rubros en español
  en/page.tsx, en/[rubro]/page.tsx  lo mismo en inglés
  _oferta/                          las secciones de la página
  components/                       layout, ui, colmena, catálogo, demos, efectos
  lib/                              datos y utilidades
public/
  images/logo, images/og            logo y tarjetas para compartir
  favicon.svg, favicon.ico, apple-touch-icon.png
```
