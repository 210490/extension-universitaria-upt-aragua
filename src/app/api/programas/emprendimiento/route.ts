import { getSession } from "@/lib/auth";
import { fail, handleError, ok, requireApiSession } from "@/lib/api";
import { crearEmprendimiento, listEmprendimientos } from "@/lib/repo";
import { emprendimientoSchema, zodMessage } from "@/lib/validators";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await requireApiSession(["ADMIN", "PROFESOR"]);
    return ok(await listEmprendimientos());
  } catch (error) {
    return handleError(error);
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    const parsed = emprendimientoSchema.safeParse(body);
    if (!parsed.success) return fail(zodMessage(parsed.error), 422);

    const session = await getSession();
    const registro = await crearEmprendimiento({
      ...parsed.data,
      userId: session?.id ?? null,
    });
    return ok(registro, 201);
  } catch (error) {
    return handleError(error);
  }
}
