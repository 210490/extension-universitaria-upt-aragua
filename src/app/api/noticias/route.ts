import { fail, handleError, ok, requireApiSession } from "@/lib/api";
import { crearNoticia, listNoticias } from "@/lib/repo";
import { noticiaSchema, zodMessage } from "@/lib/validators";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const todas = searchParams.get("todas") === "1";
    if (todas) await requireApiSession(["ADMIN"]);
    return ok(await listNoticias(!todas));
  } catch (error) {
    return handleError(error);
  }
}

export async function POST(request: Request) {
  try {
    const session = await requireApiSession(["ADMIN"]);
    const body = await request.json().catch(() => null);
    const parsed = noticiaSchema.safeParse(body);
    if (!parsed.success) return fail(zodMessage(parsed.error), 422);
    return ok(await crearNoticia({ ...parsed.data, autorId: session.id }), 201);
  } catch (error) {
    return handleError(error);
  }
}
