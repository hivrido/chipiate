/**
 * Catálogo de Chipiate.
 *
 * Es la base del sitio: lo que hay cargado acá se ve siempre, esté o no
 * conectado el panel. Cuando el panel responde (lib/publico.ts), cada obra
 * suma o reemplaza lo que se haya cargado allá: estado, afiches, tráilers,
 * créditos con su perfil, premios comprobados.
 *
 * Las secciones de la portada se derivan de la lista (`armar`) y no al revés.
 * `type` decide en qué fila entra cada ficha y qué schema.org se emite.
 *
 * Lo que falta se deja sin poner: una sinopsis, un año o un género inventados
 * son peores que un campo vacío. La ficha dice «Pendiente de carga».
 */

export type ContentType = "serie" | "pelicula";
/** Qué se puede ver hoy. Con tráiler solo, nada puede dar a entender que la obra ya está. */
export type Estado = "trailer" | "proximamente" | "estreno" | "disponible";
export type Formato = "horizontal" | "vertical" | "ambos";

/** Un adelanto. `enlace`: su plataforma no deja verlo acá (restricción de edad, casi siempre) y se abre allá. */
export type Trailer = {
  fuente: "youtube" | "vimeo" | "enlace";
  id: string;
  /** "Tráiler", "Teaser", "Adelanto"… */
  rotulo: string;
  url: string;
  /** Segundos que se muestran, si allá está la obra entera. */
  hasta?: number;
  zoom?: number;
  vertical?: boolean;
};
/** Una persona en un rol. `artista` es su perfil, si está publicado. */
export type Credito = { departamento: string; rol: string; personaje?: string | null; nombre: string; artista?: string | null };
export type Gracias = { clase: string; nombre: string; detalle?: string | null; enlace?: string | null };
export type Episodio = { numero: number; titulo: string; sinopsis?: string | null; segundos?: number | null; estreno?: string | null; /** Tiene su video cargado. */ listo?: boolean };
export type Temporada = { numero: number; titulo?: string | null; episodios: Episodio[] };
export type Premio = { label: string; name: string; detail: string };
export type Relato = { title: string; theme: string; text: string };

/** Datos extendidos de la ficha: créditos, elenco, relatos, premios. */
type Detail = {
  /** Texto largo de la página; la sinopsis corta queda para la tarjeta. */
  about: string;
  /** Rótulo del formato: "Largometraje", "Cortometraje"… */
  format: string;
  /** Advertencia de contenido, si la obra la pide. */
  advisory?: string;
  crew: { role: string; name: string }[];
  cast: { name: string; character?: string }[];
  /** Antologías: los relatos que la componen, sin spoilers. */
  chapters?: Relato[];
  awards?: Premio[];
  /** Nota que acompaña a los premios, si se refieren a una parte de la obra. */
  awardsNote?: string;
};

/** Una obra como se carga acá abajo. */
export type Title = {
  /** Slug estable: identifica la ficha y sirve de key en las listas. */
  id: string;
  title: string;
  type: ContentType;
  /** Series: "T1 · 2024". Películas: el año solo. Sin dato confirmado, se omite. */
  year?: string;
  genre: string;
  /** Sin cargar, la ficha lo dice y no se indexa. */
  synopsis?: string;
  /** Afiche propio, 16:9. Sin esto, la tarjeta usa el título en tipografía. */
  poster?: string;
  /** Tráiler en YouTube, si lo hay. */
  ytId?: string;
  /** Rótulo del video cuando no es un tráiler: "Teaser", "Adelanto". */
  ytLabel?: string;
  /** Ampliación del video para recortar sus franjas negras (1 = sin recorte).
      Se mide sobre la miniatura de YouTube: es la proporción entre el cuadro
      16:9 y la imagen útil. */
  ytZoom?: number;
  /** Segundos que se muestran. Va cuando en YouTube está la obra entera: acá
      se corta ahí, porque lo que se ofrece hoy es un adelanto. */
  ytHasta?: number;
  /** YouTube no deja embeberlo (restricción de edad): se abre allá. */
  ytExternal?: boolean;
  /** Solo películas. */
  duration?: string;
  /** Solo series. */
  seasons?: string;
  /** Fondo del slider destacado. `titled`: el arte ya trae el título pintado
      (los afiches), así que la portada no lo repite encima en texto. */
  hero?: { image: string; color: string; titled?: boolean };
  /** Lo que comparten varias obras: slugs de `COLECCIONES`. */
  colecciones?: string[];
  detail?: Detail;
};

const TITLES: Title[] = [
  /* ── SERIES ─────────────────────────────────────────────────────────── */
  {
    id: "rytmos",
    title: "Chipiado",
    type: "serie",
    genre: "",
    colecciones: ["universo-rytmos"],
  },
  {
    /* La producción en curso, por eso abre la fila. Tiene afiche propio y una
       sinopsis apoyada en lo que el casting ya publica —el conurbano, los
       cuatro pibes—, no en un plot inventado. Sin `ytId` porque no hay
       tráiler: eso la deja fuera del slider. */
    id: "cuchillo-paz",
    title: "Cuchillo Paz",
    type: "serie",
    year: "T1 · 2026",
    seasons: "1 temporada",
    genre: "Drama",
    synopsis:
      "Cuatro pibes del conurbano, una loma al atardecer y todo lo que no se dicen. Primera temporada en producción, con elenco salido del casting abierto.",
    /* Pieza propia, no el afiche de /casting: ese es 2:3 y la tarjeta es
       16:9, así que al recortarlo se perdía la mitad del título. */
    poster: "/images/series/cuchillo-paz.webp",
    colecciones: ["universo-rytmos"],
  },
  {
    id: "el-monarco",
    title: "El Monarco",
    type: "serie",
    year: "T1 · 2026",
    seasons: "1 temporada",
    genre: "Drama",
    poster: "/images/series/elmonarco.jpg",
  },
  {
    id: "insomnio",
    title: "Insomnio",
    type: "serie",
    year: "T1 · 2026",
    seasons: "1 temporada",
    genre: "Thriller",
  },
  {
    id: "haters",
    title: "Haters",
    type: "serie",
    year: "T1 · 2026",
    seasons: "1 temporada",
    genre: "Drama",
  },
  {
    id: "hackers",
    title: "Hackers",
    type: "serie",
    year: "T1 · 2026",
    seasons: "1 temporada",
    genre: "Thriller",
  },
  {
    id: "alma",
    title: "Alma",
    type: "serie",
    year: "T1 · 2026",
    seasons: "1 temporada",
    genre: "Drama",
  },

  /* ── PELÍCULAS ──────────────────────────────────────────────────────── */
  {
    /* Alianza con Nicolás "Niky" Galliano (Casa Nostra Films). Datos del
       dossier de prensa; sin `year`, que el dossier no lo cierra. La portada
       16:9 sirve de tarjeta y de fondo. */
    id: "erase-una-vez-en-virreyes",
    title: "Érase una vez en Virreyes",
    type: "pelicula",
    duration: "89m",
    genre: "Drama social · Antología",
    synopsis:
      "Cinco historias, un mismo barrio. En Virreyes, la violencia no toca la puerta: ya vive adentro. Escrita y dirigida por Nicolás Galliano. +18.",
    ytId: "crEni6LKPWs",
    ytExternal: true,
    poster: "/images/peliculas/virreyes.webp",
    hero: { image: "/images/peliculas/virreyes.webp", color: "#D1202A", titled: true },
    /* Créditos de IMDb (tt36097002) cruzados con el dossier: IMDb trae los
       personajes, el dossier el resto del elenco. Los relatos van con la
       sinopsis corta del dossier, no con el tratamiento, que tiene spoilers. */
    detail: {
      format: "Largometraje · Antología en cinco relatos",
      about:
        "Frente a cámara, un periodista relata los hechos que sacuden a Virreyes, una localidad humilde de la zona norte del Gran Buenos Aires. Su voz enhebra cinco historias independientes: un joven desesperado por sacar a su madre de la pobreza, una adolescente que carga con su casa y con el acoso escolar, una ex pareja atrapada en lo que quedó de un amor tóxico, una mujer acomodada que desprecia el barrio al que acaba de mudarse y dos amigos frente a un crimen que ya no tiene vuelta atrás.",
      advisory:
        "Violencia explícita, violencia sexual, suicidio y consumo de drogas. Solo para mayores de 18 años.",
      crew: [
        { role: "Guion y dirección", name: "Nicolás Galliano" },
        { role: "Producción", name: "Nicolás Galliano" },
        { role: "Fotografía", name: "Vince Ruberto" },
        { role: "Productora", name: "Casa Nostra Films" },
      ],
      cast: [
        { name: "Gregorio Barrios", character: "Cristian" },
        { name: "Sol Borinelli" },
        { name: "Tomás De Raco" },
        { name: "Lugo Angel", character: "Momia" },
        { name: "José Triana" },
      ],
      chapters: [
        { title: "Bailando con el diablo", theme: "Capitalismo", text: "Cristian, 19 años y sin trabajo, acepta la iniciación de una banda del barrio a cambio de dinero fácil." },
        { title: "Lolita revancha", theme: "Bullying", text: "Lolita sostiene su casa sola mientras dos compañeras convierten la escuela en su infierno." },
        { title: "Andrómeda", theme: "Relaciones tóxicas", text: "Ana empieza de nuevo. Matías no puede soltar." },
        { title: "Chimba", theme: "Discriminación", text: "Una pareja recién llegada, un jardinero bajo sospecha y un asalto comandado por alguien a quien nadie conoce." },
        { title: "Colapso", theme: "Violencia de género", text: "Esteban le pide ayuda a su mejor amigo después de una noche que terminó en lo peor." },
      ],
      awardsNote:
        "Recorrido de Bailando con el diablo, el primer relato, filmado como pieza piloto.",
      awards: [
        { label: "Mejor guion original", name: "Festival RENUAC", detail: "2.ª edición" },
        { label: "Mejor dirección", name: "Festival RENUAC", detail: "2.ª edición" },
        { label: "Award winner", name: "Festival RENUAC", detail: "2.ª edición" },
        { label: "Selección oficial", name: "Festival RENUAC Chile", detail: "2024" },
        { label: "Selección oficial", name: "Premios Masho", detail: "Cartago, Costa Rica · 2025" },
        { label: "Selección oficial", name: "Lift-Off Filmmaker Sessions", detail: "2024" },
        { label: "Selección oficial", name: "La Voz de la Infancia", detail: "Ciclo de cortometrajes · 2025" },
      ],
    },
  },
  {
    /* Galliano. Sinopsis del propio autor; sin `year` ni `duration`
       confirmados. Portada: título sobre humo azul. */
    id: "3-am",
    title: "3 A.M.",
    type: "pelicula",
    genre: "Terror · Suspenso",
    synopsis:
      "Una joven empieza su nuevo empleo en una estación de servicio y, para pagar su derecho de piso, la mandan al turno noche. Una sola advertencia tiene que respetar: no atender el teléfono a las 3 AM.",
    ytId: "2kaHwNUudbY",
    ytZoom: 1.25,
    poster: "/images/peliculas/3am.webp",
    hero: { image: "/images/peliculas/3am.webp", color: "#B3121B", titled: true },
    /* Elenco de IMDb (tt17516144), que no carga personajes. */
    detail: {
      format: "Cortometraje",
      about:
        "Una joven empieza su nuevo empleo en una estación de servicio y, para pagar su derecho de piso, la mandan a trabajar en el turno noche. Le dan una sola advertencia, y tiene que respetarla: no atender el teléfono a las 3 AM.",
      crew: [
        { role: "Guion y dirección", name: "Nicolás Galliano" },
        { role: "Arte", name: "Héctor Cañas" },
      ],
      cast: [
        { name: "Diego Alonso Gómez" },
        { name: "Fabio Di Tomaso" },
        { name: "Micol Estévez" },
        { name: "Esteban Prol" },
        { name: "Gonzalo Quintana" },
        { name: "Pato Sloomant" },
        { name: "Solange Verina" },
      ],
    },
  },
  {
    /* Guion de Galliano, que además protagoniza; dirige Nicolás Ríos. Créditos
       de IMDb (tt15863326) completados con la descripción del video. En
       YouTube está el corto entero: acá se ve solo el primer minuto, como
       adelanto. Sin sinopsis de trama publicada: no se inventa una. */
    id: "esnob",
    title: "Esnob",
    type: "pelicula",
    duration: "8m",
    genre: "Terror",
    synopsis:
      "Cortometraje de terror inspirado en hechos reales. Con Magui Bravi y Nicolás Galliano, dirigido por Nicolás Ríos.",
    ytId: "ui2zbEBJDFc",
    ytLabel: "Adelanto",
    ytZoom: 1.25,
    ytHasta: 60,
    poster: "/images/peliculas/esnob.webp",
    hero: { image: "/images/peliculas/esnob.webp", color: "#B01E2A", titled: true },
    detail: {
      format: "Cortometraje",
      about:
        "Un cortometraje de terror inspirado en hechos reales, escrito por Nicolás Galliano y dirigido por Nicolás Ríos. Producción de Insurrectas Producciones, protagonizado por Magui Bravi y el propio Galliano.",
      crew: [
        { role: "Dirección", name: "Nicolás Ríos" },
        { role: "Guion", name: "Nicolás Galliano" },
        { role: "Producción", name: "Nicolás Galliano, Nicolás Ríos, Magui Bravi" },
        { role: "Fotografía", name: "Juan F. López, Tomás Musto" },
        { role: "Edición", name: "Gian Blanco" },
        { role: "Sonido", name: "Antonella Criscione" },
        { role: "Arte", name: "Héctor Cañas" },
        { role: "Vestuario", name: "Amida Quintana Gómez" },
        { role: "Maquillaje y FX", name: "Cynthia Romero" },
        { role: "Música original", name: "Formas Anónimas" },
        { role: "Productora", name: "Insurrectas Producciones" },
      ],
      cast: [
        { name: "Magui Bravi", character: "Lucía López" },
        { name: "Nicolás Galliano", character: "Nahuel Garrido" },
        { name: "Soledad Borinelli" },
      ],
    },
  },
  {
    /* Ópera prima de Galliano en el largo. Elenco y duración de IMDb
       (tt36091082); sinopsis de la prensa del estreno (cinenacional,
       escribiendocine). IMDb la clasifica como comedia, pero la obra arranca
       como historia de amor y vira al terror con humor negro. */
    id: "el-rectangulo-de-angeles",
    title: "El rectángulo de Ángeles",
    type: "pelicula",
    duration: "1h 13m",
    genre: "Terror · Humor negro",
    synopsis:
      "Nina y Rafa son una típica pareja porteña. Una invitación a cenar en un restorán glamoroso puede cambiarles la vida: ahí, salir con vida depende de una sola cosa, el rectángulo de ángeles.",
    ytId: "-vNXLP9y0cE",
    ytZoom: 1.34,
    poster: "/images/peliculas/rectangulo-v2.webp",
    hero: { image: "/images/peliculas/rectangulo-v2.webp", color: "#C8102E", titled: true },
    detail: {
      format: "Largometraje",
      about:
        "Nina y Rafa se aman a pesar de sus diferencias y luchan por mantener viva la relación. Rafa milita en un partido de izquierda hasta los fines de semana; Nina trabaja casi todo el día en una fábrica y le reclama más tiempo juntos. Una invitación a cenar en un restorán glamoroso lo cambia todo. Lo que empieza como una historia de amor se vuelve un relato de suspenso y terror, con elementos de gore, policial y humor negro. Filmada íntegramente en Gualeguay, Entre Ríos, se estrenó en el Cine Gaumont y recorrió salas de todo el país.",
      crew: [
        { role: "Guion y dirección", name: "Nicolás Galliano" },
        { role: "Producción", name: "Nicolás Galliano" },
        { role: "Rodaje", name: "Gualeguay, Entre Ríos" },
      ],
      cast: [
        { name: "Ailín Salas", character: "Nina" },
        { name: "Nicolás Goldschmidt", character: "Rafa" },
        { name: "Leticia Brédice", character: "Ana" },
        { name: "Diego Alonso Gómez", character: "Luis" },
        { name: "Daniel Pacheco Bautista", character: "Eric" },
      ],
    },
  },
  {
    /* Secuela de Hungry (2020). Elenco de IMDb (tt21102264) con los
       personajes y el equipo de la descripción del video. El corto entero
       está en YouTube: acá va su teaser. Premios: los laureles de la portada.
       Sin sinopsis de trama publicada: va la bajada del afiche. */
    id: "matanza",
    title: "Matanza (Hungry 2)",
    type: "pelicula",
    duration: "11m",
    genre: "Terror",
    synopsis:
      "Cuando el apetito se vuelve violencia. La segunda entrega de Hungry, escrita y dirigida por Nicolás Galliano.",
    ytId: "QKOy2yrY65U",
    ytLabel: "Teaser",
    poster: "/images/peliculas/matanza.webp",
    hero: { image: "/images/peliculas/matanza.webp", color: "#B8860B", titled: true },
    detail: {
      format: "Cortometraje",
      about:
        "Cuando el apetito se vuelve violencia. Matanza retoma el universo de Hungry, el corto con el que Nicolás Galliano entró al terror en 2020, con un elenco encabezado por Mariano De La Canal, Ignacio Toselli, Marina Glezer y Nicolás Pauls. Una producción de Insurrectas Producciones.",
      crew: [
        { role: "Guion y dirección", name: "Nicolás Galliano" },
        { role: "Dirección de arte", name: "Nicolás Galliano" },
        { role: "Producción", name: "Florencia Scorza, Nicolás Ríos" },
        { role: "Fotografía", name: "Juan F. López, Tomás Musto" },
        { role: "Asistencia de dirección", name: "Nicolás Ríos" },
        { role: "Sonido", name: "Martín Galimany" },
        { role: "Maquillaje y FX", name: "Cynthia Romero, Maru Alegre" },
        { role: "Vestuario", name: "Kahlu Orellana" },
        { role: "Música", name: "Muerto en Pogo, Motosierra" },
        { role: "Productora", name: "Insurrectas Producciones" },
      ],
      cast: [
        { name: "Mariano De La Canal", character: "Daniel, «el Papi»" },
        { name: "Ignacio Toselli", character: "Rodrigo" },
        { name: "Marina Glezer", character: "Patri" },
        { name: "Nicolás Pauls", character: "Oficial Lázaro" },
        { name: "XXL Irione", character: "Cristian, el cartero" },
        { name: "Catalina Vela", character: "Martirio" },
        { name: "Clara Circovich", character: "Aberración" },
        { name: "Carmela Mosano Lugrin", character: "Calamidad" },
      ],
      awards: [
        { label: "Muestra nacional", name: "Festival 1000 Gritos", detail: "16.ª edición · 2022" },
        { label: "Selección oficial", name: "Insólito Fest", detail: "Perú · 2022" },
        { label: "Selección oficial", name: "Lift-Off First-Time Filmmaker Sessions", detail: "Lift-Off Global Network" },
      ],
    },
  },
  {
    /* Homenaje a Pulp Fiction —el video se titula "Mia (Pulp Fiction 2)"—.
       Elenco y personajes de IMDb (tt17515854), equipo de la descripción del
       video. Allá está el corto entero: acá se ve solo el primer minuto,
       como adelanto. Sin sinopsis de trama publicada: va la bajada del
       afiche. */
    id: "mia",
    title: "Mia",
    type: "pelicula",
    duration: "11m",
    genre: "Policial",
    synopsis:
      "Una mujer. Un pasado. Más de un secreto. Un homenaje a Pulp Fiction escrito y dirigido por Nicolás Galliano.",
    ytId: "WthK3XKvDIQ",
    ytLabel: "Adelanto",
    ytHasta: 60,
    poster: "/images/peliculas/mia.webp",
    hero: { image: "/images/peliculas/mia.webp", color: "#E0A818", titled: true },
    detail: {
      format: "Cortometraje",
      about:
        "Una mujer. Un pasado. Más de un secreto. Nicolás Galliano lleva a Buenos Aires a Mia, el personaje de Pulp Fiction, en un policial con Malena Luchetti, Micol Estévez y la participación de Pablo Alarcón. Con música de Loquero. Una producción de Insurrectas Producciones.",
      crew: [
        { role: "Guion y dirección", name: "Nicolás Galliano" },
        { role: "Fotografía y cámara", name: "Flope Velozo" },
        { role: "Dirección de arte", name: "Canarius Beta" },
        { role: "Arte", name: "Héctor Cañas" },
        { role: "Sonido", name: "Luciérnaga Sonido" },
        { role: "Montaje", name: "Mile Szapiro" },
        { role: "Asistencia de dirección", name: "Santiago F. Grassi" },
        { role: "Maquillaje", name: "Lourdes Vázquez" },
        { role: "Música", name: "Loquero" },
        { role: "Productora", name: "Insurrectas Producciones" },
      ],
      cast: [
        { name: "Malena Luchetti", character: "Mia" },
        { name: "Micol Estévez", character: "Roma" },
        { name: "Pablo Alarcón", character: "Marcelo" },
      ],
      awards: [
        { label: "Selección oficial", name: "Festival de Cine Independiente Argentino", detail: "Argentina" },
      ],
    },
  },
  {
    /* Dirige Galliano sobre guion de Maxi Velloso; la produce Lara Torres, que
       además actúa (IMDb la lista invertida, "Torres Lara"). Elenco y equipo de
       IMDb y de la descripción del teaser. Sin sinopsis de trama publicada: va
       la bajada del afiche, y el laurel de Sitges sale del afiche también. */
    id: "el-armario-de-dani",
    title: "El armario de Dani",
    type: "pelicula",
    genre: "Terror",
    synopsis:
      "Algunos secretos no deberían ser descubiertos. Un cortometraje de terror dirigido por Nicolás Galliano.",
    ytId: "jlgGNrOl3yA",
    ytZoom: 1.25,
    poster: "/images/peliculas/armario-de-dani.webp",
    hero: { image: "/images/peliculas/armario-de-dani.webp", color: "#D0141E", titled: true },
    detail: {
      format: "Cortometraje",
      about:
        "Algunos secretos no deberían ser descubiertos. Un cortometraje de terror escrito por Maxi Velloso y dirigido por Nicolás Galliano, producido por Lara Torres, con Luciano Cazaux como Dani.",
      crew: [
        { role: "Dirección", name: "Nicolás Galliano" },
        { role: "Guion", name: "Maxi Velloso" },
        { role: "Producción", name: "Lara Torres" },
        { role: "Fotografía", name: "Leo Belletti" },
        { role: "Productora", name: "Insurrectas Producciones" },
      ],
      cast: [
        { name: "Luciano Cazaux", character: "Dani" },
        { name: "Lara Torres", character: "Helena" },
        { name: "Camilo Villate", character: "Dani adolescente" },
      ],
      awards: [
        { label: "Sección oficial", name: "Sitges · Brigadoon", detail: "2022" },
      ],
    },
  },
  {
    /* Todavía no existía en el sitio: entra como ficha nueva, no como rescate
       de una vieja. Los datos son provisorios. */
    id: "el-cambio",
    title: "El Cambio",
    type: "pelicula",
    year: "2026",
    genre: "Drama",
  },
  {
    id: "atomico-82",
    title: "Atómico 82",
    type: "pelicula",
    year: "2026",
    genre: "Drama",
  },
];

/** Universos y colecciones. Un universo junta historias que comparten mundo. */
export type Coleccion = { slug: string; nombre: string; clase: string; detalle?: string | null };
export const COLECCIONES: Coleccion[] = [{ slug: "universo-rytmos", nombre: "Universo Chipiado", clase: "universo" }];

/** Una obra lista para mostrar: la de acá, la del panel o las dos juntas (lib/publico.ts). */
export type Entry = Pick<Title, "id" | "title" | "type" | "year" | "genre" | "synopsis" | "poster" | "duration" | "seasons" | "hero"> & {
  href: string;
  estado: Estado;
  trailers: Trailer[];
  colecciones: string[];
  creditos: Credito[];
  gracias: Gracias[];
  temporadas: Temporada[];
  fotos: string[];
  premios: Premio[];
  premiosNota?: string;
  relatos: Relato[];
  /** Filas sueltas de la ficha técnica: dónde se filmó. */
  datos: [string, string][];
  about?: string;
  rotulo?: string;
  advisory?: string;
  eslogan?: string;
  formato?: Formato;
  /** Fecha de estreno confirmada, AAAA-MM-DD. */
  estreno?: string;
  clasificacion?: string;
  idioma?: string;
  pais?: string;
  /** Afiche 9:16 y logo del título, si se cargaron. */
  vertical?: string;
  logo?: string;
  /** Planes que la incluyen, si no son todos los pagos. */
  planes?: string[];
};

/** Los créditos, en el orden en que se muestran. Son los departamentos del panel. */
export const DEPARTAMENTOS: Record<string, string> = {
  elenco: "Elenco", direccion: "Dirección", creacion: "Creación y guion", produccion: "Producción", fotografia: "Fotografía y cámara", sonido: "Sonido y música", arte: "Arte",
  montaje: "Montaje y posproducción", logistica: "Locaciones y logística", prensa: "Prensa y difusión",
};
export const GRUPO_GRACIAS: Record<string, string> = { fundador: "Comunidad Fundadora", auspiciante: "Auspiciantes", colaboracion: "Colaboraciones", persona: "Agradecimientos", institucion: "Agradecimientos", municipio: "Agradecimientos", comercio: "Agradecimientos" };
const DEPTO: [RegExp, string][] = [[/arte|vestuario|maquillaje|peinado|escenograf/i, "arte"], [/fotograf|c[aá]mara/i, "fotografia"], [/sonido|m[uú]sica|mezcla/i, "sonido"], [/edici|montaje|color|vfx/i, "montaje"], [/producci/i, "produccion"], [/direcci/i, "direccion"]];

/** El equipo de una ficha de acá, en el formato de los créditos del panel. */
function creditosDe(d?: Detail): Pick<Entry, "creditos" | "gracias" | "datos"> {
  const creditos: Credito[] = (d?.cast ?? []).map((c) => ({ departamento: "elenco", rol: "Elenco", personaje: c.character, nombre: c.name })), gracias: Gracias[] = [], datos: [string, string][] = [];
  for (const { role, name } of d?.crew ?? []) {
    if (/^rodaje$/i.test(role)) datos.push([role, name]);
    else if (/^productora$/i.test(role)) gracias.push({ clase: "colaboracion", nombre: name, detalle: role });
    else for (const rol of /^guion y direcci[oó]n$/i.test(role) ? ["Dirección", "Guion"] : [role]) for (const nombre of name.split(", ")) creditos.push({ departamento: DEPTO.find(([re]) => re.test(rol))?.[1] ?? "creacion", rol, nombre });
  }
  return { creditos, gracias, datos };
}
export const youtube = (id: string) => `https://www.youtube.com/watch?v=${id}`;
export function conRuta(t: Title): Entry {
  const { detail: d, ytId, ytLabel, ytZoom, ytHasta, ytExternal, colecciones, ...resto } = t;
  return {
    ...resto, ...creditosDe(d), href: `/play/${t.id}`, estado: ytId ? "trailer" : "proximamente", colecciones: colecciones ?? [], temporadas: [], fotos: [],
    trailers: ytId ? [{ fuente: ytExternal ? "enlace" : "youtube", id: ytId, url: youtube(ytId), rotulo: ytLabel ?? "Tráiler", hasta: ytHasta, zoom: ytZoom }] : [],
    premios: d?.awards ?? [], premiosNota: d?.awardsNote, relatos: d?.chapters ?? [], about: d?.about, rotulo: d?.format, advisory: d?.advisory,
  };
}
export const BASE: Entry[] = TITLES.map(conRuta);

/** Quién dirige, según los créditos. */
export const directorsOf = (t: Pick<Entry, "creditos">) => [...new Set(t.creditos.filter((c) => c.departamento === "direccion" && /^direcci[oó]n( general)?$/i.test(c.rol)).map((c) => c.nombre))];

/** Lo justo para las tarjetas, el slider y el buscador: es lo que viaja al
    navegador en todas las páginas. La ficha completa se arma en el servidor. */
export type Ficha = Pick<Entry, "id" | "title" | "type" | "href" | "estado" | "formato" | "estreno" | "year" | "genre" | "synopsis" | "poster" | "vertical" | "logo" | "duration" | "seasons" | "hero" | "colecciones"> & {
  trailer?: Trailer;
  mayores?: boolean;
  /** "Largometraje", "Cortometraje"… */
  rotulo?: string;
  direccion: string[];
  /** Nombres de elenco y equipo, para el buscador. */
  gente: string;
  /** Hasta tres premios (no selecciones) para el bloque editorial. */
  premios?: Premio[];
};
export function aFicha(t: Entry): Ficha {
  const { id, title, type, href, estado, formato, estreno, year, genre, synopsis, poster, vertical, logo, duration, seasons, hero, colecciones } = t, premios = t.premios.filter((a) => !/selecci|muestra|secci/i.test(a.label)).slice(0, 3);
  return {
    id, title, type, href, estado, formato, estreno, year, genre, synopsis, poster, vertical, logo, duration, seasons, hero, colecciones, trailer: t.trailers[0], direccion: directorsOf(t), gente: [...new Set(t.creditos.map((c) => c.nombre))].join(" "),
    /* Solo mayores: por clasificación o por la advertencia de la ficha. */
    mayores: t.clasificacion === "+18" || !!t.advisory || undefined, rotulo: t.rotulo?.split("·")[0].trim(), premios: premios.length ? premios : undefined,
  };
}
/** Todavía no hay nada para ver: ni tráiler ni obra. */
export const esProxima = (t: Pick<Ficha, "estado" | "trailer">) => t.estado === "proximamente" || (t.estado === "estreno" && !t.trailer);
/** Los tres primeros episodios de una serie vertical son para todos. La última palabra la tiene el panel. */
export const esGratis = (t: Pick<Entry, "type" | "formato">, temporada: number, episodio: number) => t.type === "serie" && (t.formato === "vertical" || t.formato === "ambos") && temporada === 1 && episodio <= 3;
/** Lo que dice el botón de ver. */
export const verbo = (t: Pick<Ficha, "estado" | "trailer">) => (t.estado === "disponible" ? "Ver ahora" : "Ver tráiler");
/** Adónde lleva: a la obra, si está; si no, a su ficha con el tráiler listo. */
export const paraVer = (t: Pick<Ficha, "id" | "href" | "estado" | "trailer">) => (t.estado === "disponible" ? `/ver/${t.id}/` : t.trailer ? `${t.href}/#trailer` : `${t.href}/`);

/** Cortes del catálogo: los usan las filas temáticas, las tarjetas de género y
    el buscador. Todos salen de datos cargados, ninguno de etiquetas a mano. */
export const FACETS: { id: string; label: string; match: (t: Ficha) => boolean }[] = [
  { id: "terror", label: "Terror", match: (t) => /terror/i.test(t.genre) },
  { id: "drama", label: "Drama", match: (t) => /drama/i.test(t.genre) },
  { id: "tension", label: "Thriller y policial", match: (t) => /thriller|policial|suspenso/i.test(t.genre) },
  { id: "cortos", label: "Cortometrajes", match: (t) => /corto/i.test(t.rotulo ?? "") },
  { id: "largos", label: "Largometrajes", match: (t) => /largo/i.test(t.rotulo ?? "") },
  { id: "series", label: "Series", match: (t) => t.type === "serie" },
  { id: "verticales", label: "Verticales", match: (t) => t.formato === "vertical" || t.formato === "ambos" },
];
const corte = (id: string) => FACETS.find((f) => f.id === id)!.match;

/** Slider de portada, en este orden: el primero es lo que ve quien llega.
    Solo entran fichas con fondo propio y video. Lo que está por estrenarse
    pasa adelante solo. */
const DESTACADOS = ["el-rectangulo-de-angeles", "erase-una-vez-en-virreyes", "mia", "3-am", "matanza"];
/** Curaduría de la casa, numerada. No es un ranking: no hay datos de
    reproducciones, así que el orden es una elección y se presenta como tal. */
const SELECCION = ["erase-una-vez-en-virreyes", "rytmos", "el-rectangulo-de-angeles", "3-am", "esnob", "matanza"];
/** La obra que ocupa el bloque editorial de la portada. */
const EDITORIAL = "erase-una-vez-en-virreyes";

/** Las secciones de la portada, a partir de la lista que haya. */
export function armar(fichas: Ficha[]) {
  const elegir = (ids: string[]) => ids.flatMap((id) => fichas.find((t) => t.id === id) ?? []);
  const conVideo = fichas.filter((t) => !esProxima(t)), series = conVideo.filter(corte("series")), destacable = (t: Ficha) => !!t.hero && (!!t.trailer || t.estado === "disponible");
  return {
    destacados: [...new Set([...fichas.filter((t) => t.estado === "estreno" && destacable(t)), ...elegir(DESTACADOS).filter(destacable)])].slice(0, 6),
    seleccion: elegir(SELECCION),
    editorial: elegir([EDITORIAL])[0] as Ficha | undefined,
    /* Sin series para ver, la fila muestra las que vienen y lo dice. Con pocas, las que vienen la completan: cada tarjeta lleva su estado. */
    series: { items: series.length > 3 ? series : [...series, ...fichas.filter((t) => corte("series")(t) && esProxima(t))], vienen: !series.length },
    peliculas: conVideo.filter((t) => t.type === "pelicula"),
    proximas: fichas.filter((t) => esProxima(t) || t.estado === "estreno"),
    estantes: [
      { id: "terror", title: "Terror, en tu mano", items: conVideo.filter(corte("terror")) },
      { id: "galliano", title: "Universo Galliano", items: conVideo.filter((t) => t.direccion.some((n) => /Galliano/.test(n))) },
      { id: "drama", title: "Drama sin filtro", items: conVideo.filter(corte("drama")) },
    ].filter((s) => s.items.length > 2),
    /* Un género con una sola obra no es un género para explorar. */
    generos: FACETS.map((f) => ({ f, items: conVideo.filter(f.match) })).filter((x) => x.items.length > 1),
  };
}

/** Para seguir en la ficha: lo que más géneros comparte, primero los del mismo tipo. */
export function relatedTo(t: Pick<Ficha, "id" | "genre" | "type">, todas: Ficha[], max = 10): Ficha[] {
  const generos = (g: string) => g.toLowerCase().split("·").map((s) => s.trim()).filter(Boolean), suyos = generos(t.genre);
  return todas.filter((o) => o.id !== t.id && !esProxima(o))
    .map((o) => ({ o, score: generos(o.genre).filter((g) => suyos.includes(g)).length * 2 + (o.type === t.type ? 1 : 0) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, max)
    .map((x) => x.o);
}
