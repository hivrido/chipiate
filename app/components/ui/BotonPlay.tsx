import "./boton-play.css";

/** Cara de la píldora dorada PLAY. Va dentro de un link, botón o span con la
    clase `play-btn`; quien la usa pone el `aria-label`. */
export function CaraPlay({ cargando = false }: { cargando?: boolean }) {
  return (
    <>
      <span className="play-btn-ico" aria-hidden="true">
        {cargando ? (
          <span className="play-btn-carga" />
        ) : (
          <svg viewBox="0 0 24 24"><path d="M9 6.5v11l9-5.5z" fill="currentColor" /></svg>
        )}
      </span>
      <span className="play-btn-txt">Play</span>
    </>
  );
}

/** Rótulo de cine que aclara que lo que se reproduce es un adelanto. */
export function RotuloTrailer({ texto = "Tráiler" }: { texto?: string }) {
  return (
    <span className="rotulo-trailer">
      <span className="rotulo-trailer-txt">{texto}</span>
    </span>
  );
}
