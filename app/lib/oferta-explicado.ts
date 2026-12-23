/**
 * Agentes explicado para quien no es técnico: la conversación de ejemplo
 * («Así se usa»), la semana antes y después y la calculadora de tiempo. Es
 * parte de los datos de la oferta (oferta.ts) en un archivo propio para no
 * seguir engordando aquel; planes, precios y números de WhatsApp siguen
 * saliendo de allá.
 *
 * Regla de los textos: se habla de lo que la persona hace hoy y deja de
 * hacer, no de tecnología. Los títulos de estos bloques no dicen «agente»,
 * «IA», «automatización» ni «CRM». Nada promete clientes, ventas ni
 * resultados: las conversaciones son ejemplos y así se presentan.
 *
 * Cada rubro de RUBROS tiene su conversación y sus tres filas del antes y
 * después; la página general usa el ejemplo de estética.
 */
import type { L } from "./oferta";

/* ── La conversación de «Así se usa» ─────────────────────────────────── */

export type Conversacion = {
  /** Lo que dice el audio del dueño (se muestra como transcripción). */
  audio: L;
  /** Duración que figura en la burbuja del audio. */
  duracion: string;
  /** La pieza gráfica de ejemplo: dibujada con CSS o, si la hay, una real. */
  pieza: PiezaDibujada | PiezaReal;
  /** El texto del posteo que acompaña a la pieza. */
  posteo: L;
  /** Confirmación después del «Dale». */
  publicado: L;
  /** El aviso que llega más tarde: un turno, una reserva, una visita. */
  aviso: L;
  /** Lo que sigue al aviso, si lo hay: el cobro ya en marcha. */
  cobro?: L;
};

/** Un título y un detalle sobre el degradé de la casa, con «Tu marca» arriba. */
export type PiezaDibujada = { titulo: L; detalle: L };
/**
 * Una pieza hecha para una marca de verdad. Las imágenes del sitio se sirven
 * sin optimizar, así que el archivo ya llega a su tamaño (unos 640 px de
 * ancho: en el chat se ve a menos de 300). Y si cambia, cambia su nombre:
 * /images se cachea un año.
 */
/**
 * Una imagen real. `anchos`, si está, lista las copias más chicas que hay al
 * lado del archivo (`nombre-320.webp`, `nombre-480.webp`): el navegador elige
 * la que alcanza para la pantalla y no baja la grande de más.
 */
export type PiezaReal = { src: string; ancho: number; alto: number; anchos?: number[]; alt: L };

/* ── La semana, antes y después ──────────────────────────────────────── */

export type Icono = "diseno" | "historias" | "mensajes" | "agenda" | "cobro" | "resumen" | "catalogo" | "video" | "seguimiento" | "resenas";
export type FilaSemana = { icono: Icono; hoy: L; con: L };

export type Explicado = { chat: Conversacion; semana: FilaSemana[] };

const ESTETICA_CHAT: Conversacion = {
  audio: {
    es: "Me quedan los últimos turnos de esta semana, a las 18 y a las 19. Armame algo para publicar.",
    en: "I've got my last slots this week, at 6 and 7 pm. Put something together I can post.",
  },
  duracion: "0:12",
  pieza: {
    src: "/images/agentes/sindy-ultimos-turnos.webp",
    ancho: 640,
    alto: 800,
    anchos: [320, 480],
    alt: {
      es: "Flyer de Sindy Estética Integral: «Últimos turnos. Reservá tu horario: 18 o 19 hs». Estética, belleza y bienestar.",
      en: "Flyer for Sindy Estética Integral: “Last appointments. Book your slot: 6 or 7 pm.” Beauty, aesthetics and wellness.",
    },
  },
  posteo: {
    es: "Últimos turnos de la semana ✨ Reservá tu horario: 18 o 19 hs. Escribinos por WhatsApp.",
    en: "Last appointments this week ✨ Book your slot: 6 or 7 pm. Message us on WhatsApp.",
  },
  publicado: {
    es: "Publicado en Instagram y en historias ✅. Te aviso cuando alguien pida turno.",
    en: "Posted on Instagram and in stories ✅. I'll let you know when someone books.",
  },
  aviso: {
    es: "Nueva clienta: Laura pidió turno para el miércoles 18 h. Ya está agendado y le mandamos el recordatorio.",
    en: "New client: Laura booked for Wednesday at 6 pm. It's on your calendar and we sent her a reminder.",
  },
  cobro: {
    es: "Ya se le envió el link de pago y los datos para la transferencia. Te informo en cuanto confirme el pago.",
    en: "We've sent her the payment link and the bank transfer details. I'll let you know as soon as she pays.",
  },
};

/** La página general: el ejemplo de estética y las seis filas completas. */
export const EXPLICADO_GENERAL: Explicado = {
  chat: ESTETICA_CHAT,
  semana: [
    {
      icono: "diseno",
      hoy: { es: "A la noche diseñás la pieza y escribís el texto", en: "At night you design the post and write the caption" },
      con: { es: "Mandás un audio y te llega lista para aprobar", en: "You send a voice note and get it ready to approve" },
    },
    {
      icono: "historias",
      hoy: { es: "Subís historias todos los días", en: "You post stories every single day" },
      con: { es: "Se publican solas cuando las aprobás", en: "They go out on their own once you approve them" },
    },
    {
      icono: "mensajes",
      hoy: { es: "Contestás «¿precio?» 20 veces por día", en: "You answer “how much?” 20 times a day" },
      con: { es: "Le contestan a cada clienta, a cualquier hora", en: "Every client gets an answer, at any hour" },
    },
    {
      icono: "agenda",
      hoy: { es: "Anotás turnos en un cuaderno", en: "You write appointments in a notebook" },
      con: { es: "Se agendan solos y les llega el recordatorio", en: "They book themselves and get a reminder" },
    },
    {
      icono: "cobro",
      hoy: { es: "Perseguís a quien no pagó", en: "You chase whoever hasn't paid" },
      con: { es: "Le llega el aviso de pago", en: "They get a payment reminder" },
    },
    {
      icono: "resumen",
      hoy: { es: "No sabés qué funcionó", en: "You don't know what worked" },
      con: { es: "Recibís un resumen cada semana", en: "You get a summary every week" },
    },
  ],
};

/** Por rubro: su conversación y tres filas propias. La clave es el slug de RUBROS. */
export const EXPLICADO_RUBRO: Record<string, Explicado> = {
  abogados: {
    chat: {
      audio: {
        es: "Armá un video corto explicando cómo se renueva la green card.",
        en: "Make a short video explaining how to renew a green card.",
      },
      duracion: "0:09",
      pieza: {
        titulo: { es: "¿Cómo renovar tu green card?", en: "How to renew your green card" },
        detalle: { es: "Video corto · 60 s", en: "Short video · 60 s" },
      },
      posteo: {
        es: "Renovar la green card, paso a paso y en un minuto. Información general: para tu caso, pedí una consulta.",
        en: "Renewing your green card, step by step in one minute. General information only: for your case, book a consultation.",
      },
      publicado: {
        es: "Publicado en Instagram y TikTok ✅. Te aviso cuando alguien pida una consulta.",
        en: "Posted on Instagram and TikTok ✅. I'll let you know when someone requests a consultation.",
      },
      aviso: {
        es: "Nueva consulta: Ana pidió una cita para el lunes 15 h. Ya está agendada. El asistente le aclaró que no es abogado y que la consulta la atendés vos.",
        en: "New consultation: Ana booked Monday at 3 pm. It's on your calendar. The assistant told her it isn't a lawyer and that you'll handle the consultation.",
      },
    },
    semana: [
      {
        icono: "video",
        hoy: { es: "Explicás lo mismo en cada primera consulta", en: "You explain the same thing in every first meeting" },
        con: { es: "Videos cortos lo explican por vos, antes de la cita", en: "Short videos explain it for you, before the meeting" },
      },
      {
        icono: "mensajes",
        hoy: { es: "Filtrás consultas que no son de tu área", en: "You sort through inquiries outside your practice" },
        con: { es: "Se toman los datos y te llegan ordenadas", en: "The details are collected and sent to you in order" },
      },
      {
        icono: "agenda",
        hoy: { es: "Coordinás citas por teléfono", en: "You schedule meetings over the phone" },
        con: { es: "Se agendan solas, con recordatorio", en: "They book themselves, with a reminder" },
      },
    ],
  },
  inmobiliarias: {
    chat: {
      audio: {
        es: "Entró una propiedad nueva en Doral, 3 dormitorios con pileta. Subila con las fotos que te mandé.",
        en: "A new listing came in, in Doral: 3 bedrooms with a pool. Post it with the photos I sent you.",
      },
      duracion: "0:14",
      pieza: {
        titulo: { es: "Nueva en Doral", en: "Just listed in Doral" },
        detalle: { es: "3 dormitorios · pileta", en: "3 bedrooms · pool" },
      },
      posteo: {
        es: "Recién llegada a Doral 🏡 3 dormitorios, pileta y patio. Escribinos por WhatsApp para coordinar una visita.",
        en: "Just listed in Doral 🏡 3 bedrooms, pool and backyard. Message us on WhatsApp to schedule a showing.",
      },
      publicado: {
        es: "Publicada en Instagram, Facebook y en historias ✅. Te aviso cuando alguien quiera verla.",
        en: "Posted on Instagram, Facebook and in stories ✅. I'll let you know when someone wants to see it.",
      },
      aviso: {
        es: "Nuevo interesado: Carlos quiere ver la casa de Doral. La visita quedó el sábado 11 h y le mandamos la dirección.",
        en: "New lead: Carlos wants to see the Doral house. The showing is set for Saturday at 11 am and we sent him the address.",
      },
    },
    semana: [
      {
        icono: "diseno",
        hoy: { es: "Armás cada ficha a mano", en: "You build every listing by hand" },
        con: { es: "Mandás fotos y un audio, y la ficha queda lista", en: "You send photos and a voice note, and the listing is ready" },
      },
      {
        icono: "mensajes",
        hoy: { es: "Respondés las mismas preguntas de cada propiedad", en: "You answer the same questions about every property" },
        con: { es: "Cada interesado recibe la información al instante", en: "Every lead gets the details instantly" },
      },
      {
        icono: "seguimiento",
        hoy: { es: "Te olvidás de volver a escribirle a quien consultó", en: "You forget to follow up with people who asked" },
        con: { es: "El seguimiento se hace solo", en: "Follow-up happens on its own" },
      },
    ],
  },
  contratistas: {
    chat: {
      audio: {
        es: "Sacá una oferta de mantenimiento de aire acondicionado, 15% todo este mes.",
        en: "Put out an AC maintenance offer, 15% off all month.",
      },
      duracion: "0:08",
      pieza: {
        titulo: { es: "15% OFF mantenimiento de aire", en: "15% OFF AC maintenance" },
        detalle: { es: "Todo este mes", en: "All month long" },
      },
      posteo: {
        es: "Antes del calor, tu aire a punto ❄️ 15% OFF en mantenimiento durante todo el mes. Pedí tu visita por WhatsApp.",
        en: "Get your AC ready before the heat ❄️ 15% OFF maintenance all month. Request a visit on WhatsApp.",
      },
      publicado: {
        es: "Publicado en Facebook e Instagram ✅. Te aviso cuando alguien pida una visita.",
        en: "Posted on Facebook and Instagram ✅. I'll let you know when someone requests a visit.",
      },
      aviso: {
        es: "Nuevo pedido: Mike pidió una visita técnica. Quedó agendada el jueves 10 h y le llega el recordatorio.",
        en: "New request: Mike asked for a service visit. It's set for Thursday at 10 am and he'll get a reminder.",
      },
    },
    semana: [
      {
        icono: "mensajes",
        hoy: { es: "Anotás los datos de cada trabajo entre llamada y llamada", en: "You jot down job details between calls" },
        con: { es: "Los datos del trabajo te llegan ordenados", en: "Job details reach you organized" },
      },
      {
        icono: "agenda",
        hoy: { es: "Coordinás visitas por mensajes sueltos", en: "You coordinate visits over scattered messages" },
        con: { es: "Las visitas se agendan solas, con recordatorio", en: "Visits book themselves, with a reminder" },
      },
      {
        icono: "cobro",
        hoy: { es: "Perseguís el pago de trabajos terminados", en: "You chase payment for finished jobs" },
        con: { es: "Al cliente le llega el aviso de pago", en: "The client gets a payment reminder" },
      },
    ],
  },
  "salud-estetica": {
    chat: ESTETICA_CHAT,
    semana: [
      {
        icono: "agenda",
        hoy: { es: "Confirmás turnos uno por uno", en: "You confirm appointments one by one" },
        con: { es: "Se confirman solos y les llega el recordatorio", en: "They confirm themselves and get a reminder" },
      },
      {
        icono: "mensajes",
        hoy: { es: "Contestás «¿precio?» entre paciente y paciente", en: "You answer “how much?” between patients" },
        con: { es: "Le contestan a cada persona, a cualquier hora", en: "Everyone gets an answer, at any hour" },
      },
      {
        icono: "resenas",
        hoy: { es: "Pedís reseñas cuando te acordás", en: "You ask for reviews when you remember" },
        con: { es: "Se piden solas después de cada visita", en: "They're requested after every visit" },
      },
    ],
  },
  restaurantes: {
    chat: {
      audio: {
        es: "Hoy el plato del día es risotto de hongos, ponelo en historias.",
        en: "Today's special is mushroom risotto, put it in stories.",
      },
      duracion: "0:07",
      pieza: {
        titulo: { es: "Plato del día: risotto de hongos", en: "Today's special: mushroom risotto" },
        detalle: { es: "Solo hoy", en: "Today only" },
      },
      posteo: {
        es: "Hoy en la cocina: risotto de hongos 🍄 Solo por hoy. Reservá tu mesa por WhatsApp.",
        en: "In the kitchen today: mushroom risotto 🍄 Today only. Book your table on WhatsApp.",
      },
      publicado: {
        es: "Publicado en historias ✅. Te aviso cuando entre una reserva.",
        en: "Posted in stories ✅. I'll let you know when a reservation comes in.",
      },
      aviso: {
        es: "Nueva reserva: mesa para 4 hoy a las 21 h. Ya está confirmada y le mandamos el recordatorio.",
        en: "New reservation: table for 4 tonight at 9 pm. It's confirmed and we sent a reminder.",
      },
    },
    semana: [
      {
        icono: "historias",
        hoy: { es: "Subís el plato del día a las apuradas", en: "You rush to post the daily special" },
        con: { es: "Mandás una foto y un audio, y se publica", en: "You send a photo and a voice note, and it's posted" },
      },
      {
        icono: "agenda",
        hoy: { es: "Tomás reservas por teléfono en pleno servicio", en: "You take reservations by phone mid-service" },
        con: { es: "Las reservas se toman solas por WhatsApp", en: "Reservations are taken on WhatsApp on their own" },
      },
      {
        icono: "mensajes",
        hoy: { es: "Contestás «¿tienen opción vegana?» mil veces", en: "You answer “any vegan options?” a thousand times" },
        con: { es: "La carta y las respuestas están siempre listas", en: "The menu and the answers are always ready" },
      },
    ],
  },
  comercios: {
    chat: {
      audio: {
        es: "Llegó la colección nueva, armá un posteo con 2x1 el fin de semana.",
        en: "The new collection is in, make a post with a 2-for-1 this weekend.",
      },
      duracion: "0:10",
      pieza: {
        titulo: { es: "2x1 en la colección nueva", en: "2-for-1 on the new collection" },
        detalle: { es: "Solo este fin de semana", en: "This weekend only" },
      },
      posteo: {
        es: "Llegó la colección nueva 🛍️ Este fin de semana, 2x1. Escribinos por WhatsApp y te lo reservamos.",
        en: "The new collection is here 🛍️ This weekend, 2-for-1. Message us on WhatsApp and we'll hold it for you.",
      },
      publicado: {
        es: "Publicado en Instagram y en historias ✅. Te aviso cuando alguien pida algo.",
        en: "Posted on Instagram and in stories ✅. I'll let you know when someone orders.",
      },
      aviso: {
        es: "Nuevo pedido: Sofía preguntó por el talle M y lo reservó. Le mandamos el link de pago.",
        en: "New order: Sofía asked for a size M and reserved it. We sent her the payment link.",
      },
    },
    semana: [
      {
        icono: "catalogo",
        hoy: { es: "Subís cada producto a mano", en: "You upload every product by hand" },
        con: { es: "Mandás fotos y se arma el catálogo en redes", en: "You send photos and the catalog builds itself" },
      },
      {
        icono: "mensajes",
        hoy: { es: "Contestás «¿hay stock?» todo el día", en: "You answer “is it in stock?” all day" },
        con: { es: "Le contestan a cada cliente al instante", en: "Every customer gets an instant answer" },
      },
      {
        icono: "historias",
        hoy: { es: "Avisás de las promos cuando te acordás", en: "You announce promos when you remember" },
        con: { es: "Las promos salen en el calendario que aprobás", en: "Promos go out on the calendar you approve" },
      },
    ],
  },
  profesionales: {
    chat: {
      audio: {
        es: "Recordales a mis clientes que la declaración de impuestos vence el 15.",
        en: "Remind my clients that the tax return is due on the 15th.",
      },
      duracion: "0:08",
      pieza: {
        titulo: { es: "Tu declaración vence el 15", en: "Your tax return is due on the 15th" },
        detalle: { es: "Reservá tu turno antes", en: "Book your slot before then" },
      },
      posteo: {
        es: "Se acerca el vencimiento 📅 Tu declaración vence el 15: reservá tu turno y llegá tranquilo.",
        en: "The deadline is coming 📅 Your return is due on the 15th: book your slot and file stress-free.",
      },
      publicado: {
        es: "Publicado y enviado a tu lista de clientes ✅. Te aviso cuando alguien reserve.",
        en: "Posted and sent to your client list ✅. I'll let you know when someone books.",
      },
      aviso: {
        es: "Nuevo turno: Pablo reservó una reunión el viernes 9 h. Ya está agendada y le mandamos el recordatorio.",
        en: "New booking: Pablo set a meeting for Friday at 9 am. It's on your calendar and we sent him a reminder.",
      },
    },
    semana: [
      {
        icono: "agenda",
        hoy: { es: "Agendás reuniones por mensajes sueltos", en: "You schedule meetings over scattered messages" },
        con: { es: "Se agendan solas, con recordatorio", en: "They book themselves, with a reminder" },
      },
      {
        icono: "cobro",
        hoy: { es: "Perseguís facturas impagas", en: "You chase unpaid invoices" },
        con: { es: "Llegan los avisos de pago antes y después del vencimiento", en: "Payment reminders go out before and after the due date" },
      },
      {
        icono: "diseno",
        hoy: { es: "Querés publicar y nunca tenés tiempo", en: "You want to post but never have the time" },
        con: { es: "Te llegan los posteos listos para aprobar", en: "Posts reach you ready to approve" },
      },
    ],
  },
};

export const explicadoDe = (slug?: string): Explicado => (slug && EXPLICADO_RUBRO[slug]) || EXPLICADO_GENERAL;

/* ── La calculadora ──────────────────────────────────────────────────── */

/** Valores con los que arranca la calculadora. */
export const CALCULADORA = { horasSemana: 10, precioServicio: 40 };

/** Semanas por mes que usa la cuenta. */
export const SEMANAS_MES = 4.3;

/**
 * Cuánto tiempo devuelve y con cuántos servicios se paga el plan. Pura: la
 * usa la calculadora y se puede probar sola. Con datos inválidos (vacíos,
 * cero o negativos) devuelve null en ese resultado.
 */
export function cuentaTiempo(horasSemana: number, precioServicio: number, precioPlan: number) {
  const horasMes = Number.isFinite(horasSemana) && horasSemana > 0 ? Math.round(horasSemana * SEMANAS_MES) : null;
  const servicios =
    Number.isFinite(precioServicio) && precioServicio > 0 && precioPlan > 0 ? Math.ceil(precioPlan / precioServicio) : null;
  return { horasMes, servicios };
}

/* ── Textos ──────────────────────────────────────────────────────────── */

export const TEXTOS_EXPLICADO = {
  es: {
    uso: {
      eyebrow: "Así se usa",
      titulo: ["Le mandás un audio.", "Del resto, despreocupate."],
      eje: "Tené un asistente que nunca duerme: le mandás un audio por WhatsApp y el Agente Puny diseña, publica, contesta, agenda y cobra. Vos solo decís «dale».",
      nota: "Los agentes de IA y el equipo de Chipiate hacen el trabajo; vos aprobás desde tu WhatsApp.",
      contacto: "Chipiate",
      enLinea: "en línea",
      vos: "Vos",
      transcripcion: "Transcripción",
      /* El remitente de las respuestas: que se lea que contesta un agente de IA, no una persona. */
      agente: "Agente Puny",
      ia: "IA",
      listo: "Listo, te preparé esto para aprobar:",
      tuMarca: "Tu marca",
      dale: "Dale 👍",
      masTarde: "Más tarde",
      ejemplo: "Ejemplo",
      caption: "Ejemplo de conversación por WhatsApp. Nombres y datos ilustrativos.",
      boton: "Probalo con tu celular",
      demoMsj: "Hola, quiero probar cómo funciona con un audio",
    },
    semana: {
      eyebrow: "Tu semana",
      titulo: ["Tu semana,", "antes y después"],
      hoy: "Hoy (a mano)",
      con: "Con Chipiate",
      cierre: "Seguís decidiendo vos. Solo dejás de hacerlo a mano.",
      boton: "Quiero empezar",
    },
    calc: {
      eyebrow: "Hacé tu cuenta",
      titulo: ["¿Cuánto tiempo", "te devolvemos?"],
      horas: "Horas por semana que dedicás a redes, mensajes y turnos",
      precio: "Cuánto cobrás un servicio (USD)",
      plan: "Plan",
      horasRes: (n: number) => ["Son unas ", `${n} horas por mes`, "."],
      serviciosRes: (n: number) => ["Con ", `${n} ${n === 1 ? "servicio" : "servicios"} por mes`, " ya pagás el plan."],
      completar: "Completá los datos para ver la cuenta.",
      nota: "Es una estimación para que hagas tu cuenta. No es una promesa de resultados.",
      boton: "Quiero empezar",
    },
    empezar: (plan: string) => `Hola Chipiate! Quiero empezar con el plan ${plan}.`,
  },
  en: {
    uso: {
      eyebrow: "How it works for you",
      titulo: ["Send a voice note.", "Don't worry about the rest."],
      eje: "Have an assistant that never sleeps: you send a voice note on WhatsApp and the Puny Agent designs, posts, replies, books and collects. All you say is “go ahead.”",
      nota: "Chipiate's AI agents and team do the work; you approve it from your WhatsApp.",
      contacto: "Chipiate",
      enLinea: "online",
      vos: "You",
      transcripcion: "Transcript",
      agente: "Puny Agent",
      ia: "AI",
      listo: "Done, here's something for you to approve:",
      tuMarca: "Your brand",
      dale: "Go ahead 👍",
      masTarde: "Later",
      ejemplo: "Example",
      caption: "Example WhatsApp conversation. Names and details are illustrative.",
      boton: "Try it on your phone",
      demoMsj: "Hi, I'd like to try how it works with a voice note",
    },
    semana: {
      eyebrow: "Your week",
      titulo: ["Your week,", "before and after"],
      hoy: "Today (by hand)",
      con: "With Chipiate",
      cierre: "You still make the calls. You just stop doing it by hand.",
      boton: "Get started",
    },
    calc: {
      eyebrow: "Do the math",
      titulo: ["How much time", "do we give back?"],
      horas: "Hours a week you spend on social media, messages and bookings",
      precio: "What you charge for one service (USD)",
      plan: "Plan",
      horasRes: (n: number) => ["That's about ", `${n} hours a month`, "."],
      serviciosRes: (n: number) => ["", `${n} ${n === 1 ? "service" : "services"} a month`, " already pays for the plan."],
      completar: "Fill in the numbers to see the math.",
      nota: "This is an estimate to help you do the math. It is not a promise of results.",
      boton: "Get started",
    },
    empezar: (plan: string) => `Hi Chipiate! I'd like to get started with the ${plan} plan.`,
  },
} as const;
