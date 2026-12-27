"use client";

/** Cuando algo falla al armar una página. El resto del sitio sigue andando. */

import { useEffect } from "react";
import Marco from "./components/play/Marco";

export default function Fallo({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => { console.error("[chipiate] página", error); }, [error]);
  return (
    <Marco>
      <div className="pg">
        <header className="pg-cabeza" role="alert">
          <h1 className="pg-titulo is-medio">Se cortó la función</h1>
          <p className="pg-bajada">Fue un problema nuestro y suele durar poco. Probá de nuevo: no perdiste nada de lo que hiciste.</p>
          <div className="hp-hero-actions"><button type="button" className="hp-btn is-gold" onClick={() => retry()}>Probar de nuevo</button>
            {/* Una carga entera: si lo que falló fue el código de la página, volver con un Link lo repite. */}
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <a href="/" className="hp-btn is-ghost">Volver a la portada</a></div>
        </header>
      </div>
    </Marco>
  );
}
