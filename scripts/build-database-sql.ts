/**
 * Genera `database.sql` (DDL + datos semilla) a partir del esquema Prisma
 * y de los datos compartidos en `src/lib/seed-data.ts`.
 *
 * Uso: npx tsx scripts/build-database-sql.ts
 */
import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";
import { buildSeedDatabase } from "../src/lib/seed-data";

type Column = { name: string; kind?: "date" | "bool" | "number" | "json" };

const TABLES: { table: string; source: string; columns: Column[] }[] = [
  {
    table: "User",
    source: "User",
    columns: [
      { name: "id" }, { name: "nombres" }, { name: "apellidos" }, { name: "cedula" },
      { name: "email" }, { name: "telefono" }, { name: "password" }, { name: "role" },
      { name: "pnf" }, { name: "trayecto" }, { name: "seccion" },
      { name: "activo", kind: "bool" },
      { name: "createdAt", kind: "date" }, { name: "updatedAt", kind: "date" },
    ],
  },
  {
    table: "Departamento",
    source: "Departamento",
    columns: [
      { name: "id" }, { name: "nombre" }, { name: "slug" }, { name: "descripcion" },
      { name: "icono" }, { name: "orden", kind: "number" }, { name: "createdAt", kind: "date" },
    ],
  },
  {
    table: "PeriodoAcademico",
    source: "PeriodoAcademico",
    columns: [
      { name: "id" }, { name: "nombre" },
      { name: "inicio", kind: "date" }, { name: "fin", kind: "date" },
      { name: "activo", kind: "bool" }, { name: "createdAt", kind: "date" },
    ],
  },
  {
    table: "ActividadOferta",
    source: "ActividadOferta",
    columns: [
      { name: "id" }, { name: "titulo" }, { name: "tipo" }, { name: "resena" },
      { name: "cronograma" }, { name: "duracion" },
      { name: "fechaInicio", kind: "date" },
      { name: "cuposMaximos", kind: "number" },
      { name: "telefonoContacto" }, { name: "emailContacto" }, { name: "datosBancarios" },
      { name: "costo", kind: "number" }, { name: "profesorId" }, { name: "departamentoId" },
      { name: "imagenUrl" }, { name: "activo", kind: "bool" },
      { name: "createdAt", kind: "date" }, { name: "updatedAt", kind: "date" },
    ],
  },
  {
    table: "Inscripcion",
    source: "Inscripcion",
    columns: [
      { name: "id" }, { name: "userId" }, { name: "actividadId" }, { name: "trayecto" },
      { name: "seccion" }, { name: "carreraPnf" },
      { name: "datosExtraJson", kind: "json" }, { name: "asistenciaJson", kind: "json" },
      { name: "estado" }, { name: "codigoPlanilla" }, { name: "observaciones" },
      { name: "createdAt", kind: "date" }, { name: "updatedAt", kind: "date" },
    ],
  },
  {
    table: "PagoComprobante",
    source: "PagoComprobante",
    columns: [
      { name: "id" }, { name: "inscripcionId" }, { name: "referenciaBancaria" },
      { name: "fechaPago", kind: "date" }, { name: "monto", kind: "number" },
      { name: "archivoUrl" }, { name: "verificadoPorAdmin", kind: "bool" },
      { name: "verificadoPorId" },
      { name: "fechaVerificacion", kind: "date" }, { name: "observaciones" },
      { name: "createdAt", kind: "date" }, { name: "updatedAt", kind: "date" },
    ],
  },
  {
    table: "GaleriaItem",
    source: "GaleriaItem",
    columns: [
      { name: "id" }, { name: "titulo" }, { name: "categoria" }, { name: "descripcion" },
      { name: "imagenUrl" }, { name: "destacado", kind: "bool" },
      { name: "fechaPublicacion", kind: "date" },
    ],
  },
  {
    table: "SeguimientoGraduado",
    source: "SeguimientoGraduado",
    columns: [
      { name: "id" }, { name: "userId" }, { name: "nombres" }, { name: "apellidos" },
      { name: "cedula" }, { name: "anioEgreso", kind: "number" }, { name: "titulo" },
      { name: "empresaActual" }, { name: "cargo" }, { name: "situacionLaboral" },
      { name: "telefono" }, { name: "email" }, { name: "pnf" }, { name: "trayecto" },
      { name: "seccion" }, { name: "interesCursos", kind: "bool" },
      { name: "interesPostgrado", kind: "bool" },
      { name: "createdAt", kind: "date" }, { name: "updatedAt", kind: "date" },
    ],
  },
  {
    table: "Emprendimiento",
    source: "Emprendimiento",
    columns: [
      { name: "id" }, { name: "nombre" }, { name: "rubro" }, { name: "descripcion" },
      { name: "responsableNombre" }, { name: "cedula" }, { name: "telefono" },
      { name: "email" }, { name: "comunidad" }, { name: "pnf" }, { name: "trayecto" },
      { name: "seccion" }, { name: "estado" }, { name: "userId" },
      { name: "createdAt", kind: "date" },
    ],
  },
  {
    table: "ProyectoComunitario",
    source: "ProyectoComunitario",
    columns: [
      { name: "id" }, { name: "titulo" }, { name: "descripcion" }, { name: "pnf" },
      { name: "trayecto" }, { name: "seccion" }, { name: "comunidadBeneficiada" },
      { name: "tutorAcademico" }, { name: "responsables" }, { name: "telefonoContacto" },
      { name: "emailContacto" }, { name: "fechaInicio", kind: "date" },
      { name: "estado" }, { name: "userId" }, { name: "createdAt", kind: "date" },
    ],
  },
  {
    table: "SolicitudProtocolo",
    source: "SolicitudProtocolo",
    columns: [
      { name: "id" }, { name: "evento" }, { name: "fechaEvento", kind: "date" },
      { name: "hora" }, { name: "lugar" }, { name: "solicitante" }, { name: "cedula" },
      { name: "telefono" }, { name: "email" }, { name: "tipoApoyo" }, { name: "descripcion" },
      { name: "pnf" }, { name: "trayecto" }, { name: "seccion" }, { name: "estado" },
      { name: "createdAt", kind: "date" },
    ],
  },
  {
    table: "Noticia",
    source: "Noticia",
    columns: [
      { name: "id" }, { name: "titulo" }, { name: "resumen" }, { name: "contenido" },
      { name: "imagenUrl" }, { name: "publicada", kind: "bool" }, { name: "autorId" },
      { name: "createdAt", kind: "date" },
    ],
  },
];

function literal(value: unknown, kind?: Column["kind"]): string {
  if (value === null || value === undefined || value === "") return "NULL";
  if (kind === "bool") return value === true || value === "true" ? "TRUE" : "FALSE";
  if (kind === "number") {
    const n = Number(value);
    return Number.isFinite(n) ? String(n) : "NULL";
  }
  if (kind === "date") {
    const d = new Date(String(value));
    return Number.isNaN(d.getTime()) ? "NULL" : `'${d.toISOString()}'`;
  }
  if (kind === "json") {
    return `'${JSON.stringify(value).replace(/'/g, "''")}'::jsonb`;
  }
  return `'${String(value).replace(/'/g, "''")}'`;
}

function main() {
  const root = process.cwd();
  const ddl = execSync(
    "npx prisma migrate diff --from-empty --to-schema-datamodel prisma/schema.prisma --script",
    { encoding: "utf8" },
  );

  const seed = buildSeedDatabase();
  const now = new Date().toISOString();
  const chunks: string[] = [];

  chunks.push("-- ============================================================");
  chunks.push("-- Sistema Integral de Extensión Universitaria y Vinculación Social");
  chunks.push('-- UPT Aragua "Federico Brito Figueroa"');
  chunks.push("-- Script de importación PostgreSQL: esquema + datos semilla");
  chunks.push("-- Uso: psql -U postgres -d upt_extension -f database.sql");
  chunks.push("-- ============================================================");
  chunks.push("");
  chunks.push(ddl.trim());
  chunks.push("");
  chunks.push("-- ============================================================");
  chunks.push("-- Datos semilla");
  chunks.push("-- Contraseña de todos los usuarios demo: UptAragua2026*");
  chunks.push("-- ============================================================");
  chunks.push("");
  chunks.push("BEGIN;");

  for (const { table, source, columns } of TABLES) {
    const rows = (seed[source] ?? []) as Record<string, unknown>[];
    if (!rows.length) continue;
    chunks.push("");
    chunks.push(`-- ${table} (${rows.length})`);
    const cols = columns.map((c) => `"${c.name}"`).join(", ");
    for (const row of rows) {
      const values = columns
        .map((c) => {
          let value = row[c.name];
          if (c.name === "updatedAt" && !value) value = row.createdAt ?? now;
          return literal(value, c.kind);
        })
        .join(", ");
      chunks.push(`INSERT INTO "${table}" (${cols}) VALUES (${values});`);
    }
  }

  chunks.push("");
  chunks.push("COMMIT;");
  chunks.push("");

  fs.writeFileSync(path.join(root, "database.sql"), chunks.join("\n"), "utf8");
  const ddlPath = path.join(root, "prisma", "_ddl.sql");
  if (fs.existsSync(ddlPath)) fs.unlinkSync(ddlPath);
  console.log("✔ database.sql generado.");
}

main();
