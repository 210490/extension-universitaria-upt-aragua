/**
 * Constantes institucionales y catálogos del sistema.
 * UPT Aragua "Federico Brito Figueroa" — Extensión Universitaria y Vinculación Social.
 */

export const INSTITUCION = {
  nombre: "Universidad Politécnica Territorial de Aragua",
  nombreCompleto:
    'Universidad Politécnica Territorial de Aragua "Federico Brito Figueroa"',
  siglas: "UPT Aragua FBF",
  departamento: "Extensión Universitaria y Vinculación Social",
  direccion:
    "Av. Bolívar, Sector La Democracia, Maracay, Estado Aragua, Venezuela",
  telefono: "+58 (243) 000-0000",
  email: "vinculacionsociointegral@gmail.com",
  rif: "RIF G-20012345-6",
  sitio: "https://www.uptaragua.edu.ve",
  horario: "Lunes a viernes · 8:00 a.m. a 4:00 p.m.",
  redes: {
    instagram: "https://instagram.com/uptaragua",
    facebook: "https://facebook.com/uptaragua",
    x: "https://x.com/uptaragua",
    youtube: "https://youtube.com/@uptaragua",
    telegram: "https://t.me/UPTAraguaExtension",
  },
  telegramMensaje:
    "Hola, necesito información sobre los procesos de Extensión Universitaria y Vinculación Social de la UPT Aragua FBF.",
} as const;

export const TELEGRAM_URL = `https://t.me/UPTAraguaExtension?text=${encodeURIComponent(
  INSTITUCION.telegramMensaje,
)}`;

export const PNF = [
  "PNF en Informática",
  "PNF en Administración",
  "PNF en Contaduría Pública",
  "PNF en Agroalimentaria",
  "PNF en Mecánica",
  "PNF en Electricidad",
  "PNF en Electrónica",
  "PNF en Mantenimiento",
  "PNF en Turismo",
  "PNF en Construcción Civil",
  "PNF en Higiene y Seguridad Laboral",
  "PNF en Procesos Químicos",
  "Comunidad / Externo",
] as const;

export const TRAYECTOS = [
  "Trayecto I",
  "Trayecto II",
  "Trayecto III",
  "Trayecto IV",
  "Comunidad / Externo",
] as const;

export const SECCIONES = ["1", "2", "3", "4", "5", "6", "Comunidad"] as const;

export const TIPOS_ACTIVIDAD = [
  { value: "CULTURA", label: "Cultura" },
  { value: "DEPORTE", label: "Deporte" },
  { value: "ACREDITABLE", label: "Unidad Acreditable" },
  { value: "CURSO", label: "Curso de Extensión" },
  { value: "TALLER", label: "Taller" },
  { value: "EMPRENDIMIENTO", label: "Emprendimiento" },
] as const;

export const ESTADOS_INSCRIPCION = [
  { value: "PENDIENTE", label: "Pendiente" },
  { value: "APROBADO", label: "Aprobado" },
  { value: "RECHAZADO", label: "Rechazado" },
] as const;

export const CATEGORIAS_GALERIA = [
  { value: "CULTURA", label: "Cultura" },
  { value: "DEPORTES", label: "Deportes" },
  { value: "COMUNIDAD", label: "Comunidad" },
  { value: "EVENTOS", label: "Eventos" },
] as const;

export type ProcesoSlug =
  | "cultura"
  | "deportes"
  | "acreditables"
  | "cursos"
  | "emprendimiento"
  | "proyectos"
  | "protocolo"
  | "graduados";

export type ProcesoConfig = {
  slug: ProcesoSlug;
  nombre: string;
  corto: string;
  descripcion: string;
  icono: string;
  tipoActividad?: "CULTURA" | "DEPORTE" | "ACREDITABLE" | "CURSO" | "TALLER";
  grupo: "Departamentos" | "Programas" | "Atención";
};

export const PROCESOS: ProcesoConfig[] = [
  {
    slug: "cultura",
    nombre: "Departamento de Cultura",
    corto: "Cultura",
    descripcion:
      "Corales, estudiantinas, danza y teatro. Espacios para la expresión artística y la identidad cultural.",
    icono: "music",
    tipoActividad: "CULTURA",
    grupo: "Departamentos",
  },
  {
    slug: "deportes",
    nombre: "Departamento de Deportes",
    corto: "Deportes",
    descripcion:
      "Disciplinas deportivas, selecciones universitarias y actividad física permanente.",
    icono: "trophy",
    tipoActividad: "DEPORTE",
    grupo: "Departamentos",
  },
  {
    slug: "acreditables",
    nombre: "Unidades Acreditables",
    corto: "Acreditables",
    descripcion:
      "Unidades curriculares de actividad física, cultura, ambiente e idiomas con control de cupos.",
    icono: "award",
    tipoActividad: "ACREDITABLE",
    grupo: "Departamentos",
  },
  {
    slug: "cursos",
    nombre: "Cursos de Extensión y Talleres",
    corto: "Cursos y Talleres",
    descripcion:
      "Formación complementaria certificada, con arancel y validación de comprobante de pago.",
    icono: "book",
    tipoActividad: "CURSO",
    grupo: "Programas",
  },
  {
    slug: "emprendimiento",
    nombre: "Emprendimiento Comunitario",
    corto: "Emprendimiento",
    descripcion:
      "Registro de proyectos socio-productivos impulsados por estudiantes y comunidades.",
    icono: "rocket",
    grupo: "Programas",
  },
  {
    slug: "proyectos",
    nombre: "Proyectos Socio-Comunitarios",
    corto: "Proyectos",
    descripcion:
      "Vinculación de los PNF con las comunidades: registro, tutores y seguimiento.",
    icono: "network",
    grupo: "Programas",
  },
  {
    slug: "protocolo",
    nombre: "Protocolo Institucional",
    corto: "Protocolo",
    descripcion:
      "Solicitudes de apoyo protocolar para eventos académicos e institucionales.",
    icono: "flag",
    grupo: "Atención",
  },
  {
    slug: "graduados",
    nombre: "Seguimiento al Graduado",
    corto: "Graduados",
    descripcion:
      "Actualización de datos de egresados y vinculación con la oferta de extensión.",
    icono: "graduation",
    grupo: "Atención",
  },
];

export function getProceso(slug: string): ProcesoConfig | undefined {
  return PROCESOS.find((p) => p.slug === slug);
}

export const CAMPOS_EXTRA: Record<
  string,
  { name: string; label: string; type?: string; options?: string[]; required?: boolean; placeholder?: string }[]
> = {
  CULTURA: [
    {
      name: "experienciaPrevia",
      label: "Experiencia previa",
      type: "select",
      options: ["Ninguna", "Básica", "Intermedia", "Avanzada"],
      required: true,
    },
    {
      name: "instrumento",
      label: "Instrumento que ejecuta / registro vocal",
      placeholder: "Ej.: Cuatro, guitarra, soprano, tenor...",
      required: true,
    },
  ],
  DEPORTE: [
    {
      name: "posicion",
      label: "Posición o categoría",
      placeholder: "Ej.: Portero, ala, defensa...",
    },
    {
      name: "condicionFisica",
      label: "Condición física declarada",
      type: "select",
      options: ["Óptima", "Buena", "Regular"],
      required: true,
    },
    {
      name: "tallaCamisa",
      label: "Talla de camisa",
      type: "select",
      options: ["XS", "S", "M", "L", "XL", "XXL"],
    },
  ],
  ACREDITABLE: [
    {
      name: "unidadAcreditable",
      label: "Unidad acreditable seleccionada",
      type: "text",
      required: true,
      placeholder: "Se completa al elegir la unidad",
    },
  ],
  CURSO: [
    {
      name: "motivacion",
      label: "Motivación para participar",
      type: "textarea",
      placeholder: "Cuéntenos brevemente por qué desea realizar este curso",
    },
  ],
  TALLER: [
    {
      name: "motivacion",
      label: "Motivación para participar",
      type: "textarea",
      placeholder: "Cuéntenos brevemente por qué desea realizar este taller",
    },
  ],
};

export const DEMO_CREDENTIALS = [
  { role: "Administrador", email: "admin@uptaragua.edu.ve", password: "UptAragua2026*" },
  { role: "Profesor", email: "profesor@uptaragua.edu.ve", password: "UptAragua2026*" },
  { role: "Estudiante", email: "estudiante@uptaragua.edu.ve", password: "UptAragua2026*" },
];

export const ESTADISTICAS_BASE = {
  beneficiarios: 12480,
  actividades: 186,
  comunidades: 34,
  egresados: 3120,
};
