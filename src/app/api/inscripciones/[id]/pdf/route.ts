import { fail, handleError, requireApiSession } from "@/lib/api";
import { getInscripcion } from "@/lib/repo";
import { generarPlanillaPDF, slugPlanilla } from "@/lib/GeneradorPlanillaPDF";
import type { PlanillaData } from "@/types";

export const dynamic = "force-dynamic";

type Ctx = { params: { id: string } };

export async function GET(request: Request, { params }: Ctx) {
  try {
    const session = await requireApiSession();
    const inscripcion = await getInscripcion(params.id);
    if (!inscripcion) return fail("Inscripción no encontrada.", 404);

    const autorizado =
      session.role === "ADMIN" ||
      inscripcion.userId === session.id ||
      (session.role === "PROFESOR" && inscripcion.actividad?.profesorId === session.id);
    if (!autorizado) return fail("No tiene permisos para descargar esta planilla.", 403);

    if (!inscripcion.user || !inscripcion.actividad) {
      return fail("La inscripción no posee los datos completos para generar la planilla.", 409);
    }

    const site =
      process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
      new URL(request.url).origin;

    const data: PlanillaData = {
      codigoPlanilla: inscripcion.codigoPlanilla,
      estado: inscripcion.estado,
      fechaEmision: inscripcion.createdAt,
      estudiante: {
        nombres: inscripcion.user.nombres,
        apellidos: inscripcion.user.apellidos,
        cedula: inscripcion.user.cedula,
        telefono: inscripcion.user.telefono,
        email: inscripcion.user.email,
      },
      academia: {
        pnf: inscripcion.carreraPnf,
        trayecto: inscripcion.trayecto,
        seccion: inscripcion.seccion,
      },
      actividad: {
        titulo: inscripcion.actividad.titulo,
        tipo: inscripcion.actividad.tipo,
        resena: inscripcion.actividad.resena,
        duracion: inscripcion.actividad.duracion,
        fechaInicio: inscripcion.actividad.fechaInicio,
        profesor: inscripcion.actividad.profesor
          ? `${inscripcion.actividad.profesor.nombres} ${inscripcion.actividad.profesor.apellidos}`
          : "Por asignar",
        telefonoContacto: inscripcion.actividad.telefonoContacto,
        emailContacto: inscripcion.actividad.emailContacto,
        costo: inscripcion.actividad.costo,
        datosBancarios: inscripcion.actividad.datosBancarios,
      },
      datosExtra: (inscripcion.datosExtraJson ?? {}) as Record<string, unknown>,
      pago: inscripcion.pago
        ? {
            referenciaBancaria: inscripcion.pago.referenciaBancaria,
            fechaPago: inscripcion.pago.fechaPago,
            monto: inscripcion.pago.monto,
            verificado: inscripcion.pago.verificadoPorAdmin,
            observaciones: inscripcion.pago.observaciones,
          }
        : null,
      validacionUrl: `${site}/validar/${encodeURIComponent(inscripcion.codigoPlanilla)}`,
    };

    const bytes = await generarPlanillaPDF(data);

    return new Response(Buffer.from(bytes), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${slugPlanilla(inscripcion.codigoPlanilla)}"`,
        "Cache-Control": "private, no-store",
      },
    });
  } catch (error) {
    return handleError(error);
  }
}
