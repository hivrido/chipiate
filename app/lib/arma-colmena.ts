/**
 * «Armá tu colmena»: el cuestionario del celular del hero de Agentes.
 *
 * Dos capas de preguntas: las universales (qué querés conseguir, cómo
 * trabajás, cuánta autonomía) y las de cada rubro, que aparecen según lo que
 * se eligió. Las que preguntan la especialidad o el tipo de negocio admiten
 * varias respuestas: casi nadie hace una sola cosa. Las opciones de las
 * preguntas de rubro suman a agentes concretos y los objetivos suman por
 * etiqueta; `componerColmena` arma con eso una colmena de 4 a 6 agentes más
 * el director. Al final se elige el plan —con Prueba, que deja solo lo
 * básico— y todo sale armado en un WhatsApp.
 *
 * Los planes pagos y sus precios salen de PLANES (oferta.ts).
 */
import { INTERNET, PLANES, PROMO, VPN, type L, type Lang } from "./oferta";

/* ── Tipos ───────────────────────────────────────────────────────────── */

export type Etiqueta =
  | "atencion" | "ventas" | "seguimiento" | "contenido" | "redes" | "pauta"
  | "agenda" | "admin" | "docs" | "analisis" | "prensa";

export type AgenteHB = {
  id: string;
  nombre: L;
  /** Para el hexágono del mapa: una o dos palabras. */
  corto: L;
  que: L;
  etiquetas: Etiqueta[];
  /** El que queda encendido con el plan Prueba. */
  basico?: true;
};

export type Opcion = { id: string; texto: L; detalle?: L; agentes?: string[]; etiquetas?: Etiqueta[] };

export type PreguntaHB = {
  id: string;
  titulo: L;
  /** Para el mensaje de WhatsApp: corto y sin signos de pregunta. */
  rotulo: L;
  ayuda?: L;
  tipo: "una" | "varias" | "texto";
  opciones?: Opcion[];
  ejemplo?: L;
};

export type RubroHB = {
  id: string;
  nombre: L;
  icono: string;
  /** Pregunta si vende servicios o productos. */
  ofrece?: true;
  preguntas: PreguntaHB[];
  agentes: AgenteHB[];
  /** Aclaración que se muestra con la colmena. */
  nota?: L;
  /** Objetivos con otro nombre en este rubro (por id de opción), y a qué
      agentes apuntan: a un artista no le sirve «Conseguir clientes». */
  objetivos?: Record<string, { texto: L; etiquetas: Etiqueta[] }>;
};

export type Respuestas = Record<string, string | string[]>;

const op = (id: string, es: string, en: string, agentes?: string[]): Opcion => ({ id, texto: { es, en }, agentes });

/* ── Preguntas universales ───────────────────────────────────────────── */

export const OFRECE: PreguntaHB = {
  id: "ofrece",
  titulo: { es: "¿Qué ofrecés?", en: "What do you offer?" },
  rotulo: { es: "Ofrece", en: "Offers" },
  tipo: "una",
  opciones: [op("servicios", "Servicios", "Services"), op("productos", "Productos", "Products"), op("ambos", "Servicios y productos", "Services and products")],
};

export const OBJETIVOS: PreguntaHB = {
  id: "objetivos",
  titulo: { es: "¿Qué querés conseguir?", en: "What do you want to achieve?" },
  rotulo: { es: "Objetivos", en: "Goals" },
  tipo: "varias",
  opciones: [
    { id: "clientes", texto: { es: "Conseguir clientes", en: "Win new clients" }, etiquetas: ["ventas", "seguimiento", "pauta"] },
    { id: "automatizar", texto: { es: "Automatizar tareas", en: "Automate tasks" }, etiquetas: ["admin", "agenda", "docs"] },
    { id: "ventas", texto: { es: "Aumentar ventas", en: "Increase sales" }, etiquetas: ["ventas", "seguimiento"] },
    { id: "atencion", texto: { es: "Mejorar la atención", en: "Improve customer service" }, etiquetas: ["atencion", "agenda"] },
    { id: "contenido", texto: { es: "Crear contenido", en: "Create content" }, etiquetas: ["contenido", "redes", "prensa"] },
    { id: "analizar", texto: { es: "Analizar información", en: "Analyze information" }, etiquetas: ["analisis"] },
  ],
};

export const EQUIPO: PreguntaHB = {
  id: "equipo",
  titulo: { es: "¿Cómo trabajás?", en: "How do you work?" },
  rotulo: { es: "Equipo", en: "Team" },
  tipo: "una",
  opciones: [op("solo", "Solo/a", "On my own"), op("equipo", "Con un equipo", "With a team"), op("areas", "Varias áreas", "Several departments")],
};

export const CONSULTAS: PreguntaHB = {
  id: "consultas",
  titulo: { es: "¿Cuántas consultas recibís por mes?", en: "How many inquiries do you get a month?" },
  rotulo: { es: "Consultas por mes", en: "Inquiries a month" },
  tipo: "una",
  opciones: [op("pocas", "Menos de 50", "Under 50"), op("medias", "50 a 200", "50 to 200"), op("muchas", "Más de 200", "Over 200")],
};

export const AUTONOMIA: PreguntaHB = {
  id: "autonomia",
  titulo: { es: "¿Cuánta libertad le das a tu colmena?", en: "How much freedom does your hive get?" },
  rotulo: { es: "Autonomía", en: "Autonomy" },
  ayuda: { es: "Lo sensible siempre espera tu OK.", en: "Anything sensitive always waits for your OK." },
  tipo: "una",
  opciones: [
    { id: "asistente", texto: { es: "Asistente", en: "Assistant" }, detalle: { es: "Analiza, responde y te recomienda.", en: "Analyzes, answers and recommends." } },
    { id: "operativo", texto: { es: "Operativo", en: "Operator" }, detalle: { es: "Ejecuta las tareas que autorizás.", en: "Carries out the tasks you authorize." } },
    { id: "supervisado", texto: { es: "Autónomo supervisado", en: "Supervised autonomy" }, detalle: { es: "Decide y ejecuta dentro de tus reglas.", en: "Decides and acts within your rules." } },
    { id: "coordinado", texto: { es: "Coordinado", en: "Coordinated" }, detalle: { es: "Los agentes colaboran y se reparten el trabajo.", en: "Agents collaborate and split the work." } },
  ],
};

/** El director coordina a todos: va siempre al centro. */
export const DIRECTOR: Omit<AgenteHB, "etiquetas"> = {
  id: "director",
  nombre: { es: "Director de la colmena", en: "Hive director" },
  corto: { es: "Director", en: "Director" },
  que: { es: "Coordina a los agentes y te reporta.", en: "Coordinates the agents and reports to you." },
};

/* ── Rubros ──────────────────────────────────────────────────────────── */

const ag = (
  id: string, nombre: [string, string], corto: [string, string], que: [string, string], etiquetas: Etiqueta[], basico?: true,
): AgenteHB => ({ id, nombre: { es: nombre[0], en: nombre[1] }, corto: { es: corto[0], en: corto[1] }, que: { es: que[0], en: que[1] }, etiquetas, ...(basico ? { basico } : {}) });

const AGENTES_EMPRESA: AgenteHB[] = [
  ag("atencion", ["Atención al cliente", "Customer service"], ["Atención", "Support"], ["Responde consultas a cualquier hora con la información de tu negocio.", "Answers questions at any hour with your business info."], ["atencion"], true),
  ag("ventas", ["Ventas y presupuestos", "Sales & quotes"], ["Ventas", "Sales"], ["Califica interesados y arma presupuestos.", "Qualifies leads and prepares quotes."], ["ventas"]),
  ag("seguimiento", ["Seguimiento de prospectos", "Lead follow-up"], ["Seguimiento", "Follow-up"], ["Vuelve a contactar a quien consultó y no compró.", "Re-contacts people who asked but didn't buy."], ["seguimiento", "ventas"]),
  ag("contenido", ["Contenido y redes", "Content & social"], ["Contenido", "Content"], ["Piezas, textos y publicación en tus redes.", "Graphics, copy and posting on your channels."], ["contenido", "redes"]),
  ag("pauta", ["Campañas", "Ads"], ["Campañas", "Ads"], ["Campañas con tope de presupuesto y reporte.", "Campaigns with a budget cap and a report."], ["pauta"]),
  ag("cobros", ["Administración y cobros", "Admin & collections"], ["Cobros", "Billing"], ["Vencimientos, facturas y avisos de pago.", "Due dates, invoices and payment reminders."], ["admin"]),
  ag("tareas", ["Documentos y tareas", "Docs & tasks"], ["Tareas", "Tasks"], ["Ordena archivos, tareas y registros del equipo.", "Keeps files, tasks and records in order."], ["docs", "admin"]),
  ag("informes", ["Informes de gestión", "Business reports"], ["Informes", "Reports"], ["Un resumen claro de lo que pasó cada semana.", "A clear summary of what happened each week."], ["analisis"]),
];

const AREA_EMPRESA: PreguntaHB = {
  id: "area",
  titulo: { es: "¿Qué área necesita más ayuda?", en: "Which area needs the most help?" },
  rotulo: { es: "Áreas", en: "Areas" },
  tipo: "varias",
  opciones: [
    op("atencion", "Atención", "Customer service", ["atencion"]),
    op("ventas", "Ventas", "Sales", ["ventas", "seguimiento"]),
    op("marketing", "Marketing y redes", "Marketing & social", ["contenido", "pauta"]),
    op("admin", "Administración", "Admin", ["cobros"]),
    op("operaciones", "Tareas del equipo", "Team tasks", ["tareas"]),
    op("reportes", "Reportes", "Reports", ["informes"]),
  ],
};

export const RUBROS_HB: RubroHB[] = [
  {
    id: "artista",
    nombre: { es: "Artista / Música", en: "Artist / Music" },
    icono: "M9 18V5l11-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm11-2a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z",
    preguntas: [
      {
        id: "tipo", tipo: "varias",
        titulo: { es: "¿Qué tipo de artista sos?", en: "What kind of artist are you?" },
        rotulo: { es: "Tipo", en: "Type" },
        opciones: [
          op("cantante", "Cantante", "Singer"), op("banda", "Músico o banda", "Musician or band"),
          op("dj", "DJ", "DJ"), op("productor", "Productor", "Producer"),
          op("actor", "Actor o actriz", "Actor"), op("interprete", "Intérprete", "Performer"), op("conductor", "Conductor", "Host"),
          op("influencer", "Influencer", "Influencer"), op("creador", "Creador de contenido", "Content creator"), op("youtuber", "YouTuber", "YouTuber"),
        ],
      },
      {
        id: "etapa", tipo: "una",
        titulo: { es: "¿En qué etapa está tu carrera?", en: "Where is your career at?" },
        rotulo: { es: "Etapa", en: "Stage" },
        opciones: [op("inicio", "Inicio", "Starting out"), op("crecimiento", "Crecimiento", "Growing"), op("consolidacion", "Consolidación", "Established"), op("expansion", "Expansión", "Expanding")],
      },
      {
        id: "necesita", tipo: "varias",
        titulo: { es: "¿Qué necesitás?", en: "What do you need?" },
        rotulo: { es: "Necesita", en: "Needs" },
        opciones: [
          op("shows", "Conseguir shows", "Booking shows", ["booking"]),
          op("marcas", "Marcas y sponsors", "Brands and sponsors", ["marcas"]),
          op("contenido", "Contenido y videos", "Content and videos", ["contenido"]),
          op("prensa", "Prensa y entrevistas", "Press and interviews", ["prensa"]),
          op("comunidad", "Hacer crecer la comunidad", "Growing my community", ["redes"]),
          op("lanzamientos", "Lanzamientos y calendario", "Releases and calendar", ["manager"]),
          op("numeros", "Entender mis números", "Understanding my numbers", ["metricas"]),
          op("tendencias", "Tendencias y oportunidades", "Trends and opportunities", ["tendencias"]),
          op("campanas", "Campañas pagas", "Paid campaigns", ["campanas"]),
        ],
      },
    ],
    objetivos: {
      clientes: { texto: { es: "Conseguir audiencia", en: "Grow my audience" }, etiquetas: ["redes", "contenido", "pauta"] },
      ventas: { texto: { es: "Aumentar exposición", en: "Increase exposure" }, etiquetas: ["prensa", "pauta", "ventas"] },
      atencion: { texto: { es: "Comunicación con el público", en: "Connect with my fans" }, etiquetas: ["redes", "atencion"] },
    },
    agentes: [
      ag("redes", ["Redes y comunidad", "Social & community"], ["Comunidad", "Community"], ["Publica y responde a tus seguidores con tu tono.", "Posts and replies to your followers in your voice."], ["redes", "atencion"], true),
      ag("manager", ["Manager IA", "AI manager"], ["Manager", "Manager"], ["Ordena lanzamientos, fechas y propuestas.", "Organizes releases, dates and offers."], ["admin", "agenda"]),
      ag("booking", ["Booking y shows", "Booking & shows"], ["Booking", "Booking"], ["Busca fechas, responde propuestas y arma la agenda de shows.", "Finds dates, answers offers and builds your show calendar."], ["ventas", "agenda"]),
      ag("contenido", ["Creador de contenido", "Content creator"], ["Contenido", "Content"], ["Reels, posteos y campañas con tu estilo.", "Reels, posts and campaigns in your style."], ["contenido"]),
      ag("marcas", ["Marcas y sponsors", "Brand deals"], ["Marcas", "Brands"], ["Detecta marcas afines y prepara propuestas.", "Spots fitting brands and prepares pitches."], ["ventas"]),
      ag("prensa", ["Prensa y medios", "PR & press"], ["Prensa", "Press"], ["Gacetillas, entrevistas y contacto con medios.", "Press releases, interviews and media outreach."], ["prensa", "contenido"]),
      ag("metricas", ["Métricas y crecimiento", "Growth analytics"], ["Métricas", "Analytics"], ["Reproducciones, seguidores y lo que funciona.", "Streams, followers and what's working."], ["analisis"]),
      ag("tendencias", ["Tendencias musicales", "Music trends"], ["Tendencias", "Trends"], ["Qué suena, qué crece y dónde hay oportunidades.", "What's hot, what's growing and where the openings are."], ["analisis"]),
      ag("campanas", ["Campañas", "Campaigns"], ["Campañas", "Campaigns"], ["Pauta para lanzamientos y shows.", "Ads for releases and shows."], ["pauta"]),
    ],
  },
  {
    id: "manager",
    nombre: { es: "Manager / Representante", en: "Manager / Talent agent" },
    icono: "M16 20v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 10a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm13 10v-2a4 4 0 0 0-3-3.87M16 2.13a4 4 0 0 1 0 7.75",
    preguntas: [
      {
        id: "representa", tipo: "varias",
        titulo: { es: "¿A quién representás?", en: "Who do you represent?" },
        rotulo: { es: "Representa", en: "Represents" },
        opciones: [
          op("musicos", "Músicos y bandas", "Musicians and bands"), op("djs", "DJs y productores", "DJs and producers"),
          op("actores", "Actores e intérpretes", "Actors and performers"), op("conductores", "Conductores", "Hosts"),
          op("creadores", "Influencers y creadores", "Influencers and creators"),
        ],
      },
      {
        id: "roster", tipo: "una",
        titulo: { es: "¿Cuántos artistas manejás?", en: "How many artists do you manage?" },
        rotulo: { es: "Artistas", en: "Artists" },
        opciones: [op("uno", "Uno", "One"), op("pocos", "2 a 5", "2 to 5"), op("varios", "6 a 15", "6 to 15"), op("muchos", "Más de 15", "Over 15")],
      },
      {
        id: "delegar", tipo: "varias",
        titulo: { es: "¿Qué te gustaría delegar?", en: "What would you like to hand off?" },
        rotulo: { es: "Delegar", en: "Hand off" },
        opciones: [
          op("propuestas", "Responder propuestas", "Answering offers", ["consultas"]),
          op("fechas", "Conseguir fechas y giras", "Booking dates and tours", ["booking"]),
          op("agenda", "La agenda de cada artista", "Each artist's calendar", ["agenda"]),
          op("contratos", "Contratos y riders", "Contracts and riders", ["contratos"]),
          op("marcas", "Marcas y sponsors", "Brands and sponsors", ["marcas"]),
          op("prensa", "Prensa y medios", "Press and media", ["prensa"]),
          op("contenido", "Contenido de los artistas", "Content for the artists", ["contenido"]),
          op("cobros", "Cobros y liquidaciones", "Payments and payouts", ["cobros"]),
          op("reportes", "Reportes del roster", "Roster reports", ["metricas"]),
        ],
      },
    ],
    objetivos: {
      clientes: { texto: { es: "Más fechas y contrataciones", en: "More bookings" }, etiquetas: ["ventas", "seguimiento"] },
      ventas: { texto: { es: "Mejores acuerdos", en: "Better deals" }, etiquetas: ["ventas", "docs"] },
      atencion: { texto: { es: "Responder rápido cada propuesta", en: "Answer every offer fast" }, etiquetas: ["atencion", "agenda"] },
    },
    agentes: [
      ag("consultas", ["Consultas y propuestas", "Inquiries & offers"], ["Propuestas", "Offers"], ["Recibe cada pedido de contratación, lo filtra y te pasa los que valen la pena.", "Takes every booking request, filters it and passes you the ones worth it."], ["atencion", "ventas"], true),
      ag("booking", ["Booking y giras", "Booking & tours"], ["Booking", "Booking"], ["Busca fechas, cotiza y arma la ruta de shows del roster.", "Finds dates, sends quotes and routes your roster's shows."], ["ventas", "seguimiento"]),
      ag("agenda", ["Agenda del roster", "Roster calendar"], ["Agenda", "Calendar"], ["Las fechas de cada artista en un solo lugar, sin superposiciones.", "Every artist's dates in one place, with no overlaps."], ["agenda", "admin"]),
      ag("contratos", ["Contratos y riders", "Contracts & riders"], ["Contratos", "Contracts"], ["Prepara borradores de contratos, riders y fichas técnicas para que los revises.", "Drafts contracts, riders and tech sheets for your review."], ["docs"]),
      ag("marcas", ["Marcas y sponsors", "Brand deals"], ["Marcas", "Brands"], ["Detecta marcas afines a cada artista y prepara la propuesta.", "Spots brands that fit each artist and prepares the pitch."], ["ventas"]),
      ag("prensa", ["Prensa y medios", "PR & press"], ["Prensa", "Press"], ["Gacetillas, entrevistas y contacto con medios para todo el roster.", "Press releases, interviews and media outreach for the whole roster."], ["prensa", "contenido"]),
      ag("contenido", ["Contenido del roster", "Roster content"], ["Contenido", "Content"], ["Piezas y posteos para cada artista, con su estilo.", "Graphics and posts for each artist, in their own style."], ["contenido", "redes"]),
      ag("cobros", ["Cobros y liquidaciones", "Payments & payouts"], ["Cobros", "Payouts"], ["Anticipos, saldos y lo que le toca a cada artista.", "Deposits, balances and each artist's share."], ["admin"]),
      ag("metricas", ["Reportes del roster", "Roster reports"], ["Reportes", "Reports"], ["Shows, ingresos y crecimiento de cada artista en un resumen semanal.", "Shows, income and growth for each artist in a weekly summary."], ["analisis"]),
    ],
    nota: {
      es: "Los contratos son borradores: los revisás vos o tu abogado antes de firmar.",
      en: "Contracts are drafts: you or your lawyer review them before signing.",
    },
  },
  {
    id: "legal",
    nombre: { es: "Abogado / Legal", en: "Lawyer / Legal" },
    icono: "M12 3v18M7 21h10M5 7h14M5 7l-3 6a3 3 0 0 0 6 0L5 7Zm14 0-3 6a3 3 0 0 0 6 0l-3-6Z",
    preguntas: [
      {
        id: "especialidad", tipo: "varias",
        titulo: { es: "¿Qué especialidades trabajás?", en: "What are your practice areas?" },
        rotulo: { es: "Especialidades", en: "Practice areas" },
        opciones: [
          op("migraciones", "Migraciones", "Immigration"), op("familia", "Familia", "Family"), op("laboral", "Laboral", "Employment"),
          op("penal", "Penal", "Criminal"), op("empresas", "Empresas y comercial", "Corporate & commercial"),
          op("inmobiliario", "Inmobiliario", "Real estate"), op("otra", "Otra", "Other"),
        ],
      },
      {
        id: "clientes", tipo: "una",
        titulo: { es: "¿A quién atendés?", en: "Who are your clients?" },
        rotulo: { es: "Clientes", en: "Clients" },
        opciones: [op("particulares", "Particulares", "Individuals"), op("empresas", "Empresas", "Businesses"), op("ambos", "Ambos", "Both")],
      },
      {
        id: "delegar", tipo: "varias",
        titulo: { es: "¿Qué te gustaría delegar?", en: "What would you like to hand off?" },
        rotulo: { es: "Delegar", en: "Hand off" },
        opciones: [
          op("consultas", "Clasificar consultas iniciales", "Sorting first inquiries", ["intake"]),
          op("agenda", "Audiencias y vencimientos", "Hearings and deadlines", ["agenda"]),
          op("expedientes", "Ordenar expedientes", "Organizing case files", ["docs"]),
          op("investigar", "Investigar legislación", "Legal research", ["investigacion"]),
          op("borradores", "Borradores de contratos y escritos", "Drafting contracts and filings", ["redaccion"]),
          op("seguimiento", "Seguimiento de clientes", "Client follow-up", ["seguimiento"]),
          op("contenido", "Contenido para redes", "Social media content", ["contenido"]),
          op("metricas", "Informes del estudio", "Practice reports", ["metricas"]),
        ],
      },
    ],
    agentes: [
      ag("intake", ["Recepción de consultas", "Client intake"], ["Recepción", "Intake"], ["Toma cada consulta, la clasifica y te pasa las que son para vos.", "Takes every inquiry, sorts it and passes you the ones that fit."], ["atencion", "ventas"], true),
      ag("agenda", ["Agenda y vencimientos", "Calendar & deadlines"], ["Agenda", "Calendar"], ["Audiencias, citas y plazos, con recordatorio.", "Hearings, meetings and deadlines, with reminders."], ["agenda", "admin"]),
      ag("docs", ["Expedientes y documentos", "Case files & documents"], ["Documentos", "Documents"], ["Ordena expedientes y documentación del estudio.", "Keeps case files and paperwork organized."], ["docs", "admin"]),
      ag("investigacion", ["Investigación legal", "Legal research"], ["Investigación", "Research"], ["Busca legislación y jurisprudencia para que la revises.", "Finds statutes and case law for you to review."], ["analisis"]),
      ag("redaccion", ["Borradores de escritos", "Drafting"], ["Borradores", "Drafts"], ["Prepara borradores de contratos y escritos para tu revisión.", "Prepares draft contracts and filings for your review."], ["docs"]),
      ag("seguimiento", ["Seguimiento de clientes", "Client follow-up"], ["Seguimiento", "Follow-up"], ["Mantiene al cliente al tanto y retoma a quien no respondió.", "Keeps clients updated and re-engages those who went quiet."], ["seguimiento", "ventas"]),
      ag("contenido", ["Contenido legal simple", "Plain-language content"], ["Contenido", "Content"], ["Explica trámites en posteos y videos cortos.", "Explains legal processes in posts and short videos."], ["contenido", "redes"]),
      ag("metricas", ["Métricas del estudio", "Practice analytics"], ["Métricas", "Analytics"], ["Consultas, casos y honorarios en un resumen semanal.", "Inquiries, cases and fees in a weekly summary."], ["analisis"]),
    ],
    nota: {
      es: "La investigación y los borradores son asistencia: un abogado los revisa antes de usarlos.",
      en: "Research and drafts are assistance: a lawyer reviews them before they're used.",
    },
  },
  {
    id: "empresa",
    nombre: { es: "Empresa / Negocio", en: "Company / Business" },
    icono: "M4 8h16v12H4V8Zm5 0V5h6v3M4 13h16",
    ofrece: true,
    preguntas: [AREA_EMPRESA],
    agentes: AGENTES_EMPRESA,
  },
  {
    id: "inmobiliaria",
    nombre: { es: "Inmobiliaria", en: "Real estate" },
    icono: "M4 11 12 4l8 7v9h-5v-6H9v6H4v-9Z",
    preguntas: [
      {
        id: "foco", tipo: "varias",
        titulo: { es: "¿A qué te dedicás?", en: "What's your focus?" },
        rotulo: { es: "Foco", en: "Focus" },
        opciones: [
          op("ventas", "Ventas", "Sales"), op("alquileres", "Alquileres", "Rentals"), op("administracion", "Administración", "Property management"),
          op("desarrollos", "Desarrollos", "Developments"),
        ],
      },
      {
        id: "propiedades", tipo: "una",
        titulo: { es: "¿Cuántas propiedades gestionás?", en: "How many properties do you manage?" },
        rotulo: { es: "Propiedades", en: "Properties" },
        opciones: [op("pocas", "Hasta 20", "Up to 20"), op("medias", "20 a 100", "20 to 100"), op("muchas", "Más de 100", "Over 100")],
      },
      {
        id: "resolver", tipo: "varias",
        titulo: { es: "¿Qué querés resolver?", en: "What do you want to solve?" },
        rotulo: { es: "Resolver", en: "To solve" },
        opciones: [
          op("calificar", "Clasificar interesados", "Qualifying leads", ["calificacion"]),
          op("publicar", "Publicar propiedades", "Posting listings", ["fichas"]),
          op("visitas", "Organizar visitas", "Scheduling showings", ["visitas"]),
          op("seguimiento", "Seguimiento", "Follow-up", ["seguimiento"]),
          op("precios", "Precios de mercado", "Market prices", ["mercado"]),
          op("contratos", "Contratos y vencimientos", "Contracts and renewals", ["contratos"]),
          op("reportes", "Reportes a propietarios", "Owner reports", ["reportes"]),
          op("pauta", "Campañas", "Ads", ["pauta"]),
        ],
      },
    ],
    agentes: [
      ag("calificacion", ["Calificación de interesados", "Lead qualification"], ["Calificación", "Leads"], ["Pregunta presupuesto y zona, y te pasa a los que van en serio.", "Asks budget and area, and passes you the serious ones."], ["atencion", "ventas"], true),
      ag("fichas", ["Fichas y publicaciones", "Listings"], ["Fichas", "Listings"], ["Descripciones, fotos y videos de cada propiedad.", "Descriptions, photos and videos for each property."], ["contenido", "redes"]),
      ag("visitas", ["Coordinación de visitas", "Showings"], ["Visitas", "Showings"], ["Agenda visitas y manda la dirección y el recordatorio.", "Books showings and sends the address and a reminder."], ["agenda"]),
      ag("seguimiento", ["Seguimiento de interesados", "Lead follow-up"], ["Seguimiento", "Follow-up"], ["Retoma a quien preguntó y no volvió.", "Re-engages people who asked and went quiet."], ["seguimiento"]),
      ag("mercado", ["Precios de mercado", "Market intelligence"], ["Mercado", "Market"], ["Precios de la zona y propiedades de la competencia.", "Area prices and competing listings."], ["analisis"]),
      ag("contratos", ["Contratos y vencimientos", "Contracts & renewals"], ["Contratos", "Contracts"], ["Ordena documentación y avisa vencimientos.", "Organizes paperwork and flags renewals."], ["docs", "admin"]),
      ag("reportes", ["Reportes a propietarios", "Owner reports"], ["Reportes", "Reports"], ["Resumen de consultas y visitas para cada dueño.", "Inquiry and showing summaries for each owner."], ["analisis", "admin"]),
      ag("pauta", ["Campañas por zona", "Local ads"], ["Campañas", "Ads"], ["Pauta segmentada por zona y tipo de propiedad.", "Ads targeted by area and property type."], ["pauta"]),
    ],
  },
  {
    id: "marketing",
    nombre: { es: "Marketing / Agencia", en: "Marketing / Agency" },
    icono: "M4 10v4h3l7 4V6l-7 4H4Zm14-1a4 4 0 0 1 0 6",
    preguntas: [
      {
        id: "cuentas", tipo: "una",
        titulo: { es: "¿Cuántos clientes administrás?", en: "How many clients do you manage?" },
        rotulo: { es: "Clientes", en: "Clients" },
        opciones: [op("pocos", "Hasta 5", "Up to 5"), op("medios", "5 a 20", "5 to 20"), op("muchos", "Más de 20", "Over 20")],
      },
      {
        id: "delegar", tipo: "varias",
        titulo: { es: "¿Qué querés delegar?", en: "What do you want to hand off?" },
        rotulo: { es: "Delegar", en: "Hand off" },
        opciones: [
          op("nuevos", "Conseguir clientes nuevos", "Winning new clients", ["prospeccion", "estratega"]),
          op("propuestas", "Propuestas comerciales", "Proposals", ["prospeccion"]),
          op("investigar", "Investigar mercados", "Market research", ["investigacion"]),
          op("contenido", "Contenido y campañas", "Content and campaigns", ["contenido"]),
          op("pauta", "Gestión de pauta", "Managing ads", ["ads"]),
          op("seo", "SEO", "SEO", ["seo"]),
          op("reportes", "Reportes para clientes", "Client reports", ["reportes"]),
          op("atencion", "Atención a clientes", "Client care", ["clientes"]),
        ],
      },
    ],
    agentes: [
      ag("clientes", ["Éxito de clientes", "Client success"], ["Clientes", "Clients"], ["Atiende a tus clientes y les avisa los avances.", "Looks after your clients and keeps them updated."], ["atencion", "seguimiento"], true),
      ag("estratega", ["Estratega de crecimiento", "Growth strategist"], ["Estrategia", "Strategy"], ["Propone planes y prioridades para cada cuenta.", "Proposes plans and priorities for each account."], ["ventas", "analisis"]),
      ag("investigacion", ["Investigación de mercado", "Market research"], ["Mercado", "Research"], ["Competidores, audiencias y tendencias, con fuentes.", "Competitors, audiences and trends, with sources."], ["analisis"]),
      ag("contenido", ["Creador de contenido", "Content creator"], ["Contenido", "Content"], ["Piezas y textos para cada cliente.", "Creative and copy for every client."], ["contenido", "redes"]),
      ag("ads", ["Analista de pauta", "Ads analyst"], ["Pauta", "Ads"], ["Optimiza campañas y controla presupuestos.", "Optimizes campaigns and watches budgets."], ["pauta", "analisis"]),
      ag("seo", ["SEO", "SEO"], ["SEO", "SEO"], ["Palabras clave, artículos y posiciones.", "Keywords, articles and rankings."], ["contenido", "analisis"]),
      ag("reportes", ["Reportes para clientes", "Client reporting"], ["Reportes", "Reports"], ["Informes claros, listos para enviar.", "Clear reports, ready to send."], ["analisis", "admin"]),
      ag("prospeccion", ["Prospección comercial", "Sales development"], ["Prospección", "Prospecting"], ["Busca clientes nuevos y prepara propuestas.", "Finds new clients and prepares proposals."], ["ventas", "seguimiento"]),
    ],
  },
  {
    id: "hotel",
    nombre: { es: "Hotel / Turismo", en: "Hotel / Travel" },
    icono: "M3 18V7m0 6h18v5m0-5a3 3 0 0 0-3-3h-7v3M7.5 11a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z",
    preguntas: [
      {
        id: "tipo", tipo: "varias",
        titulo: { es: "¿Qué ofrecés?", en: "What do you offer?" },
        rotulo: { es: "Tipo", en: "Type" },
        opciones: [
          op("hotel", "Hotel o alojamiento", "Hotel or lodging"), op("restaurante", "Restaurante o bar", "Restaurant or bar"),
          op("excursiones", "Excursiones y experiencias", "Tours and experiences"), op("agencia", "Agencia de viajes", "Travel agency"),
        ],
      },
      {
        id: "resolver", tipo: "varias",
        titulo: { es: "¿Qué querés resolver?", en: "What do you want to solve?" },
        rotulo: { es: "Resolver", en: "To solve" },
        opciones: [
          op("responder", "Responder las 24 horas", "Answering 24/7", ["huesped"]),
          op("reservas", "Reservas y disponibilidad", "Bookings and availability", ["reservas"]),
          op("cambios", "Cambios y cancelaciones", "Changes and cancellations", ["cambios"]),
          op("extras", "Vender servicios extra", "Selling add-ons", ["concierge"]),
          op("promos", "Promos de temporada", "Seasonal promos", ["promos"]),
          op("resenas", "Reseñas y reputación", "Reviews and reputation", ["reputacion"]),
          op("tarifas", "Tarifas", "Pricing", ["tarifas"]),
          op("personal", "Coordinar al personal", "Coordinating staff", ["personal"]),
        ],
      },
    ],
    agentes: [
      ag("huesped", ["Asistente del huésped", "Guest assistant"], ["Huésped", "Guests"], ["Responde consultas las 24 horas, en dos idiomas.", "Answers questions 24/7, in two languages."], ["atencion"], true),
      ag("reservas", ["Reservas", "Bookings"], ["Reservas", "Bookings"], ["Toma reservas y confirma disponibilidad.", "Takes bookings and confirms availability."], ["agenda", "ventas"]),
      ag("cambios", ["Cambios y cancelaciones", "Changes & cancellations"], ["Cambios", "Changes"], ["Gestiona modificaciones según tus reglas.", "Handles changes under your rules."], ["atencion", "admin"]),
      ag("concierge", ["Concierge", "Concierge"], ["Concierge", "Concierge"], ["Recomienda y vende servicios adicionales.", "Recommends and sells add-ons."], ["ventas", "atencion"]),
      ag("promos", ["Promociones de temporada", "Seasonal promos"], ["Promos", "Promos"], ["Campañas y contenido para cada temporada.", "Campaigns and content for each season."], ["contenido", "pauta", "redes"]),
      ag("reputacion", ["Reputación y reseñas", "Reviews & reputation"], ["Reseñas", "Reviews"], ["Pide reseñas y responde opiniones.", "Requests reviews and replies to them."], ["redes", "seguimiento"]),
      ag("tarifas", ["Tarifas", "Revenue"], ["Tarifas", "Revenue"], ["Sigue la demanda y sugiere precios.", "Tracks demand and suggests rates."], ["analisis", "ventas"]),
      ag("personal", ["Coordinación del personal", "Staff coordination"], ["Personal", "Staff"], ["Turnos y tareas del equipo, ordenados.", "Staff shifts and tasks, organized."], ["admin"]),
    ],
  },
  {
    id: "ecommerce",
    nombre: { es: "E-commerce", en: "E-commerce" },
    icono: "M5 8h14l-1 12H6L5 8Zm4 0V6a3 3 0 0 1 6 0v2",
    preguntas: [
      {
        id: "canal", tipo: "una",
        titulo: { es: "¿Dónde vendés?", en: "Where do you sell?" },
        rotulo: { es: "Canal", en: "Channel" },
        opciones: [op("tienda", "Tienda online propia", "My own online store"), op("marketplace", "Marketplaces", "Marketplaces"), op("redes", "Redes sociales", "Social media"), op("varios", "Varios canales", "Several channels")],
      },
      {
        id: "catalogo", tipo: "una",
        titulo: { es: "¿Cuántos productos tenés?", en: "How many products do you have?" },
        rotulo: { es: "Productos", en: "Products" },
        opciones: [op("pocos", "Hasta 50", "Up to 50"), op("medios", "50 a 500", "50 to 500"), op("muchos", "Más de 500", "Over 500")],
      },
      {
        id: "resolver", tipo: "varias",
        titulo: { es: "¿Qué querés resolver?", en: "What do you want to solve?" },
        rotulo: { es: "Resolver", en: "To solve" },
        opciones: [
          op("responder", "Responder compradores", "Answering shoppers", ["ventas"]),
          op("carritos", "Recuperar carritos", "Recovering carts", ["carritos"]),
          op("descripciones", "Descripciones de productos", "Product descriptions", ["catalogo"]),
          op("campanas", "Campañas", "Campaigns", ["campanas"]),
          op("precios", "Precios de la competencia", "Competitor prices", ["precios"]),
          op("stock", "Control de stock", "Stock control", ["stock"]),
          op("postventa", "Postventa y reclamos", "After-sales", ["postventa"]),
          op("rentables", "Ver qué es más rentable", "Seeing what's most profitable", ["rentables"]),
        ],
      },
    ],
    agentes: [
      ag("ventas", ["Ventas por chat", "Chat sales"], ["Ventas", "Sales"], ["Responde compradores y cierra la venta.", "Answers shoppers and closes the sale."], ["ventas", "atencion"], true),
      ag("carritos", ["Carritos abandonados", "Cart recovery"], ["Carritos", "Carts"], ["Vuelve a contactar a quien no terminó la compra.", "Follows up with shoppers who didn't check out."], ["seguimiento", "ventas"]),
      ag("catalogo", ["Catálogo y descripciones", "Catalog & copy"], ["Catálogo", "Catalog"], ["Fichas de producto y fotos listas para publicar.", "Product pages and photos ready to publish."], ["contenido"]),
      ag("campanas", ["Campañas de productos", "Product campaigns"], ["Campañas", "Campaigns"], ["Promos y pauta para lo que más vende.", "Promos and ads for your best sellers."], ["pauta", "redes"]),
      ag("precios", ["Precios de la competencia", "Competitor pricing"], ["Precios", "Pricing"], ["Te avisa cuando la competencia cambia precios.", "Alerts you when competitors change prices."], ["analisis"]),
      ag("stock", ["Monitor de stock", "Stock monitor"], ["Stock", "Stock"], ["Avisa faltantes antes de que te quedes sin nada.", "Flags low stock before you run out."], ["admin"]),
      ag("postventa", ["Postventa y reclamos", "After-sales"], ["Postventa", "After-sales"], ["Seguimiento del pedido, cambios y reclamos.", "Order tracking, returns and complaints."], ["atencion", "seguimiento"]),
      ag("rentables", ["Productos más rentables", "Product insights"], ["Rentables", "Insights"], ["Qué productos dejan más y cuáles se frenan.", "Which products earn most and which stall."], ["analisis"]),
    ],
  },
  {
    id: "profesional",
    nombre: { es: "Profesional independiente", en: "Independent professional" },
    icono: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7 9a7 7 0 0 1 14 0",
    ofrece: true,
    preguntas: [
      {
        id: "actividad", tipo: "varias",
        titulo: { es: "¿A qué te dedicás?", en: "What do you do?" },
        rotulo: { es: "Actividad", en: "Field" },
        opciones: [
          op("contador", "Contador/a", "Accountant"), op("consultor", "Consultor/a", "Consultant"), op("coach", "Coach o terapeuta", "Coach or therapist"),
          op("disenador", "Diseño o creatividad", "Design or creative"), op("tecnico", "Técnico/a u oficios", "Technician or trades"), op("otra", "Otra", "Other"),
        ],
      },
      {
        id: "delegar", tipo: "varias",
        titulo: { es: "¿Qué querés delegar?", en: "What do you want to hand off?" },
        rotulo: { es: "Delegar", en: "Hand off" },
        opciones: [
          op("consultas", "Responder consultas", "Answering inquiries", ["recepcion"]),
          op("agenda", "Agenda y turnos", "Scheduling", ["agenda"]),
          op("presupuestos", "Presupuestos", "Quotes", ["presupuestos"]),
          op("cobros", "Cobros", "Collections", ["cobranzas"]),
          op("correo", "Correo", "Email", ["correo"]),
          op("contenido", "Contenido", "Content", ["contenido"]),
          op("seguimiento", "Seguimiento", "Follow-up", ["seguimiento"]),
        ],
      },
    ],
    agentes: [
      ag("recepcion", ["Recepción", "Front desk"], ["Recepción", "Front desk"], ["Responde consultas y toma los datos.", "Answers inquiries and takes details."], ["atencion"], true),
      ag("agenda", ["Agenda y turnos", "Scheduling"], ["Agenda", "Calendar"], ["Reservas, confirmaciones y recordatorios.", "Bookings, confirmations and reminders."], ["agenda"]),
      ag("presupuestos", ["Presupuestos y propuestas", "Quotes & proposals"], ["Presupuestos", "Quotes"], ["Arma presupuestos para que los apruebes.", "Prepares quotes for your approval."], ["ventas", "docs"]),
      ag("cobranzas", ["Cobranzas", "Collections"], ["Cobros", "Billing"], ["Recordatorios antes y después del vencimiento.", "Reminders before and after the due date."], ["admin"]),
      ag("correo", ["Secretaria de correo", "Email assistant"], ["Correo", "Email"], ["Prioriza tu bandeja y prepara borradores.", "Prioritizes your inbox and drafts replies."], ["admin", "docs"]),
      ag("seguimiento", ["Seguimiento de clientes", "Client follow-up"], ["Seguimiento", "Follow-up"], ["Retoma a quien consultó y no avanzó.", "Re-engages people who asked and stalled."], ["seguimiento", "ventas"]),
      ag("contenido", ["Contenido de autoridad", "Thought leadership"], ["Contenido", "Content"], ["Posteos que muestran lo que sabés.", "Posts that show what you know."], ["contenido", "redes"]),
    ],
  },
  {
    id: "salud",
    nombre: { es: "Salud / Estética", en: "Health / Aesthetics" },
    icono: "M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10Z",
    preguntas: [
      {
        id: "tipo", tipo: "varias",
        titulo: { es: "¿Qué especialidades atendés?", en: "Which specialties do you offer?" },
        rotulo: { es: "Especialidades", en: "Specialties" },
        opciones: [
          op("estetica", "Estética", "Aesthetics"), op("consultorio", "Consultorio médico", "Medical practice"), op("odonto", "Odontología", "Dental"),
          op("bienestar", "Kinesiología o bienestar", "Physio or wellness"), op("psico", "Psicología", "Psychology"), op("otro", "Otro", "Other"),
        ],
      },
      {
        id: "resolver", tipo: "varias",
        titulo: { es: "¿Qué querés resolver?", en: "What do you want to solve?" },
        rotulo: { es: "Resolver", en: "To solve" },
        opciones: [
          op("turnos", "Turnos", "Booking", ["turnos"]),
          op("recordatorios", "Recordatorios", "Reminders", ["recordatorios"]),
          op("consultas", "Responder consultas", "Answering questions", ["recepcion"]),
          op("comunicacion", "Antes y después de la visita", "Before and after visits", ["comunicacion"]),
          op("administracion", "Administración", "Admin", ["administracion"]),
          op("facturacion", "Facturación", "Billing", ["facturacion"]),
          op("contenido", "Contenido y promos", "Content and promos", ["contenido"]),
          op("resenas", "Reseñas", "Reviews", ["resenas"]),
        ],
      },
    ],
    agentes: [
      ag("recepcion", ["Recepción de pacientes", "Patient intake"], ["Recepción", "Intake"], ["Responde consultas generales y toma los datos.", "Answers general questions and takes details."], ["atencion"], true),
      ag("turnos", ["Turnos", "Appointments"], ["Turnos", "Bookings"], ["Agenda turnos en tu calendario.", "Books appointments on your calendar."], ["agenda"]),
      ag("recordatorios", ["Confirmaciones y recordatorios", "Reminders"], ["Recordatorios", "Reminders"], ["Confirma cada turno y avisa el día antes.", "Confirms each visit and reminds the day before."], ["agenda", "seguimiento"]),
      ag("comunicacion", ["Antes y después de la visita", "Pre & post-visit"], ["Seguimiento", "Follow-up"], ["Indicaciones generales y seguimiento tras la visita.", "General instructions and follow-up after the visit."], ["seguimiento"]),
      ag("administracion", ["Coordinación administrativa", "Admin coordination"], ["Administración", "Admin"], ["Agendas de varios profesionales y documentación.", "Multiple calendars and paperwork."], ["admin", "docs"]),
      ag("facturacion", ["Facturación", "Billing"], ["Facturación", "Billing"], ["Cobros, comprobantes y avisos de pago.", "Payments, receipts and reminders."], ["admin"]),
      ag("contenido", ["Contenido y promos", "Content & promos"], ["Contenido", "Content"], ["Contenido educativo general y promociones.", "General educational content and promos."], ["contenido", "redes"]),
      ag("resenas", ["Reseñas", "Reviews"], ["Reseñas", "Reviews"], ["Pide reseñas después de cada visita.", "Requests reviews after each visit."], ["redes", "seguimiento"]),
    ],
    nota: {
      es: "No reemplaza el diagnóstico ni las decisiones clínicas, y la información de pacientes queda protegida.",
      en: "It never replaces diagnosis or clinical decisions, and patient information stays protected.",
    },
  },
  {
    id: "otro",
    nombre: { es: "Otro rubro", en: "Something else" },
    icono: "M12 3c.6 4.9 4.1 8.4 9 9-4.9.6-8.4 4.1-9 9-.6-4.9-4.1-8.4-9-9 4.9-.6 8.4-4.1 9-9Z",
    ofrece: true,
    preguntas: [
      {
        id: "cual", tipo: "texto",
        titulo: { es: "¿Cuál es tu actividad?", en: "What do you do?" },
        rotulo: { es: "Actividad", en: "Field" },
        ejemplo: { es: "Ej.: escuela de idiomas", en: "E.g. language school" },
      },
      AREA_EMPRESA,
    ],
    agentes: AGENTES_EMPRESA,
  },
];

export const rubroHB = (id: string | null) => RUBROS_HB.find((r) => r.id === id) ?? null;

/** Las páginas por rubro de /agentes arrancan con su rubro ya elegido. */
export const INICIAL_POR_PAGINA: Record<string, { rubro: string; resp?: Respuestas }> = {
  abogados: { rubro: "legal" },
  inmobiliarias: { rubro: "inmobiliaria" },
  contratistas: { rubro: "profesional", resp: { actividad: ["tecnico"] } },
  "salud-estetica": { rubro: "salud", resp: { tipo: ["estetica"] } },
  restaurantes: { rubro: "hotel", resp: { tipo: ["restaurante"] } },
  comercios: { rubro: "ecommerce" },
  profesionales: { rubro: "profesional" },
};

/** Las preguntas que hace un rubro, en orden: si vende servicios o productos, las propias y las universales. */
/** Los objetivos tal como los ve ese rubro. */
export function objetivosDe(r: RubroHB): PreguntaHB {
  const propios = r.objetivos;
  if (!propios) return OBJETIVOS;
  return { ...OBJETIVOS, opciones: OBJETIVOS.opciones?.map((o) => (propios[o.id] ? { ...o, ...propios[o.id] } : o)) };
}

export function preguntasDe(r: RubroHB): PreguntaHB[][] {
  return [
    ...(r.ofrece ? [[OFRECE]] : []),
    ...r.preguntas.map((q) => [q]),
    [objetivosDe(r)],
    [EQUIPO, CONSULTAS],
    [AUTONOMIA],
  ];
}

/** Las que no dependen del rubro: se conservan si cambia. */
export const UNIVERSALES = new Set([OFRECE, OBJETIVOS, EQUIPO, CONSULTAS, AUTONOMIA].map((q) => q.id));

export const respondida = (q: PreguntaHB, v: Respuestas[string] | undefined) =>
  q.tipo === "texto" ? typeof v === "string" && v.trim().length >= 2 : Array.isArray(v) ? v.length > 0 : !!v;

const valores = (v: Respuestas[string] | undefined) => (Array.isArray(v) ? v : v ? [v] : []);

/* ── El motor: de las respuestas a la colmena ────────────────────────── */

export const MAX_AGENTES = 6;
const MIN_AGENTES = 4;

/**
 * Cada opción de las preguntas del rubro suma 3 a sus agentes; cada objetivo
 * suma 1 a los agentes con alguna de sus etiquetas; el básico arranca con 2.
 * Mucho volumen pesa en atención, varias áreas en administración. Se quedan
 * los de más puntaje, hasta 6; si quedan menos de 4, se completa en el orden
 * del catálogo. El básico va siempre, primero.
 */
export function componerColmena(r: RubroHB, resp: Respuestas): AgenteHB[] {
  const puntos = new Map(r.agentes.map((a) => [a.id, a.basico ? 2 : 0]));
  const sumar = (id: string, n: number) => {
    if (puntos.has(id)) puntos.set(id, (puntos.get(id) ?? 0) + n);
  };

  for (const q of r.preguntas) {
    for (const v of valores(resp[q.id])) for (const id of q.opciones?.find((o) => o.id === v)?.agentes ?? []) sumar(id, 3);
  }
  const objetivos = objetivosDe(r);
  const etiquetas = new Set(valores(resp.objetivos).flatMap((v) => objetivos.opciones?.find((o) => o.id === v)?.etiquetas ?? []));
  for (const a of r.agentes) {
    sumar(a.id, a.etiquetas.filter((e) => etiquetas.has(e)).length);
    if (resp.consultas === "muchas" && a.etiquetas.includes("atencion")) sumar(a.id, 1);
    if (resp.equipo === "areas" && (a.etiquetas.includes("admin") || a.etiquetas.includes("docs"))) sumar(a.id, 1);
  }

  const orden = [...r.agentes].sort((a, b) => (puntos.get(b.id) ?? 0) - (puntos.get(a.id) ?? 0) || r.agentes.indexOf(a) - r.agentes.indexOf(b));
  const elegidos = orden.filter((a) => (puntos.get(a.id) ?? 0) > 0).slice(0, MAX_AGENTES);
  for (const a of r.agentes) {
    if (elegidos.length >= MIN_AGENTES) break;
    if (!elegidos.includes(a)) elegidos.push(a);
  }
  const basico = r.agentes.find((a) => a.basico);
  if (basico && !elegidos.includes(basico)) elegidos[elegidos.length - 1] = basico;
  return basico ? [basico, ...elegidos.filter((a) => a !== basico)] : elegidos;
}

/* ── Planes ──────────────────────────────────────────────────────────── */

export const PLAN_GRATIS = {
  id: "gratis",
  nombre: { es: "Prueba", en: "Trial" } as L,
  texto: {
    es: "Lo básico: un agente que responde preguntas frecuentes. Sin director, contenido, pauta ni seguimiento.",
    en: "The basics: one agent that answers common questions. No director, content, ads or follow-up.",
  } as L,
};

/** El plan que se ofrece primero: más volumen o más coordinación, más arriba. */
export function planRecomendado(resp: Respuestas): string {
  if (resp.autonomia === "coordinado" || resp.consultas === "muchas" || resp.equipo === "areas") return "black";
  if (resp.equipo === "solo" && resp.consultas === "pocas") return "oro";
  return PLANES.find((p) => p.destacado)?.id ?? PLANES[0].id;
}

/* ── El mensaje de WhatsApp ──────────────────────────────────────────── */

/** `codigo`: el de descuento o de referido, si llegó por un link que lo trae. */
export type Datos = { nombre: string; email: string; codigo: string };

/** El código se manda siempre en mayúsculas y sin espacios. */
export const limpiarCodigo = (v: string) => v.toUpperCase().replace(/\s+/g, "").slice(0, 30);

export function mensajeColmena(
  lang: Lang,
  /** `plan` null es Prueba. */
  d: { rubro: RubroHB; resp: Respuestas; colmena: AgenteHB[]; plan: { id: string; nombre: string; precio: string } | null; anual: boolean; datos: Datos },
): string {
  const t = TEXTOS_HB[lang].msj;
  const texto = (q: PreguntaHB) => {
    const v = d.resp[q.id];
    if (q.tipo === "texto") return typeof v === "string" ? v.trim() : "";
    return valores(v).map((id) => q.opciones?.find((o) => o.id === id)?.texto[lang]).filter(Boolean).join(", ");
  };
  /* Cada dato en su renglón, con el rótulo en cursiva y el valor a la vista. */
  const campo = (rotulo: string, valor: string) => `▸ _${rotulo}:_ ${valor}`;
  const linea = (q: PreguntaHB) => (texto(q) ? campo(q.rotulo[lang], texto(q)) : null);
  const basico = d.colmena.find((a) => a.basico) ?? d.colmena[0];
  const RAYA = "━━━━━━━━━━━━━━";

  return [
    `✨ *${t.saludo}* 🐝`,
    t.bajada,
    "",
    `👤 *${t.datos.toUpperCase()}*`,
    campo(t.nombre, d.datos.nombre.trim()),
    d.datos.email.trim() ? campo("Email", d.datos.email.trim()) : null,
    "",
    `🏢 *${t.miNegocio.toUpperCase()}*`,
    campo(t.rubro, d.rubro.nombre[lang]),
    ...preguntasDe(d.rubro).flat().map(linea),
    "",
    `🐝 *${t.colmena(d.colmena.length).toUpperCase()}*`,
    `👑 ${DIRECTOR.nombre[lang]}`,
    ...d.colmena.map((a) => `🟣 ${a.nombre[lang]}`),
    "",
    RAYA,
    d.plan
      ? `${EMOJI_PLAN[d.plan.id] ?? "💜"} *${t.plan} ${d.plan.nombre}* · ${d.plan.precio}${d.anual ? ` (${t.anual})` : ""}`
      : `🌱 *${t.plan} ${PLAN_GRATIS.nombre[lang]}* · ${t.soloBasico(basico.nombre[lang])}`,
    /* El valor agregado viaja con el plan pago; Prueba no lo incluye. */
    d.plan ? `🌎 ${INTERNET.corto[lang]}` : null,
    d.plan ? `🛡️ ${VPN.corto[lang]}` : null,
    d.datos.codigo.trim() ? `🎟️ *${t.codigo}:* ${limpiarCodigo(d.datos.codigo)} (${t.codigoNota})` : null,
    RAYA,
    "",
    d.plan ? `🚀 ${t.quiero}` : `🚀 ${t.quieroGratis}`,
  ]
    .filter((x) => x !== null)
    .join("\n");
}

const EMOJI_PLAN: Record<string, string> = { oro: "🥇", diamante: "💎", black: "🖤" };

/* ── Textos ──────────────────────────────────────────────────────────── */

export const TEXTOS_HB = {
  es: {
    marca: "Armá tu colmena",
    rotulo: "Armá tu colmena de agentes",
    introEyebrow: "Creá tu cuenta gratis",
    introTitulo: "¿Todavía hacés todo a mano? ¿Tu equipo no consigue buenos resultados?",
    empezar: "Empezar",
    continuar: "Continuar",
    volver: "Atrás",
    paso: (n: number, m: number) => `Paso ${n} de ${m}`,
    etapas: ["Tu negocio", "Tu colmena", "Plan", "Datos"],
    varias: "Podés marcar varias",
    rubroTitulo: "¿Cuál describe mejor tu actividad?",
    verColmena: "Ver mi colmena",
    conteo: (n: number) => `${n} agentes + 1 director`,
    autonomia: "Autonomía",
    mapaRotulo: "Tu colmena: tocá cada agente para ver qué hace",
    activar: "Activar mi colmena",
    planTitulo: "Elegí cómo activarla",
    paraVos: "Para vos",
    promoTitulo: (n: number) => `Primeros ${n} fundadores`,
    promoQuedan: (n: number) => (n === 1 ? "Queda 1 cupo" : `Quedan ${n} cupos`),
    regTitulo: "La promo termina en",
    regDias: "días",
    regHoras: "hs",
    regMin: "min",
    regSeg: "seg",
    garDias: "7 días",
    garTit: "Garantía",
    garSub: "devolución del dinero",
    garAria: "Garantía de 7 días con devolución del dinero",
    promoHasta: (fecha: string, n: number) => `Promo vigente hasta el ${fecha} o al llegar a ${n} usuarios.`,
    promoAria: (u: number, n: number, d: number, fecha: string) => `Promo fundadores: ${d}% OFF. Ya son ${u} de los primeros ${n} usuarios: quedan ${n - u} cupos. Vale hasta el ${fecha} o al completar el cupo.`,
    gratisAviso: (n: number, basico: string) => `Con el plan Prueba se apagan ${n} agentes, el director, el internet gratis y la VPN. Te queda solo lo básico: ${basico}.`,
    subir: (plan: string, precio: string) => `Activar todo con ${plan} · ${precio}`,
    pagoOk: "Colmena completa activada",
    experto: "Un experto de Chipiate la revisa con vos antes de arrancar.",
    apagado: "Apagado",
    /* La construcción, entre el plan y los datos */
    construir: "Construir agentes",
    armandoTitulo: "Construyendo tu colmena",
    armadoTitulo: "Tu colmena quedó armada",
    armadoTituloGratis: "Lo básico quedó armado",
    configurando: "Configurando",
    conectando: "Conectando",
    listoCorto: "¡Listo!",
    armadoTexto: (n: number) => `${n} agentes + 1 director, a la medida de tu negocio`,
    armadoGratis: (b: string) => `${b}. El resto queda apagado con el plan Prueba.`,
    datosTitulo: "¿A quién se la mandamos?",
    nombre: "Tu nombre",
    email: "Email (opcional)",
    enviar: "Enviar por WhatsApp",
    errNombre: "Escribí tu nombre",
    errEmail: "Revisá el email",
    listoTitulo: (n: string) => `¡Listo, ${n}!`,
    listoTexto: "Se abrió WhatsApp con tu colmena. Enviá el mensaje y te respondemos para activarla.",
    reabrir: "¿No se abrió? Abrir WhatsApp",
    otraVez: "Armar otra colmena",
    msj: {
      saludo: "¡Hola Chipiate! Armé mi colmena de agentes",
      bajada: "La construí en la web y quiero ponerla a trabajar.",
      datos: "Mis datos",
      nombre: "Nombre",
      miNegocio: "Mi negocio",
      codigo: "Código",
      codigoNota: "si es cupón, descuento en el primer mes",
      rubro: "Rubro",
      colmena: (n: number) => `Mi colmena (${n} agentes + director)`,
      plan: "Plan",
      anual: "anual",
      soloBasico: (b: string) => `solo lo básico: ${b}`,
      quiero: "¡Quiero activarla!",
      quieroGratis: "¡Quiero empezar con lo básico!",
      promo: (antes: string) => `promo fundadores ${PROMO.descuento}% OFF, antes ${antes}`,
    },
  },
  en: {
    marca: "Build your hive",
    rotulo: "Build your agent hive",
    introEyebrow: "Create your free account",
    introTitulo: "Still doing everything by hand? Is your team not getting good results?",
    empezar: "Start",
    continuar: "Continue",
    volver: "Back",
    paso: (n: number, m: number) => `Step ${n} of ${m}`,
    etapas: ["Your business", "Your hive", "Plan", "Details"],
    varias: "Pick as many as you like",
    rubroTitulo: "What best describes what you do?",
    verColmena: "See my hive",
    conteo: (n: number) => `${n} agents + 1 director`,
    autonomia: "Autonomy",
    mapaRotulo: "Your hive: tap each agent to see what it does",
    activar: "Activate my hive",
    planTitulo: "Choose how to activate it",
    paraVos: "For you",
    promoTitulo: (n: number) => `First ${n} founders`,
    promoQuedan: (n: number) => (n === 1 ? "1 spot left" : `${n} spots left`),
    regTitulo: "Promo ends in",
    regDias: "days",
    regHoras: "hrs",
    regMin: "min",
    regSeg: "sec",
    garDias: "7 days",
    garTit: "Money-back",
    garSub: "guarantee",
    garAria: "7-day money-back guarantee",
    promoHasta: (fecha: string, n: number) => `Promo runs until ${fecha} or until we reach ${n} users.`,
    promoAria: (u: number, n: number, d: number, fecha: string) => `Founders promo: ${d}% OFF. ${u} of the first ${n} users are in: ${n - u} spots left. Valid until ${fecha} or until it fills up.`,
    gratisAviso: (n: number, basico: string) => `With the Trial plan, ${n} agents, the director, the free internet and the VPN switch off. You keep only the basics: ${basico}.`,
    subir: (plan: string, precio: string) => `Turn everything on with ${plan} · ${precio}`,
    pagoOk: "Full hive activated",
    experto: "A Chipiate expert reviews it with you before you start.",
    apagado: "Off",
    construir: "Build my agents",
    armandoTitulo: "Building your hive",
    armadoTitulo: "Your hive is built",
    armadoTituloGratis: "The basics are built",
    configurando: "Setting up",
    conectando: "Connecting",
    listoCorto: "Ready!",
    armadoTexto: (n: number) => `${n} agents + 1 director, tailored to your business`,
    armadoGratis: (b: string) => `${b}. Everything else stays off with the Trial plan.`,
    datosTitulo: "Where should we send it?",
    nombre: "Your name",
    email: "Email (optional)",
    enviar: "Send on WhatsApp",
    errNombre: "Enter your name",
    errEmail: "Check the email",
    listoTitulo: (n: string) => `Done, ${n}!`,
    listoTexto: "WhatsApp opened with your hive. Send the message and we'll reply to get it running.",
    reabrir: "Didn't open? Open WhatsApp",
    otraVez: "Build another hive",
    msj: {
      saludo: "Hi Chipiate! I built my agent hive",
      bajada: "I put it together on your website and I want it working.",
      datos: "My details",
      nombre: "Name",
      miNegocio: "My business",
      codigo: "Code",
      codigoNota: "if it's a coupon, discount on the first month",
      rubro: "Field",
      colmena: (n: number) => `My hive (${n} agents + director)`,
      plan: "Plan",
      anual: "yearly",
      soloBasico: (b: string) => `basics only: ${b}`,
      quiero: "I'd like to activate it!",
      quieroGratis: "I'd like to start with the basics!",
      promo: (antes: string) => `founders promo ${PROMO.descuento}% OFF, was ${antes}`,
    },
  },
} as const;
