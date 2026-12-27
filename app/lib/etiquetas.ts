/* Los nombres de las clases que manda el panel, y los textos que la persona acepta. */

export const CLASE_EVENTO: Record<string, string> = { premiere: "Premiere", especial: "Función especial", avant: "Avant-première VIP", encuentro: "Encuentro con el elenco", show: "Batalla o show", taller: "Taller", casting: "Casting abierto", set: "Visita al set", vivo: "Transmisión en vivo" };
export const TIPO_CONTENIDO: Record<string, string> = {
  detras: "Detrás de escena", diario: "Diario de rodaje", casting: "Casting", lectura: "Lectura de guion", comentada: "Escena comentada", improvisacion: "Improvisación", freestyle: "Freestyle", entrevista: "Entrevista", pregunta: "Pregunta de miembros", saludo: "Saludo grabado", vivo: "Transmisión en vivo", playlist: "Playlist del personaje",
};
export const PLAN: Record<string, string> = { comunidad: "Comunidad", chipiate: "Chipiate", vip: "Chipiate VIP" };
export const PENDIENTE = "Pendiente de carga";

/** El permiso, tal como se guarda. Lo agrega el servidor: lo que quede registrado es siempre esto. */
export const PERMISO = {
  aviso: "Acepto que Chipiate guarde estos datos para avisarme de estrenos, eventos y novedades. Puedo pedir la baja cuando quiera.",
  reservar: "Acepto que Chipiate guarde estos datos para gestionar mi entrada y avisarme de este evento y de lo que viene. Puedo pedir la baja cuando quiera.",
  comprar: "Quiero que Chipiate me avise de estrenos, eventos y novedades. Puedo pedir la baja cuando quiera.",
};
