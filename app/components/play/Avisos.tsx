import Link from "next/link";

/** Lo que se ve mientras responde el panel. */
export const Cargando = () => <div className="pg-carga" role="status"><span className="hp-sr">Cargando</span><i /><i /><i /></div>;
/** Un enlace personal que no existe o que ya venció. */
export function NoEsta({ titulo = "Este enlace ya no sirve", children = "Puede haber vencido o estar incompleto. Copialo entero desde el mensaje que te llegó, o escribinos y lo resolvemos." }: { titulo?: string; children?: React.ReactNode }) {
  return (
    <header className="pg-cabeza">
      <h1 className="pg-titulo is-medio">{titulo}</h1>
      <p className="pg-bajada">{children}</p>
      <div className="hp-hero-actions"><Link href="/" className="hp-btn is-primary">Volver a la portada</Link><Link href="/contacto/" className="hp-btn is-ghost">Escribinos</Link></div>
    </header>
  );
}
