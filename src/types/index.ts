export type Role = "ADMIN" | "PROFESOR" | "ESTUDIANTE";

export type TipoActividad =
  | "CURSO"
  | "TALLER"
  | "DEPORTE"
  | "CULTURA"
  | "ACREDITABLE"
  | "EMPRENDIMIENTO";

export type EstadoInscripcion = "PENDIENTE" | "APROBADO" | "RECHAZADO";

export type CategoriaGaleria = "CULTURA" | "DEPORTES" | "COMUNIDAD" | "EVENTOS";

export type EstadoProyecto = "EN_EJECUCION" | "CULMINADO" | "SUSPENDIDO";

export type SessionUser = {
  id: string;
  email: string;
  nombres: string;
  apellidos: string;
  cedula: string;
  role: Role;
  pnf?: string | null;
  trayecto?: string | null;
  seccion?: string | null;
  telefono?: string | null;
};

export type User = SessionUser & {
  telefono: string;
  activo: boolean;
  createdAt: string;
};

export type Departamento = {
  id: string;
  nombre: string;
  slug: string;
  descripcion: string;
  icono?: string | null;
  orden: number;
};

export type Actividad = {
  id: string;
  titulo: string;
  tipo: TipoActividad;
  resena: string;
  cronograma?: string | null;
  duracion: string;
  fechaInicio: string;
  cuposMaximos: number;
  telefonoContacto: string;
  emailContacto: string;
  datosBancarios?: string | null;
  costo: number;
  profesorId?: string | null;
  departamentoId?: string | null;
  imagenUrl?: string | null;
  activo: boolean;
  createdAt: string;
  profesor?: Pick<User, "id" | "nombres" | "apellidos" | "email"> | null;
  departamento?: Departamento | null;
  _count?: { inscripciones: number };
  inscritos?: number;
};

export type PagoComprobante = {
  id: string;
  inscripcionId: string;
  referenciaBancaria: string;
  fechaPago: string;
  monto?: number | null;
  archivoUrl: string;
  verificadoPorAdmin: boolean;
  verificadoPorId?: string | null;
  fechaVerificacion?: string | null;
  observaciones?: string | null;
  createdAt: string;
};

export type Inscripcion = {
  id: string;
  userId: string;
  actividadId: string;
  trayecto: string;
  seccion: string;
  carreraPnf: string;
  datosExtraJson?: Record<string, unknown> | null;
  asistenciaJson?: Record<string, unknown> | null;
  estado: EstadoInscripcion;
  codigoPlanilla: string;
  observaciones?: string | null;
  createdAt: string;
  user?: User;
  actividad?: Actividad;
  pago?: PagoComprobante | null;
};

export type GaleriaItem = {
  id: string;
  titulo: string;
  categoria: CategoriaGaleria;
  descripcion?: string | null;
  imagenUrl: string;
  destacado: boolean;
  fechaPublicacion: string;
};

export type SeguimientoGraduado = {
  id: string;
  userId?: string | null;
  nombres: string;
  apellidos: string;
  cedula: string;
  anioEgreso: number;
  titulo: string;
  empresaActual?: string | null;
  cargo?: string | null;
  situacionLaboral?: string | null;
  telefono: string;
  email: string;
  pnf?: string | null;
  trayecto?: string | null;
  seccion?: string | null;
  interesCursos: boolean;
  interesPostgrado: boolean;
  createdAt: string;
};

export type Emprendimiento = {
  id: string;
  nombre: string;
  rubro: string;
  descripcion: string;
  responsableNombre: string;
  cedula: string;
  telefono: string;
  email: string;
  comunidad?: string | null;
  pnf?: string | null;
  trayecto?: string | null;
  seccion?: string | null;
  estado: string;
  createdAt: string;
};

export type ProyectoComunitario = {
  id: string;
  titulo: string;
  descripcion: string;
  pnf: string;
  trayecto?: string | null;
  seccion?: string | null;
  comunidadBeneficiada: string;
  tutorAcademico: string;
  responsables: string;
  telefonoContacto: string;
  emailContacto: string;
  fechaInicio?: string | null;
  estado: EstadoProyecto;
  createdAt: string;
};

export type SolicitudProtocolo = {
  id: string;
  evento: string;
  fechaEvento: string;
  hora: string;
  lugar: string;
  solicitante: string;
  cedula: string;
  telefono: string;
  email: string;
  tipoApoyo: string;
  descripcion: string;
  pnf?: string | null;
  trayecto?: string | null;
  seccion?: string | null;
  estado: string;
  createdAt: string;
};

export type Noticia = {
  id: string;
  titulo: string;
  resumen: string;
  contenido: string;
  imagenUrl?: string | null;
  publicada: boolean;
  createdAt: string;
};

export type PeriodoAcademico = {
  id: string;
  nombre: string;
  inicio: string;
  fin: string;
  activo: boolean;
};

export type Stats = {
  actividadesActivas: number;
  inscripcionesTotales: number;
  inscripcionesAprobadas: number;
  pendientesValidacion: number;
  usuariosRegistrados: number;
  cursosActivos: number;
  deportesActivos: number;
  culturaActivos: number;
  acreditablesActivos: number;
  emprendimientos: number;
  proyectos: number;
  graduados: number;
  galeria: number;
};

export type ApiResponse<T> = { ok: true; data: T } | { ok: false; error: string };

export type PlanillaData = {
  codigoPlanilla: string;
  estado: EstadoInscripcion;
  fechaEmision: string;
  estudiante: {
    nombres: string;
    apellidos: string;
    cedula: string;
    telefono: string;
    email: string;
  };
  academia: {
    pnf: string;
    trayecto: string;
    seccion: string;
  };
  actividad: {
    titulo: string;
    tipo: string;
    resena: string;
    duracion: string;
    fechaInicio: string;
    profesor: string;
    telefonoContacto: string;
    emailContacto: string;
    costo: number;
    datosBancarios?: string | null;
  };
  datosExtra: Record<string, unknown>;
  pago?: {
    referenciaBancaria: string;
    fechaPago: string;
    monto?: number | null;
    verificado: boolean;
    observaciones?: string | null;
  } | null;
  validacionUrl: string;
};
