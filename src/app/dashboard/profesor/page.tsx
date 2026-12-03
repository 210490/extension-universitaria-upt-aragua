import { redirect } from "next/navigation";
import ProfesorDashboard, { type ProfesorData } from "@/components/ProfesorDashboard";
import { getSession } from "@/lib/auth";
import {
  construirSesion,
  listActividades,
  listInscripciones,
} from "@/lib/repo";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Panel docente",
  description: "Gestión de actividades asignadas, estudiantes y asistencia.",
};

export default async function ProfesorPage({
  searchParams,
}: {
  searchParams: { tab?: string };
}) {
  const session = await getSession();
  if (!session) redirect("/login?next=/dashboard/profesor");
  if (session.role !== "PROFESOR" && session.role !== "ADMIN") {
    redirect("/dashboard/estudiante");
  }

  const [actividades, inscripciones] = await Promise.all([
    listActividades({ profesorId: session.id }),
    listInscripciones({ profesorId: session.id }),
  ]);

  const data: ProfesorData = {
    actividades,
    inscripciones,
    session: construirSesion(session),
  };

  return <ProfesorDashboard data={data} initialTab={searchParams.tab ?? "resumen"} />;
}
