import { fail, handleError, ok, requireApiSession } from "@/lib/api";
import {
  actualizarUsuario,
  eliminarUsuario,
  getUsuarioPorId,
  mapUser,
} from "@/lib/repo";
import { usuarioUpdateSchema, zodMessage } from "@/lib/validators";

export const dynamic = "force-dynamic";

type Ctx = { params: { id: string } };

export async function GET(_request: Request, { params }: Ctx) {
  try {
    await requireApiSession(["ADMIN"]);
    const user = await getUsuarioPorId(params.id);
    if (!user) return fail("Usuario no encontrado.", 404);
    return ok(mapUser(user));
  } catch (error) {
    return handleError(error);
  }
}

export async function PATCH(request: Request, { params }: Ctx) {
  try {
    const session = await requireApiSession(["ADMIN"]);
    const body = await request.json().catch(() => null);
    const parsed = usuarioUpdateSchema.safeParse(body);
    if (!parsed.success) return fail(zodMessage(parsed.error), 422);

    if (params.id === session.id && parsed.data.role && parsed.data.role !== "ADMIN") {
      return fail("No puede retirarse a sí mismo el rol de administrador.", 409);
    }
    if (params.id === session.id && parsed.data.activo === false) {
      return fail("No puede suspender su propia cuenta.", 409);
    }

    const user = await actualizarUsuario(params.id, parsed.data);
    return ok(user);
  } catch (error) {
    return handleError(error);
  }
}

export async function DELETE(_request: Request, { params }: Ctx) {
  try {
    const session = await requireApiSession(["ADMIN"]);
    if (params.id === session.id) {
      return fail("No puede eliminar su propia cuenta de administrador.", 409);
    }
    await eliminarUsuario(params.id);
    return ok({ message: "Usuario eliminado correctamente." });
  } catch (error) {
    return handleError(error);
  }
}
