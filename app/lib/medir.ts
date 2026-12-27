declare global {
  interface Window { gtag?: (...args: unknown[]) => void }
}

/**
 * Un evento de medición. No hace nada mientras el sitio no tenga su propia
 * etiqueta de Google. Ningún parámetro lleva datos de la persona.
 */
export function medir(evento: string, params: Record<string, string | number> = {}) {
  if (typeof window === "undefined") return;
  window.gtag?.("event", evento, { ...params, page_path: location.pathname });
}
