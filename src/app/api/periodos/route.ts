import { fail, handleError, ok, requireApiSession } from "@/lib/api";
import { crearPeriodo, listPeriodos } from "@/lib/repo";
import { periodoSchema, zodMessage } from "@/lib/validators";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await requireApiSession(["ADMIN"]);
    return ok(await listPeriodos());
  } catch (error) {
    return handleError(error);
  }
}

export async function POST(request: Request) {
  try {
    await requireApiSession(["ADMIN"]);
    const body = await request.json().catch(() => null);
    const parsed = periodoSchema.safeParse(body);
    if (!parsed.success) return fail(zodMessage(parsed.error), 422);
    return ok(await crearPeriodo(parsed.data), 201);
  } catch (error) {
    return handleError(error);
  }
}
