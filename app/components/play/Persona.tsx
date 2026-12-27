import Link from "next/link";

/** Alguien del elenco o del equipo. Con perfil publicado, lleva a su página. */
export type Quien = { nombre: string; rol: string; slug?: string | null; foto?: string | null };

/* Primera y última palabra con mayúscula: "Mariano De La Canal" → MC. */
function initials(name: string) {
  const words = name.split(/\s+/).filter((w) => /^\p{Lu}/u.test(w));
  const pick = words.length > 1 ? [words[0], words[words.length - 1]] : words;
  return pick.map((w) => w[0]).join("") || name[0];
}
export default function Persona({ nombre, rol, slug, foto }: Quien) {
  const dentro = (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element -- la foto viene del panel, en su tamaño */}
      <span className="tv-avatar" aria-hidden="true">{foto ? <img src={foto} alt="" loading="lazy" decoding="async" /> : initials(nombre)}</span>
      <span className="tv-person-name">{nombre}</span>
      <span className="tv-person-role">{rol}</span>
    </>
  );
  return slug ? <Link href={`/artistas/${slug}/`} className="tv-person is-link" draggable={false}>{dentro}</Link> : <div className="tv-person">{dentro}</div>;
}
