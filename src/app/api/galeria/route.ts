import { fail, handleError, ok, requireApiSession } from "@/lib/api";
import { crearGaleriaItem, listGaleria } from "@/lib/repo";
import { galeriaSchema, zodMessage } from "@/lib/validators";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    return ok(await listGaleria(searchParams.get("categoria") || undefined));
  } catch (error) {
    return handleError(error);
  }
}

export async function POST(request: Request) {
  try {
    await requireApiSession(["ADMIN"]);
    const body = await request.json().catch(() => null);
    const parsed = galeriaSchema.safeParse(body);
    if (!parsed.success) return fail(zodMessage(parsed.error), 422);
    return ok(await crearGaleriaItem(parsed.data), 201);
  } catch (error) {
    return handleError(error);
  }
}
