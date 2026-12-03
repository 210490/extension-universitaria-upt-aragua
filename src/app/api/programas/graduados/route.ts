import { getSession } from "@/lib/auth";
import { fail, handleError, ok, requireApiSession } from "@/lib/api";
import { crearSeguimiento, listSeguimiento } from "@/lib/repo";
import { seguimientoSchema, zodMessage } from "@/lib/validators";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await requireApiSession(["ADMIN", "PROFESOR"]);
    return ok(await listSeguimiento());
  } catch (error) {
    return handleError(error);
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    const parsed = seguimientoSchema.safeParse(body);
    if (!parsed.success) return fail(zodMessage(parsed.error), 422);

    const session = await getSession();
    const interesCursos =
      parsed.data.interesCursos === true ||
      parsed.data.interesCursos === "true" ||
      parsed.data.interesCursos === "on";
    const interesPostgrado =
      parsed.data.interesPostgrado === true ||
      parsed.data.interesPostgrado === "true" ||
      parsed.data.interesPostgrado === "on";

    const registro = await crearSeguimiento(
      { ...parsed.data, interesCursos, interesPostgrado },
      session?.role === "ESTUDIANTE" ? session.id : null,
    );
    return ok(registro, 201);
  } catch (error) {
    return handleError(error);
  }
}
