export type WeddingMoment = {
  id: string;
  time: string;
  title: string;
  headline: string;
  description: string;
  specs: string[];
  image: string;
  alt: string;
};

export type WeddingPack = {
  id: string;
  name: string;
  subtitle: string;
  note?: string;
  priceEur: number;
  duration: string;
  idealFor: string;
  features: string[];
  equipmentValue: "full" | "sound";
  includedExtraIds: string[];
};

export type ExtraCategory = "sonido" | "iluminacion" | "directo" | "efectos";

export type WeddingExtra = {
  id: string;
  category: ExtraCategory;
  categoryLabel: string;
  name: string;
  priceEur: number;
  detail: string;
};

export type PartySkyTheme =
  | "afternoon"
  | "golden"
  | "candle"
  | "spotlight"
  | "dancefloor"
  | "climax";

export type PartyChapter = {
  id: string;
  time: string;
  title: string;
  headline: string;
  description: string;
  energy: number;
  db: string;
  kelvin: string;
  bpm: string;
  mood: string;
  sky: PartySkyTheme;
  image: string;
  alt: string;
  specs: string[];
};

export type MusicVibe = {
  id: string;
  code: string;
  title: string;
  handwritten: string;
  bpm: string;
  description: string;
  vinylColor: string;
  vinylRing: string;
  labelBg: string;
  tracks: string[];
  mixingNote: string;
};

export const PACK_HIGHLIGHT_TAGS: Record<string, string[]> = {
  esencial: ["Cabina limpia", "Sonido L-Acoustics", "Hasta 5 h pista"],
  firma: ["3 zonas independientes", "Cabina de nogal", "Focos en olivos"],
  produccion: ["Técnico DMX en vivo", "Saxo + Hora loca", "Fuego frío + Confeti"],
};

export const CORE_PROMISES = [
  {
    title: "Equipos separados por espacio",
    detail:
      "Ceremonia, cóctel, banquete y barra libre llevan su propio sistema de sonido para no desmontar ni mover cables delante de los invitados.",
  },
  {
    title: "Cabinas propias sin trípodes a la vista",
    detail:
      "Trabajamos con cabinas de nogal y cableado oculto. Si la finca tiene encanto, no la tapamos con lonas negras ni barras llenas de luces baratas.",
  },
  {
    title: "Doble equipo y DJ de respaldo",
    detail:
      "En cada boda viajamos con reproductores, etapa de potencia, mesa y microfonía de repuesto listos en cabina.",
  },
] as const;

export const WEDDING_MOMENTS: WeddingMoment[] = [
  {
    id: "ceremonia",
    time: "18:00",
    title: "Ceremonia",
    headline: "Audio limpio para las lecturas y las entradas.",
    description:
      "Colocamos altavoces discretos que se mezclan con el jardín o el claustro y microfonía inalámbrica oculta para que se escuche claro hasta la última fila.",
    specs: [
      "Columnas compactas en acabado mate sin trípodes aparatosos",
      "Micrófonos de solapa y mano inalámbricos para oficiante y lecturas",
      "Cortes exactos en cada entrada y salida según el guion",
    ],
    image: "",
    alt: "Sonorización para ceremonia de boda en finca",
  },
  {
    id: "coctel",
    time: "19:30",
    title: "Cóctel",
    headline: "Volumen medido para charlar con la primera copa.",
    description:
      "Música de fondo con ritmo cálido mientras cae la tarde, o formato con saxofonista moviéndose entre los invitados antes de pasar al comedor.",
    specs: [
      "Cobertura homogénea en todo el jardín sin zonas con exceso de volumen",
      "Posibilidad de saxo o violín eléctrico en directo",
      "Paso directo al banquete sin esperas ni cortes",
    ],
    image: "",
    alt: "Cóctel al atardecer con sonido distribuido",
  },
  {
    id: "banquete",
    time: "21:30",
    title: "Banquete",
    headline: "Entradas, regalos y brindis coordinados con el salón.",
    description:
      "Nos sentamos con el maître antes de empezar para cuadrar los tiempos de platos, la entrada al comedor, entregas de ramos y micrófonos para discursos.",
    specs: [
      "Micrófonos listos en la mesa presidencial para cualquier sorpresa",
      "Edición previa de canciones si queréis entrar en un estribillo concreto",
      "Iluminación de mesa cálida pensada para fotografía y vídeo",
    ],
    image: "",
    alt: "Coordinación de banquete, entradas y discursos",
  },
  {
    id: "primer-baile",
    time: "23:45",
    title: "Primer baile",
    headline: "Luz cálida y efecto limpio para abrir la pista.",
    description:
      "Preparamos el cambio de luz del comedor a la pista en segundos, con foco puntual cálido y, si lo añadís, chispas frías o humo bajo sin olores ni manchas.",
    specs: [
      "Mezcla o recorte previo de vuestra canción ensayado antes del día",
      "Iluminación continua sin flashes agresivos para no estropear las fotos",
      "Opción de 4 lanzadores de fuego frío certificados para interior",
    ],
    image: "",
    alt: "Apertura de pista con foco cálido y chispas frías",
  },
  {
    id: "barra-libre",
    time: "00:00",
    title: "Barra libre",
    headline: "Mezclas en directo sin hablar por el micrófono.",
    description:
      "Construimos la sesión leyendo a vuestros invitados: desde clásicos que cantan padres y amigos hasta electrónica actual, indie, pop y urban sin locución molesta.",
    specs: [
      "Cabina artesanal de nogal con reproductores Pioneer CDJ",
      "Subgraves dedicados para que la pista tenga cuerpo sin atronar",
      "Cero animación invasiva por micro: manda la música",
    ],
    image: "",
    alt: "Cabina de nogal y pista de baile en barra libre",
  },
  {
    id: "hora-loca",
    time: "02:00",
    title: "Hora loca",
    headline: "El subidón de la madrugada sin disfraces cutres.",
    description:
      "Cambiamos el ritmo de golpe con saxo o percusión en medio de la pista, cañones de confeti metálico, pistolas de CO2 frío e iluminación rítmica de club.",
    specs: [
      "Confeti biodegradable en tono dorado o blanco sincronizado al drop",
      "Músicos en vivo bajando a tocar entre los invitados",
      "Accesorios sobrios y luminosos elegidos con vosotros de antemano",
    ],
    image: "",
    alt: "Hora loca con percusión en directo y confeti dorado",
  },
];

export const PARTY_CHAPTERS: PartyChapter[] = [
  {
    id: "ceremonia",
    time: "18:00",
    title: "Ceremonia",
    headline: "Cada palabra clara hasta la última fila del jardín.",
    description:
      "Columnas compactas en acabado mate que desaparecen entre los olivos y micros inalámbricos calibrados antes de que llegue el primer invitado. Entrada exacta al compás elegido.",
    energy: 25,
    db: "74 dB",
    kelvin: "5.200K",
    bpm: "76 BPM",
    mood: "Cuerda acústica, piano y entradas editadas al segundo",
    sky: "afternoon",
    image: "/b2b/editorial/arc-01-ceremonia.webp",
    alt: "Ceremonia exterior en finca española entre olivos con columna de sonido discreta",
    specs: [
      "Columnas discretas sin trípodes aparatosos",
      "Microfonía de solapa y mano sin cortes ni acoples",
      "Disparo en directo de cada tema según el ritmo de paseo",
    ],
  },
  {
    id: "coctel",
    time: "19:30",
    title: "Cóctel en jardín",
    headline: "Primera copa con ritmo cálido y cero barullo.",
    description:
      "Sonido repartido de forma uniforme por todo el aperitivo para que se pueda brindar y charlar sin levantar la voz, o con saxo en directo caminando entre las mesas.",
    energy: 45,
    db: "81 dB",
    kelvin: "3.200K",
    bpm: "108 BPM",
    mood: "Bossa nova, soul cálido, funk suave y nu-disco al caer el sol",
    sky: "golden",
    image: "/b2b/editorial/arc-02-coctel.webp",
    alt: "Cóctel de boda al atardecer en terraza de piedra con saxofonista en directo",
    specs: [
      "Sistema propio separado del salón del banquete",
      "Posibilidad de saxofonista en movimiento por el jardín",
      "Transición fluida al comedor sin desmontar cables",
    ],
  },
  {
    id: "banquete",
    time: "21:30",
    title: "Banquete y entradas",
    headline: "Entradas épicas, ramos y brindis medidos con cocina.",
    description:
      "Nos coordinamos con el maître antes de abrir puertas para clavar la entrada al salón, el momento de cada regalo y los discursos sorpresa con la sala encendida.",
    energy: 60,
    db: "78 dB",
    kelvin: "2.700K",
    bpm: "114 BPM",
    mood: "Estribillos editados para entrar con todo el salón de pie",
    sky: "candle",
    image: "/b2b/editorial/arc-03-banquete.webp",
    alt: "Banquete de boda iluminado con velas y guirnaldas cálidas en invernadero de finca",
    specs: [
      "Micrófonos preparados en presidencia para sorpresas",
      "Edición previa de canciones para entrar justo en el clímax",
      "Baño de luz cálida 2.700K pensado para foto y vídeo",
    ],
  },
  {
    id: "primer-baile",
    time: "23:45",
    title: "Primer baile",
    headline: "Un foco cálido sobre vosotros y la pista lista para estallar.",
    description:
      "Bajamos la luz del comedor en segundos, iluminamos el centro con tono champán sin flashes agresivos y, al terminar el estribillo, abrimos los subgraves para arrancar la fiesta.",
    energy: 78,
    db: "88 dB",
    kelvin: "2.200K Foco",
    bpm: "118 BPM",
    mood: "Corte limpio a 2 minutos + transición directa al primer gran tema",
    sky: "spotlight",
    image: "/b2b/editorial/arc-04-primer-baile.webp",
    alt: "Primer baile de novios en patio de piedra con foco cálido y cuatro fuentes de fuego frío",
    specs: [
      "Luz continua favorecedora para el fotógrafo",
      "Opción de 4 lanzadores de fuego frío certificados",
      "Cero silencios incómodos entre el baile y la barra libre",
    ],
  },
  {
    id: "barra-libre",
    time: "00:00",
    title: "Barra libre",
    headline: "La pista llena desde el minuto uno, sin hablar por el micro.",
    description:
      "Cabina artesanal de nogal, Pioneer CDJ-3000 y mezcla armónica leyendo la energía de vuestros invitados. De los himnos que cantan todos a la electrónica elegante sin pausas.",
    energy: 95,
    db: "98 dB",
    kelvin: "DMX Cálido",
    bpm: "124 BPM",
    mood: "Indie, clásicos atemporales, pop, house y hits sin relleno",
    sky: "dancefloor",
    image: "/b2b/editorial/arc-05-barra-libre.webp",
    alt: "Barra libre con cabina de nogal Pioneer CDJ-3000 bajo cielo de guirnaldas micro-LED",
    specs: [
      "Cero locución molesta por el micrófono: manda la música",
      "Subgraves dedicados con pegada limpia sin atronar",
      "Respeto absoluto a vuestra lista de canciones vetadas",
    ],
  },
  {
    id: "hora-loca",
    time: "02:00",
    title: "Hora loca",
    headline: "El punto álgido de la madrugada sin horteradas.",
    description:
      "Subimos las pulsaciones de golpe con saxo o percusión en medio de la pista, lluvia de confeti dorado sincronizado al drop, ráfagas de CO2 frío y cielo de guirnaldas.",
    energy: 100,
    db: "100 dB",
    kelvin: "Club + FX",
    bpm: "128 BPM",
    mood: "Drops icónicos, percusión en vivo y cierre memorable hasta las 05:00",
    sky: "climax",
    image: "/b2b/editorial/arc-06-hora-loca.webp",
    alt: "Hora loca con saxofonista y percusionista en directo entre invitados y lluvia de confeti dorado",
    specs: [
      "Confeti biodegradable oro o blanco disparado al segundo exacto",
      "Músicos bajando a tocar rodeados por vuestros amigos",
      "Iluminación rítmica cuidada que luce espectacular en vídeo",
    ],
  },
];

export const MUSIC_VIBES: MusicVibe[] = [
  {
    id: "indie-clasicos",
    code: "LADO A · 01",
    title: "Indie & Clásicos que canta todo el mundo",
    handwritten: "Todos en pista",
    bpm: "120 BPM",
    description:
      "El equilibrio que une a amigos, primos y padres abrazados en el centro de la pista. Guitarras, estribillos gigantes y cero bajones de ritmo.",
    vinylColor: "#181615",
    vinylRing: "#f6c87a",
    labelBg: "#fff6e5",
    tracks: [
      "Viva la Vida / Coldplay · Live Club Edit",
      "Turnedo / Iván Ferreiro · Indie Remix",
      "September / Earth, Wind & Fire",
    ],
    mixingNote: "Mezcla ágil cambiando de década sin perder el pulso de la pista.",
  },
  {
    id: "sunset-house",
    code: "LADO A · 02",
    title: "Sunset, Nu-Disco & House elegante",
    handwritten: "Atardecer + Club",
    bpm: "122 BPM",
    description:
      "Perfecto para fincas al aire libre y parejas que quieren rollo club boutique desde el cóctel en el jardín hasta las últimas copas.",
    vinylColor: "#c8381d",
    vinylRing: "#ffbfa8",
    labelBg: "#fff4ef",
    tracks: [
      "Lady (Hear Me Tonight) · Modjo",
      "Glue · Bicep (Warm Peak Rework)",
      "Innerbloom · RÜFÜS DU SOL",
    ],
    mixingNote: "Transiciones largas y armónicas pensadas para bailar sin parar.",
  },
  {
    id: "fiesta-total",
    code: "LADO B · 03",
    title: "Hits actuales, pop y urban sin pausas",
    handwritten: "Sin bajar ritmo",
    bpm: "126 BPM",
    description:
      "Energía alta y directa cuando la barra libre pide frescura, remixes actuales, pop español y bloque urban elegante sin caer en lo ordinario.",
    vinylColor: "#1a253b",
    vinylRing: "#7cc0ff",
    labelBg: "#eef5ff",
    tracks: [
      "Despechá / Rosalía · Club Transition",
      "Pepas · Edit con percusión en directo",
      "La Morocha · Subidón 02:30 AM",
    ],
    mixingNote: "Cortes dinámicos, acapellas y drops limpios con refuerzo de graves.",
  },
  {
    id: "remember-90s",
    code: "LADO B · 04",
    title: "Remember 90s / 2000s & Himnos",
    handwritten: "Puro estribillo",
    bpm: "128 BPM",
    description:
      "El bloque explosivo de madrugada donde salen las manos arriba, las chispas frías y el confeti dorado con los temas que marcaron vuestra época.",
    vinylColor: "#5429b8",
    vinylRing: "#d8c4ff",
    labelBg: "#f5efff",
    tracks: [
      "Freed From Desire · Gala (Hora Loca Drop)",
      "Rhythm Is a Dancer · Snap!",
      "Sarà Perché Ti Amo · Remix Pista",
    ],
    mixingNote: "Diseñado para el momento clímax de la hora loca y el último tramo.",
  },
  {
    id: "medida",
    code: "ESP · 05",
    title: "100 % a medida · Cero temas vetados",
    handwritten: "Vuestra selección",
    bpm: "A medida",
    description:
      "Vosotros decidís los imprescindibles de cada momento y la lista negra intocable. Aunque lo pida un invitado, lo vetado jamás suena.",
    vinylColor: "#8f5e16",
    vinylRing: "#ffe09c",
    labelBg: "#fffaf0",
    tracks: [
      "Vuestras 15 canciones intocables de la noche",
      "Edición personalizada del primer baile",
      "Bloqueo absoluto de canciones prohibidas",
    ],
    mixingNote: "Revisión previa con vuestro DJ para clavar el tono exacto de la boda.",
  },
];

export const WEDDING_PACKS: WeddingPack[] = [
  {
    id: "esencial",
    name: "Pack Esencial · La pista",
    subtitle:
      "Si la finca o el catering ya cubren ceremonia y cena y solo necesitáis resolver bien la fiesta.",
    priceEur: 1950,
    duration: "Hasta 5 horas de barra libre",
    idealFor: "Hasta 120 invitados",
    equipmentValue: "full",
    includedExtraIds: [],
    features: [
      "DJ residente de bodas (sin locución por micro)",
      "Cabina compacta limpia y cableado oculto",
      "Equipo de sonido L-Acoustics o QSC para pista",
      "Iluminación de pista cálida y 4 focos ambientales",
      "Escaleta privada para momentos clave y canciones vetadas",
    ],
  },
  {
    id: "firma",
    name: "Pack Boda completa",
    subtitle:
      "Cobertura sonora y de luz desde la llegada a la ceremonia hasta la última canción de la madrugada.",
    note: "El formato más elegido",
    priceEur: 4350,
    duration: "Jornada completa",
    idealFor: "Fincas y hoteles hasta 250 invitados",
    equipmentValue: "full",
    includedExtraIds: ["sonido-ceremonia", "sonido-coctel", "uplighting-finca"],
    features: [
      "3 equipos independientes: ceremonia, cóctel y barra libre",
      "Cabina artesanal de nogal y latón con Pioneer CDJ",
      "Microfonía inalámbrica discreta para lecturas y discursos",
      "Iluminación arquitectónica de fachada y olivos + focos pista",
      "Visita técnica previa en la finca + equipo de respaldo",
      "Coordinación directa con wedding planner y maître",
    ],
  },
  {
    id: "produccion",
    name: "Pack Producción total",
    subtitle:
      "Montaje de club privado en finca con técnico de iluminación en directo, música en vivo y efectos.",
    priceEur: 7800,
    duration: "Jornada completa + técnico DMX",
    idealFor: "Bodas de 250 a 400+ invitados",
    equipmentValue: "full",
    includedExtraIds: [
      "sonido-ceremonia",
      "sonido-coctel",
      "uplighting-finca",
      "refuerzo-sub",
      "bolas-espejos",
      "saxo-live",
      "hora-loca-show",
      "fuego-frio",
      "confeti-oro",
    ],
    features: [
      "Todo el Pack Boda completa + refuerzo con doble subgrave",
      "Técnico dedicado controlando la iluminación DMX toda la noche",
      "Saxofonista o violín eléctrico en pista (90 minutos)",
      "4 lanzadores de fuego frío + cañones de confeti metálico",
      "Bolas de espejos colgantes o cielo de guirnaldas micro-LED",
      "Hora loca completa diseñada y coordinada al minuto",
    ],
  },
];

export const WEDDING_EXTRAS: WeddingExtra[] = [
  {
    id: "sonido-ceremonia",
    category: "sonido",
    categoryLabel: "Sonido",
    name: "Sonorización ceremonia exterior + 2 micros",
    priceEur: 240,
    detail: "Columna discreta y microfonía inalámbrica para lecturas y votos.",
  },
  {
    id: "sonido-coctel",
    category: "sonido",
    categoryLabel: "Sonido",
    name: "Equipo independiente para cóctel en jardín",
    priceEur: 220,
    detail: "Cobertura uniforme en zonas exteriores sin mover equipos.",
  },
  {
    id: "refuerzo-sub",
    category: "sonido",
    categoryLabel: "Sonido",
    name: 'Refuerzo de graves (doble subwoofer 18")',
    priceEur: 290,
    detail: "Recomendado para carpas abiertas o más de 200 invitados.",
  },
  {
    id: "micro-leds",
    category: "iluminacion",
    categoryLabel: "Iluminación",
    name: "Cielo de guirnaldas micro-LED sobre pista",
    priceEur: 480,
    detail: "Luz cálida regulable de 2.700K que ilumina la pista y el vídeo.",
  },
  {
    id: "bolas-espejos",
    category: "iluminacion",
    categoryLabel: "Iluminación",
    name: "Racimo de bolas de espejos + focos puntuales",
    priceEur: 320,
    detail: "Bolas de distintos diámetros suspendidas con foco dedicado.",
  },
  {
    id: "uplighting-finca",
    category: "iluminacion",
    categoryLabel: "Iluminación",
    name: "12 focos inalámbricos para arquitectura y olivos",
    priceEur: 280,
    detail: "Sin cables por el suelo, tono ámbar regulable para fachadas.",
  },
  {
    id: "saxo-live",
    category: "directo",
    categoryLabel: "Directo y Hora loca",
    name: "Saxofonista en directo (cóctel + barra libre)",
    priceEur: 550,
    detail: "Dos pases en vivo entre invitados y dentro de la pista.",
  },
  {
    id: "violin-live",
    category: "directo",
    categoryLabel: "Directo y Hora loca",
    name: "Violín eléctrico en barra libre",
    priceEur: 520,
    detail: "Intervención en pista sobre remixes y temas principales.",
  },
  {
    id: "hora-loca-show",
    category: "directo",
    categoryLabel: "Directo y Hora loca",
    name: "Hora loca completa (percusión + producción)",
    priceEur: 690,
    detail: "Bloque de 45 minutos con percusión en directo y atrezo cuidado.",
  },
  {
    id: "fuego-frio",
    category: "efectos",
    categoryLabel: "Efectos",
    name: "4 lanzadores de fuego frío para primer baile",
    priceEur: 340,
    detail: "Chispas frías seguras aptas para salones interiores y fincas.",
  },
  {
    id: "confeti-oro",
    category: "efectos",
    categoryLabel: "Efectos",
    name: "Cañones eléctricos de confeti metálico",
    priceEur: 180,
    detail: "Disparo sincronizado de papel lento biodegradable.",
  },
  {
    id: "hora-extra",
    category: "efectos",
    categoryLabel: "Efectos",
    name: "Hora extra de DJ y sonido",
    priceEur: 180,
    detail: "Ampliación cerrada de antemano o decidida la misma noche.",
  },
];

export const PROCESS_STEPS = [
  {
    num: "1",
    title: "Envía tu fecha y el montaje que buscas",
    detail:
      "Calcula una orientación abajo o selecciona un pack. No te pedimos ninguna tarjeta para mirar disponibilidad.",
  },
  {
    num: "2",
    title: "Hablamos y revisamos la finca",
    detail:
      "Comprobamos limitadores acústicos, tomas de corriente y planos de montaje directamente con el espacio.",
  },
  {
    num: "3",
    title: "Escaleta y vetados en tu portal",
    detail:
      "Desde tu área privada nos dejas las canciones clave, estilos preferidos, temas prohibidos y dudas con el DJ.",
  },
  {
    num: "4",
    title: "Montamos antes de que llegue nadie",
    detail:
      "Dejamos todas las zonas probadas horas antes de la ceremonia para que todo ocurra sin que veáis a nadie trabajar.",
  },
] as const;

export const WEDDING_FAQS = [
  {
    q: "¿Con cuánto tiempo hay que consultar la fecha?",
    a: "Para sábados de mayo a octubre lo habitual es escribir entre 6 y 12 meses antes, sobre todo si queréis pack completo con saxo o iluminación aérea.",
  },
  {
    q: "¿Podemos daros una lista de canciones prohibidas?",
    a: "Sí. En vuestro seguimiento tenéis espacio específico para imprescindibles, momentos especiales y canciones o géneros que no queréis escuchar bajo ningún concepto.",
  },
  {
    q: "¿El DJ anima hablando por el micrófono?",
    a: "No. Solo usamos micrófono cuando vosotros o los invitados tenéis que dar un discurso en el banquete. En la fiesta manda la mezcla.",
  },
  {
    q: "¿Qué pasa si falla un aparato o llueve en exterior?",
    a: "Siempre llevamos reproductores, etapa y microfonía de reserva en el vehículo, y pactamos con la finca el plan B interior durante la visita previa.",
  },
  {
    q: "¿Habláis directamente con la wedding planner y la finca?",
    a: "Sí. Nos ocupamos de coordinar horarios de descarga, permisos de sonido y tomas eléctricas para quitaros trabajo técnico.",
  },
  {
    q: "¿Se cobra algo al enviar la solicitud desde la web?",
    a: "No. Los precios son orientativos de muestra y la web no cobra nada en línea. La reserva solo se cierra cuando confirmamos disponibilidad y presupuesto contigo.",
  },
] as const;
