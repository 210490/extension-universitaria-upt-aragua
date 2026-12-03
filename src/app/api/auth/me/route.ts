import { z } from "zod";
import { getSession } from "@/lib/auth";
import { SESSION_COOKIE, cookieOptions, signSession } from "@/lib/jwt";
import { actualizarUsuario, construirSesion, getUsuarioPorId, mapUser } from "@/lib/repo";
import { fail, handleError, ok } from "@/lib/api";

export const dynamic = "force-dynamic";

const perfilSchema = z.object({
  nombres: z.string().trim().min(2).max(80).optional(),
  apellidos: z.string().trim().min(2).max(80).optional(),
  telefono: z
    .string()
    .trim()
    .min(7, "Teléfono inválido.")
    .max(25, "Teléfono inválido.")
    .regex(/^[0-9+\-()\s.]+$/, "El teléfono solo admite números y símbolos.")
    .optional(),
  pnf: z.string().trim().max(120).optional().nullable(),
  trayecto: z.string().trim().max(60).optional().nullable(),
  seccion: z.string().trim().max(30).optional().nullable(),
});

export async function GET() {
  try {
    const session = await getSession();
    if (!session) return fail("No autenticado.", 401);

    const user = await getUsuarioPorId(session.id);
    if (!user || !user.activo) return fail("Sesión no válida.", 401);

    return ok({ user: mapUser(user) });
  } catch (error) {
    return handleError(error);
  }
}

export async function PATCH(request: Request) {
  try {
    const session = await getSession();
    if (!session) return fail("No autenticado.", 401);

    const body = await request.json().catch(() => null);
    const parsed = perfilSchema.safeParse(body);
    if (!parsed.success) {
      return fail(parsed.error.issues[0]?.message ?? "Datos inválidos.", 422);
    }
    if (!Object.keys(parsed.data).length) {
      return fail("No se recibieron campos para actualizar.", 400);
    }

    const user = await actualizarUsuario(session.id, parsed.data);
    const token = await signSession(construirSesion(user));
    const response = ok({ user });
    response.cookies.set(SESSION_COOKIE, token, cookieOptions);
    return response;
  } catch (error) {
    return handleError(error);
  }
}
