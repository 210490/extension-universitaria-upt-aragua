import { fail, handleError, ok, requireApiSession } from "@/lib/api";
import { actualizarEstadoRegistro } from "@/lib/repo";

export const dynamic = "force-dynamic";

type Ctx = { params: { tipo: string; id: string } };

const MODELOS: Record<string, "emprendimiento" | "proyectoComunitario" | "solicitudProtocolo"> = {
  emprendimiento: "emprendimiento",
  proyectos: "proyectoComunitario",
  protocolo: "solicitudProtocolo",
};

export async function PATCH(request: Request, { params }: Ctx) {
  try {
    await requireApiSession(["ADMIN"]);
    const modelo = MODELOS[params.tipo];
    if (!modelo) return fail("Tipo de registro no válido.", 400);

    const body = await request.json().catch(() => null);
    const estado = String(body?.estado ?? "").toUpperCase();
    if (!estado) return fail("Indique el nuevo estado del registro.", 422);

    const registro = await actualizarEstadoRegistro(modelo, params.id, estado);
    return ok(registro);
  } catch (error) {
    return handleError(error);
  }
}
