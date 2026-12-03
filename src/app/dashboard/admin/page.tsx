import { redirect } from "next/navigation";
import AdminDashboard, { type AdminData } from "@/components/AdminDashboard";
import { getSession } from "@/lib/auth";
import {
  construirSesion,
  getReporteInscripciones,
  getStats,
  listActividades,
  listEmprendimientos,
  listGaleria,
  listInscripciones,
  listNoticias,
  listPeriodos,
  listProfesores,
  listProtocolo,
  listProyectos,
  listSeguimiento,
  listUsuarios,
} from "@/lib/repo";
import type {
  Emprendimiento,
  ProyectoComunitario,
  SeguimientoGraduado,
  SolicitudProtocolo,
} from "@/types";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Panel administrativo",
  description: "Gestión de oferta, inscripciones, pagos, usuarios y reportes.",
};

export default async function AdminPage({
  searchParams,
}: {
  searchParams: { tab?: string };
}) {
  const session = await getSession();
  if (!session) redirect("/login?next=/dashboard/admin");
  if (session.role !== "ADMIN") {
    redirect(session.role === "PROFESOR" ? "/dashboard/profesor" : "/dashboard/estudiante");
  }

  const [
    stats,
    actividades,
    inscripciones,
    usuarios,
    profesores,
    emprendimientos,
    proyectos,
    protocolos,
    graduados,
    galeria,
    noticias,
    periodos,
    reporte,
  ] = await Promise.all([
    getStats(),
    listActividades({}),
    listInscripciones(),
    listUsuarios(),
    listProfesores(),
    listEmprendimientos(),
    listProyectos(),
    listProtocolo(),
    listSeguimiento(),
    listGaleria(),
    listNoticias(false),
    listPeriodos(),
    getReporteInscripciones(),
  ]);

  const data: AdminData = {
    stats,
    actividades,
    inscripciones,
    usuarios,
    profesores,
    emprendimientos: emprendimientos as Emprendimiento[],
    proyectos: proyectos as ProyectoComunitario[],
    protocolos: protocolos as SolicitudProtocolo[],
    graduados: graduados as SeguimientoGraduado[],
    galeria,
    noticias,
    periodos,
    reporte,
    session: construirSesion(session),
  };

  return <AdminDashboard data={data} initialTab={searchParams.tab ?? "resumen"} />;
}
