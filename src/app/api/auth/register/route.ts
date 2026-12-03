import { db } from "@/lib/db";
import { registerSchema, zodMessage } from "@/lib/validators";
import { hashPassword } from "@/lib/password";
import { crearUsuario, construirSesion, getUsuarioPorEmail, mapUser } from "@/lib/repo";
import { SESSION_COOKIE, cookieOptions, signSession } from "@/lib/jwt";
import { fail, handleError, ok } from "@/lib/api";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) return fail(zodMessage(parsed.error), 422);

    const data = parsed.data;
    const existenteEmail = await getUsuarioPorEmail(data.email);
    if (existenteEmail) {
      return fail("Ya existe una cuenta registrada con ese correo electrónico.", 409);
    }
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const existenteCedula = await (db.user as any).findUnique({ where: { cedula: data.cedula } });
    if (existenteCedula) {
      return fail("Ya existe una cuenta registrada con esa cédula de identidad.", 409);
    }

    const password = await hashPassword(data.password);
    const user = await crearUsuario({
      nombres: data.nombres,
      apellidos: data.apellidos,
      cedula: data.cedula,
      email: data.email,
      telefono: data.telefono,
      password,
      role: "ESTUDIANTE",
      pnf: data.pnf || null,
      trayecto: data.trayecto || null,
      seccion: data.seccion || null,
    });

    const token = await signSession(construirSesion(user));
    const response = ok({ user: mapUser(user) }, 201);
    response.cookies.set(SESSION_COOKIE, token, cookieOptions);
    return response;
  } catch (error) {
    return handleError(error);
  }
}
