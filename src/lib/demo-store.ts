/**
 * Almacén de datos local para el MODO DEMOSTRACIÓN.
 *
 * Implementa un subconjunto del cliente de Prisma (findMany, findUnique,
 * findFirst, create, update, delete, count, upsert) sobre un archivo JSON
 * en `.data/db.json`. Permite ejecutar el sistema completo sin instalar
 * PostgreSQL, manteniendo el mismo código de dominio que usa Prisma.
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { buildSeedDatabase } from "./seed-data";

type Row = Record<string, any> & { id: string };
type Collections = Record<string, Row[]>;
type Where = Record<string, any>;

const MODELS = [
  "User",
  "Departamento",
  "PeriodoAcademico",
  "ActividadOferta",
  "Inscripcion",
  "PagoComprobante",
  "GaleriaItem",
  "SeguimientoGraduado",
  "Emprendimiento",
  "ProyectoComunitario",
  "SolicitudProtocolo",
  "Noticia",
] as const;

const DATA_DIR = process.env.VERCEL
  ? path.join(os.tmpdir(), "upt-extension-data")
  : path.join(process.cwd(), ".data");
const DB_FILE = path.join(DATA_DIR, "db.json");

const NOW = () => new Date().toISOString();

const DEFAULTS: Record<string, () => Record<string, unknown>> = {
  User: () => ({
    role: "ESTUDIANTE",
    activo: true,
    pnf: null,
    trayecto: null,
    seccion: null,
    createdAt: NOW(),
    updatedAt: NOW(),
  }),
  Departamento: () => ({ icono: null, orden: 0, createdAt: NOW() }),
  PeriodoAcademico: () => ({ activo: false, createdAt: NOW() }),
  ActividadOferta: () => ({
    cronograma: null,
    cuposMaximos: 30,
    telefonoContacto: "",
    emailContacto: "",
    datosBancarios: null,
    costo: 0,
    profesorId: null,
    departamentoId: null,
    imagenUrl: null,
    activo: true,
    createdAt: NOW(),
    updatedAt: NOW(),
  }),
  Inscripcion: () => ({
    datosExtraJson: null,
    asistenciaJson: null,
    estado: "PENDIENTE",
    observaciones: null,
    createdAt: NOW(),
    updatedAt: NOW(),
  }),
  PagoComprobante: () => ({
    monto: null,
    verificadoPorAdmin: false,
    verificadoPorId: null,
    fechaVerificacion: null,
    observaciones: null,
    createdAt: NOW(),
    updatedAt: NOW(),
  }),
  GaleriaItem: () => ({
    descripcion: null,
    destacado: false,
    fechaPublicacion: NOW(),
  }),
  SeguimientoGraduado: () => ({
    userId: null,
    empresaActual: null,
    cargo: null,
    situacionLaboral: null,
    interesCursos: false,
    interesPostgrado: false,
    createdAt: NOW(),
    updatedAt: NOW(),
  }),
  Emprendimiento: () => ({ comunidad: null, estado: "EN_REVISION", userId: null, createdAt: NOW() }),
  ProyectoComunitario: () => ({
    fechaInicio: null,
    estado: "EN_EJECUCION",
    userId: null,
    createdAt: NOW(),
  }),
  SolicitudProtocolo: () => ({ estado: "RECIBIDA", createdAt: NOW() }),
  Noticia: () => ({ imagenUrl: null, publicada: true, autorId: null, createdAt: NOW() }),
};

const UNIQUE: Record<string, string[][]> = {
  User: [["email"], ["cedula"]],
  Departamento: [["slug"]],
  PeriodoAcademico: [["nombre"]],
  Inscripcion: [["codigoPlanilla"], ["userId", "actividadId"]],
  PagoComprobante: [["inscripcionId"]],
  SeguimientoGraduado: [["userId"]],
};

let cache: Collections | null = null;

function deepClone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value));
}

function createId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
}

function persist(): void {
  if (!cache) return;
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    const tmp = `${DB_FILE}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(cache, null, 2), "utf8");
    fs.renameSync(tmp, DB_FILE);
  } catch (error) {
    // En entornos serverless el sistema de archivos puede ser de solo lectura.
    // La aplicación sigue funcionando con el almacén en memoria de esa instancia.
    if (process.env.NODE_ENV !== "production") {
      console.warn("[demo-store] No se pudo persistir el almacén local:", error);
    }
  }
}

function ensureShape(data: Collections): Collections {
  for (const model of MODELS) {
    if (!Array.isArray(data[model])) data[model] = [];
  }
  return data;
}

function load(): Collections {
  if (cache) return cache;
  try {
    if (fs.existsSync(DB_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(DB_FILE, "utf8"));
      if (parsed && typeof parsed === "object") {
        cache = ensureShape(parsed as Collections);
        return cache;
      }
    }
  } catch {
    // Archivo corrupto: se regenera la semilla.
  }
  cache = ensureShape(buildSeedDatabase() as Collections);
  persist();
  return cache;
}

export function resetDemoDatabase(): void {
  cache = ensureShape(buildSeedDatabase() as Collections);
  persist();
}

function compareValues(a: unknown, b: unknown): number {
  if (a === b) return 0;
  if (a === null || a === undefined) return 1;
  if (b === null || b === undefined) return -1;
  if (typeof a === "number" && typeof b === "number") return a - b;
  return String(a).localeCompare(String(b), "es", { numeric: true });
}

function matchesCondition(value: unknown, condition: unknown): boolean {
  if (condition === undefined) return true;
  if (condition === null) return value === null || value === undefined;

  if (Array.isArray(condition)) {
    return condition.some((item) => matchesCondition(value, item));
  }

  if (condition instanceof Date) {
    return new Date(String(value)).getTime() === condition.getTime();
  }

  if (typeof condition === "object") {
    const cond = condition as Record<string, any>;
    const insensitive = cond.mode === "insensitive";

    if ("equals" in cond) {
      if (cond.equals === null) return value === null || value === undefined;
      if (typeof cond.equals === "string" && insensitive) {
        return String(value ?? "").toLowerCase() === cond.equals.toLowerCase();
      }
      return value === cond.equals;
    }
    if ("in" in cond) {
      return (cond.in as unknown[]).some((item) => matchesCondition(value, item));
    }
    if ("notIn" in cond) {
      return !(cond.notIn as unknown[]).some((item) => matchesCondition(value, item));
    }
    if ("not" in cond) {
      return !matchesCondition(value, cond.not);
    }
    if ("contains" in cond) {
      const haystack = String(value ?? "");
      const needle = String(cond.contains ?? "");
      return insensitive
        ? haystack.toLowerCase().includes(needle.toLowerCase())
        : haystack.includes(needle);
    }
    if ("startsWith" in cond) {
      return String(value ?? "")
        .toLowerCase()
        .startsWith(String(cond.startsWith ?? "").toLowerCase());
    }
    if ("endsWith" in cond) {
      return String(value ?? "")
        .toLowerCase()
        .endsWith(String(cond.endsWith ?? "").toLowerCase());
    }
    if ("gt" in cond) return compareValues(value, cond.gt) > 0;
    if ("gte" in cond) return compareValues(value, cond.gte) >= 0;
    if ("lt" in cond) return compareValues(value, cond.lt) < 0;
    if ("lte" in cond) return compareValues(value, cond.lte) <= 0;

    // Relación anidada: { profesor: { email: ... } } se ignora en el shim.
    return true;
  }

  return value === condition;
}

function matches(row: Row, where?: Where | null): boolean {
  if (!where) return true;
  for (const [key, condition] of Object.entries(where)) {
    if (condition === undefined) continue;
    if (key === "AND") {
      const clauses = Array.isArray(condition) ? condition : [condition];
      if (!clauses.every((clause) => matches(row, clause))) return false;
      continue;
    }
    if (key === "OR") {
      const clauses = Array.isArray(condition) ? condition : [condition];
      if (!clauses.some((clause) => matches(row, clause))) return false;
      continue;
    }
    if (key === "NOT") {
      if (matches(row, condition)) return false;
      continue;
    }
    if (key === "id") {
      if (!matchesCondition(row.id, condition)) return false;
      continue;
    }
    if (!matchesCondition(row[key], condition)) return false;
  }
  return true;
}

function sortRows(rows: Row[], orderBy?: Record<string, "asc" | "desc"> | Record<string, "asc" | "desc">[]): Row[] {
  if (!orderBy) return rows;
  const criteria = Array.isArray(orderBy) ? orderBy : [orderBy];
  return [...rows].sort((a, b) => {
    for (const criterion of criteria) {
      for (const [field, direction] of Object.entries(criterion)) {
        const result = compareValues(a[field], b[field]);
        if (result !== 0) return direction === "desc" ? -result : result;
      }
    }
    return 0;
  });
}

function assertUnique(model: string, candidate: Row, ignoreId?: string): void {
  const rules = UNIQUE[model] ?? [];
  const rows = load()[model] ?? [];
  for (const fields of rules) {
    if (fields.some((field) => candidate[field] === null || candidate[field] === undefined)) continue;
    const duplicate = rows.find(
      (row) =>
        row.id !== ignoreId &&
        fields.every((field) => String(row[field]) === String(candidate[field])),
    );
    if (duplicate) {
      throw new Error(
        `Valor duplicado en ${model}.${fields.join("+")}: «${fields
          .map((field) => candidate[field])
          .join(" / ")}» ya está registrado.`,
      );
    }
  }
}

function modelApi(model: string) {
  const rows = () => {
    const data = load();
    data[model] = data[model] ?? [];
    return data[model];
  };

  return {
    async findMany(args: { where?: Where; orderBy?: any; take?: number; skip?: number } = {}) {
      let result = rows().filter((row) => matches(row, args.where));
      result = sortRows(result, args.orderBy);
      if (args.skip) result = result.slice(args.skip);
      if (args.take !== undefined) result = result.slice(0, args.take);
      return deepClone(result);
    },

    async findFirst(args: { where?: Where; orderBy?: any; skip?: number } = {}) {
      let result = sortRows(rows().filter((row) => matches(row, args.where)), args.orderBy);
      if (args.skip) result = result.slice(args.skip);
      return result[0] ? deepClone(result[0]) : null;
    },

    async findUnique(args: { where: Where }) {
      const found = rows().find((row) => matches(row, args.where));
      return found ? deepClone(found) : null;
    },

    async count(args: { where?: Where } = {}) {
      return rows().filter((row) => matches(row, args.where)).length;
    },

    async create(args: { data: Record<string, any> }) {
      const data = load();
      data[model] = data[model] ?? [];
      const defaults = DEFAULTS[model]?.() ?? {};
      const row: Row = {
        ...defaults,
        ...args.data,
        id: args.data.id ?? createId(model.slice(0, 3).toLowerCase()),
      };
      assertUnique(model, row);
      data[model].push(row);
      persist();
      return deepClone(row);
    },

    async createMany(args: { data: Record<string, any>[]; skipDuplicates?: boolean }) {
      let count = 0;
      for (const item of args.data) {
        try {
          await this.create({ data: item });
          count += 1;
        } catch (error) {
          if (!args.skipDuplicates) throw error;
        }
      }
      return { count };
    },

    async update(args: { where: Where; data: Record<string, any> }) {
      const data = load();
      const list = data[model] ?? [];
      const index = list.findIndex((row) => matches(row, args.where));
      if (index === -1) throw new Error(`No se encontró el registro en ${model}.`);
      const updated: Row = { ...list[index], ...args.data };
      if ("updatedAt" in list[index] || model in DEFAULTS) {
        if (!("updatedAt" in args.data) && (model === "User" || model === "ActividadOferta" || model === "Inscripcion" || model === "PagoComprobante" || model === "SeguimientoGraduado")) {
          updated.updatedAt = NOW();
        }
      }
      assertUnique(model, updated, updated.id);
      list[index] = updated;
      persist();
      return deepClone(updated);
    },

    async updateMany(args: { where?: Where; data: Record<string, any> }) {
      const data = load();
      const list = data[model] ?? [];
      let count = 0;
      for (let i = 0; i < list.length; i += 1) {
        if (matches(list[i], args.where)) {
          list[i] = { ...list[i], ...args.data };
          count += 1;
        }
      }
      if (count) persist();
      return { count };
    },

    async upsert(args: { where: Where; create: Record<string, any>; update: Record<string, any> }) {
      const existing = rows().find((row) => matches(row, args.where));
      if (existing) return this.update({ where: args.where, data: args.update });
      return this.create({ data: { ...args.create, ...args.where } });
    },

    async delete(args: { where: Where }) {
      const data = load();
      const list = data[model] ?? [];
      const index = list.findIndex((row) => matches(row, args.where));
      if (index === -1) throw new Error(`No se encontró el registro en ${model}.`);
      const [removed] = list.splice(index, 1);
      persist();
      return deepClone(removed);
    },

    async deleteMany(args: { where?: Where } = {}) {
      const data = load();
      const list = data[model] ?? [];
      const keep = list.filter((row) => !matches(row, args.where));
      const count = list.length - keep.length;
      data[model] = keep;
      if (count) persist();
      return { count };
    },
  };
}

function buildClient() {
  const client: Record<string, unknown> = {
    $disconnect: async () => undefined,
    $connect: async () => undefined,
    $resetDemo: resetDemoDatabase,
  };
  for (const model of MODELS) {
    client[model.charAt(0).toLowerCase() + model.slice(1)] = modelApi(model);
  }
  return client;
}

export const demoDb = buildClient();
