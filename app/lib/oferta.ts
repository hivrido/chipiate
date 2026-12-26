/**
 * Agentes Chipiate: la oferta completa —agentes de IA, planes, servicios del
 * equipo, productos digitales y rubros— en español y en inglés.
 *
 * Fuente única de la portada (/ y /en/) y de sus páginas por rubro
 * (/<rubro>/ y /en/<rubro>/). Los componentes solo arman: precios, textos,
 * estados y números se cambian acá.
 *
 * - `status: "proximamente"` muestra una etiqueta discreta y quita el botón
 *   de compra o consulta.
 * - Un número de WhatsApp vacío oculta los botones que dependen de él.
 * - `testimonials` vacío oculta la sección; no se cargan testimonios que no
 *   existan.
 */

import { WHATSAPP_NUMERO } from "./contacto";

export type Lang = "es" | "en";
export type L = Record<Lang, string>;
export type Status = "disponible" | "proximamente";

/* ── Configuración general ─────────────────────────────────────────────── */

/** WhatsApp comercial: consultas, cotizaciones y planes. */
export const whatsappNumber: string = WHATSAPP_NUMERO;
/** WhatsApp de la demo de recepción. Vacío: el botón «Probá la recepción» no se muestra. */
export const demoWhatsappNumber: string = "";

/** Oferta fundadores. `spotsLeft` solo se muestra si es un número cargado a mano. */
export const foundersOffer: { active: boolean; spotsLeft: number | null } = {
  active: false,
  spotsLeft: null,
};

export type Testimonio = { nombre: string; negocio: string; texto: L };
/** Vacío a propósito: la sección se oculta hasta que haya testimonios reales. */
export const testimonials: Testimonio[] = [];

/** Prefijo de cada idioma: el español vive en la raíz y el inglés en /en. */
export const RUTA: Record<Lang, string> = { es: "", en: "/en" };

/**
 * El valor agregado de Chipiate: los planes pagos traen internet gratis —datos
 * móviles incluidos, para tener internet dondequiera que estés aunque no haya
 * Wi-Fi— y una VPN para navegar seguro. A pedido, el sitio no dice cómo se
 * entregan los datos ni quién los provee. Vienen en paquetes con tope: nunca
 * decir «ilimitado». El internet lo repiten el lema del hero y del loader, la
 * cinta, el universo de canales, el plan pago de «Armá tu colmena» —con su
 * armado y su mensaje de WhatsApp—, el pie y una pregunta frecuente. Gratis no
 * lo incluye: se apaga con el resto.
 */
export const INTERNET = {
  lema: { es: "Internet gratis dondequiera que estés", en: "Free internet wherever you are" },
  corto: { es: "Internet gratis en todo el mundo", en: "Free internet worldwide" },
  /** Bajo el precio del plan pago: con «+ VPN», el Black anual no entra en el celular. */
  plan: { es: "Internet gratis", en: "Free internet" },
} satisfies Record<string, L>;

/**
 * La VPN de los planes pagos: protege la conexión, no la reemplaza. Va en la
 * cinta, la barra de estado de los celulares animados, el mensaje de
 * WhatsApp, el pie y su pregunta frecuente. Gratis tampoco la incluye.
 */
export const VPN = {
  corto: { es: "VPN incluida en todo el mundo", en: "VPN included worldwide" },
  /** La barra de estado de los celulares, a la izquierda de la isla, como en un celular real. */
  barra: { es: "VPN", en: "VPN" },
} satisfies Record<string, L>;

/* ── Chipiate como asistente ───────────────────────────────────────────── */

/**
 * «¿Qué puede hacer Chipiate?»: las funciones destacadas del asistente, en el
 * orden en que las pidió el cliente. `fondo` marca las que trabajan solas, en
 * segundo plano. El ícono de cada una vive en _oferta/Asistente.tsx por su id.
 */
/** `pedido` y `respuesta`: el ejemplo de chat que muestra el dorso de la tarjeta. */
export type Funcion = { id: string; nombre: L; texto: L; pedido: L; respuesta: L; fondo?: boolean };

export const FUNCIONES: Funcion[] = [
  {
    id: "preguntas",
    nombre: { es: "Responde preguntas", en: "Answers questions" },
    texto: { es: "Le preguntás lo que sea y te contesta al toque, por escrito o con un audio.", en: "Ask anything and get an instant answer, in text or a voice note." },
    pedido: { es: "¿Qué papeles necesito para renovar el pasaporte?", en: "What do I need to renew my passport?" },
    respuesta: { es: "Tu DNI vigente y el pasaporte anterior. ¿Querés que te saque turno?", en: "Your current ID and your old passport. Want me to book the appointment?" },
  },
  {
    id: "tareas",
    nombre: { es: "Completa tareas", en: "Gets tasks done" },
    texto: { es: "Le pedís algo y lo hace de punta a punta, sin que tengas que seguirlo.", en: "Ask for something and it handles it end to end, no follow-up needed." },
    pedido: { es: "Mandale el presupuesto a Laura y agendá la reunión del jueves.", en: "Send Laura the quote and book Thursday's meeting." },
    respuesta: { es: "Hecho: presupuesto enviado y reunión agendada el jueves a las 10.", en: "Done: quote sent and meeting booked for Thursday at 10." },
  },
  {
    id: "navegar",
    nombre: { es: "Navega por internet", en: "Browses the web" },
    texto: { es: "Busca, compara y te resume lo que encuentra.", en: "Searches, compares and sums up what it finds." },
    pedido: { es: "¿Qué dicen las reseñas del restaurante nuevo del barrio?", en: "What do reviews say about the new restaurant nearby?" },
    respuesta: { es: "Te resumo: destacan la comida y critican la demora. Te paso los links.", en: "In short: people love the food and complain about the wait. Links below." },
  },
  {
    id: "compras",
    nombre: { es: "Realiza compras", en: "Makes purchases" },
    texto: { es: "Encuentra lo que necesitás y lo compra cuando le das el OK.", en: "Finds what you need and buys it once you say OK." },
    pedido: { es: "Comprame los cartuchos de la impresora, los de siempre.", en: "Order the usual ink cartridges for the printer." },
    respuesta: { es: "Los encontré con envío para mañana. ¿Confirmo la compra?", en: "Found them with next-day delivery. Shall I confirm the order?" },
  },
  {
    id: "vuelos",
    nombre: { es: "Vuelos al mejor precio", en: "Best-price flights" },
    texto: { es: "Busca vuelos, compara fechas y aerolíneas y te pasa el más barato.", en: "Searches flights, compares dates and airlines and sends you the cheapest." },
    pedido: { es: "Buscame vuelo a Madrid para la segunda semana de marzo.", en: "Find me a flight to Madrid for the second week of March." },
    respuesta: { es: "El más barato sale el martes, con una escala. ¿Te lo reservo?", en: "The cheapest one leaves Tuesday, with one stop. Want me to book it?" },
  },
  {
    id: "ofertas",
    nombre: { es: "Ofertas de productos", en: "Product deals" },
    texto: { es: "Rastrea precios y te avisa cuando lo que querés está en oferta.", en: "Tracks prices and lets you know when what you want goes on sale." },
    pedido: { es: "Avisame si la freidora de aire baja de precio.", en: "Let me know if the air fryer drops in price." },
    respuesta: { es: "Anotado. Te aviso apenas la vea en oferta.", en: "Noted. I'll ping you the moment it's on sale." },
  },
  {
    id: "seguro-auto",
    nombre: { es: "Seguros de autos", en: "Car insurance" },
    texto: { es: "Cotiza tu auto en varias aseguradoras y te muestra la mejor cobertura al mejor precio.", en: "Quotes your car with several insurers and shows you the best coverage at the best price." },
    pedido: { es: "Cotizame el seguro del auto, es modelo 2019.", en: "Get me car insurance quotes, it's a 2019 model." },
    respuesta: { es: "Comparé varias aseguradoras: te paso las tres mejores coberturas.", en: "I compared several insurers: here are the three best options." },
  },
  {
    id: "seguro-medico",
    nombre: { es: "Seguros médicos", en: "Health insurance" },
    texto: { es: "Compara coberturas y precios y te pasa las opciones que más te convienen.", en: "Compares coverage and prices and sends you the options that suit you best." },
    pedido: { es: "Quiero un seguro médico para mí y mis dos hijos.", en: "I want health insurance for me and my two kids." },
    respuesta: { es: "Te armé una comparación de coberturas y precios para los tres.", en: "Here's a side-by-side of coverage and prices for the three of you." },
  },
  {
    id: "obra-social",
    nombre: { es: "Planes de obras sociales", en: "Health plans" },
    texto: { es: "Compara planes, cartillas y cuotas, y te dice cuál te conviene.", en: "Compares plans, provider networks and monthly fees, and tells you which one fits." },
    pedido: { es: "¿Qué plan me conviene para atenderme cerca de casa?", en: "Which plan works best for doctors near home?" },
    respuesta: { es: "Filtré los planes por la cartilla de tu zona: estos son los que más te convienen.", en: "I filtered plans by providers in your area: these fit you best." },
  },
  {
    id: "imagenes",
    nombre: { es: "Genera imágenes", en: "Creates images" },
    texto: { es: "Le describís lo que imaginás y te lo devuelve como imagen.", en: "Describe what you picture and get it back as an image." },
    pedido: { es: "Haceme una imagen de un café con vista al mar, para Instagram.", en: "Make me an image of a café with a sea view, for Instagram." },
    respuesta: { es: "Acá tenés tres versiones. ¿Ajusto alguna?", en: "Here are three versions. Want me to tweak one?" },
  },
  {
    id: "documentos",
    nombre: { es: "Crea documentos", en: "Writes documents" },
    texto: { es: "Presupuestos, informes, contratos y presentaciones, listos para mandar.", en: "Quotes, reports, contracts and decks, ready to send." },
    pedido: { es: "Armame un presupuesto para pintar un departamento de tres ambientes.", en: "Put together a quote for painting a two-bedroom apartment." },
    respuesta: { es: "Listo el presupuesto en PDF. ¿Se lo mando al cliente?", en: "Your quote is ready as a PDF. Shall I send it to the client?" },
  },
  {
    id: "conectores",
    nombre: { es: "Se conecta con tus apps", en: "Connects to your apps" },
    texto: { es: "Con los conectores, trabaja en las aplicaciones y servicios que ya usás.", en: "Through connectors, it works inside the apps and services you already use." },
    pedido: { es: "Pasá los contactos de hoy a mi planilla de clientes.", en: "Add today's contacts to my client spreadsheet." },
    respuesta: { es: "Hecho: sumé los contactos nuevos a tu planilla.", en: "Done: the new contacts are in your spreadsheet." },
  },
  {
    id: "recordatorios",
    nombre: { es: "Configura recordatorios", en: "Sets reminders" },
    texto: { es: "Te avisa por WhatsApp de lo que no se te puede pasar.", en: "Pings you on WhatsApp about what you can't miss." },
    pedido: { es: "Recordame pagar la luz el viernes.", en: "Remind me to pay the electric bill on Friday." },
    respuesta: { es: "Listo. El viernes a las 9 te aviso por acá.", en: "Got it. I'll remind you here on Friday at 9." },
    fondo: true,
  },
  {
    id: "objetivos",
    nombre: { es: "Sigue tus objetivos", en: "Tracks your goals" },
    texto: { es: "Lleva la cuenta de tus metas y te dice cómo vas.", en: "Keeps count of your goals and tells you how you're doing." },
    pedido: { es: "Quiero ahorrar para las vacaciones de julio.", en: "I want to save up for my July vacation." },
    respuesta: { es: "Te armé la meta. Cada lunes te cuento cómo vas.", en: "Goal set. Every Monday I'll tell you how you're doing." },
    fondo: true,
  },
  {
    id: "monitoreo",
    nombre: { es: "Monitorea lo que te importa", en: "Watches what matters to you" },
    texto: { es: "Precios, noticias, menciones o tu competencia: lo vigila y te avisa si algo cambia.", en: "Prices, news, mentions or competitors: it keeps watch and tells you when something changes." },
    pedido: { es: "Avisame si mi competencia cambia los precios.", en: "Tell me if my competitors change their prices." },
    respuesta: { es: "La vigilo todos los días y te aviso si algo cambia.", en: "I'll check daily and let you know if anything changes." },
    fondo: true,
  },
];

/**
 * Las funciones de arriba, agrupadas para las piezas de «¿Qué puede hacer…?»
 * (Capacidades.tsx): cada grupo es una pieza que abre su modal, como las
 * áreas de agentes que van a continuación. Toda función está en un grupo.
 */
export type GrupoFunciones = { id: string; nombre: L; funciones: string[] };

export const GRUPOS_FUNCIONES: GrupoFunciones[] = [
  {
    id: "asistente",
    nombre: { es: "Tu asistente personal", en: "Your personal assistant" },
    funciones: ["preguntas", "tareas", "navegar", "compras", "recordatorios", "objetivos"],
  },
  {
    id: "ahorro",
    nombre: { es: "Compara y ahorra", en: "Compares and saves" },
    funciones: ["vuelos", "ofertas", "seguro-auto", "seguro-medico", "obra-social"],
  },
  {
    id: "crea",
    nombre: { es: "Crea y se conecta", en: "Creates and connects" },
    funciones: ["imagenes", "documentos", "conectores", "monitoreo"],
  },
];

/* ── Agentes de IA ─────────────────────────────────────────────────────── */

export type Agente = { id: string; nombre: L; texto: L; status: Status };
/** `funciones`: lo que el área hace como conjunto (eran los paquetes). Se
    listan con los agentes en su modal, pero no son agentes: no entran en la
    cinta ni en los planes. */
export type FuncionArea = { nombre: L; texto: L };
export type Area = { id: string; nombre: L; agentes: Agente[]; funciones?: FuncionArea[] };

export const AREAS: Area[] = [
  {
    id: "ventas",
    nombre: { es: "Atención y ventas", en: "Customer service & sales" },
    agentes: [
      {
        id: "recepcion",
        nombre: { es: "Recepción 24/7", en: "24/7 Reception" },
        texto: {
          es: "Responde WhatsApp y el chat de la web en inglés y español con la información de tu negocio, toma los datos y te avisa. Siempre aclara que es un asistente de IA.",
          en: "Answers WhatsApp and your website chat in English and Spanish with your business information, takes down the details and lets you know. It always says it is an AI assistant.",
        },
        status: "disponible",
      },
      {
        id: "agenda",
        nombre: { es: "Agenda y turnos", en: "Bookings & appointments" },
        texto: {
          es: "El cliente reserva, se carga en el calendario del negocio y recibe confirmación y recordatorio.",
          en: "Customers book, it goes straight into your calendar, and they get a confirmation and a reminder.",
        },
        status: "disponible",
      },
      {
        id: "seguimiento",
        nombre: { es: "Seguimiento de prospectos", en: "Lead follow-up" },
        texto: {
          es: "Vuelve a contactar a quien consultó y no respondió.",
          en: "Gets back in touch with people who asked and never replied.",
        },
        status: "disponible",
      },
      {
        id: "telefono",
        nombre: { es: "Atención telefónica", en: "Phone answering" },
        texto: { es: "Atiende llamadas.", en: "Answers phone calls." },
        status: "proximamente",
      },
    ],
    funciones: [
      {
        nombre: { es: "Recepción, agenda y seguimiento", en: "Reception, bookings & follow-up" },
        texto: { es: "Las tres trabajando juntas por WhatsApp y la web, en dos idiomas.", en: "All three working together on WhatsApp and your website, in two languages." },
      },
    ],
  },
  {
    id: "creatividad",
    nombre: { es: "Creatividad", en: "Creative" },
    agentes: [
      {
        id: "diseno",
        nombre: { es: "Desarrollo de apps", en: "App development" },
        texto: {
          es: "Apps y herramientas a medida para tu negocio, conectadas a lo que ya usás.",
          en: "Custom apps and tools for your business, connected to what you already use.",
        },
        status: "disponible",
      },
      {
        id: "video",
        nombre: { es: "Edición de video", en: "Video editing" },
        texto: {
          es: "Guiones y edición de videos cortos con tu material. Videos con avatar solo con consentimiento y con avatares y voces con licencia.",
          en: "Scripts and editing of short videos with your own footage. Avatar videos only with consent, using licensed avatars and voices.",
        },
        status: "disponible",
      },
      {
        id: "textos",
        nombre: { es: "Copys para publicaciones", en: "Post copy" },
        texto: {
          es: "Textos para cada red, artículos para la web y newsletters.",
          en: "Copy for each network, website articles and newsletters.",
        },
        status: "disponible",
      },
    ],
    funciones: [
      {
        nombre: { es: "Contenido esencial", en: "Content essentials" },
        texto: {
          es: "2 redes; 12 posts o carruseles, 4 reels e historias 3 veces por semana; textos en dos idiomas; calendario aprobado por vos.",
          en: "2 networks; 12 posts or carousels, 4 reels and stories 3 times a week; copy in two languages; a calendar you approve.",
        },
      },
      {
        nombre: { es: "Contenido pro", en: "Content pro" },
        texto: {
          es: "4 redes; 20 posts o carruseles, 8 reels, historias diarias, 2 artículos para la web y un newsletter mensual.",
          en: "4 networks; 20 posts or carousels, 8 reels, daily stories, 2 website articles and a monthly newsletter.",
        },
      },
    ],
  },
  {
    id: "redes",
    nombre: { es: "Redes y pauta", en: "Social media & ads" },
    agentes: [
      {
        id: "publicacion",
        nombre: { es: "Publicación", en: "Publishing" },
        texto: {
          es: "Calendario mensual y publicación de historias, reels y posts en Instagram, Facebook, TikTok, LinkedIn, YouTube, X y Pinterest.",
          en: "Monthly calendar and publishing of stories, reels and posts on Instagram, Facebook, TikTok, LinkedIn, YouTube, X and Pinterest.",
        },
        status: "disponible",
      },
      {
        id: "pauta",
        nombre: { es: "Pauta", en: "Ads" },
        texto: {
          es: "Campañas en Meta, Google y TikTok con tope de presupuesto y reporte semanal.",
          en: "Campaigns on Meta, Google and TikTok with a budget cap and a weekly report.",
        },
        status: "disponible",
      },
      {
        id: "comunidad",
        nombre: { es: "Comunidad", en: "Community" },
        texto: {
          es: "Responde comentarios y mensajes con el tono de tu marca, con tu aprobación.",
          en: "Replies to comments and messages in your brand's voice, with your approval.",
        },
        status: "disponible",
      },
    ],
    funciones: [
      {
        nombre: { es: "Campañas con seguimiento", en: "Tracked campaigns" },
        texto: {
          es: "Campañas en Meta, Google y TikTok, seguimiento de cada consulta y reporte semanal. La inversión publicitaria la pagás directo a la plataforma.",
          en: "Campaigns on Meta, Google and TikTok, tracking of every inquiry and a weekly report. You pay the ad spend directly to the platform.",
        },
      },
    ],
  },
  {
    id: "administracion",
    nombre: { es: "Administración", en: "Admin" },
    agentes: [
      {
        id: "correo",
        nombre: { es: "Secretaria de correo", en: "Inbox assistant" },
        texto: {
          es: "Prioriza lo urgente, resume el día y prepara borradores para que apruebes.",
          en: "Flags what's urgent, sums up your day and drafts replies for you to approve.",
        },
        status: "disponible",
      },
      {
        id: "cobranzas",
        nombre: { es: "Cobranzas", en: "Collections" },
        texto: {
          es: "Recordatorios antes y después de cada vencimiento.",
          en: "Reminders before and after every due date.",
        },
        status: "disponible",
      },
      {
        id: "resenas",
        nombre: { es: "Reseñas", en: "Reviews" },
        texto: {
          es: "Pide reseñas en Google a los clientes satisfechos.",
          en: "Asks happy customers for Google reviews.",
        },
        status: "disponible",
      },
      {
        id: "documentos",
        nombre: { es: "Documentos y tareas", en: "Documents & tasks" },
        texto: {
          es: "Ordena archivos, tareas y registros en Chipiate.",
          en: "Keeps files, tasks and records organized in Chipiate.",
        },
        status: "disponible",
      },
    ],
    funciones: [
      {
        nombre: { es: "Administración completa", en: "Complete admin" },
        texto: { es: "Correo, cobranzas, reseñas y orden de tareas y documentos, en un solo lugar.", en: "Email, collections, reviews, and organized tasks and documents, all in one place." },
      },
    ],
  },
  {
    id: "inteligencia",
    nombre: { es: "Inteligencia de negocio", en: "Business intelligence" },
    agentes: [
      {
        id: "monitores",
        nombre: { es: "Investigación de mercado", en: "Market research" },
        texto: {
          es: "Competencia, precios, novedades del rubro y oportunidades, con informes y fuentes en el horario que elijas.",
          en: "Competitors, prices, industry news and opportunities, with sourced reports on the schedule you choose.",
        },
        status: "disponible",
      },
      {
        id: "a-medida",
        nombre: { es: "Agentes a medida", en: "Custom agents" },
        texto: {
          es: "Describís una tarea en palabras y armamos el agente.",
          en: "Describe a task in plain words and we build the agent.",
        },
        status: "disponible",
      },
    ],
    funciones: [
      {
        nombre: { es: "Negocio completo", en: "Complete business" },
        texto: {
          es: "Recepción, contenido, pauta y administración trabajando juntos, coordinados por el director de la colmena.",
          en: "Reception, content, ads and admin working together, coordinated by the hive director.",
        },
      },
    ],
  },
];

/* ── Planes de agentes (las monedas de «Armá tu colmena») ──────────────────
   Tres planes pagos por tipo de cliente: Oro (particular), Diamante (pymes)
   y BlackVIP (empresas). `lista` es el precio normal; `mes`, el de la promo
   de fundadores (PROMO), que es la mitad. El anual son diez meses —dos de
   regalo— y se muestra como precio por mes, para que nunca aparezca un número
   mayor. `agentes` son ids de AREAS; "todos" incluye también los que se sumen.
   El plan Prueba no está acá: vive con el cuestionario (app/lib/arma-colmena.ts). */

export type Metal = "oro" | "diamante" | "black";
export type Plan = {
  id: string;
  metal: Metal;
  nombre: L;
  /** Para quién es: particular, pymes o empresas. */
  segmento: L;
  texto: L;
  /** USD por mes con la promo de fundadores. */
  mes: number;
  /** USD por mes sin la promo. */
  lista: number;
  agentes: string[] | "todos";
  destacado?: boolean;
};

/** Meses que se pagan en el plan anual. */
export const MESES_ANUAL = 10;

/**
 * Promo de fundadores: 50% en los planes para los primeros 200 usuarios,
 * hasta el 1/1/2027 o hasta llenar el cupo, lo que pase primero. `usuarios`
 * se actualiza a mano. La promo vence sola en «Armá tu colmena» y en la
 * calculadora (`usePromo`, en el navegador); los datos para buscadores
 * (seo.ts) se actualizan en el próximo build.
 */
export const PROMO = {
  descuento: 50,
  cupo: 200,
  usuarios: 173,
  hasta: "2027-01-01T00:00:00-03:00",
  fecha: { es: "1/1/2027", en: "Jan 1, 2027" } as L,
};
export const promoVigente = (ahora: number = Date.now()) => PROMO.usuarios < PROMO.cupo && ahora < Date.parse(PROMO.hasta);

export const PLANES: Plan[] = [
  {
    id: "oro",
    metal: "oro",
    nombre: { es: "Oro", en: "Gold" },
    segmento: { es: "Particular", en: "Personal" },
    texto: { es: "Para vos: atención, agenda, cobros y comunidad.", en: "For you: reception, bookings, collections and community." },
    mes: 9,
    lista: 18,
    agentes: ["recepcion", "correo", "agenda", "seguimiento", "cobranzas", "comunidad"],
  },
  {
    id: "diamante",
    metal: "diamante",
    nombre: { es: "Diamante", en: "Diamond" },
    segmento: { es: "PYMES", en: "Small business" },
    texto: { es: "El equipo completo para crecer: ventas, contenido, pauta y administración.", en: "The full team to grow: sales, content, ads and admin." },
    mes: 19,
    lista: 38,
    agentes: [
      "recepcion", "agenda", "seguimiento", "diseno", "video", "textos", "publicacion", "pauta",
      "comunidad", "correo", "cobranzas", "resenas", "documentos", "monitores", "telefono",
    ],
    destacado: true,
  },
  {
    id: "black",
    metal: "black",
    nombre: { es: "BlackVIP", en: "BlackVIP" },
    segmento: { es: "Empresas", en: "Enterprise" },
    texto: {
      es: "Todos los agentes del catálogo, más agentes armados a medida para tu empresa y atención prioritaria.",
      en: "Every agent in the catalog, plus agents built for your company and priority support.",
    },
    mes: 99,
    lista: 198,
    agentes: "todos",
  },
];

/* ── Servicios del equipo Chipiate (a cotizar) ──────────────────────────── */

export type Servicio = { id: string; nombre: L; incluye: L; status: Status };

export const SERVICIOS: Servicio[] = [
  {
    id: "audiovisual",
    nombre: { es: "Producción audiovisual", en: "Video production" },
    incluye: {
      es: "Videos institucionales y comerciales, reels producidos, videoclips, cobertura de eventos y fotografía profesional.",
      en: "Corporate and commercial videos, produced reels, music videos, event coverage and professional photography.",
    },
    status: "disponible",
  },
  {
    id: "edicion",
    nombre: { es: "Edición y postproducción", en: "Editing & post-production" },
    incluye: {
      es: "Edición de tu material, color, subtítulos en dos idiomas, gráficos animados y adaptación a cada red.",
      en: "Editing of your footage, color grading, subtitles in two languages, motion graphics and versions for each network.",
    },
    status: "disponible",
  },
  {
    id: "series",
    nombre: { es: "Contenido de marca y series", en: "Branded content & series" },
    incluye: {
      es: "Miniseries verticales y contenido de marca con distribución en redes.",
      en: "Vertical mini-series and branded content distributed on social media.",
    },
    status: "disponible",
  },
  {
    id: "locucion",
    nombre: { es: "Locución profesional en español", en: "Professional Spanish voice-over" },
    incluye: {
      es: "Voz para anuncios, videos institucionales, contestadores y presentaciones.",
      en: "Voice for ads, corporate videos, phone greetings and presentations.",
    },
    status: "disponible",
  },
  {
    id: "branding",
    nombre: { es: "Branding e identidad visual", en: "Branding & visual identity" },
    incluye: {
      es: "Logo, paleta, tipografías, manual de marca, papelería y plantillas para redes.",
      en: "Logo, color palette, typography, brand guidelines, stationery and social media templates.",
    },
    status: "disponible",
  },
  {
    id: "redes",
    nombre: { es: "Gestión de redes", en: "Social media management" },
    incluye: {
      es: "Estrategia, calendario, diseño, publicación, comunidad y reporte, hecho por el equipo.",
      en: "Strategy, calendar, design, publishing, community and reporting, done by our team.",
    },
    status: "disponible",
  },
  {
    id: "influencers",
    nombre: { es: "Campañas con influencers y creadores", en: "Influencer & creator campaigns" },
    incluye: {
      es: "Selección, guion, coordinación y medición con la red de creadores de Chipiate.",
      en: "Selection, scripting, coordination and measurement with Chipiate's creator network.",
    },
    status: "disponible",
  },
  {
    id: "publicidad",
    nombre: { es: "Publicidad digital", en: "Digital advertising" },
    incluye: {
      es: "Campañas en Google Ads, Meta y TikTok gestionadas por el equipo.",
      en: "Google Ads, Meta and TikTok campaigns managed by our team.",
    },
    status: "disponible",
  },
  {
    id: "web",
    nombre: { es: "Sitios web y landing pages", en: "Websites & landing pages" },
    incluye: {
      es: "Sitios, páginas de venta y tiendas online en dos idiomas, con SEO básico y mantenimiento opcional.",
      en: "Websites, sales pages and online stores in two languages, with basic SEO and optional maintenance.",
    },
    status: "disponible",
  },
  {
    id: "crm",
    nombre: { es: "Implementación de CRM", en: "CRM setup" },
    incluye: {
      es: "Puesta en marcha del CRM con WhatsApp y formularios, y capacitación a tu equipo.",
      en: "CRM setup with WhatsApp and forms, plus training for your team.",
    },
    status: "disponible",
  },
  {
    id: "imagen",
    nombre: { es: "Asesoría de imagen", en: "Image consulting" },
    incluye: {
      es: "Imagen personal y profesional, preparación para cámara y prensa.",
      en: "Personal and professional image, on-camera and press preparation.",
    },
    status: "disponible",
  },
  {
    id: "artistas",
    nombre: { es: "Desarrollo artístico y management", en: "Artist development & management" },
    incluye: {
      es: "Estrategia de carrera, imagen, contenido y lanzamientos para artistas.",
      en: "Career strategy, image, content and releases for artists.",
    },
    status: "disponible",
  },
  {
    id: "charlas",
    nombre: { es: "Capacitaciones y charlas", en: "Training & talks" },
    incluye: {
      es: "Talleres de marketing digital, redes, imagen y ventas para equipos y eventos.",
      en: "Workshops on digital marketing, social media, image and sales for teams and events.",
    },
    status: "disponible",
  },
];

/* ── Productos digitales ───────────────────────────────────────────────── */

/** `precio` en USD; `null` muestra «Consultar». Todos arrancan en «próximamente». */
export type Producto = { id: string; nombre: L; texto: L; precio: number | null; status: Status };

export const PRODUCTOS: Producto[] = [
  {
    id: "plantillas",
    nombre: { es: "Packs de plantillas para redes por rubro", en: "Social media template packs by industry" },
    texto: { es: "Plantillas editables pensadas para tu rubro.", en: "Editable templates designed for your industry." },
    precio: null,
    status: "proximamente",
  },
  {
    id: "kit-google",
    nombre: { es: "Kit de campañas de Google Ads por rubro", en: "Google Ads campaign kit by industry" },
    texto: { es: "Estructura, palabras clave y anuncios listos para cargar.", en: "Structure, keywords and ads ready to upload." },
    precio: null,
    status: "proximamente",
  },
  {
    id: "landing",
    nombre: { es: "Landing page lista para usar", en: "Ready-to-use landing page" },
    texto: { es: "Una página de venta lista para cargar tu información.", en: "A sales page ready for your information." },
    precio: null,
    status: "proximamente",
  },
  {
    id: "tienda",
    nombre: { es: "Tienda online lista", en: "Ready-made online store" },
    texto: { es: "Una tienda lista para cargar tus productos.", en: "A store ready for your products." },
    precio: null,
    status: "proximamente",
  },
  {
    id: "identidad",
    nombre: { es: "Identidad express", en: "Express identity" },
    texto: { es: "Logo, paleta y tipografías para arrancar.", en: "Logo, palette and typography to get started." },
    precio: null,
    status: "proximamente",
  },
  {
    id: "curso-latinos",
    nombre: { es: "Curso: marketing para negocios latinos en EE. UU.", en: "Course: marketing for Latino businesses in the US" },
    texto: { es: "Curso grabado.", en: "Recorded course." },
    precio: null,
    status: "proximamente",
  },
  {
    id: "curso-redes",
    nombre: { es: "Curso: redes para profesionales", en: "Course: social media for professionals" },
    texto: { es: "Curso grabado.", en: "Recorded course." },
    precio: null,
    status: "proximamente",
  },
  {
    id: "curso-imagen",
    nombre: { es: "Curso: imagen personal", en: "Course: personal image" },
    texto: { es: "Curso grabado.", en: "Recorded course." },
    precio: null,
    status: "proximamente",
  },
  {
    id: "curso-locucion",
    nombre: { es: "Curso: locución", en: "Course: voice-over" },
    texto: { es: "Curso grabado.", en: "Recorded course." },
    precio: null,
    status: "proximamente",
  },
  {
    id: "guias",
    nombre: { es: "Guías descargables", en: "Downloadable guides" },
    texto: { es: "Guías prácticas para aplicar en tu negocio.", en: "Practical guides to use in your business." },
    precio: null,
    status: "proximamente",
  },
];

/* ── Integraciones ─────────────────────────────────────────────────────── */

export const INTEGRACIONES: { nombre: string; status: Status }[] = [
  "WhatsApp Business", "Instagram", "Facebook", "TikTok", "LinkedIn", "YouTube", "X", "Pinterest",
  "Google Calendar", "Calendly", "Gmail / Outlook", "HubSpot", "Pipedrive", "Mailchimp", "Shopify",
  "WooCommerce", "WordPress", "Notion", "Airtable", "Trello", "Slack", "Stripe", "Zapier", "Make",
].map((nombre) => ({ nombre, status: "disponible" as Status }));

/* ── Preguntas frecuentes generales ────────────────────────────────────── */

export type Pregunta = { p: L; r: L };

export const FAQ: Pregunta[] = [
  {
    p: { es: "No entiendo de tecnología, ¿lo puedo usar?", en: "I'm not good with technology. Can I use it?" },
    r: {
      es: "Si sabés mandar un audio de WhatsApp, ya sabés usarlo.",
      en: "If you can send a WhatsApp voice note, you already know how to use it.",
    },
  },
  {
    p: { es: "¿Y si publica algo que no me gusta?", en: "What if it posts something I don't like?" },
    r: {
      es: "No sale nada sin que digas que sí. Podés pedir cambios con otro audio.",
      en: "Nothing goes out until you say yes. You can ask for changes with another voice note.",
    },
  },
  {
    p: { es: "Yo ya lo hago sola, ¿para qué lo quiero?", en: "I already do it myself. Why would I want this?" },
    r: {
      es: "Para que sigas decidiendo vos, pero sin pasar las noches diseñando y contestando.",
      en: "So you keep making the decisions, without spending your nights designing and replying.",
    },
  },
  {
    p: { es: "¿La IA habla con mis clientes?", en: "Does the AI talk to my customers?" },
    r: {
      es: "Sí, en la recepción y la comunidad, con la información de tu negocio y el tono que definas. Siempre aclara que es un asistente de IA y te pasa la conversación cuando hace falta.",
      en: "Yes, for reception and community, using your business information and the tone you set. It always says it is an AI assistant and hands the conversation to you when needed.",
    },
  },
  {
    p: { es: "¿Tengo que grabar videos?", en: "Do I have to record videos?" },
    r: {
      es: "No necesariamente. Los agentes trabajan con el material que tengas, y si hace falta filmar, el equipo de Chipiate lo produce como servicio aparte.",
      en: "Not necessarily. The agents work with the material you already have, and if something needs to be filmed, Chipiate's team can produce it as a separate service.",
    },
  },
  {
    p: { es: "¿Hay contrato anual?", en: "Is there an annual contract?" },
    r: {
      es: "Sí, si lo elegís. Podés pagar mes a mes, con 30 días de aviso para darlo de baja, o contratar el plan anual: pagás 10 meses y tenés 12.",
      en: "Yes, if you choose it. You can pay month to month, with 30 days' notice to cancel, or sign up for the annual plan: you pay for 10 months and get 12.",
    },
  },
  {
    p: { es: "Tengo un cupón de descuento, ¿cómo lo uso?", en: "I have a discount coupon. How do I use it?" },
    r: {
      es: "Armá tu colmena y, en el mensaje de WhatsApp que se abre al final, escribí el código antes de enviarlo. El descuento del cupón vale para tu primer mes; desde el segundo pagás el precio del plan. Si te recomendó alguien, sumá su código de referido de la misma forma.",
      en: "Build your hive and, in the WhatsApp message that opens at the end, type the code before you send it. The coupon discount applies to your first month; from the second month on you pay the plan price. If someone referred you, add their referral code the same way.",
    },
  },
  {
    p: { es: "¿La inversión en publicidad está incluida?", en: "Is ad spend included?" },
    r: {
      es: "No. La inversión publicitaria la pagás directo a cada plataforma; el servicio cubre la gestión de las campañas.",
      en: "No. You pay ad spend directly to each platform; the service covers managing the campaigns.",
    },
  },
  {
    p: { es: "¿Cómo funciona el internet gratis?", en: "How does the free internet work?" },
    r: {
      es: "Los planes pagos incluyen datos móviles para que tengas internet dondequiera que estés, aunque no haya Wi-Fi. Funciona en celulares compatibles: consultanos por WhatsApp por el tuyo.",
      en: "Paid plans include mobile data so you have internet wherever you are, even without Wi-Fi. It works on compatible phones: ask us on WhatsApp about yours.",
    },
  },
  {
    p: { es: "¿Qué es la VPN incluida?", en: "What is the included VPN?" },
    r: {
      es: "Los planes pagos traen una VPN para que navegues seguro dondequiera que estés. Funciona con tu Wi-Fi o tus datos móviles: protege tu conexión, no la reemplaza.",
      en: "Paid plans come with a VPN so you can browse securely wherever you are. It works over your Wi-Fi or mobile data: it protects your connection, it doesn't replace it.",
    },
  },
  {
    p: { es: "¿Atienden llamadas?", en: "Do you answer phone calls?" },
    r: {
      es: "Próximamente. Hoy la recepción atiende WhatsApp y el chat de la web.",
      en: "Coming soon. Today, reception covers WhatsApp and your website chat.",
    },
  },
  {
    p: { es: "¿Puedo contratar solo al equipo humano?", en: "Can I hire only the human team?" },
    r: {
      es: "Sí. En la pestaña Servicios está todo lo que hace el equipo de Chipiate sin agentes.",
      en: "Yes. The Services tab lists everything Chipiate's team does without agents.",
    },
  },
];

/* ── Rubros ────────────────────────────────────────────────────────────── */

export type Rubro = {
  slug: string;
  nombre: L;
  titulo: L;
  subtitulo: L;
  problemas: [L, L, L];
  ejemplos: [L, L, L];
  /** Aclaración obligatoria del rubro, si la hay. */
  nota?: L;
  faq: Pregunta[];
  seo: L;
};

export const RUBROS: Rubro[] = [
  {
    slug: "abogados",
    nombre: { es: "Estudios de abogados", en: "Law firms" },
    titulo: { es: "Agentes de IA para estudios de abogados", en: "AI agents for law firms" },
    subtitulo: {
      es: "Consultas atendidas a toda hora, la agenda ordenada y contenido que explica el derecho simple. Vos revisás y decidís antes de que salga algo.",
      en: "Inquiries answered around the clock, an organized calendar and content that explains the law in plain words. You review and decide before anything goes out.",
    },
    problemas: [
      { es: "Consultas que llegan fuera de horario y se pierden.", en: "Inquiries that come in after hours and get lost." },
      { es: "Poco tiempo para publicar contenido de forma constante.", en: "Little time to post content consistently." },
      { es: "Seguimiento a mano de cada posible cliente.", en: "Following up with every prospect by hand." },
    ],
    ejemplos: [
      { es: "Recepción 24/7 que pide solo los datos necesarios para agendar la consulta.", en: "24/7 reception that asks only for the details needed to book a consultation." },
      { es: "Contenido legal explicado simple, listo para tu revisión.", en: "Legal content explained simply, ready for your review." },
      { es: "Recordatorios de consulta y pedido de reseñas en Google.", en: "Consultation reminders and Google review requests." },
    ],
    nota: {
      es: "El asistente aclara que no es abogado y no da consejo legal. Por chat se piden solo los datos necesarios para agendar. Las piezas quedan listas para presentarse a revisión del Florida Bar cuando corresponde, y la decisión es siempre del abogado.",
      en: "The assistant makes clear it is not a lawyer and does not give legal advice. Only the details needed to book are requested by chat. Materials are prepared for Florida Bar review when required, and the final decision is always the attorney's.",
    },
    faq: [
      {
        p: { es: "¿El asistente da consejo legal?", en: "Does the assistant give legal advice?" },
        r: {
          es: "No. Aclara que es un asistente de IA, que no es abogado, y se limita a tomar los datos para agendar la consulta.",
          en: "No. It says it is an AI assistant and not a lawyer, and only takes the details needed to book the consultation.",
        },
      },
      {
        p: { es: "¿La publicidad cumple con las reglas del colegio?", en: "Does the advertising follow bar rules?" },
        r: {
          es: "Las piezas quedan listas para presentarse a revisión del Florida Bar cuando corresponde. La decisión de publicar es tuya.",
          en: "Materials are prepared for Florida Bar review when required. The decision to publish is yours.",
        },
      },
    ],
    seo: {
      es: "Agentes de IA para estudios de abogados en Miami | Chipiate",
      en: "AI agents for law firms in Miami | Chipiate",
    },
  },
  {
    slug: "inmobiliarias",
    nombre: { es: "Inmobiliarias", en: "Real estate" },
    titulo: { es: "Agentes de IA para inmobiliarias", en: "AI agents for real estate" },
    subtitulo: {
      es: "Cada propiedad con su ficha y su video, pauta por zona y seguimiento de cada interesado, con tu aprobación desde WhatsApp.",
      en: "Every listing with its own sheet and video, ads by area and follow-up with every lead, approved by you on WhatsApp.",
    },
    problemas: [
      { es: "Muchas consultas por propiedad y poco tiempo para responder todas.", en: "Many inquiries per listing and little time to answer them all." },
      { es: "Interesados que preguntan una vez y no vuelven.", en: "Leads who ask once and never come back." },
      { es: "Fichas y videos de propiedades que tardan en salir.", en: "Listing sheets and videos that take too long to publish." },
    ],
    ejemplos: [
      { es: "Fichas y videos de propiedades.", en: "Listing sheets and property videos." },
      { es: "Pauta por zona.", en: "Ads targeted by area." },
      { es: "Seguimiento de interesados.", en: "Lead follow-up." },
    ],
    nota: {
      es: "Los anuncios se arman respetando las reglas de vivienda justa.",
      en: "Ads are built in line with fair housing rules.",
    },
    faq: [
      {
        p: { es: "¿Los agentes muestran propiedades o agendan visitas?", en: "Can the agents share listings or book showings?" },
        r: {
          es: "Sí: responden con la información que cargues de cada propiedad y agendan la visita en tu calendario.",
          en: "Yes: they answer with the information you load for each listing and book the showing in your calendar.",
        },
      },
    ],
    seo: {
      es: "Agentes de IA para inmobiliarias en Miami | Chipiate",
      en: "AI agents for real estate in Miami | Chipiate",
    },
  },
  {
    slug: "contratistas",
    nombre: { es: "Contratistas", en: "Contractors" },
    titulo: { es: "Agentes de IA para contratistas", en: "AI agents for contractors" },
    subtitulo: {
      es: "Que ningún pedido de presupuesto quede sin respuesta mientras estás en obra, y que tus trabajos terminados se vean.",
      en: "No estimate request left unanswered while you're on site, and your finished work in front of more people.",
    },
    problemas: [
      { es: "Llamadas y mensajes que no podés atender mientras trabajás.", en: "Calls and messages you can't take while you work." },
      { es: "Pedidos de presupuesto que se enfrían.", en: "Estimate requests that go cold." },
      { es: "Trabajos terminados que nunca se muestran.", en: "Finished jobs that never get shown." },
    ],
    ejemplos: [
      { es: "Recepción que toma el pedido, las fotos y la dirección, y te avisa.", en: "Reception that takes the request, photos and address, and lets you know." },
      { es: "Publicaciones con los trabajos terminados.", en: "Posts featuring your finished jobs." },
      { es: "Pedido de reseñas al cerrar cada trabajo.", en: "Review requests when each job is done." },
    ],
    faq: [
      {
        p: { es: "¿El agente pasa presupuestos?", en: "Does the agent send estimates?" },
        r: {
          es: "Toma los datos del trabajo y te los manda ordenados. El precio lo definís vos.",
          en: "It collects the job details and sends them to you organized. You set the price.",
        },
      },
    ],
    seo: {
      es: "Agentes de IA para contratistas en Miami | Chipiate",
      en: "AI agents for contractors in Miami | Chipiate",
    },
  },
  {
    slug: "salud-estetica",
    nombre: { es: "Salud y estética", en: "Health & aesthetics" },
    titulo: { es: "Agentes de IA para salud y estética", en: "AI agents for health & aesthetics" },
    subtitulo: {
      es: "Turnos, recordatorios y contenido general para tu consultorio o centro, sin tocar información médica.",
      en: "Bookings, reminders and general content for your practice or clinic, without handling medical information.",
    },
    problemas: [
      { es: "Turnos que se pierden por falta de recordatorio.", en: "Missed appointments for lack of a reminder." },
      { es: "Mensajes para reservar que se acumulan.", en: "Booking messages piling up." },
      { es: "Poco tiempo para educar a tus pacientes en redes.", en: "Little time to educate patients on social media." },
    ],
    ejemplos: [
      { es: "Turnos y recordatorios.", en: "Bookings and reminders." },
      { es: "Contenido educativo general.", en: "General educational content." },
      { es: "Pedido de reseñas.", en: "Review requests." },
    ],
    nota: {
      es: "No se maneja información médica: solo turnos y contenido general.",
      en: "No medical information is handled: only bookings and general content.",
    },
    faq: [
      {
        p: { es: "¿El asistente responde consultas médicas?", en: "Does the assistant answer medical questions?" },
        r: {
          es: "No. Gestiona turnos y comparte información general del centro; las consultas médicas las responde el profesional.",
          en: "No. It handles bookings and shares general information about the practice; medical questions are answered by the professional.",
        },
      },
    ],
    seo: {
      es: "Agentes de IA para salud y estética en Miami | Chipiate",
      en: "AI agents for health & aesthetics in Miami | Chipiate",
    },
  },
  {
    slug: "restaurantes",
    nombre: { es: "Restaurantes", en: "Restaurants" },
    titulo: { es: "Agentes de IA para restaurantes", en: "AI agents for restaurants" },
    subtitulo: {
      es: "Reservas atendidas, redes activas con tus platos y reseñas de quienes ya te visitaron.",
      en: "Reservations answered, social media active with your dishes and reviews from guests who already visited.",
    },
    problemas: [
      { es: "Mensajes de reservas en plena hora pico.", en: "Reservation messages at peak hours." },
      { es: "Redes que se actualizan poco.", en: "Social media that rarely gets updated." },
      { es: "Clientes contentos que nunca dejan reseña.", en: "Happy guests who never leave a review." },
    ],
    ejemplos: [
      { es: "Reservas por WhatsApp con confirmación y recordatorio.", en: "WhatsApp reservations with confirmation and reminder." },
      { es: "Publicación de platos, promociones y eventos.", en: "Posts with dishes, promotions and events." },
      { es: "Pedido de reseñas en Google.", en: "Google review requests." },
    ],
    faq: [
      {
        p: { es: "¿Pueden fotografiar los platos?", en: "Can you photograph the dishes?" },
        r: {
          es: "Sí, el equipo de Chipiate lo hace como servicio de producción. Los agentes también trabajan con las fotos que ya tengas.",
          en: "Yes, Chipiate's team does it as a production service. The agents can also work with photos you already have.",
        },
      },
    ],
    seo: {
      es: "Agentes de IA para restaurantes en Miami | Chipiate",
      en: "AI agents for restaurants in Miami | Chipiate",
    },
  },
  {
    slug: "comercios",
    nombre: { es: "Comercios y e-commerce", en: "Retail & e-commerce" },
    titulo: { es: "Agentes de IA para comercios y e-commerce", en: "AI agents for retail & e-commerce" },
    subtitulo: {
      es: "Tu catálogo en redes, promociones que salen a tiempo y cada pedido con su seguimiento.",
      en: "Your catalog on social media, promotions that go out on time and every order followed up.",
    },
    problemas: [
      { es: "Preguntas repetidas sobre stock, precios y envíos.", en: "The same questions about stock, prices and shipping." },
      { es: "Promociones que se arman a último momento.", en: "Promotions put together at the last minute." },
      { es: "Clientes que preguntan por su pedido.", en: "Customers asking about their order." },
    ],
    ejemplos: [
      { es: "Catálogo en redes.", en: "Catalog on social media." },
      { es: "Promociones.", en: "Promotions." },
      { es: "Seguimiento de pedidos.", en: "Order follow-up." },
    ],
    faq: [
      {
        p: { es: "¿Se conecta con mi tienda?", en: "Does it connect to my store?" },
        r: {
          es: "Sí, con Shopify, WooCommerce y otras plataformas. La configuración la hacemos nosotros.",
          en: "Yes, with Shopify, WooCommerce and other platforms. We handle the setup.",
        },
      },
    ],
    seo: {
      es: "Agentes de IA para comercios y e-commerce en Miami | Chipiate",
      en: "AI agents for retail & e-commerce in Miami | Chipiate",
    },
  },
  {
    slug: "profesionales",
    nombre: { es: "Servicios profesionales", en: "Professional services" },
    titulo: { es: "Agentes de IA para servicios profesionales", en: "AI agents for professional services" },
    subtitulo: {
      es: "Agenda, cobranzas y contenido de autoridad para contadores, consultores, coaches y estudios.",
      en: "Scheduling, collections and thought-leadership content for accountants, consultants, coaches and firms.",
    },
    problemas: [
      { es: "La agenda se arma a fuerza de mensajes.", en: "Scheduling takes endless back-and-forth." },
      { es: "Cobros que hay que recordar uno por uno.", en: "Payments you have to chase one by one." },
      { es: "Poco tiempo para mostrar lo que sabés.", en: "Little time to show what you know." },
    ],
    ejemplos: [
      { es: "Agenda.", en: "Scheduling." },
      { es: "Cobranzas.", en: "Collections." },
      { es: "Contenido de autoridad.", en: "Thought-leadership content." },
    ],
    faq: [
      {
        p: { es: "¿Los recordatorios de pago son automáticos?", en: "Are payment reminders automatic?" },
        r: {
          es: "Sí, antes y después de cada vencimiento, con el texto que apruebes.",
          en: "Yes, before and after each due date, with wording you approve.",
        },
      },
    ],
    seo: {
      es: "Agentes de IA para servicios profesionales en Miami | Chipiate",
      en: "AI agents for professional services in Miami | Chipiate",
    },
  },
];

export const rubroPorSlug = (slug: string) => RUBROS.find((r) => r.slug === slug);

/** Los rubros como enlaces, para el pie de cada página. */
export const enlacesRubros = (lang: Lang) => RUBROS.map((r) => ({ label: r.nombre[lang], href: `${RUTA[lang]}/${r.slug}/` }));

/* ── Textos de la interfaz ─────────────────────────────────────────────── */

export const T = {
  es: {
    seoTitulo: "Agentes de IA y equipo creativo para tu negocio | Chipiate",
    seoDescripcion:
      "Agentes de IA del equipo de Chipiate crean tu contenido, publican y atienden a tus clientes. Vos aprobás todo desde WhatsApp, con internet gratis y VPN dondequiera que estés.",
    eyebrow: "Agentes Chipiate",
    /* La línea de arriba del hero: la marca y su valor agregado. */
    heroEyebrow: INTERNET.lema.es,
    heroTitulo: "Resolvé todo con un audio de WhatsApp.",
    heroTexto:
      "Agentes de IA del equipo de Chipiate crean tu contenido, publican, hacen la pauta, atienden a tus clientes y ordenan tu administración. Vos aprobás todo desde WhatsApp.",
    ctaDemo: "Probá la recepción por WhatsApp",
    ctaAgendar: "Agendar una demo",
    prueba: ["Nada sale sin tu OK", "Español e inglés"],
    como: {
      kicker: "Cómo funciona",
      titulo: "Resolvé con tu WhatsApp",
      meta: "Chipiate hace el resto",
      cuerpo:
        "Pedís por WhatsApp una pieza, una campaña o un trámite. Chipiate crea la tarea y la asigna, y agentes y equipo la resuelven. Vos aprobás o pedís cambios desde el mismo chat: nada sale sin tu OK. Se publica o se ejecuta, y recibís el reporte.",
      tags: ["01 Pedís", "02 Chipiate asigna", "03 Lo resuelven", "04 Aprobás", "05 Reporte"],
      cta: "Quiero mi equipo",
    },
    demo: {
      escenas: ["Pedido", "Aprobación", "Reporte"],
      online: "En línea",
      pedido: "Necesito un reel para la promo del finde",
      respuesta: "Listo. Armo la tarea y te paso la propuesta para aprobar.",
      tarea: "Tarea #128",
      tareaEstados: ["Nueva", "Asignada"],
      tareaQue: "Reel · Promo del fin de semana",
      asignada: "Agentes: video y textos",
      tareasHoy: "Tareas hoy",
      entrega: "Entrega",
      hoy: "Hoy",
      escribir: "Escribí un mensaje…",
      aprobacion: "Aprobación",
      pieza: "Reel · Promo del finde",
      pregunta: "¿Lo publico el sábado a las 18:00?",
      aprobEstados: ["Pendiente", "Aprobado"],
      aprobar: "Aprobar",
      cambios: "Pedir cambios",
      programado: "Programado · Sáb 18:00",
      reporte: "Reporte",
      semana: "Esta semana",
      hechos: ["Reel publicado", "3 historias", "Post en Facebook", "Comentarios respondidos"],
      proximo: "Próximo paso",
      proximoQue: "Campaña de pauta lista para aprobar",
      enviado: "Reporte enviado por WhatsApp",
      cons: {
        vos: "Vos", pedidoV: "Pedido", crm: "Chipiate", tareaV: "Tarea", agentes: "Agentes", agentesV: "Video + textos",
        equipo: "Equipo", revision: "Revisión", ok: "OK", calendario: "Calendario", sab: "Sáb 18:00",
        publicado: "Publicado", reporteV: "Reporte",
      },
    },
    planes: {
      periodos: { mes: "Mensual", anio: "Anual" },
      regalo: "2 meses gratis",
      porMes: "/ mes",
      facturado: "Facturado anual · 2 meses gratis",
      todosIncluyen: "Todos los planes incluyen",
      limites: ["Avisos por WhatsApp"],
      herramientas: "Trabajamos con las mejores herramientas de IA del mercado, elegidas para cada tarea. Vos no tenés que contratar ni aprender ninguna.",
      plan: (n: string) => `Plan ${n}`,
    },
    fichas: {
      unidad: "agentes",
      unidadFunciones: "funciones",
      rotulo: "Área",
      ver: "Ver",
      pie: "Se configuran con la información de tu negocio y trabajan conectados a Chipiate.",
      cta: "Contratar",
      pronto: "Próximamente",
      anterior: "Área anterior",
      siguiente: "Área siguiente",
      cerrar: "Cerrar",
    },
    ofertaEyebrow: "Qué podés contratar",
    ofertaTitulo: ["Agentes, equipo", "o las dos cosas"],
    tabs: { agentes: "Agentes de IA", servicios: "Servicios", productos: "Productos digitales" },
    tabSlug: { agentes: "agentes", servicios: "servicios", productos: "productos" },
    contratar: "Lo quiero",
    serviciosTexto: "Hecho por el equipo de Chipiate, sin agentes. Cada proyecto se cotiza a medida.",
    aCotizar: "A cotizar",
    pedirCotizacion: "Pedir cotización",
    productosTexto: "Recursos listos para usar en tu negocio.",
    consultar: "Consultar",
    proximamente: "Próximamente",
    rubrosEyebrow: "Por rubro",
    rubrosTitulo: ["Un equipo para", "tu rubro"],
    rubrosCierre: "¿Tu rubro no está? Lo armamos a medida.",
    verRubro: "Ver cómo funciona",
    otrosRubros: "Otros rubros",
    problemasTitulo: "Lo que pasa hoy",
    ejemplosTitulo: "Lo que hacen tus agentes",
    asistente: {
      eyebrow: "Funciones destacadas",
      titulo: ["¿Qué puede hacer", "Chipiate?"],
      texto: "Chipiate responde, hace y averigua por vos, y se conecta con tus aplicaciones y servicios favoritos. Algunas cosas las hace mientras vos seguís con lo tuyo: en segundo plano.",
      fondo: "En segundo plano",
      vos: "Vos",
      orbitaAyuda: "Arrastrá para girar · tocá un ícono",
      mas: "Y mucho más",
      masTexto: "Si se puede pedir por WhatsApp, probablemente Chipiate lo pueda hacer.",
      cta: "Pedile algo a Chipiate",
    },
    integEyebrow: "Integraciones",
    integTitulo: ["Lo conectamos con", "lo que ya usás"],
    integTexto: "La configuración la hacemos nosotros.",
    integUniverso: {
      ayuda: "Pasá el puntero o tocá un planeta",
      orbitas: ["Redes y mensajería", "Agenda, ventas y tienda", "Web, equipo y automatización"],
      estados: { disponible: "Disponible", proximamente: "Próximamente" },
      va: "Cada canal entra a Chipiate",
    },
    confEyebrow: "Confianza y control",
    confTitulo: ["Vos dirigís,", "ellos ejecutan"],
    confianza: [
      ["Nada sale sin tu aprobación", "Cada pieza, respuesta o campaña espera tu OK por WhatsApp."],
      ["Tus datos, protegidos", "Accesos protegidos. Nunca vendemos tu información."],
      ["Solo canales oficiales", "Trabajamos con las herramientas oficiales de cada plataforma."],
      ["Revisión humana", "La IA puede equivocarse: por eso cada pieza tiene revisión humana."],
    ] as [string, string][],
    control: {
      meta: "Cada paso queda a la vista",
      cuerpo:
        "Los agentes trabajan rápido, pero la última palabra es tuya.",
      escenas: ["Revisión", "Tu OK", "Registro"],
      revisionTitulo: "Revisión humana",
      revisor: "Equipo",
      pieza: "Pieza",
      piezaNombre: "Campaña · Promo de verano",
      checks: ["Tono de tu marca", "Datos y precios", "Ortografía", "Normas de la plataforma"],
      lista: "Lista para tu OK",
      online: "En línea",
      pregunta: "Tengo la campaña lista: USD 15 por día durante 7 días. ¿La activo?",
      respuesta: "Sí, activala",
      campana: "Campaña · Promo de verano",
      campanaDatos: "USD 15 por día · 7 días",
      estados: ["Pendiente", "Aprobada"],
      aprobado: "Aprobada por vos · 10:42",
      escribir: "Escribí un mensaje…",
      registroTitulo: "Registro",
      registroSub: "Chipiate",
      historial: "Historial de la pieza",
      eventos: [
        ["10:40", "Revisión humana", "Equipo"],
        ["10:42", "Aprobada", "Vos"],
        ["10:43", "Publicada", "API oficial"],
      ] as [string, string, string][],
      datos: "Tus datos, protegidos. Nunca vendemos tu información.",
      oficial: "Publicada por el canal oficial de Meta",
      cons: {
        equipo: "Equipo", revisa: "Revisa", checklist: "Checklist", cuatro: "4 de 4",
        vos: "Vos", ok: "OK", meta: "Meta Ads", espera: "Espera tu OK",
        api: "API oficial", publica: "Publica", crm: "Chipiate", guarda: "Guarda todo",
        datos: "Tus datos", protegidos: "Protegidos",
      },
    },
    fundEyebrow: "Oferta fundadores",
    fundTitulo: "Para los primeros clientes",
    fundTexto:
      "50% de descuento en la instalación y precio congelado por 12 meses, a cambio de un caso de estudio y un testimonio.",
    fundLugares: (n: number) => `Quedan ${n} lugares.`,
    fundCta: "Quiero ser cliente fundador",
    testEyebrow: "Testimonios",
    testTitulo: ["Lo que dicen", "nuestros clientes"],
    faqEyebrow: "Preguntas frecuentes",
    faqTitulo: ["Lo que nos", "suelen preguntar"],
    modulos: {
      nombre: "Módulos de la colmena",
      modulo: "módulo",
      anterior: "Módulo anterior",
      siguiente: "Módulo siguiente",
      items: [
        ["Análisis", "Agentes que analizan", "Monitorean tu mercado, competencia y audiencia en tiempo real. Sin dashboards manuales. Sin demoras."],
        ["Ejecución", "Agentes que ejecutan", "Automatizan tareas de alto volumen: contenido, reportes, seguimiento, actualización de sistemas y campañas. 24/7."],
        ["Optimización", "Agentes que optimizan", "Cada ciclo mejora el anterior. Aprenden de los resultados y ajustan estrategia, presupuesto y mensajes automáticamente."],
        ["Producción", "Producción a escala", "Generan creatividades, copies y variaciones en masa. La visión humana define la dirección — la IA produce sin límite."],
        ["Integración", "Integración total", "Se conectan a tus APIs, CRM, plataformas de ads, ecommerce y canales de comunicación. Sin fricciones."],
        ["Escala", "Escalado sin fricción", "La colmena crece con tu negocio. Más volumen, misma calidad. Sin contratar más equipo ni perder velocidad."],
      ] as [string, string, string][],
    },
    casos: {
      eyebrow: "Casos",
      titulo: ["Ya corren", "solos"],
      anterior: "Caso anterior",
      siguiente: "Caso siguiente",
      elegir: "Elegir caso",
      carrusel: "carrusel",
      control: ["Inversión", "Resultado"],
      items: [
        { titulo: "Atención inmobiliaria", tags: ["WhatsApp", "CRM"], texto: "Responde por propiedad, agenda visitas y carga cada consulta con su contexto." },
        { titulo: "Postventa e-commerce", tags: ["Envíos", "Seguimiento"], texto: "Estado de pedidos, cambios y devoluciones sin intervención humana." },
        { titulo: "Concesionarios", tags: ["Leads", "Ads"], texto: "Califica interesados y devuelve la señal a las plataformas publicitarias." },
        { titulo: "Turnos y servicios", tags: ["Agenda", "Recordatorios"], texto: "Reserva, confirma y recuerda turnos, y reasigna los que se liberan." },
        { titulo: "Contenido de marca", tags: ["Copies", "Reels"], texto: "Producción semanal adaptada a cada canal, con dirección de arte humana." },
        { titulo: "Reportes de mercado", tags: ["Competencia", "Alertas"], texto: "Seguimiento diario de precios y campañas de la competencia." },
      ],
    },
    cierreTitulo: "Tu negocio, con un equipo que no duerme y que dirigís desde WhatsApp.",
    cierreTexto: "Contanos qué hace tu negocio y te proponemos el equipo que necesita.",
    cierreRotulo: "Hablemos ahora",
    cierreBoton: "Hablemos por WhatsApp",
    cierreGarantias: [
      ["Canal", "Todo desde WhatsApp"],
      ["Control", "Nada sale sin tu OK"],
      ["Contrato", "Mes a mes"],
      ["Idiomas", "Español e inglés"],
    ] as [string, string][],
    notaPie: "Precios en USD. La inversión publicitaria se paga aparte.",
    msj: {
      general: "Hola Chipiate! Quiero saber más sobre los Agentes Chipiate.",
      asistente: "Hola Chipiate! Quiero usarte como asistente.",
      demo: "Hola! Quiero probar la recepción por WhatsApp.",
      agendar: "Hola Chipiate! Quiero agendar una demo de los Agentes Chipiate.",
      servicio: (n: string) => `Hola Chipiate! Quiero pedir una cotización de ${n}.`,
      producto: (n: string) => `Hola Chipiate! Me interesa el producto ${n}.`,
      rubro: (n: string) => `Hola Chipiate! Quiero un equipo de agentes para ${n.toLowerCase()}.`,
      fundador: "Hola Chipiate! Quiero ser cliente fundador de los Agentes Chipiate.",
      area: (n: string) => `Hola Chipiate! Me interesa «${n}».`,
    },
  },
  en: {
    seoTitulo: "AI agents and a creative team for your business | Chipiate",
    seoDescripcion:
      "Chipiate's AI agents and creative team produce your content, post it and answer your customers. You approve everything from WhatsApp, with free internet and a VPN wherever you are.",
    eyebrow: "Chipiate Agents",
    heroEyebrow: INTERNET.lema.en,
    heroTitulo: "Get it all done with a WhatsApp voice note.",
    heroTexto:
      "Chipiate's AI agents and creative team produce your content, post it, run your ads, answer your customers and handle your admin. You approve everything from WhatsApp.",
    ctaDemo: "Try reception on WhatsApp",
    ctaAgendar: "Book a demo",
    prueba: ["Nothing goes out without your OK", "English and Spanish"],
    como: {
      kicker: "How it works",
      titulo: "Get it done from your WhatsApp",
      meta: "Chipiate handles the rest",
      cuerpo:
        "Ask on WhatsApp for a post, a campaign or an errand. Chipiate creates the task and assigns it, and agents and team get it done. You approve or request changes in the same chat: nothing goes out without your OK. It's published or carried out, and you get the report.",
      tags: ["01 You ask", "02 Chipiate assigns", "03 It gets done", "04 You approve", "05 Report"],
      cta: "I want my team",
    },
    demo: {
      escenas: ["Request", "Approval", "Report"],
      online: "Online",
      pedido: "I need a reel for this weekend's promo",
      respuesta: "Got it. I'm creating the task and I'll send you the draft to approve.",
      tarea: "Task #128",
      tareaEstados: ["New", "Assigned"],
      tareaQue: "Reel · Weekend promo",
      asignada: "Agents: video and copy",
      tareasHoy: "Tasks today",
      entrega: "Due",
      hoy: "Today",
      escribir: "Type a message…",
      aprobacion: "Approval",
      pieza: "Reel · Weekend promo",
      pregunta: "Shall I post it Saturday at 6 PM?",
      aprobEstados: ["Pending", "Approved"],
      aprobar: "Approve",
      cambios: "Request changes",
      programado: "Scheduled · Sat 6 PM",
      reporte: "Report",
      semana: "This week",
      hechos: ["Reel published", "3 stories", "Facebook post", "Comments answered"],
      proximo: "Next step",
      proximoQue: "Ad campaign ready for approval",
      enviado: "Report sent on WhatsApp",
      cons: {
        vos: "You", pedidoV: "Request", crm: "Chipiate", tareaV: "Task", agentes: "Agents", agentesV: "Video + copy",
        equipo: "Team", revision: "Review", ok: "OK", calendario: "Calendar", sab: "Sat 6 PM",
        publicado: "Published", reporteV: "Report",
      },
    },
    planes: {
      periodos: { mes: "Monthly", anio: "Yearly" },
      regalo: "2 months free",
      porMes: "/ mo",
      facturado: "Billed yearly · 2 months free",
      todosIncluyen: "Every plan includes",
      limites: ["WhatsApp alerts"],
      herramientas: "We work with the best AI tools on the market, chosen for each task. You don't need to subscribe to or learn any of them.",
      plan: (n: string) => `${n} plan`,
    },
    fichas: {
      unidad: "agents",
      unidadFunciones: "features",
      rotulo: "Area",
      ver: "View",
      pie: "They're set up with your business information and work connected to Chipiate.",
      cta: "Hire",
      pronto: "Coming soon",
      anterior: "Previous area",
      siguiente: "Next area",
      cerrar: "Close",
    },
    ofertaEyebrow: "What you can hire",
    ofertaTitulo: ["Agents, team", "or both"],
    tabs: { agentes: "AI agents", servicios: "Services", productos: "Digital products" },
    tabSlug: { agentes: "agents", servicios: "services", productos: "products" },
    contratar: "I want it",
    serviciosTexto: "Done by Chipiate's team, without agents. Every project is quoted individually.",
    aCotizar: "Custom quote",
    pedirCotizacion: "Request a quote",
    productosTexto: "Ready-to-use resources for your business.",
    consultar: "Ask us",
    proximamente: "Coming soon",
    rubrosEyebrow: "By industry",
    rubrosTitulo: ["A team for", "your industry"],
    rubrosCierre: "Don't see your industry? We'll build it for you.",
    verRubro: "See how it works",
    otrosRubros: "Other industries",
    problemasTitulo: "What happens today",
    ejemplosTitulo: "What your agents do",
    asistente: {
      eyebrow: "Key features",
      titulo: ["What can", "Chipiate do?"],
      texto: "Chipiate answers, acts and looks things up for you, and connects to your favorite apps and services. Some of it happens while you get on with your day: in the background.",
      fondo: "In the background",
      vos: "You",
      orbitaAyuda: "Drag to spin · tap an icon",
      mas: "And much more",
      masTexto: "If you can ask for it on WhatsApp, Chipiate can probably do it.",
      cta: "Ask Chipiate",
    },
    integEyebrow: "Integrations",
    integTitulo: ["We connect it to the tools", "you already use"],
    integTexto: "We handle the setup.",
    integUniverso: {
      ayuda: "Hover or tap a planet",
      orbitas: ["Social and messaging", "Scheduling, sales and store", "Web, team and automation"],
      estados: { disponible: "Available", proximamente: "Coming soon" },
      va: "Every channel flows into Chipiate",
    },
    confEyebrow: "Trust and control",
    confTitulo: ["You lead,", "they execute"],
    confianza: [
      ["Nothing goes out without your approval", "Every post, reply or campaign waits for your OK on WhatsApp."],
      ["Your data, protected", "Protected access. We never sell your information."],
      ["Official channels only", "We use each platform's official tools."],
      ["Human review", "AI can make mistakes: that's why every piece gets human review."],
    ] as [string, string][],
    control: {
      meta: "Every step in plain sight",
      cuerpo:
        "The agents work fast, but you have the final say.",
      escenas: ["Review", "Your OK", "Log"],
      revisionTitulo: "Human review",
      revisor: "Team",
      pieza: "Piece",
      piezaNombre: "Campaign · Summer promo",
      checks: ["Your brand's voice", "Facts and prices", "Spelling", "Platform rules"],
      lista: "Ready for your OK",
      online: "Online",
      pregunta: "The campaign is ready: USD 15 a day for 7 days. Shall I turn it on?",
      respuesta: "Yes, go ahead",
      campana: "Campaign · Summer promo",
      campanaDatos: "USD 15 a day · 7 days",
      estados: ["Pending", "Approved"],
      aprobado: "Approved by you · 10:42",
      escribir: "Type a message…",
      registroTitulo: "Log",
      registroSub: "Chipiate",
      historial: "Piece history",
      eventos: [
        ["10:40", "Human review", "Team"],
        ["10:42", "Approved", "You"],
        ["10:43", "Published", "Official API"],
      ] as [string, string, string][],
      datos: "Your data, protected. We never sell your information.",
      oficial: "Published through Meta's official channel",
      cons: {
        equipo: "Team", revisa: "Reviews", checklist: "Checklist", cuatro: "4 of 4",
        vos: "You", ok: "OK", meta: "Meta Ads", espera: "Waits for OK",
        api: "Official API", publica: "Publishes", crm: "Chipiate", guarda: "Logs it all",
        datos: "Your data", protegidos: "Protected",
      },
    },
    fundEyebrow: "Founders offer",
    fundTitulo: "For our first clients",
    fundTexto: "50% off setup and your price locked for 12 months, in exchange for a case study and a testimonial.",
    fundLugares: (n: number) => `${n} spots left.`,
    fundCta: "I want to be a founding client",
    testEyebrow: "Testimonials",
    testTitulo: ["What our", "clients say"],
    faqEyebrow: "FAQ",
    faqTitulo: ["Questions we", "often get"],
    modulos: {
      nombre: "Hive modules",
      modulo: "module",
      anterior: "Previous module",
      siguiente: "Next module",
      items: [
        ["Analysis", "Agents that analyze", "They monitor your market, competitors and audience in real time. No manual dashboards. No delays."],
        ["Execution", "Agents that execute", "They automate high-volume tasks: content, reports, follow-ups, system updates and campaigns. 24/7."],
        ["Optimization", "Agents that optimize", "Every cycle improves on the last. They learn from results and adjust strategy, budget and messaging automatically."],
        ["Production", "Production at scale", "They generate creatives, copy and variations in bulk. Human vision sets the direction — AI produces without limits."],
        ["Integration", "Full integration", "They connect to your APIs, CRM, ad platforms, online store and communication channels. No friction."],
        ["Scale", "Frictionless scaling", "The hive grows with your business. More volume, same quality. No extra hires, no lost speed."],
      ] as [string, string, string][],
    },
    casos: {
      eyebrow: "Use cases",
      titulo: ["Already running", "on their own"],
      anterior: "Previous case",
      siguiente: "Next case",
      elegir: "Choose a case",
      carrusel: "carousel",
      control: ["Spend", "Result"],
      items: [
        { titulo: "Real estate inquiries", tags: ["WhatsApp", "CRM"], texto: "Answers questions about each property, books viewings and logs every inquiry with its context." },
        { titulo: "E-commerce after-sales", tags: ["Shipping", "Tracking"], texto: "Order status, exchanges and returns with no human intervention." },
        { titulo: "Car dealerships", tags: ["Leads", "Ads"], texto: "Qualifies leads and sends the signal back to the ad platforms." },
        { titulo: "Bookings and services", tags: ["Calendar", "Reminders"], texto: "Books, confirms and sends appointment reminders, and refills the slots that open up." },
        { titulo: "Brand content", tags: ["Copy", "Reels"], texto: "Weekly production adapted to each channel, with human art direction." },
        { titulo: "Market reports", tags: ["Competitors", "Alerts"], texto: "Daily tracking of competitors' prices and campaigns." },
      ],
    },
    cierreTitulo: "Your business, with a team that never sleeps and that you run from WhatsApp.",
    cierreTexto: "Tell us what your business does and we'll suggest the team it needs.",
    cierreRotulo: "Let's talk now",
    cierreBoton: "Let's talk on WhatsApp",
    cierreGarantias: [
      ["Channel", "Everything from WhatsApp"],
      ["Control", "Nothing goes out without your OK"],
      ["Contract", "Month to month"],
      ["Languages", "English and Spanish"],
    ] as [string, string][],
    notaPie: "Prices in USD. Ad spend is paid separately.",
    msj: {
      general: "Hi Chipiate! I'd like to know more about Chipiate Agents.",
      asistente: "Hi Chipiate! I'd like to use you as my assistant.",
      demo: "Hi! I'd like to try the WhatsApp reception.",
      agendar: "Hi Chipiate! I'd like to book a demo of Chipiate Agents.",
      servicio: (n: string) => `Hi Chipiate! I'd like a quote for ${n}.`,
      producto: (n: string) => `Hi Chipiate! I'm interested in ${n}.`,
      rubro: (n: string) => `Hi Chipiate! I'd like an agent team for ${n.toLowerCase()}.`,
      fundador: "Hi Chipiate! I'd like to be a founding client of Chipiate Agents.",
      area: (n: string) => `Hi Chipiate! I'm interested in “${n}”.`,
    },
  },
} as const;

export type Textos = (typeof T)[Lang];

/** Enlace de WhatsApp, o `null` si el número está vacío: el botón no se muestra. */
export function wa(numero: string, mensaje: string): string | null {
  const n = numero.replace(/\D/g, "");
  return n ? `https://wa.me/${n}?text=${encodeURIComponent(mensaje)}` : null;
}

/** USD con separador según idioma: «USD 1.297» / «USD 1,297». */
export const usd = (n: number, lang: Lang) => `USD ${n.toLocaleString(lang === "es" ? "es-AR" : "en-US")}`;
