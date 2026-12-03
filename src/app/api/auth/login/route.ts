import { NextResponse } from "next/server";
import { loginSchema, zodMessage } from "@/lib/validators";
import { verifyPassword } from "@/lib/password";
import { getUsuarioPorEmail, construirSesion, mapUser } from "@/lib/repo";
import { SESSION_COOKIE, cookieOptions, signSession } from "@/lib/jwt";
import { fail, handleError, ok } from "@/lib/api";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) return fail(zodMessage(parsed.error), 422);

    const user = await getUsuarioPorEmail(parsed.data.email);
    if (!user) return fail("Correo o contraseña incorrectos.", 401);

    const valido = await verifyPassword(parsed.data.password, user.password);
    if (!valido) return fail("Correo o contraseña incorrectos.", 401);
    if (!user.activo) {
      return fail("Su usuario se encuentra suspendido. Contacte a la coordinación.", 403);
    }

    const token = await signSession(construirSesion(user));
    const response = ok({ user: mapUser(user) });
    response.cookies.set(SESSION_COOKIE, token, cookieOptions);
    return response;
  } catch (error) {
    return handleError(error);
  }
}

export function GET() {
  return NextResponse.json(
    { ok: false, error: "Método no permitido. Use POST para iniciar sesión." },
    { status: 405 },
  );
}
