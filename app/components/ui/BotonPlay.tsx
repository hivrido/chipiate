
/** Cara de la píldora dorada. Va dentro de un link, botón o span con la clase
    `play-btn`; quien la usa pone el `aria-label`. Dice «Ver tráiler» salvo que
    la obra entera esté para ver. */
export function CaraPlay({ texto = "Ver tráiler", cargando = false }: { texto?: string; cargando?: boolean }) {
  return (
    <>
      <span className="play-btn-ico" aria-hidden="true">
        {cargando ? (
          <span className="play-btn-carga" />
        ) : (
          <svg viewBox="0 0 24 24"><path d="M9 6.5v11l9-5.5z" fill="currentColor" /></svg>
        )}
      </span>
      <span className="play-btn-txt">{texto}</span>
    </>
  );
}

/** Rótulo de cine sobre la portada del video, cuando no es un tráiler: «Teaser», «Adelanto». */
export function RotuloTrailer({ texto }: { texto: string }) {
  return (
    <span className="rotulo-trailer">
      <span className="rotulo-trailer-txt">{texto}</span>
    </span>
  );
}
