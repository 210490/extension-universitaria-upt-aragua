import { getSession } from "@/lib/auth";
import { fail, handleError, ok, requireApiSession } from "@/lib/api";
import { guardarArchivo } from "@/lib/uploads";
import { crearInscripcion, getActividad, listInscripciones } from "@/lib/repo";
import { inscripcionSchema, zodMessage } from "@/lib/validators";
import { CAMPOS_EXTRA } from "@/lib/constants";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const session = await requireApiSession();
    const { searchParams } = new URL(request.url);

    const filtros: Parameters<typeof listInscripciones>[0] = {
      actividadId: searchParams.get("actividadId") || undefined,
      estado: (searchParams.get("estado") as "PENDIENTE" | "APROBADO" | "RECHAZADO") || undefined,
      soloPagosPendientes: searchParams.get("pendientes") === "1",
    };

    if (session.role === "ESTUDIANTE") {
      filtros.userId = session.id;
    } else if (session.role === "PROFESOR") {
      filtros.profesorId = session.id;
    } else {
      const userId = searchParams.get("userId");
      if (userId) filtros.userId = userId;
    }

    return ok(await listInscripciones(filtros));
  } catch (error) {
    return handleError(error);
  }
}

export async function POST(request: Request) {
  try {
    const session = await requireApiSession();
    const contentType = request.headers.get("content-type") ?? "";
    let payload: Record<string, unknown> = {};
    let archivo: File | null = null;

    if (contentType.includes("multipart/form-data")) {
      const form = await request.formData();
      payload = {
        actividadId: String(form.get("actividadId") ?? ""),
        trayecto: String(form.get("trayecto") ?? ""),
        seccion: String(form.get("seccion") ?? ""),
        carreraPnf: String(form.get("carreraPnf") ?? ""),
        referenciaBancaria: String(form.get("referenciaBancaria") ?? ""),
        fechaPago: String(form.get("fechaPago") ?? ""),
        monto: form.get("monto") ? Number(form.get("monto")) : undefined,
      };
      let datosExtra: Record<string, unknown> = {};
      const rawExtra = form.get("datosExtra");
      if (typeof rawExtra === "string" && rawExtra.trim()) {
        try {
          datosExtra = JSON.parse(rawExtra);
        } catch {
          return fail("Los datos específicos del formulario no son válidos.", 400);
        }
      }
      payload.datosExtra = datosExtra;
      const file = form.get("comprobante");
      if (file instanceof File && file.size > 0) archivo = file;
    } else {
      payload = (await request.json().catch(() => ({}))) as Record<string, unknown>;
    }

    const parsed = inscripcionSchema.safeParse(payload);
    if (!parsed.success) return fail(zodMessage(parsed.error), 422);

    const data = parsed.data;
    const actividad = await getActividad(data.actividadId);
    if (!actividad) return fail("La actividad seleccionada no existe.", 404);

    // Validación de campos específicos definidos por tipo de proceso.
    const campos = CAMPOS_EXTRA[actividad.tipo] ?? [];
    const extra = (data.datosExtra ?? {}) as Record<string, unknown>;
    for (const campo of campos) {
      if (campo.required && !String(extra[campo.name] ?? "").trim()) {
        return fail(`El campo «${campo.label}» es obligatorio.`, 422);
      }
    }

    const requierePago = Number(actividad.costo) > 0;
    if (requierePago) {
      if (!archivo) {
        return fail(
          "Debe adjuntar el comprobante de pago (PDF o imagen) para completar la inscripción.",
          422,
        );
      }
      if (!data.referenciaBancaria || !data.fechaPago) {
        return fail("Indique la referencia bancaria y la fecha del pago.", 422);
      }
    }

    let archivoUrl: string | null = null;
    if (archivo) {
      const guardado = await guardarArchivo(archivo, "comprobante");
      archivoUrl = guardado.url;
    }

    const inscripcion = await crearInscripcion({
      userId: session.id,
      actividadId: data.actividadId,
      trayecto: data.trayecto,
      seccion: data.seccion,
      carreraPnf: data.carreraPnf,
      datosExtra: extra,
      pago:
        archivoUrl && data.referenciaBancaria && data.fechaPago
          ? {
              referenciaBancaria: data.referenciaBancaria,
              fechaPago: data.fechaPago,
              monto: data.monto,
              archivoUrl,
            }
          : null,
    });

    return ok(inscripcion, 201);
  } catch (error) {
    return handleError(error);
  }
}

export async function OPTIONS() {
  const session = await getSession();
  return ok({ autenticado: Boolean(session) });
}
