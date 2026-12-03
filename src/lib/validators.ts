import { z } from "zod";
import { PNF, TRAYECTOS } from "./constants";

const texto = (min = 2, max = 180) =>
  z.string().trim().min(min, `Debe tener al menos ${min} caracteres.`).max(max);

const email = z.string().trim().toLowerCase().email("Correo electrónico inválido.");
const telefono = z
  .string()
  .trim()
  .min(7, "Teléfono inválido.")
  .max(25, "Teléfono inválido.")
  .regex(/^[0-9+\-()\s.]+$/, "El teléfono solo admite números y símbolos (+, -, paréntesis).");
const cedula = z
  .string()
  .trim()
  .transform((value) => value.replace(/[^0-9]/g, ""))
  .refine((value) => value.length >= 5 && value.length <= 9, "Cédula inválida (5 a 9 dígitos).");

export const loginSchema = z.object({
  email,
  password: z.string().min(1, "Ingrese su contraseña."),
});

export const registerSchema = z
  .object({
    nombres: texto(2, 80),
    apellidos: texto(2, 80),
    cedula,
    email,
    telefono,
    password: z
      .string()
      .min(8, "La contraseña debe tener al menos 8 caracteres.")
      .max(72, "La contraseña es demasiado larga."),
    confirmarPassword: z.string().optional(),
    pnf: z.enum(PNF).optional().or(z.literal("")),
    trayecto: z.enum(TRAYECTOS).optional().or(z.literal("")),
    seccion: z.string().trim().max(30).optional().or(z.literal("")),
    role: z.enum(["ESTUDIANTE", "PROFESOR"]).optional(),
  })
  .refine(
    (data) => !data.confirmarPassword || data.password === data.confirmarPassword,
    { message: "Las contraseñas no coinciden.", path: ["confirmarPassword"] },
  );

export const actividadSchema = z.object({
  titulo: texto(4, 140),
  tipo: z.enum(["CURSO", "TALLER", "DEPORTE", "CULTURA", "ACREDITABLE", "EMPRENDIMIENTO"]),
  resena: texto(15, 4000),
  cronograma: z.string().trim().max(600).optional().nullable(),
  duracion: texto(3, 120),
  fechaInicio: z.string().trim().min(8, "Indique la fecha de inicio."),
  cuposMaximos: z.coerce.number().int().min(1, "Mínimo 1 cupo.").max(1000),
  telefonoContacto: telefono,
  emailContacto: email,
  datosBancarios: z.string().trim().max(1200).optional().nullable(),
  costo: z.coerce.number().min(0).max(1_000_000),
  profesorId: z.string().trim().optional().nullable(),
  departamentoId: z.string().trim().optional().nullable(),
  imagenUrl: z.string().trim().max(500).optional().nullable(),
  activo: z.union([z.boolean(), z.enum(["true", "false"])]).transform((v) => v === true || v === "true"),
});

export const inscripcionSchema = z.object({
  actividadId: z.string().trim().min(1, "Seleccione una actividad."),
  trayecto: z.string().trim().min(1, "Indique el trayecto."),
  seccion: z.string().trim().min(1, "Indique la sección."),
  carreraPnf: z.string().trim().min(2, "Indique el PNF o carrera."),
  datosExtra: z.record(z.unknown()).optional(),
  referenciaBancaria: z.string().trim().max(60).optional().or(z.literal("")),
  fechaPago: z.string().trim().max(30).optional().or(z.literal("")),
  monto: z.coerce.number().min(0).optional(),
});

export const validarPagoSchema = z.object({
  estado: z.enum(["PENDIENTE", "APROBADO", "RECHAZADO"]),
  observaciones: z.string().trim().max(500).optional().nullable(),
});

export const usuarioUpdateSchema = z.object({
  nombres: z.string().trim().min(2).max(80).optional(),
  apellidos: z.string().trim().min(2).max(80).optional(),
  telefono: z.string().trim().max(25).optional(),
  role: z.enum(["ADMIN", "PROFESOR", "ESTUDIANTE"]).optional(),
  activo: z.boolean().optional(),
  pnf: z.string().trim().max(120).optional().nullable(),
  trayecto: z.string().trim().max(60).optional().nullable(),
  seccion: z.string().trim().max(30).optional().nullable(),
});

export const galeriaSchema = z.object({
  titulo: texto(3, 140),
  categoria: z.enum(["CULTURA", "DEPORTES", "COMUNIDAD", "EVENTOS"]),
  descripcion: z.string().trim().max(500).optional().nullable(),
  imagenUrl: z.string().trim().min(1, "La imagen es obligatoria."),
  destacado: z
    .union([z.boolean(), z.enum(["true", "false"])])
    .transform((v) => v === true || v === "true")
    .optional(),
});

export const noticiaSchema = z.object({
  titulo: texto(5, 160),
  resumen: texto(10, 400),
  contenido: texto(20, 6000),
  imagenUrl: z.string().trim().max(500).optional().nullable(),
  publicada: z
    .union([z.boolean(), z.enum(["true", "false"])])
    .transform((v) => v === true || v === "true")
    .optional(),
});

export const seguimientoSchema = z.object({
  nombres: texto(2, 80),
  apellidos: texto(2, 80),
  cedula,
  anioEgreso: z.coerce.number().int().min(1950).max(new Date().getFullYear() + 1),
  titulo: texto(3, 160),
  empresaActual: z.string().trim().max(160).optional().nullable(),
  cargo: z.string().trim().max(120).optional().nullable(),
  situacionLaboral: z.string().trim().max(80).optional().nullable(),
  telefono,
  email,
  pnf: z.string().trim().max(120).optional().nullable(),
  trayecto: z.string().trim().max(60).optional().nullable(),
  seccion: z.string().trim().max(30).optional().nullable(),
  interesCursos: z.union([z.boolean(), z.enum(["true", "false", "on"])]).optional(),
  interesPostgrado: z.union([z.boolean(), z.enum(["true", "false", "on"])]).optional(),
});

export const emprendimientoSchema = z.object({
  nombre: texto(3, 160),
  rubro: texto(3, 100),
  descripcion: texto(20, 2000),
  responsableNombre: texto(4, 160),
  cedula,
  telefono,
  email,
  comunidad: z.string().trim().max(180).optional().nullable(),
  pnf: z.string().trim().max(120).optional().nullable(),
  trayecto: z.string().trim().max(60).optional().nullable(),
  seccion: z.string().trim().max(30).optional().nullable(),
});

export const proyectoSchema = z.object({
  titulo: texto(6, 180),
  descripcion: texto(20, 2500),
  pnf: z.string().trim().min(3, "Seleccione el PNF."),
  trayecto: z.string().trim().max(60).optional().nullable(),
  seccion: z.string().trim().max(30).optional().nullable(),
  comunidadBeneficiada: texto(5, 200),
  tutorAcademico: texto(4, 160),
  responsables: texto(4, 300),
  telefonoContacto: telefono,
  emailContacto: email,
  fechaInicio: z.string().trim().optional().or(z.literal("")),
});

export const protocoloSchema = z.object({
  evento: texto(5, 180),
  fechaEvento: z.string().trim().min(8, "Indique la fecha del evento."),
  hora: z.string().trim().min(2, "Indique la hora."),
  lugar: texto(3, 180),
  solicitante: texto(4, 160),
  cedula,
  telefono,
  email,
  tipoApoyo: z.string().trim().min(3, "Seleccione el tipo de apoyo."),
  descripcion: texto(20, 2000),
  pnf: z.string().trim().max(120).optional().nullable(),
  trayecto: z.string().trim().max(60).optional().nullable(),
  seccion: z.string().trim().max(30).optional().nullable(),
});

export const periodoSchema = z.object({
  nombre: texto(4, 120),
  inicio: z.string().trim().min(8),
  fin: z.string().trim().min(8),
  activo: z
    .union([z.boolean(), z.enum(["true", "false"])])
    .transform((v) => v === true || v === "true")
    .optional(),
});

export const contactoSchema = z.object({
  nombre: texto(2, 120),
  email,
  asunto: texto(4, 160),
  mensaje: texto(15, 2000),
});

export function zodMessage(error: z.ZodError): string {
  const first = error.issues[0];
  if (!first) return "Datos inválidos.";
  const path = first.path.length ? `${first.path.join(".")}: ` : "";
  return `${path}${first.message}`;
}

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type ActividadInput = z.infer<typeof actividadSchema>;
