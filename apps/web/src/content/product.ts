export const productPromise =
  "DJ para bodas, fiestas privadas y eventos de empresa. Consulta disponibilidad y solicita un presupuesto sin realizar pagos en línea.";
export const productSubtitle =
  "B2B Events: producimos la fiesta de tu boda de principio a fin. DJ, sonido, iluminación escenográfica, saxo en directo y hora loca en un solo equipo.";
/** What a visitor reads first: B2B Events' own offer. */
export const siteHeadline = "La fiesta de tu boda y tu evento, inolvidable.";
export const siteLede =
  "Organizamos la música, el sonido, la iluminación y los momentos en directo de tu boda o evento privado. Cuéntanos la fecha y la finca y preparamos tu propuesta.";
export const demoNotice =
  "B2B Events · tarifas orientativas de ejemplo · sin pagos en línea";
export const repositoryUrl = "https://github.com/AdrianAlonsoDev/quilla";
/** The cover in three answers, in the words of the published conditions. */
export const coverFacts = [
  [
    "DJ y dirección musical",
    "Sesiones diseñadas a medida desde el cóctel y los momentos clave hasta el último tema de madrugada, sin cortes ni improvisaciones.",
  ],
  [
    "Sonido e iluminación escénica",
    "Cabinas artesanales, audio calibrado para fincas y salones, guirnaldas micro-LED y diseño de luz cálida para cada espacio.",
  ],
  [
    "Músicos en vivo y hora loca",
    "Saxofonista, percusión, chispas frías y producción integral coordinados directamente con tu finca y wedding planner.",
  ],
] as const;
/** The cover in three lines, each one something the application really does. */
export const heroPoints = [
  [
    "Cuéntanos tu boda o evento",
    "Fecha, finca, invitados y estilo musical: lo necesario para diseñar la fiesta desde cero.",
  ],
  [
    "Presupuesto claro al instante",
    "Calcula una tarifa orientativa según tu evento y recibe nuestra propuesta cerrada tras confirmar disponibilidad.",
  ],
  [
    "Todo coordinado en tu portal",
    "Revisa tu presupuesto, confirma los detalles técnicos y habla con tu DJ desde el área de clientes.",
  ],
] as const;
/** What the team's home shows on entry, in its order. */
export const deskGlance = [
  "Próximas bodas y eventos confirmados",
  "Solicitudes nuevas por revisar",
  "Presupuestos pendientes de respuesta",
  "Conversaciones directas con novios y clientes",
] as const;
export const productOrigin = "Una fiesta inolvidable empieza antes de encender la pista.";
export const productLimits =
  "B2B Events · Tarifas orientativas de ejemplo. La disponibilidad, el montaje técnico y el presupuesto final se confirman contigo sin cobros en línea.";
export const productScope =
  "Pagos reales, envío de correo, firma electrónica, renovaciones y operación en producción requieren desarrollo adicional.";
/** Three stages explained on the B2B Events service overview. */
export const productCaptures = [
  {
    file: "customer-review.png",
    title: "Define tu fiesta",
    caption:
      "Indica la fecha, la finca, las horas de barra libre, el equipo necesario y tus imprescindibles musicales.",
    alt: "Formulario de solicitud para bodas y eventos de B2B Events",
  },
  {
    file: "team-pending.png",
    title: "Recibe tu propuesta técnica",
    caption:
      "Nuestro equipo revisa acústica, iluminación, desplazamiento y extras en directo para cerrar el presupuesto.",
    alt: "Gestión de solicitudes y presupuestos de B2B Events",
  },
  {
    file: "claim-conversation.png",
    title: "Coordina cada detalle en directo",
    caption:
      "Mantén mensajes, escaleta de canciones y montaje centralizados para llegar al gran día con todo atado.",
    alt: "Conversación entre los novios y el equipo de B2B Events",
  },
] as const;
export const customerJourney = [
  ["Evento", "Fecha, finca, tipo de celebración y horario."],
  ["Tus datos", "Cómo contactar contigo para confirmar disponibilidad."],
  ["Producción", "Sonido, iluminación, cabina y extras musicales."],
  ["Presupuesto", "B2B Events ajusta y envía la propuesta definitiva."],
  ["Confirmación", "Fecha bloqueada de mutuo acuerdo, sin pagos en esta web."],
] as const;
export const teamMenu = [
  [
    "Pendientes",
    "Lo que espera una acción del equipo, lo más antiguo primero.",
  ],
  ["Presupuestos", "Lo que piden los clientes, con su precio y su estado."],
  ["Reservas", "Bodas y eventos aceptados, programados y finalizados."],
  ["Incidencias", "Cambios técnicos o detalles que requieren seguimiento."],
  ["Mensajes", "Conversaciones con clientes y escaletas del evento."],
  ["Clientes", "La ficha de cada pareja o empresa con todo su historial."],
] as const;
export const engineeringClaims = [
  [
    "requests",
    "Una solicitud, aunque pulses dos veces",
    "El mismo envío vuelve al registro que ya existe.",
  ],
  [
    "permissions",
    "Cada cliente ve lo suyo",
    "Los permisos se comprueban en el servidor.",
  ],
  [
    "atomicity",
    "Todo se guarda o nada se guarda",
    "Un fallo intermedio revierte la aceptación completa.",
  ],
  [
    "revisions",
    "Dos ediciones no se pisan",
    "Una revisión antigua no puede sobrescribir la nueva.",
  ],
  [
    "history",
    "Lo aceptado conserva su precio",
    "Cambiar las tarifas deja intacto lo que ya se aceptó.",
  ],
] as const;
export const quickStart = [
  "git clone https://github.com/AdrianAlonsoDev/quilla.git && cd quilla",
  "pnpm install --frozen-lockfile",
  "pnpm db:setup",
  "pnpm dev",
] as const;
