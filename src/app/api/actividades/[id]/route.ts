import { requireApiSession, fail, handleError, ok } from "@/lib/api";
import { actividadSchema, zodMessage } from "@/lib/validators";
import {
  actualizarActividad,
  eliminarActividad,
  getActividad,
  listInscripciones,
} from "@/lib/repo";
import { getSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

type Ctx = { params: { id: string } };

export async function GET(_request: Request, { params }: Ctx) {
  try {
    const actividad = await getActividad(params.id);
    if (!actividad) return fail("Actividad no encontrada.", 404);
    return ok(actividad);
  } catch (error) {
    return handleError(error);
  }
}

export async function PATCH(request: Request, { params }: Ctx) {
  try {
    const session = await requireApiSession(["ADMIN", "PROFESOR"]);
    const actividad = await getActividad(params.id);
    if (!actividad) return fail("Actividad no encontrada.", 404);

    if (session.role === "PROFESOR" && actividad.profesorId !== session.id) {
      return fail("Solo puede actualizar las actividades que tiene asignadas.", 403);
    }

    const body = await request.json().catch(() => null);

    if (session.role === "PROFESOR") {
      const permitido = {
        resena: body?.resena,
        cronograma: body?.cronograma,
        telefonoContacto: body?.telefonoContacto,
        emailContacto: body?.emailContacto,
      };
      const limpio = Object.fromEntries(
        Object.entries(permitido).filter(([, value]) => value !== undefined),
      );
      if (!Object.keys(limpio).length) {
        return fail("No se recibieron campos editables.", 400);
      }
      const actualizada = await actualizarActividad(params.id, limpio);
      return ok(actualizada);
    }

    const parsed = actividadSchema.partial().safeParse(body);
    if (!parsed.success) return fail(zodMessage(parsed.error), 422);
    const actualizada = await actualizarActividad(params.id, parsed.data);
    return ok(actualizada);
  } catch (error) {
    return handleError(error);
  }
}

export async function DELETE(_request: Request, { params }: Ctx) {
  try {
    await requireApiSession(["ADMIN"]);
    await eliminarActividad(params.id);
    return ok({ message: "Actividad eliminada correctamente." });
  } catch (error) {
    return handleError(error);
  }
}

export async function POST(_request: Request, { params }: Ctx) {
  try {
    const session = await getSession();
    if (!session) return fail("No autenticado.", 401);
    const inscripciones = await listInscripciones({ actividadId: params.id });
    if (session.role === "ESTUDIANTE") {
      return ok(inscripciones.filter((i) => i.userId === session.id));
    }
    return ok(inscripciones);
  } catch (error) {
    return handleError(error);
  }
}
