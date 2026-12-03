/**
 * Seed de PostgreSQL para el Sistema Integral de Extensión Universitaria.
 *
 * Uso:
 *   npm run db:seed
 *
 * Requiere DATABASE_URL apuntando a una base PostgreSQL con el esquema
 * aplicado (`npm run prisma:migrate` o `npm run db:push`).
 */
import { PrismaClient } from "@prisma/client";
import { buildSeedDatabase } from "../src/lib/seed-data";

const prisma = new PrismaClient();

const asDate = (value: unknown): Date => new Date(String(value));
const asNullableDate = (value: unknown): Date | null =>
  value ? new Date(String(value)) : null;

async function main() {
  const seed = buildSeedDatabase();
  const rows = (model: string) =>
    (seed[model] ?? []).map((row) => ({ ...row })) as Record<string, any>[];

  console.log("Limpiando datos existentes…");
  await prisma.pagoComprobante.deleteMany();
  await prisma.inscripcion.deleteMany();
  await prisma.actividadOferta.deleteMany();
  await prisma.departamento.deleteMany();
  await prisma.periodoAcademico.deleteMany();
  await prisma.galeriaItem.deleteMany();
  await prisma.noticia.deleteMany();
  await prisma.seguimientoGraduado.deleteMany();
  await prisma.emprendimiento.deleteMany();
  await prisma.proyectoComunitario.deleteMany();
  await prisma.solicitudProtocolo.deleteMany();
  await prisma.user.deleteMany();

  console.log("Insertando usuarios…");
  for (const user of rows("User")) {
    await prisma.user.create({
      data: {
        ...user,
        createdAt: asDate(user.createdAt),
        updatedAt: asDate(user.updatedAt),
      } as any,
    });
  }

  console.log("Insertando departamentos y períodos…");
  for (const dep of rows("Departamento")) {
    await prisma.departamento.create({
      data: { ...dep, createdAt: asDate(dep.createdAt) } as any,
    });
  }
  for (const periodo of rows("PeriodoAcademico")) {
    await prisma.periodoAcademico.create({
      data: {
        ...periodo,
        inicio: asDate(periodo.inicio),
        fin: asDate(periodo.fin),
        createdAt: asDate(periodo.createdAt),
      } as any,
    });
  }

  console.log("Insertando oferta académica…");
  for (const actividad of rows("ActividadOferta")) {
    await prisma.actividadOferta.create({
      data: {
        ...actividad,
        fechaInicio: asDate(actividad.fechaInicio),
        createdAt: asDate(actividad.createdAt),
        updatedAt: asDate(actividad.updatedAt),
      } as any,
    });
  }

  console.log("Insertando inscripciones y pagos…");
  for (const inscripcion of rows("Inscripcion")) {
    await prisma.inscripcion.create({
      data: {
        ...inscripcion,
        createdAt: asDate(inscripcion.createdAt),
        updatedAt: asDate(inscripcion.updatedAt),
      } as any,
    });
  }
  for (const pago of rows("PagoComprobante")) {
    await prisma.pagoComprobante.create({
      data: {
        ...pago,
        fechaPago: asDate(pago.fechaPago),
        fechaVerificacion: asNullableDate(pago.fechaVerificacion),
        createdAt: asDate(pago.createdAt),
        updatedAt: asDate(pago.updatedAt),
      } as any,
    });
  }

  console.log("Insertando galería y noticias…");
  for (const item of rows("GaleriaItem")) {
    await prisma.galeriaItem.create({
      data: { ...item, fechaPublicacion: asDate(item.fechaPublicacion) } as any,
    });
  }
  for (const noticia of rows("Noticia")) {
    await prisma.noticia.create({
      data: { ...noticia, createdAt: asDate(noticia.createdAt) } as any,
    });
  }

  console.log("Insertando programas de vinculación…");
  for (const item of rows("SeguimientoGraduado")) {
    await prisma.seguimientoGraduado.create({
      data: { ...item, createdAt: asDate(item.createdAt) } as any,
    });
  }
  for (const item of rows("Emprendimiento")) {
    await prisma.emprendimiento.create({
      data: { ...item, createdAt: asDate(item.createdAt) } as any,
    });
  }
  for (const item of rows("ProyectoComunitario")) {
    await prisma.proyectoComunitario.create({
      data: {
        ...item,
        fechaInicio: asNullableDate(item.fechaInicio),
        createdAt: asDate(item.createdAt),
      } as any,
    });
  }
  for (const item of rows("SolicitudProtocolo")) {
    await prisma.solicitudProtocolo.create({
      data: {
        ...item,
        fechaEvento: asDate(item.fechaEvento),
        createdAt: asDate(item.createdAt),
      } as any,
    });
  }

  console.log("✔ Seed completado.");
  console.log("  Admin:     admin@uptaragua.edu.ve / UptAragua2026*");
  console.log("  Profesor:  profesor@uptaragua.edu.ve / UptAragua2026*");
  console.log("  Estudiante: estudiante@uptaragua.edu.ve / UptAragua2026*");
}

main()
  .catch((error) => {
    console.error("✖ Error en el seed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
