import { fail, handleError, ok, requireApiSession } from "@/lib/api";
import { guardarArchivo } from "@/lib/uploads";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    await requireApiSession(["ADMIN", "PROFESOR", "ESTUDIANTE"]);
    const form = await request.formData();
    const file = form.get("file");
    if (!(file instanceof File)) return fail("Debe adjuntar un archivo.", 422);

    const guardado = await guardarArchivo(file, String(form.get("prefijo") ?? "media"));
    return ok(guardado, 201);
  } catch (error) {
    return handleError(error);
  }
}
