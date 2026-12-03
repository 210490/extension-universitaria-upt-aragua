import { handleError, ok, requireApiSession } from "@/lib/api";
import { eliminarGaleriaItem } from "@/lib/repo";

export const dynamic = "force-dynamic";

type Ctx = { params: { id: string } };

export async function DELETE(_request: Request, { params }: Ctx) {
  try {
    await requireApiSession(["ADMIN"]);
    await eliminarGaleriaItem(params.id);
    return ok({ message: "Imagen eliminada de la galería." });
  } catch (error) {
    return handleError(error);
  }
}
