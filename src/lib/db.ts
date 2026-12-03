import { PrismaClient } from "@prisma/client";
import { demoDb } from "./demo-store";

/**
 * Capa de acceso a datos.
 *
 * - DEMO_MODE=true (o sin DATABASE_URL) -> almacén JSON local (.data/db.json).
 * - DATABASE_URL definido y DEMO_MODE=false -> PostgreSQL mediante Prisma.
 *
 * El resto de la aplicación consume siempre `db` con la misma interfaz.
 */

const demoMode =
  process.env.DEMO_MODE === "true" ||
  !process.env.DATABASE_URL ||
  process.env.DATABASE_URL.trim() === "";

const globalForPrisma = globalThis as unknown as {
  prisma?: PrismaClient;
};

function createPrisma(): PrismaClient {
  return (
    globalForPrisma.prisma ??
    new PrismaClient({
      log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
    })
  );
}

export const prisma = demoMode ? (demoDb as unknown as PrismaClient) : createPrisma();

if (!demoMode) {
  globalForPrisma.prisma = prisma;
}

export const db = prisma;
export const isDemoMode = demoMode;
