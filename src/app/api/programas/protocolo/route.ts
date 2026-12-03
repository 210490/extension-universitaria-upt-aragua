import { fail, handleError, ok, requireApiSession } from "@/lib/api";
import { crearSolicitudProtocolo, listProtocolo } from "@/lib/repo";
import { protocoloSchema, zodMessage } from "@/lib/validators";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await requireApiSession(["ADMIN", "PROFESOR"]);
    return ok(await listProtocolo());
  } catch (error) {
    return handleError(error);
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    const parsed = protocoloSchema.safeParse(body);
    if (!parsed.success) return fail(zodMessage(parsed.error), 422);
    return ok(await crearSolicitudProtocolo(parsed.data), 201);
  } catch (error) {
    return handleError(error);
  }
}
