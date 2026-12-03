import { fail, handleError, ok, requireApiSession } from "@/lib/api";
import { getSession } from "@/lib/auth";
import { eliminarNoticia, getNoticia } from "@/lib/repo";

export const dynamic = "force-dynamic";

type Ctx = { params: { id: string } };

export async function GET(_request: Request, { params }: Ctx) {
  try {
    const noticia = await getNoticia(params.id);
    if (!noticia) return fail("La noticia solicitada no existe.", 404);

    if (!noticia.publicada) {
      const session = await getSession();
      if (session?.role !== "ADMIN") return fail("La noticia solicitada no existe.", 404);
    }

    return ok(noticia);
  } catch (error) {
    return handleError(error);
  }
}

export async function DELETE(_request: Request, { params }: Ctx) {
  try {
    await requireApiSession(["ADMIN"]);
    await eliminarNoticia(params.id);
    return ok({ message: "Noticia eliminada." });
  } catch (error) {
    return handleError(error);
  }
}
