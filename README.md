# Chipiate

Plataforma argentina de series y películas: catálogo, artistas, eventos con entrada y planes.

- Next.js 16 (App Router), React 19, TypeScript y Tailwind CSS 4
- El catálogo de base está en `app/lib/catalog.ts`; lo demás se publica desde un panel aparte

```bash
npm install
npm run dev     # http://localhost:3440
npm run build
npm run lint
```

Las variables están en `.env.example`. Sin ellas el sitio muestra el catálogo de base.
