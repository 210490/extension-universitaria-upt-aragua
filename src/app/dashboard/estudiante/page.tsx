import { redirect } from "next/navigation";
import EstudianteDashboard, { type EstudianteData } from "@/components/EstudianteDashboard";
import { getSession } from "@/lib/auth";
import {
  construirSesion,
  listActividades,
  listInscripciones,
} from "@/lib/repo";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Panel del participante",
  description: "Mis inscripciones, pagos, planillas y datos personales.",
};

export default async function EstudiantePage({
  searchParams,
}: {
  searchParams: { tab?: string };
}) {
  const session = await getSession();
  if (!session) redirect("/login?next=/dashboard/estudiante");

  if (session.role === "ADMIN") redirect("/dashboard/admin");
  if (session.role === "PROFESOR") redirect("/dashboard/profesor");

  const [inscripciones, actividades] = await Promise.all([
    listInscripciones({ userId: session.id }),
    listActividades({ activo: true }),
  ]);

  const data: EstudianteData = {
    inscripciones,
    actividades,
    session: construirSesion(session),
  };

  return <EstudianteDashboard data={data} initialTab={searchParams.tab ?? "resumen"} />;
}
