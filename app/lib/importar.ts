/**
 * Pide un módulo diferido y, si la descarga falla, lo vuelve a intentar: un
 * corte de un segundo en la red del teléfono dejaba la pieza sin cargar por
 * el resto de la visita. Si tampoco así llega, devuelve null y quien lo usa
 * se queda con lo que ya está en pantalla.
 */
export async function importarConReintento<T>(cargar: () => Promise<T>, esperas = [600, 2500]): Promise<T | null> {
  for (let i = 0; ; i++) {
    try {
      return await cargar();
    } catch {
      if (i >= esperas.length) return null;
      await new Promise((r) => setTimeout(r, esperas[i]));
    }
  }
}
