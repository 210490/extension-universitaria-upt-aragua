import { fail, handleError, ok, requireApiSession } from "@/lib/api";
import {
  actualizarAsistencia,
  eliminarInscripcion,
  getInscripcion,
  validarPago,
} from "@/lib/repo";
import { validarPagoSchema, zodMessage } from "@/lib/validators";

export const dynamic = "force-dynamic";

type Ctx = { params: { id: string } };

export async function GET(_request: Request, { params }: Ctx) {
  try {
    const session = await requireApiSession();
    const inscripcion = await getInscripcion(params.id);
    if (!inscripcion) return fail("Inscripción no encontrada.", 404);

    const autorizado =
      session.role === "ADMIN" ||
      inscripcion.userId === session.id ||
      (session.role === "PROFESOR" && inscripcion.actividad?.profesorId === session.id);
    if (!autorizado) return fail("No tiene permisos para consultar esta inscripción.", 403);

    return ok(inscripcion);
  } catch (error) {
    return handleError(error);
  }
}

export async function PATCH(request: Request, { params }: Ctx) {
  try {
    const session = await requireApiSession(["ADMIN", "PROFESOR"]);
    const inscripcion = await getInscripcion(params.id);
    if (!inscripcion) return fail("Inscripción no encontrada.", 404);
    if (session.role === "PROFESOR" && inscripcion.actividad?.profesorId !== session.id) {
      return fail("Solo puede gestionar las inscripciones de sus actividades.", 403);
    }

    const body = await request.json().catch(() => null);

    if (body?.asistencia) {
      const { fecha, valor } = body.asistencia as {
        fecha: string;
        valor: "PRESENTE" | "AUSENTE" | "JUSTIFICADO" | null;
      };
      if (!fecha) return fail("Indique la fecha de la sesión.", 422);
      const actualizada = await actualizarAsistencia(params.id, fecha, valor ?? null);
      return ok(actualizada);
    }

    if (session.role !== "ADMIN") {
      return fail("Solo la coordinación administrativa puede validar pagos.", 403);
    }

    const parsed = validarPagoSchema.safeParse(body);
    if (!parsed.success) return fail(zodMessage(parsed.error), 422);

    const actualizada = await validarPago(params.id, {
      estado: parsed.data.estado,
      observaciones: parsed.data.observaciones ?? null,
      adminId: session.id,
    });
    return ok(actualizada);
  } catch (error) {
    return handleError(error);
  }
}

export async function DELETE(_request: Request, { params }: Ctx) {
  try {
    const session = await requireApiSession();
    const inscripcion = await getInscripcion(params.id);
    if (!inscripcion) return fail("Inscripción no encontrada.", 404);

    const esPropietario = inscripcion.userId === session.id;
    if (session.role !== "ADMIN") {
      if (!esPropietario) return fail("No tiene permisos para anular esta inscripción.", 403);
      if (inscripcion.estado === "APROBADO") {
        return fail("La inscripción ya fue aprobada; contacte a la coordinación.", 409);
      }
    }

    await eliminarInscripcion(params.id);
    return ok({ message: "Inscripción anulada correctamente." });
  } catch (error) {
    return handleError(error);
  }
}
