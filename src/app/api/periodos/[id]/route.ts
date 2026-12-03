import { fail, handleError, ok, requireApiSession } from "@/lib/api";
import { activarPeriodo, eliminarPeriodo } from "@/lib/repo";

export const dynamic = "force-dynamic";

type Ctx = { params: { id: string } };

export async function PATCH(_request: Request, { params }: Ctx) {
  try {
    await requireApiSession(["ADMIN"]);
    await activarPeriodo(params.id);
    return ok({ message: "Período activado. Los demás fueron desactivados." });
  } catch (error) {
    return handleError(error);
  }
}

export async function DELETE(_request: Request, { params }: Ctx) {
  try {
    await requireApiSession(["ADMIN"]);
    await eliminarPeriodo(params.id);
    return ok({ message: "Período eliminado." });
  } catch (error) {
    return handleError(error);
  }
}

export async function GET() {
  return fail("Método no permitido.", 405);
}
