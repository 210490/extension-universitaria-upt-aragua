/**
 * Repositorio de dominio.
 * Todas las operaciones pasan por esta capa, de modo que la aplicación
 * funciona igual con PostgreSQL (Prisma) o con el almacén de demostración.
 */
import { db } from "./db";
import { ApiError } from "./api";
import { ESTADISTICAS_BASE, INSTITUCION } from "./constants";
import { generarCodigoPlanilla } from "./utils";
import type {
  Actividad,
  EstadoInscripcion,
  GaleriaItem,
  Inscripcion,
  Noticia,
  PagoComprobante,
  PeriodoAcademico,
  Role,
  SessionUser,
  Stats,
  User,
} from "@/types";

/* eslint-disable @typescript-eslint/no-explicit-any */
const dbx = db as any;

function iso(value: any): string {
  if (!value) return "";
  if (typeof value === "string") return value;
  try {
    return new Date(value).toISOString();
  } catch {
    return "";
  }
}

function numero(value: any): number {
  if (value === null || value === undefined) return 0;
  return Number(value);
}

export function mapUser(row: any): User {
  return {
    id: row.id,
    nombres: row.nombres,
    apellidos: row.apellidos,
    cedula: row.cedula,
    email: row.email,
    telefono: row.telefono,
    role: row.role,
    pnf: row.pnf ?? null,
    trayecto: row.trayecto ?? null,
    seccion: row.seccion ?? null,
    activo: Boolean(row.activo),
    createdAt: iso(row.createdAt),
  };
}

function mapPago(row: any): PagoComprobante {
  return {
    id: row.id,
    inscripcionId: row.inscripcionId,
    referenciaBancaria: row.referenciaBancaria,
    fechaPago: iso(row.fechaPago),
    monto: row.monto === null || row.monto === undefined ? null : numero(row.monto),
    archivoUrl: row.archivoUrl,
    verificadoPorAdmin: Boolean(row.verificadoPorAdmin),
    verificadoPorId: row.verificadoPorId ?? null,
    fechaVerificacion: row.fechaVerificacion ? iso(row.fechaVerificacion) : null,
    observaciones: row.observaciones ?? null,
    createdAt: iso(row.createdAt),
  };
}

function mapActividad(row: any): Actividad {
  return {
    id: row.id,
    titulo: row.titulo,
    tipo: row.tipo,
    resena: row.resena,
    cronograma: row.cronograma ?? null,
    duracion: row.duracion,
    fechaInicio: iso(row.fechaInicio),
    cuposMaximos: Number(row.cuposMaximos ?? 0),
    telefonoContacto: row.telefonoContacto,
    emailContacto: row.emailContacto,
    datosBancarios: row.datosBancarios ?? null,
    costo: numero(row.costo),
    profesorId: row.profesorId ?? null,
    departamentoId: row.departamentoId ?? null,
    imagenUrl: row.imagenUrl ?? null,
    activo: Boolean(row.activo),
    createdAt: iso(row.createdAt),
    profesor: row.profesor ?? null,
    departamento: row.departamento ?? null,
    inscritos: row.inscritos ?? 0,
  };
}

export function mapGaleria(row: any): GaleriaItem {
  return {
    id: row.id,
    titulo: row.titulo,
    categoria: row.categoria,
    descripcion: row.descripcion ?? null,
    imagenUrl: row.imagenUrl,
    destacado: Boolean(row.destacado),
    fechaPublicacion: iso(row.fechaPublicacion),
  };
}

export function mapNoticia(row: any): Noticia {
  return {
    id: row.id,
    titulo: row.titulo,
    resumen: row.resumen,
    contenido: row.contenido,
    imagenUrl: row.imagenUrl ?? null,
    publicada: Boolean(row.publicada),
    createdAt: iso(row.createdAt),
  };
}

/* ------------------------------------------------------------------ */
/*  ACTIVIDADES / OFERTA ACADÉMICA                                     */
/* ------------------------------------------------------------------ */

async function hidratarActividad(row: any): Promise<Actividad> {
  const [profesor, departamento, inscritos] = await Promise.all([
    row.profesorId
      ? dbx.user.findUnique({ where: { id: row.profesorId } })
      : Promise.resolve(null),
    row.departamentoId
      ? dbx.departamento.findUnique({ where: { id: row.departamentoId } })
      : Promise.resolve(null),
    dbx.inscripcion.count({ where: { actividadId: row.id } }),
  ]);

  return mapActividad({
    ...row,
    profesor: profesor
      ? {
          id: profesor.id,
          nombres: profesor.nombres,
          apellidos: profesor.apellidos,
          email: profesor.email,
        }
      : null,
    departamento: departamento ?? null,
    inscritos,
  });
}

export async function listActividades(opts: {
  tipo?: string;
  activo?: boolean;
  profesorId?: string;
  q?: string;
  departamentoId?: string;
  limite?: number;
} = {}): Promise<Actividad[]> {
  const where: Record<string, unknown> = {};
  if (opts.tipo) where.tipo = opts.tipo;
  if (opts.activo !== undefined) where.activo = opts.activo;
  if (opts.profesorId) where.profesorId = opts.profesorId;
  if (opts.departamentoId) where.departamentoId = opts.departamentoId;
  if (opts.q) {
    where.OR = [
      { titulo: { contains: opts.q, mode: "insensitive" } },
      { resena: { contains: opts.q, mode: "insensitive" } },
    ];
  }
  const rows = await dbx.actividadOferta.findMany({
    where,
    orderBy: [{ activo: "desc" }, { fechaInicio: "asc" }],
    take: opts.limite,
  });
  return Promise.all(rows.map((row: any) => hidratarActividad(row)));
}

export async function getActividad(id: string): Promise<Actividad | null> {
  const row = await dbx.actividadOferta.findUnique({ where: { id } });
  return row ? hidratarActividad(row) : null;
}

export async function crearActividad(input: Record<string, any>): Promise<Actividad> {
  const row = await dbx.actividadOferta.create({
    data: {
      titulo: input.titulo,
      tipo: input.tipo,
      resena: input.resena,
      cronograma: input.cronograma || null,
      duracion: input.duracion,
      fechaInicio: new Date(input.fechaInicio),
      cuposMaximos: Number(input.cuposMaximos),
      telefonoContacto: input.telefonoContacto,
      emailContacto: input.emailContacto,
      datosBancarios: input.datosBancarios || null,
      costo: Number(input.costo ?? 0),
      profesorId: input.profesorId || null,
      departamentoId: input.departamentoId || null,
      imagenUrl: input.imagenUrl || null,
      activo: Boolean(input.activo),
    },
  });
  return hidratarActividad(row);
}

export async function actualizarActividad(
  id: string,
  input: Record<string, any>,
): Promise<Actividad> {
  const existente = await dbx.actividadOferta.findUnique({ where: { id } });
  if (!existente) throw new ApiError("La actividad no existe.", 404);

  const data: Record<string, any> = {};
  if (input.titulo !== undefined) data.titulo = input.titulo;
  if (input.tipo !== undefined) data.tipo = input.tipo;
  if (input.resena !== undefined) data.resena = input.resena;
  if (input.cronograma !== undefined) data.cronograma = input.cronograma || null;
  if (input.duracion !== undefined) data.duracion = input.duracion;
  if (input.fechaInicio !== undefined) data.fechaInicio = new Date(input.fechaInicio);
  if (input.cuposMaximos !== undefined) data.cuposMaximos = Number(input.cuposMaximos);
  if (input.telefonoContacto !== undefined) data.telefonoContacto = input.telefonoContacto;
  if (input.emailContacto !== undefined) data.emailContacto = input.emailContacto;
  if (input.datosBancarios !== undefined) data.datosBancarios = input.datosBancarios || null;
  if (input.costo !== undefined) data.costo = Number(input.costo);
  if (input.profesorId !== undefined)
    data.profesorId = input.profesorId ? input.profesorId : null;
  if (input.departamentoId !== undefined)
    data.departamentoId = input.departamentoId ? input.departamentoId : null;
  if (input.imagenUrl !== undefined) data.imagenUrl = input.imagenUrl || null;
  if (input.activo !== undefined) data.activo = Boolean(input.activo);

  const row = await dbx.actividadOferta.update({ where: { id }, data });
  return hidratarActividad(row);
}

export async function eliminarActividad(id: string): Promise<void> {
  const inscripciones = await dbx.inscripcion.findMany({ where: { actividadId: id } });
  const ids = inscripciones.map((i: any) => i.id);
  if (ids.length) {
    await dbx.pagoComprobante.deleteMany({ where: { inscripcionId: { in: ids } } });
    await dbx.inscripcion.deleteMany({ where: { actividadId: id } });
  }
  await dbx.actividadOferta.delete({ where: { id } });
}

/* ------------------------------------------------------------------ */
/*  INSCRIPCIONES Y PAGOS                                              */
/* ------------------------------------------------------------------ */

async function hidratarInscripcion(row: any): Promise<Inscripcion> {
  const [user, actividad, pago] = await Promise.all([
    dbx.user.findUnique({ where: { id: row.userId } }),
    dbx.actividadOferta.findUnique({ where: { id: row.actividadId } }),
    dbx.pagoComprobante.findUnique({ where: { inscripcionId: row.id } }),
  ]);

  return {
    id: row.id,
    userId: row.userId,
    actividadId: row.actividadId,
    trayecto: row.trayecto,
    seccion: row.seccion,
    carreraPnf: row.carreraPnf,
    datosExtraJson: row.datosExtraJson ?? null,
    asistenciaJson: row.asistenciaJson ?? null,
    estado: row.estado,
    codigoPlanilla: row.codigoPlanilla,
    observaciones: row.observaciones ?? null,
    createdAt: iso(row.createdAt),
    user: user ? mapUser(user) : undefined,
    actividad: actividad ? await hidratarActividad(actividad) : undefined,
    pago: pago ? mapPago(pago) : null,
  };
}

export async function listInscripciones(opts: {
  userId?: string;
  actividadId?: string;
  estado?: EstadoInscripcion;
  profesorId?: string;
  soloPagosPendientes?: boolean;
  limite?: number;
} = {}): Promise<Inscripcion[]> {
  const where: Record<string, any> = {};
  if (opts.userId) where.userId = opts.userId;
  if (opts.actividadId) where.actividadId = opts.actividadId;
  if (opts.estado) where.estado = opts.estado;

  if (opts.profesorId) {
    const actividades = await dbx.actividadOferta.findMany({
      where: { profesorId: opts.profesorId },
    });
    where.actividadId = { in: actividades.map((a: any) => a.id) };
  }

  const rows = await dbx.inscripcion.findMany({
    where,
    orderBy: { createdAt: "desc" },
    take: opts.limite,
  });

  const hidratadas = await Promise.all(rows.map((row: any) => hidratarInscripcion(row)));
  if (opts.soloPagosPendientes) {
    return hidratadas.filter((i) => i.pago && !i.pago.verificadoPorAdmin);
  }
  return hidratadas;
}

export async function getInscripcion(id: string): Promise<Inscripcion | null> {
  const row = await dbx.inscripcion.findUnique({ where: { id } });
  return row ? hidratarInscripcion(row) : null;
}

export async function getInscripcionPorCodigo(codigo: string): Promise<Inscripcion | null> {
  const row = await dbx.inscripcion.findUnique({ where: { codigoPlanilla: codigo } });
  return row ? hidratarInscripcion(row) : null;
}

async function generarCodigoUnico(): Promise<string> {
  for (let intento = 0; intento < 8; intento += 1) {
    const codigo = generarCodigoPlanilla("UPT");
    const existente = await dbx.inscripcion.findUnique({ where: { codigoPlanilla: codigo } });
    if (!existente) return codigo;
  }
  return `UPT-${Date.now()}`;
}

export async function crearInscripcion(input: {
  userId: string;
  actividadId: string;
  trayecto: string;
  seccion: string;
  carreraPnf: string;
  datosExtra?: Record<string, unknown>;
  pago?: {
    referenciaBancaria: string;
    fechaPago: string;
    monto?: number;
    archivoUrl: string;
  } | null;
}): Promise<Inscripcion> {
  const actividad = await dbx.actividadOferta.findUnique({
    where: { id: input.actividadId },
  });
  if (!actividad) throw new ApiError("La actividad seleccionada no existe.", 404);
  if (!actividad.activo) throw new ApiError("La actividad no se encuentra disponible.", 409);

  const duplicada = await dbx.inscripcion.findFirst({
    where: { userId: input.userId, actividadId: input.actividadId },
  });
  if (duplicada) {
    throw new ApiError("Ya posee una inscripción registrada en esta actividad.", 409);
  }

  const inscritos = await dbx.inscripcion.count({
    where: { actividadId: input.actividadId, estado: { not: "RECHAZADO" } },
  });
  if (inscritos >= Number(actividad.cuposMaximos)) {
    throw new ApiError("Los cupos de esta actividad están agotados.", 409);
  }

  const codigoPlanilla = await generarCodigoUnico();
  const row = await dbx.inscripcion.create({
    data: {
      userId: input.userId,
      actividadId: input.actividadId,
      trayecto: input.trayecto,
      seccion: input.seccion,
      carreraPnf: input.carreraPnf,
      datosExtraJson: input.datosExtra ?? {},
      asistenciaJson: {},
      estado: "PENDIENTE",
      codigoPlanilla,
    },
  });

  if (input.pago && input.pago.archivoUrl) {
    await dbx.pagoComprobante.create({
      data: {
        inscripcionId: row.id,
        referenciaBancaria: input.pago.referenciaBancaria || "SIN-REFERENCIA",
        fechaPago: new Date(input.pago.fechaPago || Date.now()),
        monto: Number(input.pago.monto ?? actividad.costo ?? 0),
        archivoUrl: input.pago.archivoUrl,
        verificadoPorAdmin: false,
      },
    });
  }

  return (await hidratarInscripcion(row)) as Inscripcion;
}

export async function guardarComprobante(
  inscripcionId: string,
  input: { referenciaBancaria: string; fechaPago: string; monto?: number; archivoUrl: string },
): Promise<Inscripcion> {
  const inscripcion = await dbx.inscripcion.findUnique({ where: { id: inscripcionId } });
  if (!inscripcion) throw new ApiError("La inscripción no existe.", 404);

  await dbx.pagoComprobante.upsert({
    where: { inscripcionId },
    create: {
      inscripcionId,
      referenciaBancaria: input.referenciaBancaria || "SIN-REFERENCIA",
      fechaPago: new Date(input.fechaPago || Date.now()),
      monto: Number(input.monto ?? 0),
      archivoUrl: input.archivoUrl,
      verificadoPorAdmin: false,
    },
    update: {
      referenciaBancaria: input.referenciaBancaria || "SIN-REFERENCIA",
      fechaPago: new Date(input.fechaPago || Date.now()),
      monto: Number(input.monto ?? 0),
      archivoUrl: input.archivoUrl,
      verificadoPorAdmin: false,
      verificadoPorId: null,
      fechaVerificacion: null,
      observaciones: null,
    },
  });

  await dbx.inscripcion.update({
    where: { id: inscripcionId },
    data: { estado: "PENDIENTE" },
  });

  return (await hidratarInscripcion(inscripcion)) as Inscripcion;
}

export async function validarPago(
  inscripcionId: string,
  input: { estado: EstadoInscripcion; observaciones?: string | null; adminId: string },
): Promise<Inscripcion> {
  const inscripcion = await dbx.inscripcion.findUnique({ where: { id: inscripcionId } });
  if (!inscripcion) throw new ApiError("La inscripción no existe.", 404);

  const aprobado = input.estado === "APROBADO";
  const pago = await dbx.pagoComprobante.findUnique({ where: { inscripcionId } });

  if (pago) {
    await dbx.pagoComprobante.update({
      where: { inscripcionId },
      data: {
        verificadoPorAdmin: aprobado,
        verificadoPorId: aprobado ? input.adminId : null,
        fechaVerificacion: aprobado ? new Date() : null,
        observaciones: input.observaciones || null,
      },
    });
  }

  await dbx.inscripcion.update({
    where: { id: inscripcionId },
    data: {
      estado: input.estado,
      observaciones: input.observaciones || null,
    },
  });

  const actualizada = await dbx.inscripcion.findUnique({ where: { id: inscripcionId } });
  return (await hidratarInscripcion(actualizada ?? inscripcion)) as Inscripcion;
}

export async function actualizarAsistencia(
  inscripcionId: string,
  fecha: string,
  valor: "PRESENTE" | "AUSENTE" | "JUSTIFICADO" | null,
): Promise<Inscripcion> {
  const row = await dbx.inscripcion.findUnique({ where: { id: inscripcionId } });
  if (!row) throw new ApiError("La inscripción no existe.", 404);

  const asistencia = { ...(row.asistenciaJson ?? {}) } as Record<string, unknown>;
  if (valor) asistencia[fecha] = valor;
  else delete asistencia[fecha];

  const actualizada = await dbx.inscripcion.update({
    where: { id: inscripcionId },
    data: { asistenciaJson: asistencia },
  });
  return (await hidratarInscripcion(actualizada)) as Inscripcion;
}

export async function eliminarInscripcion(id: string): Promise<void> {
  await dbx.pagoComprobante.deleteMany({ where: { inscripcionId: id } });
  await dbx.inscripcion.delete({ where: { id } });
}

export async function contarInscritos(actividadId: string): Promise<number> {
  return dbx.inscripcion.count({
    where: { actividadId, estado: { not: "RECHAZADO" } },
  });
}

/* ------------------------------------------------------------------ */
/*  USUARIOS Y AUTENTICACIÓN                                           */
/* ------------------------------------------------------------------ */

export async function getUsuarioPorEmail(email: string) {
  return dbx.user.findUnique({ where: { email: email.trim().toLowerCase() } });
}

export async function getUsuarioPorId(id: string) {
  return dbx.user.findUnique({ where: { id } });
}

export async function crearUsuario(data: {
  nombres: string;
  apellidos: string;
  cedula: string;
  email: string;
  telefono: string;
  password: string;
  role?: Role;
  pnf?: string | null;
  trayecto?: string | null;
  seccion?: string | null;
}) {
  return dbx.user.create({
    data: {
      nombres: data.nombres,
      apellidos: data.apellidos,
      cedula: data.cedula,
      email: data.email,
      telefono: data.telefono,
      password: data.password,
      role: data.role ?? "ESTUDIANTE",
      pnf: data.pnf || null,
      trayecto: data.trayecto || null,
      seccion: data.seccion || null,
    },
  });
}

export async function listUsuarios(opts: { role?: Role; q?: string } = {}): Promise<User[]> {
  const where: Record<string, any> = {};
  if (opts.role) where.role = opts.role;
  if (opts.q) {
    where.OR = [
      { nombres: { contains: opts.q, mode: "insensitive" } },
      { apellidos: { contains: opts.q, mode: "insensitive" } },
      { cedula: { contains: opts.q } },
      { email: { contains: opts.q, mode: "insensitive" } },
    ];
  }
  const rows = await dbx.user.findMany({ where, orderBy: { createdAt: "desc" } });
  return rows.map(mapUser);
}

export async function listProfesores(): Promise<User[]> {
  return listUsuarios({ role: "PROFESOR" });
}

export async function actualizarUsuario(id: string, data: Record<string, any>): Promise<User> {
  const row = await dbx.user.update({
    where: { id },
    data: {
      ...(data.nombres !== undefined ? { nombres: data.nombres } : {}),
      ...(data.apellidos !== undefined ? { apellidos: data.apellidos } : {}),
      ...(data.telefono !== undefined ? { telefono: data.telefono } : {}),
      ...(data.role !== undefined ? { role: data.role } : {}),
      ...(data.activo !== undefined ? { activo: Boolean(data.activo) } : {}),
      ...(data.pnf !== undefined ? { pnf: data.pnf || null } : {}),
      ...(data.trayecto !== undefined ? { trayecto: data.trayecto || null } : {}),
      ...(data.seccion !== undefined ? { seccion: data.seccion || null } : {}),
    },
  });
  return mapUser(row);
}

export async function eliminarUsuario(id: string): Promise<void> {
  const inscripciones = await dbx.inscripcion.findMany({ where: { userId: id } });
  const ids = inscripciones.map((i: any) => i.id);
  if (ids.length) {
    await dbx.pagoComprobante.deleteMany({ where: { inscripcionId: { in: ids } } });
    await dbx.inscripcion.deleteMany({ where: { userId: id } });
  }
  const seguimiento = await dbx.seguimientoGraduado.findUnique({ where: { userId: id } });
  if (seguimiento) {
    await dbx.seguimientoGraduado.update({
      where: { userId: id },
      data: { userId: null },
    });
  }
  await dbx.emprendimiento.updateMany({ where: { userId: id }, data: { userId: null } });
  await dbx.proyectoComunitario.updateMany({ where: { userId: id }, data: { userId: null } });
  await dbx.actividadOferta.updateMany({ where: { profesorId: id }, data: { profesorId: null } });
  await dbx.user.delete({ where: { id } });
}

/* ------------------------------------------------------------------ */
/*  GALERÍA, NOTICIAS Y PROGRAMAS                                      */
/* ------------------------------------------------------------------ */

export async function listGaleria(categoria?: string): Promise<GaleriaItem[]> {
  const where = categoria ? { categoria } : {};
  const rows = await dbx.galeriaItem.findMany({
    where,
    orderBy: [{ destacado: "desc" }, { fechaPublicacion: "desc" }],
  });
  return rows.map(mapGaleria);
}

export async function crearGaleriaItem(data: Record<string, any>): Promise<GaleriaItem> {
  const row = await dbx.galeriaItem.create({
    data: {
      titulo: data.titulo,
      categoria: data.categoria,
      descripcion: data.descripcion || null,
      imagenUrl: data.imagenUrl,
      destacado: Boolean(data.destacado),
      fechaPublicacion: new Date(),
    },
  });
  return mapGaleria(row);
}

export async function eliminarGaleriaItem(id: string): Promise<void> {
  await dbx.galeriaItem.delete({ where: { id } });
}

export async function getNoticia(id: string): Promise<Noticia | null> {
  const row = await dbx.noticia.findUnique({ where: { id } });
  return row ? mapNoticia(row) : null;
}

export async function listNoticias(soloPublicadas = true): Promise<Noticia[]> {
  const where = soloPublicadas ? { publicada: true } : {};
  const rows = await dbx.noticia.findMany({ where, orderBy: { createdAt: "desc" } });
  return rows.map(mapNoticia);
}

export async function crearNoticia(data: Record<string, any>): Promise<Noticia> {
  const row = await dbx.noticia.create({
    data: {
      titulo: data.titulo,
      resumen: data.resumen,
      contenido: data.contenido,
      imagenUrl: data.imagenUrl || null,
      publicada: data.publicada ?? true,
      autorId: data.autorId ?? null,
    },
  });
  return mapNoticia(row);
}

export async function eliminarNoticia(id: string): Promise<void> {
  await dbx.noticia.delete({ where: { id } });
}

export async function crearEmprendimiento(data: Record<string, any>) {
  return dbx.emprendimiento.create({
    data: {
      nombre: data.nombre,
      rubro: data.rubro,
      descripcion: data.descripcion,
      responsableNombre: data.responsableNombre,
      cedula: data.cedula,
      telefono: data.telefono,
      email: data.email,
      comunidad: data.comunidad || null,
      pnf: data.pnf || null,
      trayecto: data.trayecto || null,
      seccion: data.seccion || null,
      estado: "EN_REVISION",
      userId: data.userId ?? null,
    },
  });
}

export async function listEmprendimientos() {
  const rows = await dbx.emprendimiento.findMany({ orderBy: { createdAt: "desc" } });
  return rows.map((row: any) => ({ ...row, createdAt: iso(row.createdAt) }));
}

export async function crearProyecto(data: Record<string, any>) {
  return dbx.proyectoComunitario.create({
    data: {
      titulo: data.titulo,
      descripcion: data.descripcion,
      pnf: data.pnf,
      trayecto: data.trayecto || null,
      seccion: data.seccion || null,
      comunidadBeneficiada: data.comunidadBeneficiada,
      tutorAcademico: data.tutorAcademico,
      responsables: data.responsables,
      telefonoContacto: data.telefonoContacto,
      emailContacto: data.emailContacto,
      fechaInicio: data.fechaInicio ? new Date(data.fechaInicio) : null,
      estado: "EN_EJECUCION",
      userId: data.userId ?? null,
    },
  });
}

export async function listProyectos() {
  const rows = await dbx.proyectoComunitario.findMany({ orderBy: { createdAt: "desc" } });
  return rows.map((row: any) => ({
    ...row,
    fechaInicio: row.fechaInicio ? iso(row.fechaInicio) : null,
    createdAt: iso(row.createdAt),
  }));
}

export async function crearSolicitudProtocolo(data: Record<string, any>) {
  return dbx.solicitudProtocolo.create({
    data: {
      evento: data.evento,
      fechaEvento: new Date(data.fechaEvento),
      hora: data.hora,
      lugar: data.lugar,
      solicitante: data.solicitante,
      cedula: data.cedula,
      telefono: data.telefono,
      email: data.email,
      tipoApoyo: data.tipoApoyo,
      descripcion: data.descripcion,
      pnf: data.pnf || null,
      trayecto: data.trayecto || null,
      seccion: data.seccion || null,
      estado: "RECIBIDA",
    },
  });
}

export async function listProtocolo() {
  const rows = await dbx.solicitudProtocolo.findMany({ orderBy: { createdAt: "desc" } });
  return rows.map((row: any) => ({
    ...row,
    fechaEvento: iso(row.fechaEvento),
    createdAt: iso(row.createdAt),
  }));
}

export async function crearSeguimiento(data: Record<string, any>, userId?: string | null) {
  const payload = {
    nombres: data.nombres,
    apellidos: data.apellidos,
    cedula: data.cedula,
    anioEgreso: Number(data.anioEgreso),
    titulo: data.titulo,
    empresaActual: data.empresaActual || null,
    cargo: data.cargo || null,
    situacionLaboral: data.situacionLaboral || null,
    telefono: data.telefono,
    email: data.email,
    pnf: data.pnf || null,
    trayecto: data.trayecto || null,
    seccion: data.seccion || null,
    interesCursos: Boolean(data.interesCursos),
    interesPostgrado: Boolean(data.interesPostgrado),
  };

  const existente = userId
    ? await dbx.seguimientoGraduado.findUnique({ where: { userId } })
    : null;

  if (existente) {
    return dbx.seguimientoGraduado.update({
      where: { userId },
      data: { ...payload, userId },
    });
  }

  return dbx.seguimientoGraduado.create({
    data: { ...payload, userId: userId ?? null },
  });
}

export async function listSeguimiento() {
  const rows = await dbx.seguimientoGraduado.findMany({ orderBy: { createdAt: "desc" } });
  return rows.map((row: any) => ({ ...row, createdAt: iso(row.createdAt) }));
}

export async function actualizarEstadoRegistro(
  modelo: "emprendimiento" | "proyectoComunitario" | "solicitudProtocolo",
  id: string,
  estado: string,
) {
  return dbx[modelo].update({ where: { id }, data: { estado } });
}

export async function listPeriodos(): Promise<PeriodoAcademico[]> {
  const rows = await dbx.periodoAcademico.findMany({ orderBy: { inicio: "desc" } });
  return rows.map((row: any) => ({
    id: row.id,
    nombre: row.nombre,
    inicio: iso(row.inicio),
    fin: iso(row.fin),
    activo: Boolean(row.activo),
  }));
}

export async function crearPeriodo(data: Record<string, any>): Promise<PeriodoAcademico> {
  if (data.activo) {
    await dbx.periodoAcademico.updateMany({ data: { activo: false } });
  }
  const row = await dbx.periodoAcademico.create({
    data: {
      nombre: data.nombre,
      inicio: new Date(data.inicio),
      fin: new Date(data.fin),
      activo: Boolean(data.activo),
    },
  });
  return {
    id: row.id,
    nombre: row.nombre,
    inicio: iso(row.inicio),
    fin: iso(row.fin),
    activo: Boolean(row.activo),
  };
}

export async function activarPeriodo(id: string): Promise<void> {
  await dbx.periodoAcademico.updateMany({ data: { activo: false } });
  await dbx.periodoAcademico.update({ where: { id }, data: { activo: true } });
}

export async function eliminarPeriodo(id: string): Promise<void> {
  await dbx.periodoAcademico.delete({ where: { id } });
}

/* ------------------------------------------------------------------ */
/*  ESTADÍSTICAS Y REPORTES                                           */
/* ------------------------------------------------------------------ */

export async function getStats(): Promise<Stats> {
  const [
    actividadesActivas,
    inscripcionesTotales,
    inscripcionesAprobadas,
    pendientesValidacion,
    usuariosRegistrados,
    cursosActivos,
    deportesActivos,
    culturaActivos,
    acreditablesActivos,
    emprendimientos,
    proyectos,
    graduados,
    galeria,
  ] = await Promise.all([
    dbx.actividadOferta.count({ where: { activo: true } }),
    dbx.inscripcion.count(),
    dbx.inscripcion.count({ where: { estado: "APROBADO" } }),
    dbx.inscripcion.count({ where: { estado: "PENDIENTE" } }),
    dbx.user.count({ where: { role: { not: "ADMIN" } } }),
    dbx.actividadOferta.count({ where: { tipo: "CURSO", activo: true } }),
    dbx.actividadOferta.count({ where: { tipo: "DEPORTE", activo: true } }),
    dbx.actividadOferta.count({ where: { tipo: "CULTURA", activo: true } }),
    dbx.actividadOferta.count({ where: { tipo: "ACREDITABLE", activo: true } }),
    dbx.emprendimiento.count(),
    dbx.proyectoComunitario.count(),
    dbx.seguimientoGraduado.count(),
    dbx.galeriaItem.count(),
  ]);

  return {
    actividadesActivas,
    inscripcionesTotales,
    inscripcionesAprobadas,
    pendientesValidacion,
    usuariosRegistrados,
    cursosActivos,
    deportesActivos,
    culturaActivos,
    acreditablesActivos,
    emprendimientos,
    proyectos,
    graduados,
    galeria,
  };
}

export async function getEstadisticasPublicas() {
  const stats = await getStats();
  return {
    beneficiarios: ESTADISTICAS_BASE.beneficiarios + stats.inscripcionesTotales,
    actividades: ESTADISTICAS_BASE.actividades + stats.actividadesActivas,
    comunidades: ESTADISTICAS_BASE.comunidades,
    egresados: ESTADISTICAS_BASE.egresados + stats.graduados,
    inscripciones: stats.inscripcionesTotales,
    cursos: stats.cursosActivos,
    deportes: stats.deportesActivos,
    cultura: stats.culturaActivos,
  };
}

export type ReporteRow = {
  codigo: string;
  estudiante: string;
  cedula: string;
  email: string;
  telefono: string;
  pnf: string;
  trayecto: string;
  seccion: string;
  actividad: string;
  tipo: string;
  estado: string;
  fecha: string;
  referencia: string;
  pagoVerificado: string;
};

export async function getReporteInscripciones(): Promise<ReporteRow[]> {
  const inscripciones = await listInscripciones();
  return inscripciones.map((i) => ({
    codigo: i.codigoPlanilla,
    estudiante: `${i.user?.nombres ?? ""} ${i.user?.apellidos ?? ""}`.trim(),
    cedula: i.user?.cedula ?? "",
    email: i.user?.email ?? "",
    telefono: i.user?.telefono ?? "",
    pnf: i.carreraPnf,
    trayecto: i.trayecto,
    seccion: i.seccion,
    actividad: i.actividad?.titulo ?? "",
    tipo: i.actividad?.tipo ?? "",
    estado: i.estado,
    fecha: iso(i.createdAt),
    referencia: i.pago?.referenciaBancaria ?? "",
    pagoVerificado: i.pago ? (i.pago.verificadoPorAdmin ? "SÍ" : "NO") : "SIN COMPROBANTE",
  }));
}

export function construirSesion(user: any): SessionUser {
  return {
    id: user.id,
    email: user.email,
    nombres: user.nombres,
    apellidos: user.apellidos,
    cedula: user.cedula,
    role: user.role,
    pnf: user.pnf ?? null,
    trayecto: user.trayecto ?? null,
    seccion: user.seccion ?? null,
    telefono: user.telefono ?? null,
  };
}

export const DATOS_VALIDACION = {
  institucion: INSTITUCION.nombreCompleto,
  departamento: INSTITUCION.departamento,
};
