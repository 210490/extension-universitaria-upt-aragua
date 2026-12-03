-- ============================================================
-- Sistema Integral de Extensión Universitaria y Vinculación Social
-- UPT Aragua "Federico Brito Figueroa"
-- Script de importación PostgreSQL: esquema + datos semilla
-- Uso: psql -U postgres -d upt_extension -f database.sql
-- ============================================================

-- CreateEnum
CREATE TYPE "Role" AS ENUM ('ADMIN', 'PROFESOR', 'ESTUDIANTE');

-- CreateEnum
CREATE TYPE "TipoActividad" AS ENUM ('CURSO', 'TALLER', 'DEPORTE', 'CULTURA', 'ACREDITABLE', 'EMPRENDIMIENTO');

-- CreateEnum
CREATE TYPE "EstadoInscripcion" AS ENUM ('PENDIENTE', 'APROBADO', 'RECHAZADO');

-- CreateEnum
CREATE TYPE "CategoriaGaleria" AS ENUM ('CULTURA', 'DEPORTES', 'COMUNIDAD', 'EVENTOS');

-- CreateEnum
CREATE TYPE "EstadoProyecto" AS ENUM ('EN_EJECUCION', 'CULMINADO', 'SUSPENDIDO');

-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "nombres" TEXT NOT NULL,
    "apellidos" TEXT NOT NULL,
    "cedula" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "telefono" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "role" "Role" NOT NULL DEFAULT 'ESTUDIANTE',
    "pnf" TEXT,
    "trayecto" TEXT,
    "seccion" TEXT,
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Departamento" (
    "id" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "descripcion" TEXT NOT NULL,
    "icono" TEXT,
    "orden" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Departamento_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PeriodoAcademico" (
    "id" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "inicio" TIMESTAMP(3) NOT NULL,
    "fin" TIMESTAMP(3) NOT NULL,
    "activo" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PeriodoAcademico_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ActividadOferta" (
    "id" TEXT NOT NULL,
    "titulo" TEXT NOT NULL,
    "tipo" "TipoActividad" NOT NULL,
    "resena" TEXT NOT NULL,
    "cronograma" TEXT,
    "duracion" TEXT NOT NULL,
    "fechaInicio" TIMESTAMP(3) NOT NULL,
    "cuposMaximos" INTEGER NOT NULL DEFAULT 30,
    "telefonoContacto" TEXT NOT NULL,
    "emailContacto" TEXT NOT NULL,
    "datosBancarios" TEXT,
    "costo" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "profesorId" TEXT,
    "departamentoId" TEXT,
    "imagenUrl" TEXT,
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ActividadOferta_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Inscripcion" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "actividadId" TEXT NOT NULL,
    "trayecto" TEXT NOT NULL,
    "seccion" TEXT NOT NULL,
    "carreraPnf" TEXT NOT NULL,
    "datosExtraJson" JSONB,
    "asistenciaJson" JSONB,
    "estado" "EstadoInscripcion" NOT NULL DEFAULT 'PENDIENTE',
    "codigoPlanilla" TEXT NOT NULL,
    "observaciones" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Inscripcion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PagoComprobante" (
    "id" TEXT NOT NULL,
    "inscripcionId" TEXT NOT NULL,
    "referenciaBancaria" TEXT NOT NULL,
    "fechaPago" TIMESTAMP(3) NOT NULL,
    "monto" DECIMAL(12,2),
    "archivoUrl" TEXT NOT NULL,
    "verificadoPorAdmin" BOOLEAN NOT NULL DEFAULT false,
    "verificadoPorId" TEXT,
    "fechaVerificacion" TIMESTAMP(3),
    "observaciones" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PagoComprobante_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "GaleriaItem" (
    "id" TEXT NOT NULL,
    "titulo" TEXT NOT NULL,
    "categoria" "CategoriaGaleria" NOT NULL,
    "descripcion" TEXT,
    "imagenUrl" TEXT NOT NULL,
    "destacado" BOOLEAN NOT NULL DEFAULT false,
    "fechaPublicacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "GaleriaItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SeguimientoGraduado" (
    "id" TEXT NOT NULL,
    "userId" TEXT,
    "nombres" TEXT NOT NULL,
    "apellidos" TEXT NOT NULL,
    "cedula" TEXT NOT NULL,
    "anioEgreso" INTEGER NOT NULL,
    "titulo" TEXT NOT NULL,
    "empresaActual" TEXT,
    "cargo" TEXT,
    "situacionLaboral" TEXT,
    "telefono" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "pnf" TEXT,
    "trayecto" TEXT,
    "seccion" TEXT,
    "interesCursos" BOOLEAN NOT NULL DEFAULT false,
    "interesPostgrado" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SeguimientoGraduado_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Emprendimiento" (
    "id" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "rubro" TEXT NOT NULL,
    "descripcion" TEXT NOT NULL,
    "responsableNombre" TEXT NOT NULL,
    "cedula" TEXT NOT NULL,
    "telefono" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "comunidad" TEXT,
    "pnf" TEXT,
    "trayecto" TEXT,
    "seccion" TEXT,
    "estado" TEXT NOT NULL DEFAULT 'EN_REVISION',
    "userId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Emprendimiento_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProyectoComunitario" (
    "id" TEXT NOT NULL,
    "titulo" TEXT NOT NULL,
    "descripcion" TEXT NOT NULL,
    "pnf" TEXT NOT NULL,
    "trayecto" TEXT,
    "seccion" TEXT,
    "comunidadBeneficiada" TEXT NOT NULL,
    "tutorAcademico" TEXT NOT NULL,
    "responsables" TEXT NOT NULL,
    "telefonoContacto" TEXT NOT NULL,
    "emailContacto" TEXT NOT NULL,
    "fechaInicio" TIMESTAMP(3),
    "estado" "EstadoProyecto" NOT NULL DEFAULT 'EN_EJECUCION',
    "userId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ProyectoComunitario_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SolicitudProtocolo" (
    "id" TEXT NOT NULL,
    "evento" TEXT NOT NULL,
    "fechaEvento" TIMESTAMP(3) NOT NULL,
    "hora" TEXT NOT NULL,
    "lugar" TEXT NOT NULL,
    "solicitante" TEXT NOT NULL,
    "cedula" TEXT NOT NULL,
    "telefono" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "tipoApoyo" TEXT NOT NULL,
    "descripcion" TEXT NOT NULL,
    "pnf" TEXT,
    "trayecto" TEXT,
    "seccion" TEXT,
    "estado" TEXT NOT NULL DEFAULT 'RECIBIDA',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SolicitudProtocolo_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Noticia" (
    "id" TEXT NOT NULL,
    "titulo" TEXT NOT NULL,
    "resumen" TEXT NOT NULL,
    "contenido" TEXT NOT NULL,
    "imagenUrl" TEXT,
    "publicada" BOOLEAN NOT NULL DEFAULT true,
    "autorId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Noticia_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_cedula_key" ON "User"("cedula");

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE INDEX "User_role_idx" ON "User"("role");

-- CreateIndex
CREATE INDEX "User_apellidos_nombres_idx" ON "User"("apellidos", "nombres");

-- CreateIndex
CREATE UNIQUE INDEX "Departamento_slug_key" ON "Departamento"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "PeriodoAcademico_nombre_key" ON "PeriodoAcademico"("nombre");

-- CreateIndex
CREATE INDEX "ActividadOferta_tipo_activo_idx" ON "ActividadOferta"("tipo", "activo");

-- CreateIndex
CREATE INDEX "ActividadOferta_profesorId_idx" ON "ActividadOferta"("profesorId");

-- CreateIndex
CREATE UNIQUE INDEX "Inscripcion_codigoPlanilla_key" ON "Inscripcion"("codigoPlanilla");

-- CreateIndex
CREATE INDEX "Inscripcion_estado_idx" ON "Inscripcion"("estado");

-- CreateIndex
CREATE INDEX "Inscripcion_actividadId_idx" ON "Inscripcion"("actividadId");

-- CreateIndex
CREATE UNIQUE INDEX "Inscripcion_userId_actividadId_key" ON "Inscripcion"("userId", "actividadId");

-- CreateIndex
CREATE UNIQUE INDEX "PagoComprobante_inscripcionId_key" ON "PagoComprobante"("inscripcionId");

-- CreateIndex
CREATE INDEX "GaleriaItem_categoria_idx" ON "GaleriaItem"("categoria");

-- CreateIndex
CREATE UNIQUE INDEX "SeguimientoGraduado_userId_key" ON "SeguimientoGraduado"("userId");

-- CreateIndex
CREATE INDEX "SeguimientoGraduado_anioEgreso_idx" ON "SeguimientoGraduado"("anioEgreso");

-- AddForeignKey
ALTER TABLE "ActividadOferta" ADD CONSTRAINT "ActividadOferta_profesorId_fkey" FOREIGN KEY ("profesorId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ActividadOferta" ADD CONSTRAINT "ActividadOferta_departamentoId_fkey" FOREIGN KEY ("departamentoId") REFERENCES "Departamento"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Inscripcion" ADD CONSTRAINT "Inscripcion_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Inscripcion" ADD CONSTRAINT "Inscripcion_actividadId_fkey" FOREIGN KEY ("actividadId") REFERENCES "ActividadOferta"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PagoComprobante" ADD CONSTRAINT "PagoComprobante_inscripcionId_fkey" FOREIGN KEY ("inscripcionId") REFERENCES "Inscripcion"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PagoComprobante" ADD CONSTRAINT "PagoComprobante_verificadoPorId_fkey" FOREIGN KEY ("verificadoPorId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SeguimientoGraduado" ADD CONSTRAINT "SeguimientoGraduado_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Emprendimiento" ADD CONSTRAINT "Emprendimiento_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProyectoComunitario" ADD CONSTRAINT "ProyectoComunitario_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Noticia" ADD CONSTRAINT "Noticia_autorId_fkey" FOREIGN KEY ("autorId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- ============================================================
-- Datos semilla
-- Contraseña de todos los usuarios demo: UptAragua2026*
-- ============================================================

BEGIN;

-- User (7)
INSERT INTO "User" ("id", "nombres", "apellidos", "cedula", "email", "telefono", "password", "role", "pnf", "trayecto", "seccion", "activo", "createdAt", "updatedAt") VALUES ('usr_admin', 'Edeblangel', 'Vanegas', '18456789', 'admin@uptaragua.edu.ve', '0414-1234567', '$2a$10$GmQfJSTYVCTDNeFPKZrquOMOJ6gi0UH5OdNsaXwuIhTMcym26wvcy', 'ADMIN', NULL, NULL, NULL, TRUE, '2025-09-24T15:44:38.836Z', '2026-11-16T15:44:38.836Z');
INSERT INTO "User" ("id", "nombres", "apellidos", "cedula", "email", "telefono", "password", "role", "pnf", "trayecto", "seccion", "activo", "createdAt", "updatedAt") VALUES ('usr_prof_1', 'María Elena', 'Rodríguez', '14234567', 'profesor@uptaragua.edu.ve', '0424-7654321', '$2a$10$GmQfJSTYVCTDNeFPKZrquOMOJ6gi0UH5OdNsaXwuIhTMcym26wvcy', 'PROFESOR', 'PNF en Informática', NULL, NULL, TRUE, '2025-11-03T15:44:38.836Z', '2026-11-08T15:44:38.836Z');
INSERT INTO "User" ("id", "nombres", "apellidos", "cedula", "email", "telefono", "password", "role", "pnf", "trayecto", "seccion", "activo", "createdAt", "updatedAt") VALUES ('usr_prof_2', 'Luis Alejandro', 'Pérez', '12987654', 'luis.perez@uptaragua.edu.ve', '0416-5551122', '$2a$10$GmQfJSTYVCTDNeFPKZrquOMOJ6gi0UH5OdNsaXwuIhTMcym26wvcy', 'PROFESOR', 'PNF en Administración', NULL, NULL, TRUE, '2025-11-23T15:44:38.836Z', '2026-10-29T15:44:38.836Z');
INSERT INTO "User" ("id", "nombres", "apellidos", "cedula", "email", "telefono", "password", "role", "pnf", "trayecto", "seccion", "activo", "createdAt", "updatedAt") VALUES ('usr_prof_3', 'José Gregorio', 'Martínez', '15678901', 'jose.martinez@uptaragua.edu.ve', '0412-3334455', '$2a$10$GmQfJSTYVCTDNeFPKZrquOMOJ6gi0UH5OdNsaXwuIhTMcym26wvcy', 'PROFESOR', 'PNF en Turismo', NULL, NULL, TRUE, '2025-12-13T15:44:38.836Z', '2026-10-29T15:44:38.836Z');
INSERT INTO "User" ("id", "nombres", "apellidos", "cedula", "email", "telefono", "password", "role", "pnf", "trayecto", "seccion", "activo", "createdAt", "updatedAt") VALUES ('usr_est_1', 'Andrea Sofía', 'González', '28765432', 'estudiante@uptaragua.edu.ve', '0414-2223344', '$2a$10$GmQfJSTYVCTDNeFPKZrquOMOJ6gi0UH5OdNsaXwuIhTMcym26wvcy', 'ESTUDIANTE', 'PNF en Informática', 'Trayecto III', '2', TRUE, '2026-07-21T15:44:38.836Z', '2026-11-15T15:44:38.836Z');
INSERT INTO "User" ("id", "nombres", "apellidos", "cedula", "email", "telefono", "password", "role", "pnf", "trayecto", "seccion", "activo", "createdAt", "updatedAt") VALUES ('usr_est_2', 'Carlos Eduardo', 'Rivas', '26543210', 'carlos.rivas@uptaragua.edu.ve', '0424-8887766', '$2a$10$GmQfJSTYVCTDNeFPKZrquOMOJ6gi0UH5OdNsaXwuIhTMcym26wvcy', 'ESTUDIANTE', 'PNF en Administración', 'Trayecto II', '1', TRUE, '2026-08-20T15:44:38.836Z', '2026-11-13T15:44:38.836Z');
INSERT INTO "User" ("id", "nombres", "apellidos", "cedula", "email", "telefono", "password", "role", "pnf", "trayecto", "seccion", "activo", "createdAt", "updatedAt") VALUES ('usr_est_3', 'Yulimar', 'Blanco', '30123456', 'yulimar.blanco@uptaragua.edu.ve', '0416-1112233', '$2a$10$GmQfJSTYVCTDNeFPKZrquOMOJ6gi0UH5OdNsaXwuIhTMcym26wvcy', 'ESTUDIANTE', 'Comunidad / Externo', 'Comunidad / Externo', 'Comunidad', TRUE, '2026-10-19T15:44:38.836Z', '2026-11-17T15:44:38.836Z');

-- Departamento (8)
INSERT INTO "Departamento" ("id", "nombre", "slug", "descripcion", "icono", "orden", "createdAt") VALUES ('dep_cultura', 'Departamento de Cultura', 'cultura', 'Agrupaciones culturales, corales, estudiantinas y talleres artísticos al servicio de la comunidad universitaria.', 'music', 1, '2025-07-06T15:44:38.836Z');
INSERT INTO "Departamento" ("id", "nombre", "slug", "descripcion", "icono", "orden", "createdAt") VALUES ('dep_deportes', 'Departamento de Deportes', 'deportes', 'Disciplinas deportivas, selecciones universitarias y programas de actividad física.', 'trophy', 2, '2025-07-06T15:44:38.836Z');
INSERT INTO "Departamento" ("id", "nombre", "slug", "descripcion", "icono", "orden", "createdAt") VALUES ('dep_acreditables', 'Unidades Acreditables', 'acreditables', 'Unidades curriculares acreditables con control de cupos y seguimiento académico.', 'award', 3, '2025-07-06T15:44:38.836Z');
INSERT INTO "Departamento" ("id", "nombre", "slug", "descripcion", "icono", "orden", "createdAt") VALUES ('dep_cursos', 'Cursos de Extensión y Talleres', 'cursos', 'Formación complementaria, diplomados y talleres con certificación institucional.', 'book', 4, '2025-07-06T15:44:38.836Z');
INSERT INTO "Departamento" ("id", "nombre", "slug", "descripcion", "icono", "orden", "createdAt") VALUES ('dep_emprendimiento', 'Emprendimiento Comunitario', 'emprendimiento', 'Acompañamiento a proyectos socio-productivos y emprendedores comunitarios.', 'rocket', 5, '2025-07-06T15:44:38.836Z');
INSERT INTO "Departamento" ("id", "nombre", "slug", "descripcion", "icono", "orden", "createdAt") VALUES ('dep_proyectos', 'Proyectos Socio-Comunitarios', 'proyectos', 'Articulación de los PNF con las comunidades a través de proyectos de vinculación social.', 'network', 6, '2025-07-06T15:44:38.836Z');
INSERT INTO "Departamento" ("id", "nombre", "slug", "descripcion", "icono", "orden", "createdAt") VALUES ('dep_protocolo', 'Protocolo Institucional', 'protocolo', 'Apoyo protocolar y logístico para eventos académicos e institucionales.', 'flag', 7, '2025-07-06T15:44:38.836Z');
INSERT INTO "Departamento" ("id", "nombre", "slug", "descripcion", "icono", "orden", "createdAt") VALUES ('dep_graduados', 'Seguimiento al Graduado', 'graduados', 'Vinculación permanente con egresados, actualización de datos y oferta de formación continua.', 'graduation', 8, '2025-07-06T15:44:38.836Z');

-- PeriodoAcademico (1)
INSERT INTO "PeriodoAcademico" ("id", "nombre", "inicio", "fin", "activo", "createdAt") VALUES ('per_2026_1', 'Período Académico 2026-I', '2026-10-09T15:44:38.836Z', '2027-03-18T15:44:38.836Z', TRUE, '2026-10-04T15:44:38.836Z');

-- ActividadOferta (16)
INSERT INTO "ActividadOferta" ("id", "titulo", "tipo", "resena", "cronograma", "duracion", "fechaInicio", "cuposMaximos", "telefonoContacto", "emailContacto", "datosBancarios", "costo", "profesorId", "departamentoId", "imagenUrl", "activo", "createdAt", "updatedAt") VALUES ('act_coral', 'Coral Universitaria UPT Aragua', 'CULTURA', 'Espacio de formación vocal y repertorio latinoamericano. La Coral representa a la universidad en encuentros regionales y actos institucionales.', 'Ensayos martes y jueves de 2:00 p.m. a 4:00 p.m. · Auditorio principal', 'Ciclo anual 2026 (8 meses)', '2026-11-30T15:44:38.836Z', 40, '0414-1234567', 'vinculacionsociointegral@gmail.com', NULL, 0, 'usr_prof_1', 'dep_cultura', '/images/galeria/cultura-1.svg', TRUE, '2026-09-19T15:44:38.836Z', '2026-11-16T15:44:38.836Z');
INSERT INTO "ActividadOferta" ("id", "titulo", "tipo", "resena", "cronograma", "duracion", "fechaInicio", "cuposMaximos", "telefonoContacto", "emailContacto", "datosBancarios", "costo", "profesorId", "departamentoId", "imagenUrl", "activo", "createdAt", "updatedAt") VALUES ('act_estudiantina', 'Estudiantina Federico Brito Figueroa', 'CULTURA', 'Agrupación de música venezolana con cuatro, guitarra, maracas y voz. Preservamos el patrimonio sonoro de Aragua.', 'Ensayos lunes y miércoles · 3:00 p.m. a 5:00 p.m. · Sala de música', 'Ciclo anual 2026', '2026-12-06T15:44:38.836Z', 25, '0424-7654321', 'vinculacionsociointegral@gmail.com', NULL, 0, 'usr_prof_3', 'dep_cultura', '/images/galeria/cultura-2.svg', TRUE, '2026-09-24T15:44:38.836Z', '2026-11-14T15:44:38.836Z');
INSERT INTO "ActividadOferta" ("id", "titulo", "tipo", "resena", "cronograma", "duracion", "fechaInicio", "cuposMaximos", "telefonoContacto", "emailContacto", "datosBancarios", "costo", "profesorId", "departamentoId", "imagenUrl", "activo", "createdAt", "updatedAt") VALUES ('act_danza', 'Danza Contemporánea y Folclórica', 'CULTURA', 'Taller de expresión corporal que integra técnica contemporánea y manifestaciones folclóricas venezolanas.', 'Sábados de 9:00 a.m. a 12:00 m. · Sala de usos múltiples', '16 semanas', '2026-12-13T15:44:38.836Z', 30, '0414-1234567', 'vinculacionsociointegral@gmail.com', NULL, 0, 'usr_prof_1', 'dep_cultura', '/images/galeria/eventos-1.svg', TRUE, '2026-10-09T15:44:38.836Z', '2026-11-15T15:44:38.836Z');
INSERT INTO "ActividadOferta" ("id", "titulo", "tipo", "resena", "cronograma", "duracion", "fechaInicio", "cuposMaximos", "telefonoContacto", "emailContacto", "datosBancarios", "costo", "profesorId", "departamentoId", "imagenUrl", "activo", "createdAt", "updatedAt") VALUES ('act_teatro', 'Teatro Universitario: Escena y Comunidad', 'CULTURA', 'Laboratorio de creación escénica con montaje final abierto a la comunidad. No requiere experiencia previa.', 'Viernes de 2:00 p.m. a 5:00 p.m. · Aula cultural', '12 semanas', '2026-12-21T15:44:38.836Z', 20, '0424-7654321', 'vinculacionsociointegral@gmail.com', NULL, 0, 'usr_prof_3', 'dep_cultura', '/images/galeria/eventos-2.svg', FALSE, '2026-08-10T15:44:38.836Z', '2026-11-08T15:44:38.836Z');
INSERT INTO "ActividadOferta" ("id", "titulo", "tipo", "resena", "cronograma", "duracion", "fechaInicio", "cuposMaximos", "telefonoContacto", "emailContacto", "datosBancarios", "costo", "profesorId", "departamentoId", "imagenUrl", "activo", "createdAt", "updatedAt") VALUES ('act_futsal', 'Fútbol Sala — Selección Universitaria', 'DEPORTE', 'Disciplina de conjunto con entrenamiento técnico-táctico y participación en los Juegos Universitarios 2026.', 'Lunes, miércoles y viernes · 4:00 p.m. · Cancha techada', 'Temporada 2026', '2026-11-25T15:44:38.836Z', 24, '0416-5551122', 'vinculacionsociointegral@gmail.com', NULL, 0, 'usr_prof_2', 'dep_deportes', '/images/galeria/deportes-1.svg', TRUE, '2026-09-29T15:44:38.836Z', '2026-11-16T15:44:38.836Z');
INSERT INTO "ActividadOferta" ("id", "titulo", "tipo", "resena", "cronograma", "duracion", "fechaInicio", "cuposMaximos", "telefonoContacto", "emailContacto", "datosBancarios", "costo", "profesorId", "departamentoId", "imagenUrl", "activo", "createdAt", "updatedAt") VALUES ('act_baloncesto', 'Baloncesto Femenino', 'DEPORTE', 'Entrenamiento integral con énfasis en fundamentos, acondicionamiento y competencia regional.', 'Martes y jueves · 3:00 p.m. · Cancha central', 'Temporada 2026', '2026-11-28T15:44:38.836Z', 18, '0416-5551122', 'vinculacionsociointegral@gmail.com', NULL, 0, 'usr_prof_2', 'dep_deportes', '/images/galeria/deportes-2.svg', TRUE, '2026-10-01T15:44:38.836Z', '2026-11-16T15:44:38.836Z');
INSERT INTO "ActividadOferta" ("id", "titulo", "tipo", "resena", "cronograma", "duracion", "fechaInicio", "cuposMaximos", "telefonoContacto", "emailContacto", "datosBancarios", "costo", "profesorId", "departamentoId", "imagenUrl", "activo", "createdAt", "updatedAt") VALUES ('act_voleibol', 'Voleibol Mixto', 'DEPORTE', 'Disciplina abierta a estudiantes y comunidad. Formación en fundamentos y torneos internos.', 'Sábados · 8:00 a.m. a 10:00 a.m. · Cancha techada', '16 semanas', '2026-12-02T15:44:38.836Z', 20, '0416-5551122', 'vinculacionsociointegral@gmail.com', NULL, 0, 'usr_prof_2', 'dep_deportes', '/images/galeria/deportes-1.svg', TRUE, '2026-10-03T15:44:38.836Z', '2026-11-16T15:44:38.836Z');
INSERT INTO "ActividadOferta" ("id", "titulo", "tipo", "resena", "cronograma", "duracion", "fechaInicio", "cuposMaximos", "telefonoContacto", "emailContacto", "datosBancarios", "costo", "profesorId", "departamentoId", "imagenUrl", "activo", "createdAt", "updatedAt") VALUES ('act_ajedrez', 'Ajedrez: Estrategia y Pensamiento Crítico', 'DEPORTE', 'Escuela de ajedrez con entrenamiento para torneos universitarios y encuentros comunitarios.', 'Miércoles · 2:00 p.m. · Biblioteca central', '12 semanas', '2026-12-09T15:44:38.836Z', 30, '0416-5551122', 'vinculacionsociointegral@gmail.com', NULL, 0, 'usr_prof_3', 'dep_deportes', '/images/galeria/comunidad-1.svg', TRUE, '2026-10-05T15:44:38.836Z', '2026-11-16T15:44:38.836Z');
INSERT INTO "ActividadOferta" ("id", "titulo", "tipo", "resena", "cronograma", "duracion", "fechaInicio", "cuposMaximos", "telefonoContacto", "emailContacto", "datosBancarios", "costo", "profesorId", "departamentoId", "imagenUrl", "activo", "createdAt", "updatedAt") VALUES ('act_acred_fisica', 'Actividad Física y Salud', 'ACREDITABLE', 'Unidad acreditable orientada al bienestar integral, hábitos saludables y prevención del sedentarismo.', 'Viernes · 1:00 p.m. a 3:00 p.m. · Área deportiva', 'Un semestre (16 semanas)', '2026-11-27T15:44:38.836Z', 45, '0414-1234567', 'vinculacionsociointegral@gmail.com', NULL, 0, 'usr_prof_2', 'dep_acreditables', '/images/galeria/deportes-2.svg', TRUE, '2026-09-09T15:44:38.836Z', '2026-11-17T15:44:38.836Z');
INSERT INTO "ActividadOferta" ("id", "titulo", "tipo", "resena", "cronograma", "duracion", "fechaInicio", "cuposMaximos", "telefonoContacto", "emailContacto", "datosBancarios", "costo", "profesorId", "departamentoId", "imagenUrl", "activo", "createdAt", "updatedAt") VALUES ('act_acred_cultura', 'Cultura y Patrimonio Aragüeño', 'ACREDITABLE', 'Unidad acreditable sobre identidad cultural, patrimonio material e inmaterial del estado Aragua.', 'Jueves · 10:00 a.m. a 12:00 m. · Aula 12', 'Un semestre (16 semanas)', '2026-12-03T15:44:38.836Z', 40, '0424-7654321', 'vinculacionsociointegral@gmail.com', NULL, 0, 'usr_prof_1', 'dep_acreditables', '/images/galeria/cultura-2.svg', TRUE, '2026-09-11T15:44:38.836Z', '2026-11-17T15:44:38.836Z');
INSERT INTO "ActividadOferta" ("id", "titulo", "tipo", "resena", "cronograma", "duracion", "fechaInicio", "cuposMaximos", "telefonoContacto", "emailContacto", "datosBancarios", "costo", "profesorId", "departamentoId", "imagenUrl", "activo", "createdAt", "updatedAt") VALUES ('act_acred_ambiente', 'Educación Ambiental y Sustentabilidad', 'ACREDITABLE', 'Unidad acreditable con enfoque en gestión de residuos, soberanía alimentaria y cambio climático.', 'Martes · 8:00 a.m. a 10:00 a.m. · Laboratorio de agroalimentaria', 'Un semestre (16 semanas)', '2026-12-08T15:44:38.836Z', 35, '0416-5551122', 'vinculacionsociointegral@gmail.com', NULL, 0, 'usr_prof_3', 'dep_acreditables', '/images/galeria/comunidad-2.svg', TRUE, '2026-09-13T15:44:38.836Z', '2026-11-17T15:44:38.836Z');
INSERT INTO "ActividadOferta" ("id", "titulo", "tipo", "resena", "cronograma", "duracion", "fechaInicio", "cuposMaximos", "telefonoContacto", "emailContacto", "datosBancarios", "costo", "profesorId", "departamentoId", "imagenUrl", "activo", "createdAt", "updatedAt") VALUES ('act_acred_idiomas', 'Inglés Básico para la Vida Universitaria', 'ACREDITABLE', 'Unidad acreditable de idiomas con énfasis en comprensión lectora y comunicación cotidiana.', 'Lunes y miércoles · 6:00 p.m. a 8:00 p.m. · Aula de idiomas', 'Un semestre (16 semanas)', '2026-12-15T15:44:38.836Z', 25, '0414-1234567', 'vinculacionsociointegral@gmail.com', NULL, 0, 'usr_prof_1', 'dep_acreditables', '/images/galeria/eventos-1.svg', TRUE, '2026-09-15T15:44:38.836Z', '2026-11-17T15:44:38.836Z');
INSERT INTO "ActividadOferta" ("id", "titulo", "tipo", "resena", "cronograma", "duracion", "fechaInicio", "cuposMaximos", "telefonoContacto", "emailContacto", "datosBancarios", "costo", "profesorId", "departamentoId", "imagenUrl", "activo", "createdAt", "updatedAt") VALUES ('act_excel', 'Excel Avanzado para la Gestión Pública', 'CURSO', 'Domine tablas dinámicas, funciones avanzadas y dashboards aplicados a la administración pública universitaria.', 'Sábados de 8:00 a.m. a 12:00 m. · Laboratorio de informática 2 · 40 horas académicas', '5 semanas · 40 horas', '2026-12-04T15:44:38.836Z', 28, '0414-1234567', 'vinculacionsociointegral@gmail.com', 'Banco de Venezuela · Cta. Corriente 0102-0000-00-0000000000 · RIF G-20012345-6 · Titular: UPT Aragua FBF | Banco Bicentenario · Cta. Corriente 0175-0000-00-0000000000 · RIF G-20012345-6 · Titular: UPT Aragua FBF | Banco del Tesoro · Cta. Corriente 0163-0000-00-0000000000 · RIF G-20012345-6 · Titular: UPT Aragua FBF', 450, 'usr_prof_1', 'dep_cursos', '/images/galeria/comunidad-1.svg', TRUE, '2026-10-14T15:44:38.836Z', '2026-11-18T09:44:38.836Z');
INSERT INTO "ActividadOferta" ("id", "titulo", "tipo", "resena", "cronograma", "duracion", "fechaInicio", "cuposMaximos", "telefonoContacto", "emailContacto", "datosBancarios", "costo", "profesorId", "departamentoId", "imagenUrl", "activo", "createdAt", "updatedAt") VALUES ('act_oratoria', 'Oratoria y Comunicación Efectiva', 'TALLER', 'Taller teórico-práctico para hablar en público, estructurar discursos y liderar reuniones con seguridad.', 'Viernes de 2:00 p.m. a 5:00 p.m. · Sala de conferencias · 24 horas', '4 semanas · 24 horas', '2026-11-29T15:44:38.836Z', 30, '0424-7654321', 'vinculacionsociointegral@gmail.com', 'Banco de Venezuela · Cta. Corriente 0102-0000-00-0000000000 · RIF G-20012345-6 · Titular: UPT Aragua FBF | Banco Bicentenario · Cta. Corriente 0175-0000-00-0000000000 · RIF G-20012345-6 · Titular: UPT Aragua FBF | Banco del Tesoro · Cta. Corriente 0163-0000-00-0000000000 · RIF G-20012345-6 · Titular: UPT Aragua FBF', 350, 'usr_prof_3', 'dep_cursos', '/images/galeria/eventos-2.svg', TRUE, '2026-10-21T15:44:38.836Z', '2026-11-18T05:44:38.836Z');
INSERT INTO "ActividadOferta" ("id", "titulo", "tipo", "resena", "cronograma", "duracion", "fechaInicio", "cuposMaximos", "telefonoContacto", "emailContacto", "datosBancarios", "costo", "profesorId", "departamentoId", "imagenUrl", "activo", "createdAt", "updatedAt") VALUES ('act_foto', 'Fotografía Documental y Comunitaria', 'CURSO', 'Aprenda narrativa visual, retrato y fotografía de calle para documentar procesos comunitarios.', 'Sábados de 1:00 p.m. a 5:00 p.m. · Laboratorio audiovisual', '6 semanas · 48 horas', '2026-12-19T15:44:38.836Z', 20, '0416-5551122', 'vinculacionsociointegral@gmail.com', 'Banco de Venezuela · Cta. Corriente 0102-0000-00-0000000000 · RIF G-20012345-6 · Titular: UPT Aragua FBF | Banco Bicentenario · Cta. Corriente 0175-0000-00-0000000000 · RIF G-20012345-6 · Titular: UPT Aragua FBF | Banco del Tesoro · Cta. Corriente 0163-0000-00-0000000000 · RIF G-20012345-6 · Titular: UPT Aragua FBF', 500, 'usr_prof_2', 'dep_cursos', '/images/galeria/cultura-1.svg', TRUE, '2026-10-27T15:44:38.836Z', '2026-11-18T01:44:38.836Z');
INSERT INTO "ActividadOferta" ("id", "titulo", "tipo", "resena", "cronograma", "duracion", "fechaInicio", "cuposMaximos", "telefonoContacto", "emailContacto", "datosBancarios", "costo", "profesorId", "departamentoId", "imagenUrl", "activo", "createdAt", "updatedAt") VALUES ('act_mantenimiento', 'Mantenimiento Preventivo de Computadoras', 'TALLER', 'Diagnóstico, limpieza, actualización de hardware y buenas prácticas de seguridad informática.', 'Martes y jueves · 5:00 p.m. a 7:00 p.m. · Taller de informática', '8 semanas · 32 horas', '2026-12-12T15:44:38.836Z', 24, '0414-1234567', 'vinculacionsociointegral@gmail.com', 'Banco de Venezuela · Cta. Corriente 0102-0000-00-0000000000 · RIF G-20012345-6 · Titular: UPT Aragua FBF | Banco Bicentenario · Cta. Corriente 0175-0000-00-0000000000 · RIF G-20012345-6 · Titular: UPT Aragua FBF | Banco del Tesoro · Cta. Corriente 0163-0000-00-0000000000 · RIF G-20012345-6 · Titular: UPT Aragua FBF', 600, 'usr_prof_1', 'dep_cursos', '/images/galeria/comunidad-2.svg', TRUE, '2026-10-31T15:44:38.836Z', '2026-11-17T19:44:38.836Z');

-- Inscripcion (6)
INSERT INTO "Inscripcion" ("id", "userId", "actividadId", "trayecto", "seccion", "carreraPnf", "datosExtraJson", "asistenciaJson", "estado", "codigoPlanilla", "observaciones", "createdAt", "updatedAt") VALUES ('ins_1', 'usr_est_1', 'act_coral', 'Trayecto III', '2', 'PNF en Informática', '{"experienciaPrevia":"Intermedia","instrumento":"Soprano"}'::jsonb, '{"2026-10-06":"PRESENTE","2026-10-08":"PRESENTE"}'::jsonb, 'APROBADO', 'UPT-2026-A1B2C3', 'Inscripción validada por la coordinación de cultura.', '2026-10-27T15:44:38.836Z', '2026-10-31T15:44:38.836Z');
INSERT INTO "Inscripcion" ("id", "userId", "actividadId", "trayecto", "seccion", "carreraPnf", "datosExtraJson", "asistenciaJson", "estado", "codigoPlanilla", "observaciones", "createdAt", "updatedAt") VALUES ('ins_2', 'usr_est_1', 'act_excel', 'Trayecto III', '2', 'PNF en Informática', '{"motivacion":"Fortalecer mis competencias para el trabajo de grado."}'::jsonb, '{}'::jsonb, 'PENDIENTE', 'UPT-2026-D4E5F6', NULL, '2026-11-14T15:44:38.836Z', '2026-11-14T15:44:38.836Z');
INSERT INTO "Inscripcion" ("id", "userId", "actividadId", "trayecto", "seccion", "carreraPnf", "datosExtraJson", "asistenciaJson", "estado", "codigoPlanilla", "observaciones", "createdAt", "updatedAt") VALUES ('ins_3', 'usr_est_2', 'act_futsal', 'Trayecto II', '1', 'PNF en Administración', '{"posicion":"Portero","condicionFisica":"Óptima","tallaCamisa":"M"}'::jsonb, '{}'::jsonb, 'APROBADO', 'UPT-2026-G7H8I9', 'Apto físico consignado.', '2026-11-02T15:44:38.836Z', '2026-11-05T15:44:38.836Z');
INSERT INTO "Inscripcion" ("id", "userId", "actividadId", "trayecto", "seccion", "carreraPnf", "datosExtraJson", "asistenciaJson", "estado", "codigoPlanilla", "observaciones", "createdAt", "updatedAt") VALUES ('ins_4', 'usr_est_2', 'act_acred_ambiente', 'Trayecto II', '1', 'PNF en Administración', '{"unidadAcreditable":"Educación Ambiental y Sustentabilidad"}'::jsonb, '{}'::jsonb, 'PENDIENTE', 'UPT-2026-J1K2L3', NULL, '2026-11-16T15:44:38.836Z', '2026-11-16T15:44:38.836Z');
INSERT INTO "Inscripcion" ("id", "userId", "actividadId", "trayecto", "seccion", "carreraPnf", "datosExtraJson", "asistenciaJson", "estado", "codigoPlanilla", "observaciones", "createdAt", "updatedAt") VALUES ('ins_5', 'usr_est_3', 'act_oratoria', 'Comunidad / Externo', 'Comunidad', 'Comunidad / Externo', '{"motivacion":"Represento a la comuna Los Tacarigua y deseo mejorar mi vocería."}'::jsonb, '{}'::jsonb, 'PENDIENTE', 'UPT-2026-M4N5O6', NULL, '2026-11-17T15:44:38.836Z', '2026-11-17T15:44:38.836Z');
INSERT INTO "Inscripcion" ("id", "userId", "actividadId", "trayecto", "seccion", "carreraPnf", "datosExtraJson", "asistenciaJson", "estado", "codigoPlanilla", "observaciones", "createdAt", "updatedAt") VALUES ('ins_6', 'usr_est_3', 'act_danza', 'Comunidad / Externo', 'Comunidad', 'Comunidad / Externo', '{"experienciaPrevia":"Básica","instrumento":"No aplica"}'::jsonb, '{}'::jsonb, 'RECHAZADO', 'UPT-2026-P7Q8R9', 'Cupo agotado para el presente ciclo.', '2026-11-09T15:44:38.836Z', '2026-11-11T15:44:38.836Z');

-- PagoComprobante (2)
INSERT INTO "PagoComprobante" ("id", "inscripcionId", "referenciaBancaria", "fechaPago", "monto", "archivoUrl", "verificadoPorAdmin", "verificadoPorId", "fechaVerificacion", "observaciones", "createdAt", "updatedAt") VALUES ('pag_1', 'ins_2', '0012345678', '2026-11-14T15:44:38.836Z', 450, '/images/comprobante-demo.svg', FALSE, NULL, NULL, NULL, '2026-11-14T15:44:38.836Z', '2026-11-14T15:44:38.836Z');
INSERT INTO "PagoComprobante" ("id", "inscripcionId", "referenciaBancaria", "fechaPago", "monto", "archivoUrl", "verificadoPorAdmin", "verificadoPorId", "fechaVerificacion", "observaciones", "createdAt", "updatedAt") VALUES ('pag_2', 'ins_5', '0099887766', '2026-11-17T15:44:38.836Z', 350, '/images/comprobante-demo.svg', FALSE, NULL, NULL, NULL, '2026-11-17T15:44:38.836Z', '2026-11-17T15:44:38.836Z');

-- GaleriaItem (12)
INSERT INTO "GaleriaItem" ("id", "titulo", "categoria", "descripcion", "imagenUrl", "destacado", "fechaPublicacion") VALUES ('gal_1', 'Encuentro de Corales Universitarias', 'CULTURA', 'La Coral UPT Aragua en el encuentro regional de corales 2026.', '/images/galeria/cultura-1.svg', TRUE, '2026-11-06T15:44:38.836Z');
INSERT INTO "GaleriaItem" ("id", "titulo", "categoria", "descripcion", "imagenUrl", "destacado", "fechaPublicacion") VALUES ('gal_2', 'Estudiantina en la plaza Bolívar', 'CULTURA', 'Presentación de la estudiantina Federico Brito Figueroa.', '/images/galeria/cultura-2.svg', FALSE, '2026-10-29T15:44:38.836Z');
INSERT INTO "GaleriaItem" ("id", "titulo", "categoria", "descripcion", "imagenUrl", "destacado", "fechaPublicacion") VALUES ('gal_3', 'Juegos Universitarios 2026', 'DEPORTES', 'Selección de fútbol sala en la fase regional.', '/images/galeria/deportes-1.svg', TRUE, '2026-11-10T15:44:38.836Z');
INSERT INTO "GaleriaItem" ("id", "titulo", "categoria", "descripcion", "imagenUrl", "destacado", "fechaPublicacion") VALUES ('gal_4', 'Baloncesto femenino: jornada de integración', 'DEPORTES', 'Entrenamiento abierto con participación comunitaria.', '/images/galeria/deportes-2.svg', FALSE, '2026-11-03T15:44:38.836Z');
INSERT INTO "GaleriaItem" ("id", "titulo", "categoria", "descripcion", "imagenUrl", "destacado", "fechaPublicacion") VALUES ('gal_5', 'Jornada de saneamiento en Los Tacarigua', 'COMUNIDAD', 'Proyecto socio-comunitario del PNF en Agroalimentaria.', '/images/galeria/comunidad-1.svg', TRUE, '2026-11-13T15:44:38.836Z');
INSERT INTO "GaleriaItem" ("id", "titulo", "categoria", "descripcion", "imagenUrl", "destacado", "fechaPublicacion") VALUES ('gal_6', 'Huerto escolar comunitario', 'COMUNIDAD', 'Estudiantes y vecinos construyendo soberanía alimentaria.', '/images/galeria/comunidad-2.svg', FALSE, '2026-10-23T15:44:38.836Z');
INSERT INTO "GaleriaItem" ("id", "titulo", "categoria", "descripcion", "imagenUrl", "destacado", "fechaPublicacion") VALUES ('gal_7', 'Acto de grado 2025', 'EVENTOS', 'Egresados de los PNF en Informática y Administración.', '/images/galeria/eventos-1.svg', FALSE, '2026-10-09T15:44:38.836Z');
INSERT INTO "GaleriaItem" ("id", "titulo", "categoria", "descripcion", "imagenUrl", "destacado", "fechaPublicacion") VALUES ('gal_8', 'Feria de emprendimiento estudiantil', 'EVENTOS', 'Más de 30 proyectos socio-productivos exhibidos.', '/images/galeria/eventos-2.svg', TRUE, '2026-10-17T15:44:38.836Z');
INSERT INTO "GaleriaItem" ("id", "titulo", "categoria", "descripcion", "imagenUrl", "destacado", "fechaPublicacion") VALUES ('gal_9', 'Taller de teatro comunitario', 'CULTURA', 'Montaje escénico abierto a la comunidad.', '/images/galeria/eventos-2.svg', FALSE, '2026-10-04T15:44:38.836Z');
INSERT INTO "GaleriaItem" ("id", "titulo", "categoria", "descripcion", "imagenUrl", "destacado", "fechaPublicacion") VALUES ('gal_10', 'Ajedrez en la biblioteca', 'DEPORTES', 'Torneo interno de ajedrez universitario.', '/images/galeria/comunidad-1.svg', FALSE, '2026-09-29T15:44:38.836Z');
INSERT INTO "GaleriaItem" ("id", "titulo", "categoria", "descripcion", "imagenUrl", "destacado", "fechaPublicacion") VALUES ('gal_11', 'Brigada de salud comunitaria', 'COMUNIDAD', 'Atención primaria en la parroquia José Casanova Godoy.', '/images/galeria/comunidad-2.svg', FALSE, '2026-09-19T15:44:38.836Z');
INSERT INTO "GaleriaItem" ("id", "titulo", "categoria", "descripcion", "imagenUrl", "destacado", "fechaPublicacion") VALUES ('gal_12', 'Seminario de extensión universitaria', 'EVENTOS', 'Docentes y comunidad debatiendo la vinculación social.', '/images/galeria/eventos-1.svg', FALSE, '2026-09-09T15:44:38.836Z');

-- SeguimientoGraduado (2)
INSERT INTO "SeguimientoGraduado" ("id", "userId", "nombres", "apellidos", "cedula", "anioEgreso", "titulo", "empresaActual", "cargo", "situacionLaboral", "telefono", "email", "pnf", "trayecto", "seccion", "interesCursos", "interesPostgrado", "createdAt", "updatedAt") VALUES ('seg_1', NULL, 'Daniela', 'Herrera', '20111222', 2023, 'TSU en Informática', 'Alcaldía de Girardot', 'Analista de sistemas', 'Empleado formal', '0414-9998877', 'daniela.herrera@example.com', NULL, NULL, NULL, TRUE, FALSE, '2026-10-04T15:44:38.836Z', '2026-10-04T15:44:38.836Z');
INSERT INTO "SeguimientoGraduado" ("id", "userId", "nombres", "apellidos", "cedula", "anioEgreso", "titulo", "empresaActual", "cargo", "situacionLaboral", "telefono", "email", "pnf", "trayecto", "seccion", "interesCursos", "interesPostgrado", "createdAt", "updatedAt") VALUES ('seg_2', NULL, 'Pedro Jesús', 'Aguilar', '17654321', 2020, 'Licenciado en Administración', 'Emprendedor independiente', 'Gerente general', 'Emprendedor', '0424-1234432', 'pedro.aguilar@example.com', NULL, NULL, NULL, TRUE, TRUE, '2026-09-09T15:44:38.836Z', '2026-09-09T15:44:38.836Z');

-- Emprendimiento (2)
INSERT INTO "Emprendimiento" ("id", "nombre", "rubro", "descripcion", "responsableNombre", "cedula", "telefono", "email", "comunidad", "pnf", "trayecto", "seccion", "estado", "userId", "createdAt") VALUES ('emp_1', 'Aragua Verde', 'Agroecología', 'Producción y comercialización de hortalizas orgánicas con participación de familias del sector Los Tacarigua.', 'Yulimar Blanco', '30123456', '0416-1112233', 'araguaverde@example.com', 'Los Tacarigua, Maracay', NULL, NULL, NULL, 'APROBADO', 'usr_est_3', '2026-10-24T15:44:38.836Z');
INSERT INTO "Emprendimiento" ("id", "nombre", "rubro", "descripcion", "responsableNombre", "cedula", "telefono", "email", "comunidad", "pnf", "trayecto", "seccion", "estado", "userId", "createdAt") VALUES ('emp_2', 'TecnoRepara UPT', 'Servicios técnicos', 'Mantenimiento preventivo y correctivo de equipos de computación para la comunidad universitaria.', 'Carlos Eduardo Rivas', '26543210', '0424-8887766', 'tecnorepara@example.com', 'Maracay', NULL, NULL, NULL, 'EN_REVISION', 'usr_est_2', '2026-11-06T15:44:38.836Z');

-- ProyectoComunitario (3)
INSERT INTO "ProyectoComunitario" ("id", "titulo", "descripcion", "pnf", "trayecto", "seccion", "comunidadBeneficiada", "tutorAcademico", "responsables", "telefonoContacto", "emailContacto", "fechaInicio", "estado", "userId", "createdAt") VALUES ('proy_1', 'Sembrando comunidad: huertos escolares', 'Implementación de huertos agroecológicos en la Escuela Bolivariana Los Tacarigua con acompañamiento técnico y pedagógico.', 'PNF en Agroalimentaria', NULL, NULL, 'Los Tacarigua, parroquia José Casanova Godoy', 'Lcda. María Elena Rodríguez', 'Yulimar Blanco, Carlos Rivas', '0416-1112233', 'sembrandocomunidad@example.com', '2026-09-19T15:44:38.836Z', 'EN_EJECUCION', 'usr_est_3', '2026-09-17T15:44:38.836Z');
INSERT INTO "ProyectoComunitario" ("id", "titulo", "descripcion", "pnf", "trayecto", "seccion", "comunidadBeneficiada", "tutorAcademico", "responsables", "telefonoContacto", "emailContacto", "fechaInicio", "estado", "userId", "createdAt") VALUES ('proy_2', 'Alfabetización digital para adultos mayores', 'Formación básica en uso de dispositivos móviles, trámites en línea y seguridad digital para adultos mayores del municipio Girardot.', 'PNF en Informática', NULL, NULL, 'Casa de la Cultura de Maracay', 'Lcdo. Luis Alejandro Pérez', 'Andrea Sofía González', '0414-2223344', 'alfabetizacion@example.com', '2026-10-19T15:44:38.836Z', 'EN_EJECUCION', 'usr_est_1', '2026-10-16T15:44:38.836Z');
INSERT INTO "ProyectoComunitario" ("id", "titulo", "descripcion", "pnf", "trayecto", "seccion", "comunidadBeneficiada", "tutorAcademico", "responsables", "telefonoContacto", "emailContacto", "fechaInicio", "estado", "userId", "createdAt") VALUES ('proy_3', 'Ruta turística patrimonial de Maracay', 'Diseño de una ruta interpretativa del patrimonio histórico y cultural de Maracay con guías comunitarios.', 'PNF en Turismo', NULL, NULL, 'Centro histórico de Maracay', 'Lcdo. José Gregorio Martínez', 'Consejo comunal Centro', '0412-3334455', 'rutapatrimonial@example.com', '2026-07-21T15:44:38.836Z', 'CULMINADO', NULL, '2026-07-11T15:44:38.836Z');

-- SolicitudProtocolo (2)
INSERT INTO "SolicitudProtocolo" ("id", "evento", "fechaEvento", "hora", "lugar", "solicitante", "cedula", "telefono", "email", "tipoApoyo", "descripcion", "pnf", "trayecto", "seccion", "estado", "createdAt") VALUES ('pro_1', 'Encuentro Regional de Corales Universitarias', '2026-12-08T15:44:38.836Z', '9:00 a.m.', 'Auditorio Principal UPT Aragua', 'Coordinación de Cultura', '14234567', '0414-1234567', 'vinculacionsociointegral@gmail.com', 'Protocolo y logística', 'Se solicita apoyo con maestro de ceremonia, sonido, hidratación y acondicionamiento del auditorio para 120 asistentes.', NULL, NULL, NULL, 'RECIBIDA', '2026-11-15T15:44:38.836Z');
INSERT INTO "SolicitudProtocolo" ("id", "evento", "fechaEvento", "hora", "lugar", "solicitante", "cedula", "telefono", "email", "tipoApoyo", "descripcion", "pnf", "trayecto", "seccion", "estado", "createdAt") VALUES ('pro_2', 'Feria de Emprendimiento Comunitario', '2026-12-23T15:44:38.836Z', '8:00 a.m.', 'Plaza central del campus', 'Coordinación de Emprendimiento', '18456789', '0414-1234567', 'vinculacionsociointegral@gmail.com', 'Montaje y protocolo', 'Solicitud de 12 mesas, toldos, sonido y acto protocolar de instalación de la feria.', NULL, NULL, NULL, 'APROBADA', '2026-11-08T15:44:38.836Z');

-- Noticia (3)
INSERT INTO "Noticia" ("id", "titulo", "resumen", "contenido", "imagenUrl", "publicada", "autorId", "createdAt") VALUES ('not_1', 'Abiertas las inscripciones para los cursos de extensión 2026', 'Excel avanzado, oratoria, fotografía documental y mantenimiento de computadoras conforman la oferta del primer período.', 'El Departamento de Extensión Universitaria y Vinculación Social informa que se encuentran abiertas las inscripciones para los cursos y talleres del primer período 2026. Los participantes deben consignar su comprobante de pago para la validación correspondiente y podrán descargar su planilla oficial de inscripción en PDF.', '/images/galeria/eventos-1.svg', TRUE, 'usr_admin', '2026-11-12T15:44:38.836Z');
INSERT INTO "Noticia" ("id", "titulo", "resumen", "contenido", "imagenUrl", "publicada", "autorId", "createdAt") VALUES ('not_2', 'La UPT Aragua presente en los Juegos Universitarios', 'Nuestras selecciones de fútbol sala, baloncesto y voleibol representarán a la universidad en la fase regional.', 'Con el acompañamiento del Departamento de Deportes, las selecciones universitarias iniciaron su preparación para los Juegos Universitarios 2026. Las inscripciones permanecen abiertas para estudiantes y miembros de la comunidad.', '/images/galeria/deportes-1.svg', TRUE, 'usr_admin', '2026-11-07T15:44:38.836Z');
INSERT INTO "Noticia" ("id", "titulo", "resumen", "contenido", "imagenUrl", "publicada", "autorId", "createdAt") VALUES ('not_3', 'Vinculación social: nuevo proyecto en Los Tacarigua', 'Estudiantes del PNF en Agroalimentaria acompañan la creación de huertos comunitarios.', 'El proyecto «Sembrando comunidad» articula a docentes, estudiantes y voceros del consejo comunal para fortalecer la soberanía alimentaria del sector Los Tacarigua, con seguimiento del tutor académico y registro en el sistema de proyectos socio-comunitarios.', '/images/galeria/comunidad-1.svg', TRUE, 'usr_admin', '2026-10-31T15:44:38.836Z');

COMMIT;
