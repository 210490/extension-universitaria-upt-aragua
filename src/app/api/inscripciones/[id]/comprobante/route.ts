import { fail, handleError, ok, requireApiSession } from "@/lib/api";
import { guardarComprobante, getInscripcion } from "@/lib/repo";
import { guardarArchivo } from "@/lib/uploads";

export const dynamic = "force-dynamic";

type Ctx = { params: { id: string } };

export async function POST(request: Request, { params }: Ctx) {
  try {
    const session = await requireApiSession();
    const inscripcion = await getInscripcion(params.id);
    if (!inscripcion) return fail("Inscripción no encontrada.", 404);

    if (inscripcion.userId !== session.id && session.role !== "ADMIN") {
      return fail("No tiene permisos para cargar el comprobante de esta inscripción.", 403);
    }

    const form = await request.formData();
    const archivo = form.get("comprobante");
    if (!(archivo instanceof File) || archivo.size === 0) {
      return fail("Debe adjuntar el comprobante de pago.", 422);
    }

    const referencia = String(form.get("referenciaBancaria") ?? "").trim();
    const fechaPago = String(form.get("fechaPago") ?? "").trim();
    if (!referencia) return fail("Indique la referencia bancaria.", 422);
    if (!fechaPago) return fail("Indique la fecha del pago.", 422);

    const guardado = await guardarArchivo(archivo, "comprobante");
    const actualizada = await guardarComprobante(params.id, {
      referenciaBancaria: referencia,
      fechaPago,
      monto: form.get("monto") ? Number(form.get("monto")) : undefined,
      archivoUrl: guardado.url,
    });

    return ok(actualizada);
  } catch (error) {
    return handleError(error);
  }
}
