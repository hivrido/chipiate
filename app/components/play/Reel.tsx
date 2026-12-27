"use client";

import { useState } from "react";
import { CaraPlay } from "../ui/BotonPlay";

/** El reel de un artista. Se carga recién al tocarlo; si no es de YouTube ni de Vimeo, se abre en su sitio. */
export default function Reel({ url, nombre }: { url: string; nombre: string }) {
  const [on, setOn] = useState(false), yt = /(?:youtu\.be\/|[?&]v=|\/(?:embed|shorts)\/)([\w-]{11})/.exec(url)?.[1], vimeo = /vimeo\.com\/(?:video\/)?(\d+)/.exec(url)?.[1];
  const src = yt ? `https://www.youtube-nocookie.com/embed/${yt}?autoplay=1&rel=0` : vimeo ? `https://player.vimeo.com/video/${vimeo}?autoplay=1&dnt=1` : null;
  if (!src) return <p className="ap-reel-fuera"><a href={url} target="_blank" rel="noopener noreferrer" className="hp-btn is-primary">Ver el reel</a></p>;
  return (
    <div className="ap-reel">
      {on ? <iframe src={src} title={`Reel de ${nombre}`} allow="autoplay; fullscreen; picture-in-picture" allowFullScreen />
        : <button type="button" onClick={() => setOn(true)} style={yt ? { backgroundImage: `url('https://i.ytimg.com/vi/${yt}/hqdefault.jpg')` } : undefined} aria-label={`Ver el reel de ${nombre}`}><span className="play-btn"><CaraPlay texto="Ver el reel" /></span></button>}
    </div>
  );
}
