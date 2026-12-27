import Marco from "./Marco";

/** Un texto legal: el índice al costado y las secciones numeradas. Hasta que lo revise un abogado, dice que es un borrador. */
export type Seccion = { id: string; titulo: string; cuerpo: React.ReactNode };
export default function Legal({ titulo, bajada, secciones, al }: { titulo: string; bajada: string; secciones: Seccion[]; al: string }) {
  return (
    <Marco>
      <div className="pg">
        <header className="pg-cabeza">
          <h1 className="pg-titulo is-medio">{titulo}</h1>
          <p className="pg-bajada">{bajada}</p>
          <p className="le-borrador" role="note"><b>Borrador para revisión de un abogado.</b> Todavía no es la versión definitiva. Actualizado el {al}.</p>
        </header>
        <div className="le">
          <nav aria-label="En esta página"><ol>{secciones.map((s) => <li key={s.id}><a href={`#${s.id}`}>{s.titulo}</a></li>)}</ol></nav>
          <article>{secciones.map((s, i) => <section key={s.id} id={s.id}><h2><span>{i + 1}</span>{s.titulo}</h2>{s.cuerpo}</section>)}</article>
        </div>
      </div>
    </Marco>
  );
}
