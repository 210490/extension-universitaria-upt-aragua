"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  CalendarDays,
  ChevronRight,
  ExternalLink,
  FileBarChart2,
  GalleryHorizontalEnd,
  GraduationCap,
  Home,
  Images,
  LayoutDashboard,
  Menu,
  Newspaper,
  ReceiptText,
  Settings2,
  ShieldCheck,
  Sparkles,
  UserRound,
  Users,
  X,
} from "lucide-react";
import type { SessionUser } from "@/types";
import { cn, initials } from "@/lib/utils";

const ICONOS: Record<string, React.ComponentType<{ className?: string }>> = {
  home: Home,
  oferta: BookOpen,
  inscripciones: ReceiptText,
  usuarios: Users,
  programas: Sparkles,
  galeria: Images,
  noticias: Newspaper,
  periodos: CalendarDays,
  reportes: FileBarChart2,
  actividades: GraduationCap,
  estudiantes: Users,
  asistencia: ShieldCheck,
  perfil: UserRound,
  pagos: ReceiptText,
  explorar: GalleryHorizontalEnd,
  ajustes: Settings2,
};

export type NavItem = {
  href: string;
  label: string;
  icon: string;
  badge?: string;
};

const ROLE_LABEL: Record<string, string> = {
  ADMIN: "Coordinación administrativa",
  PROFESOR: "Docente de extensión",
  ESTUDIANTE: "Participante",
};

export default function DashboardShell({
  session,
  nav,
  children,
  demo,
}: {
  session: SessionUser;
  nav: NavItem[];
  children: React.ReactNode;
  demo?: boolean;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [hash, setHash] = useState("");

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    const sync = () => setHash(window.location.search);
    sync();
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const panelHome =
    session.role === "ADMIN"
      ? "/dashboard/admin"
      : session.role === "PROFESOR"
        ? "/dashboard/profesor"
        : "/dashboard/estudiante";

  function isActive(href: string) {
    if (href === panelHome) {
      return pathname === panelHome && !hash.includes("tab=");
    }
    return pathname + hash === href || (hash && href.endsWith(hash.replace("?", "?")));
  }

  return (
    <div className="min-h-[calc(100dvh-68px)] bg-nube/70">
      <div className="container-page flex gap-6 py-6 lg:py-8">
        <aside className="hidden w-64 shrink-0 lg:block">
          <div className="sticky top-24 space-y-4">
            <div className="card overflow-hidden">
              <div className="relative overflow-hidden bg-institucional-700 p-5 text-white">
                <div className="pointer-events-none absolute inset-0 bg-grid opacity-20" />
                <div className="pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full bg-electrico/30 blur-2xl" />
                <div className="relative flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/12 text-[13px] font-bold ring-1 ring-white/15 backdrop-blur">
                    {initials(session.nombres, session.apellidos)}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-[12.5px] font-semibold">
                      {session.nombres} {session.apellidos}
                    </p>
                    <p className="truncate text-[10px] text-blue-200">{ROLE_LABEL[session.role]}</p>
                  </div>
                </div>
                {demo && (
                  <span className="relative mt-3 inline-flex items-center gap-1 rounded-full bg-white/10 px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-blue-100 ring-1 ring-white/10">
                    <Sparkles className="h-2.5 w-2.5" /> Modo demostración
                  </span>
                )}
              </div>

              <nav className="p-2" aria-label="Navegación del panel">
                {nav.map((item) => {
                  const Icon = ICONOS[item.icon] ?? LayoutDashboard;
                  const activo = isActive(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={cn(
                        "group flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-[12px] font-semibold transition-colors",
                        activo
                          ? "bg-blue-50 text-electrico"
                          : "text-slate-600 hover:bg-nube hover:text-institucional-700",
                      )}
                    >
                      <Icon className={cn("h-4 w-4 shrink-0", activo ? "text-electrico" : "text-slate-400 group-hover:text-electrico")} />
                      <span className="flex-1">{item.label}</span>
                      {item.badge ? (
                        <span className="rounded-full bg-electrico px-1.5 py-0.5 text-[9px] font-bold text-white">
                          {item.badge}
                        </span>
                      ) : (
                        <ChevronRight className={cn("h-3 w-3 transition-opacity", activo ? "opacity-60" : "opacity-0 group-hover:opacity-40")} />
                      )}
                    </Link>
                  );
                })}
              </nav>

              <div className="border-t border-borde p-3">
                <Link href="/" className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-[11px] font-semibold text-slate-500 hover:text-electrico">
                  <ExternalLink className="h-3.5 w-3.5" /> Ir al sitio público
                </Link>
              </div>
            </div>

            <div className="rounded-2xl border border-blue-100 bg-blue-50/70 p-4">
              <p className="flex items-center gap-1.5 text-[11px] font-semibold text-institucional-700">
                <ShieldCheck className="h-3.5 w-3.5 text-electrico" /> Soporte de extensión
              </p>
              <p className="mt-1.5 text-[10.5px] leading-relaxed text-slate-600">
                ¿Dudas con el panel? Escribe a vinculacionsociointegral@gmail.com
              </p>
            </div>
          </div>
        </aside>

        <div className="min-w-0 flex-1">
          <div className="mb-4 flex items-center justify-between gap-3 lg:hidden">
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="btn btn-secondary btn-sm"
              aria-label="Abrir navegación del panel"
            >
              <Menu className="h-4 w-4" /> Menú
            </button>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                {ROLE_LABEL[session.role]}
              </span>
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-institucional-700 text-[10px] font-bold text-white">
                {initials(session.nombres, session.apellidos)}
              </span>
            </div>
          </div>

          {children}
        </div>
      </div>

      {open && (
        <div className="fixed inset-0 z-[70] lg:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-institucional-900/45 backdrop-blur-sm"
            onClick={() => setOpen(false)}
            aria-label="Cerrar menú"
          />
          <div className="absolute inset-y-0 left-0 w-[82%] max-w-xs overflow-y-auto bg-white p-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <p className="text-[13px] font-semibold text-institucional-700">Mi panel</p>
              <button type="button" onClick={() => setOpen(false)} className="rounded-lg p-1.5 text-slate-400 hover:bg-nube" aria-label="Cerrar menú">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-4 rounded-xl bg-institucional-700 p-4 text-white">
              <p className="text-[12.5px] font-semibold">{session.nombres} {session.apellidos}</p>
              <p className="text-[10px] text-blue-200">{ROLE_LABEL[session.role]}</p>
            </div>
            <nav className="mt-3 space-y-1">
              {nav.map((item) => {
                const Icon = ICONOS[item.icon] ?? LayoutDashboard;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-[12px] font-semibold text-slate-600 hover:bg-nube"
                  >
                    <Icon className="h-4 w-4 text-slate-400" /> {item.label}
                  </Link>
                );
              })}
            </nav>
            <Link href="/" className="mt-4 flex items-center gap-2 border-t border-borde px-3 pt-3 text-[11px] font-semibold text-slate-500">
              <ExternalLink className="h-3.5 w-3.5" /> Sitio público
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
