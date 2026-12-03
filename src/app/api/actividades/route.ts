import { requireApiSession, fail, handleError, ok } from "@/lib/api";
import { actividadSchema, zodMessage } from "@/lib/validators";
import {
  actualizarActividad,
  crearActividad,
  getActividad,
  listActividades,
} from "@/lib/repo";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

const DEPARTAMENTO_POR_TIPO: Record<string, string> = {
  CULTURA: "cultura",
  DEPORTE: "deportes",
  ACREDITABLE: "acreditables",
  CURSO: "cursos",
  TALLER: "cursos",
};

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const session = await getSession();
    const esAdmin = session?.role === "ADMIN";
    const todos = searchParams.get("todos") === "1" && esAdmin;
    const activoParam = searchParams.get("activo");

    const data = await listActividades({
      tipo: searchParams.get("tipo") || undefined,
      q: searchParams.get("q") || undefined,
      profesorId: searchParams.get("profesorId") || undefined,
      activo: todos ? undefined : activoParam !== null ? activoParam === "true" : true,
      limite: searchParams.get("limite") ? Number(searchParams.get("limite")) : undefined,
    });
    return ok(data);
  } catch (error) {
    return handleError(error);
  }
}

export async function POST(request: Request) {
  try {
    await requireApiSession(["ADMIN"]);
    const body = await request.json().catch(() => null);
    const parsed = actividadSchema.safeParse(body);
    if (!parsed.success) return fail(zodMessage(parsed.error), 422);

    const data = parsed.data;
    let departamentoId = data.departamentoId || null;
    if (!departamentoId) {
      const slug = DEPARTAMENTO_POR_TIPO[data.tipo];
      if (slug) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const dep = await (db.departamento as any).findUnique({ where: { slug } });
        departamentoId = dep?.id ?? null;
      }
    }

    const actividad = await crearActividad({ ...data, departamentoId });
    return ok(actividad, 201);
  } catch (error) {
    return handleError(error);
  }
}
