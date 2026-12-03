import { z } from "zod";
import { fail, handleError, ok, requireApiSession } from "@/lib/api";
import { crearUsuario, listUsuarios, mapUser } from "@/lib/repo";
import { hashPassword } from "@/lib/password";
import { getUsuarioPorEmail } from "@/lib/repo";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

const crearUsuarioSchema = z.object({
  nombres: z.string().trim().min(2),
  apellidos: z.string().trim().min(2),
  cedula: z.string().trim().transform((v) => v.replace(/[^0-9]/g, "")).refine((v) => v.length >= 5),
  email: z.string().trim().toLowerCase().email(),
  telefono: z.string().trim().min(7),
  password: z.string().min(8, "La contraseña debe tener al menos 8 caracteres."),
  role: z.enum(["ADMIN", "PROFESOR", "ESTUDIANTE"]),
  pnf: z.string().trim().optional().nullable(),
  trayecto: z.string().trim().optional().nullable(),
  seccion: z.string().trim().optional().nullable(),
});

export async function GET(request: Request) {
  try {
    await requireApiSession(["ADMIN"]);
    const { searchParams } = new URL(request.url);
    const role = searchParams.get("role") as "ADMIN" | "PROFESOR" | "ESTUDIANTE" | null;
    const data = await listUsuarios({
      role: role ?? undefined,
      q: searchParams.get("q") ?? undefined,
    });
    return ok(data);
  } catch (error) {
    return handleError(error);
  }
}

export async function POST(request: Request) {
  try {
    await requireApiSession(["ADMIN"]);
    const body = await request.json().catch(() => null);
    const parsed = crearUsuarioSchema.safeParse(body);
    if (!parsed.success) {
      return fail(parsed.error.issues[0]?.message ?? "Datos inválidos.", 422);
    }

    const data = parsed.data;
    if (await getUsuarioPorEmail(data.email)) {
      return fail("Ya existe un usuario con ese correo electrónico.", 409);
    }
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const cedulaExistente = await (db.user as any).findUnique({ where: { cedula: data.cedula } });
    if (cedulaExistente) {
      return fail("Ya existe un usuario con esa cédula de identidad.", 409);
    }

    const user = await crearUsuario({
      ...data,
      password: await hashPassword(data.password),
      role: data.role,
    });
    return ok(mapUser(user), 201);
  } catch (error) {
    return handleError(error);
  }
}
