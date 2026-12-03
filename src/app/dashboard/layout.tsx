import { redirect } from "next/navigation";
import DashboardShell, { type NavItem } from "@/components/DashboardShell";
import { getSession } from "@/lib/auth";
import { isDemoMode } from "@/lib/db";
import { construirSesion } from "@/lib/repo";

export const dynamic = "force-dynamic";

const NAV_ADMIN: NavItem[] = [
  { href: "/dashboard/admin", label: "Resumen general", icon: "home" },
  { href: "/dashboard/admin?tab=oferta", label: "Oferta académica", icon: "oferta" },
  { href: "/dashboard/admin?tab=inscripciones", label: "Inscripciones y pagos", icon: "inscripciones" },
  { href: "/dashboard/admin?tab=usuarios", label: "Usuarios y roles", icon: "usuarios" },
  { href: "/dashboard/admin?tab=programas", label: "Programas y solicitudes", icon: "programas" },
  { href: "/dashboard/admin?tab=galeria", label: "Galería", icon: "galeria" },
  { href: "/dashboard/admin?tab=noticias", label: "Noticias", icon: "noticias" },
  { href: "/dashboard/admin?tab=periodos", label: "Períodos académicos", icon: "periodos" },
  { href: "/dashboard/admin?tab=reportes", label: "Reportes", icon: "reportes" },
];

const NAV_PROFESOR: NavItem[] = [
  { href: "/dashboard/profesor", label: "Resumen docente", icon: "home" },
  { href: "/dashboard/profesor?tab=actividades", label: "Mis actividades", icon: "actividades" },
  { href: "/dashboard/profesor?tab=estudiantes", label: "Estudiantes inscritos", icon: "estudiantes" },
  { href: "/dashboard/profesor?tab=asistencia", label: "Control de asistencia", icon: "asistencia" },
  { href: "/dashboard/profesor?tab=perfil", label: "Mi perfil", icon: "perfil" },
];

const NAV_ESTUDIANTE: NavItem[] = [
  { href: "/dashboard/estudiante", label: "Resumen personal", icon: "home" },
  { href: "/dashboard/estudiante?tab=inscripciones", label: "Mis inscripciones", icon: "inscripciones" },
  { href: "/dashboard/estudiante?tab=pagos", label: "Pagos y comprobantes", icon: "pagos" },
  { href: "/dashboard/estudiante?tab=explorar", label: "Explorar actividades", icon: "explorar" },
  { href: "/dashboard/estudiante?tab=perfil", label: "Mis datos", icon: "perfil" },
];

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  if (!session) redirect("/login?next=/dashboard");

  const nav =
    session.role === "ADMIN"
      ? NAV_ADMIN
      : session.role === "PROFESOR"
        ? NAV_PROFESOR
        : NAV_ESTUDIANTE;

  return (
    <DashboardShell session={construirSesion(session)} nav={nav} demo={isDemoMode}>
      {children}
    </DashboardShell>
  );
}
