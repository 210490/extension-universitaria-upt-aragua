"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Award,
  BookOpen,
  ChevronDown,
  Facebook,
  Flag,
  GraduationCap,
  Instagram,
  Layers,
  LogIn,
  Mail,
  Menu,
  Music,
  Network,
  Phone,
  Rocket,
  Send,
  Trophy,
  UserRound,
  X,
  Youtube,
  LayoutDashboard,
  LogOut,
  MapPin,
} from "lucide-react";
import { Logo } from "./Logo";
import { INSTITUCION, PROCESOS, TELEGRAM_URL, type ProcesoConfig } from "@/lib/constants";
import type { SessionUser } from "@/types";
import { cn, initials } from "@/lib/utils";

const ICONOS: Record<string, React.ComponentType<{ className?: string }>> = {
  music: Music,
  trophy: Trophy,
  award: Award,
  book: BookOpen,
  rocket: Rocket,
  network: Network,
  flag: Flag,
  graduation: GraduationCap,
};

const GRUPOS = ["Departamentos", "Programas", "Atención"] as const;

const GRUPO_LABEL: Record<string, string> = {
  Departamentos: "Departamentos y áreas formativas",
  Programas: "Programas de vinculación",
  Atención: "Atención y trámites",
};

const links = [
  { href: "/", label: "Inicio" },
  { href: "/quienes-somos", label: "Quiénes Somos" },
  { href: "/galeria", label: "Galería" },
  { href: "/contacto", label: "Contacto" },
];

function MegaCard({ proceso, onNavigate }: { proceso: ProcesoConfig; onNavigate: () => void }) {
  const Icon = ICONOS[proceso.icono] ?? Layers;
  return (
    <Link
      href={`/procesos/${proceso.slug}`}
      onClick={onNavigate}
      className="group flex gap-3 rounded-xl border border-transparent p-3 transition-colors hover:border-borde hover:bg-nube/80"
    >
      <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-electrico shadow-sm ring-1 ring-borde transition-colors group-hover:bg-electrico group-hover:text-white">
        <Icon className="h-4 w-4" />
      </span>
      <span className="min-w-0">
        <span className="flex items-center gap-1 text-[13px] font-semibold text-institucional-700">
          {proceso.corto}
          <ArrowRight className="h-3 w-3 -translate-x-1 opacity-0 transition-all group-hover:translate-x-0 group-hover:opacity-100" />
        </span>
        <span className="mt-0.5 line-clamp-2 block text-[11.5px] leading-snug text-slate-500">
          {proceso.descripcion}
        </span>
      </span>
    </Link>
  );
}

export default function Navbar({ session }: { session: SessionUser | null }) {
  const pathname = usePathname();
  const router = useRouter();
  const [mega, setMega] = useState(false);
  const [mobile, setMobile] = useState(false);
  const [mobileProcesos, setMobileProcesos] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [userMenu, setUserMenu] = useState(false);
  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMega(false);
    setMobile(false);
    setMobileProcesos(false);
    setUserMenu(false);
  }, [pathname]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMega(false);
        setMobile(false);
        setUserMenu(false);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobile ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobile]);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(event.target as Node)) {
        setMega(false);
        setUserMenu(false);
      }
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));
  const panelUrl = session
    ? session.role === "ADMIN"
      ? "/dashboard/admin"
      : session.role === "PROFESOR"
        ? "/dashboard/profesor"
        : "/dashboard/estudiante"
    : "/login";

  async function cerrarSesion() {
    await fetch("/api/auth/logout", { method: "POST" });
    setUserMenu(false);
    router.push("/");
    router.refresh();
  }

  return (
    <>
      {/* Barra superior institucional */}
      <div className="hidden bg-institucional-700 text-slate-300 lg:block">
        <div className="container-page flex h-9 items-center justify-between text-[11.5px]">
          <div className="flex items-center gap-5">
            <span className="inline-flex items-center gap-1.5">
              <Phone className="h-3 w-3 text-slate-400" /> {INSTITUCION.telefono}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Mail className="h-3 w-3 text-slate-400" /> {INSTITUCION.email}
            </span>
            <span className="inline-flex items-center gap-1.5 text-slate-400">
              <MapPin className="h-3 w-3" /> Maracay, Aragua
            </span>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-slate-400">Síguenos</span>
            <a href={INSTITUCION.redes.instagram} target="_blank" rel="noreferrer" aria-label="Instagram" className="transition-colors hover:text-white">
              <Instagram className="h-3.5 w-3.5" />
            </a>
            <a href={INSTITUCION.redes.facebook} target="_blank" rel="noreferrer" aria-label="Facebook" className="transition-colors hover:text-white">
              <Facebook className="h-3.5 w-3.5" />
            </a>
            <a href={INSTITUCION.redes.x} target="_blank" rel="noreferrer" aria-label="X" className="text-[11px] font-bold transition-colors hover:text-white">
              X
            </a>
            <a href={INSTITUCION.redes.youtube} target="_blank" rel="noreferrer" aria-label="YouTube" className="transition-colors hover:text-white">
              <Youtube className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </div>

      <header
        ref={headerRef}
        className={cn(
          "glass sticky top-0 z-50 border-b border-white/60 transition-shadow duration-300",
          scrolled ? "shadow-[0_8px_30px_-18px_rgba(10,37,64,0.35)]" : "shadow-none",
        )}
      >
        <div className="container-page flex h-[68px] items-center justify-between gap-4">
          <Logo />

          <nav className="hidden items-center gap-0.5 lg:flex" aria-label="Navegación principal">
            {links.slice(0, 2).map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "rounded-lg px-3.5 py-2 text-[13.5px] font-medium transition-colors",
                  isActive(link.href)
                    ? "bg-nube text-electrico"
                    : "text-pizarra hover:bg-nube/70 hover:text-institucional-700",
                )}
              >
                {link.label}
              </Link>
            ))}

            <div className="relative">
              <button
                type="button"
                onClick={() => setMega((value) => !value)}
                aria-expanded={mega}
                aria-haspopup="true"
                className={cn(
                  "flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-[13.5px] font-medium transition-colors",
                  mega || pathname.startsWith("/procesos") || pathname.startsWith("/cursos")
                    ? "bg-nube text-electrico"
                    : "text-pizarra hover:bg-nube/70 hover:text-institucional-700",
                )}
              >
                Procesos y Departamentos
                <ChevronDown
                  className={cn("h-3.5 w-3.5 transition-transform duration-200", mega && "rotate-180")}
                />
              </button>
            </div>

            {links.slice(2).map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "rounded-lg px-3.5 py-2 text-[13.5px] font-medium transition-colors",
                  isActive(link.href)
                    ? "bg-nube text-electrico"
                    : "text-pizarra hover:bg-nube/70 hover:text-institucional-700",
                )}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            {session ? (
              <div className="relative hidden lg:block">
                <button
                  type="button"
                  onClick={() => setUserMenu((value) => !value)}
                  className="flex items-center gap-2 rounded-xl border border-borde bg-white/70 px-2 py-1.5 text-left transition hover:border-slate-300"
                  aria-expanded={userMenu}
                >
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-institucional-700 text-[11px] font-bold text-white">
                    {initials(session.nombres, session.apellidos)}
                  </span>
                  <span className="max-w-[130px] leading-tight">
                    <span className="block truncate text-[12px] font-semibold text-institucional-700">
                      {session.nombres}
                    </span>
                    <span className="block text-[9.5px] font-semibold uppercase tracking-wider text-slate-500">
                      {session.role === "ADMIN" ? "Administrador" : session.role === "PROFESOR" ? "Profesor" : "Estudiante"}
                    </span>
                  </span>
                  <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
                </button>
                <AnimatePresence>
                  {userMenu && (
                    <motion.div
                      initial={{ opacity: 0, y: 6, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 6, scale: 0.98 }}
                      transition={{ duration: 0.16 }}
                      className="absolute right-0 mt-2 w-56 overflow-hidden rounded-xl border border-borde bg-white p-1.5 shadow-card"
                    >
                      <div className="px-3 py-2">
                        <p className="text-[12px] font-semibold text-institucional-700">
                          {session.nombres} {session.apellidos}
                        </p>
                        <p className="truncate text-[11px] text-slate-500">{session.email}</p>
                      </div>
                      <Link
                        href={panelUrl}
                        className="flex items-center gap-2 rounded-lg px-3 py-2 text-[12.5px] font-medium text-pizarra hover:bg-nube"
                      >
                        <LayoutDashboard className="h-3.5 w-3.5" /> Ir a mi panel
                      </Link>
                      <button
                        type="button"
                        onClick={cerrarSesion}
                        className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-[12.5px] font-medium text-red-600 hover:bg-red-50"
                      >
                        <LogOut className="h-3.5 w-3.5" /> Cerrar sesión
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <Link href="/login" className="btn btn-primary btn-sm hidden lg:inline-flex">
                <LogIn className="h-3.5 w-3.5" /> Acceso al Sistema
              </Link>
            )}

            <button
              type="button"
              onClick={() => setMobile(true)}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-borde bg-white text-institucional-700 lg:hidden"
              aria-label="Abrir menú de navegación"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Mega menú */}
        <AnimatePresence>
          {mega && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="absolute left-0 right-0 top-full hidden border-b border-borde bg-white/95 shadow-[0_30px_60px_-30px_rgba(10,37,64,0.35)] backdrop-blur-xl lg:block"
            >
              <div className="container-page grid gap-8 py-7 lg:grid-cols-[1fr_1fr_1fr_0.9fr]">
                {GRUPOS.map((grupo) => (
                  <div key={grupo}>
                    <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">
                      {GRUPO_LABEL[grupo]}
                    </p>
                    <div className="space-y-0.5">
                      {PROCESOS.filter((p) => p.grupo === grupo).map((proceso) => (
                        <MegaCard
                          key={proceso.slug}
                          proceso={proceso}
                          onNavigate={() => setMega(false)}
                        />
                      ))}
                    </div>
                  </div>
                ))}

                <div className="flex flex-col justify-between rounded-2xl bg-institucional-700 p-5 text-white">
                  <div>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-blue-200">
                      <span className="h-1.5 w-1.5 animate-pulse-soft rounded-full bg-emerald-400" />
                      Inscripciones abiertas
                    </span>
                    <h3 className="mt-3 text-[17px] font-semibold leading-snug text-white">
                      Formación que conecta con tu comunidad
                    </h3>
                    <p className="mt-2 text-[11.5px] leading-relaxed text-slate-300">
                      Cursos, deportes, cultura y unidades acreditables con planilla oficial y
                      validación en línea.
                    </p>
                  </div>
                  <div className="mt-5 space-y-2">
                    <Link
                      href="/cursos"
                      onClick={() => setMega(false)}
                      className="flex items-center justify-between rounded-lg bg-white px-3 py-2 text-[12px] font-semibold text-institucional-700 transition hover:bg-blue-50"
                    >
                      Ver catálogo de cursos
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                    <a
                      href={TELEGRAM_URL}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center justify-between rounded-lg bg-white/10 px-3 py-2 text-[12px] font-semibold text-white transition hover:bg-white/15"
                    >
                      Atención por Telegram
                      <Send className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Menú móvil */}
      <AnimatePresence>
        {mobile && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[70] bg-institucional-700/40 backdrop-blur-sm lg:hidden"
            onClick={() => setMobile(false)}
          >
            <motion.aside
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", stiffness: 320, damping: 32 }}
              className="absolute right-0 top-0 flex h-full w-[88%] max-w-sm flex-col bg-white shadow-2xl"
              onClick={(event) => event.stopPropagation()}
            >
              <div className="flex items-center justify-between border-b border-borde px-5 py-4">
                <Logo withText={false} />
                <button
                  type="button"
                  onClick={() => setMobile(false)}
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-borde text-slate-500"
                  aria-label="Cerrar menú"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto px-4 py-4">
                {session && (
                  <div className="mb-3 flex items-center gap-3 rounded-xl bg-nube p-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-institucional-700 text-[13px] font-bold text-white">
                      {initials(session.nombres, session.apellidos)}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-[13px] font-semibold text-institucional-700">
                        {session.nombres} {session.apellidos}
                      </p>
                      <p className="truncate text-[11px] text-slate-500">{session.email}</p>
                    </div>
                  </div>
                )}

                <nav className="space-y-1">
                  {links.slice(0, 2).map((link) => (
                    <Link
                      key={link.href}
                      href={link.href}
                      className={cn(
                        "flex items-center justify-between rounded-xl px-3 py-2.5 text-[14px] font-medium",
                        isActive(link.href) ? "bg-nube text-electrico" : "text-pizarra",
                      )}
                    >
                      {link.label}
                      <ArrowRight className="h-4 w-4 opacity-40" />
                    </Link>
                  ))}

                  <button
                    type="button"
                    onClick={() => setMobileProcesos((value) => !value)}
                    className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-[14px] font-medium text-pizarra"
                    aria-expanded={mobileProcesos}
                  >
                    Procesos y Departamentos
                    <ChevronDown className={cn("h-4 w-4 opacity-50 transition-transform", mobileProcesos && "rotate-180")} />
                  </button>

                  <AnimatePresence initial={false}>
                    {mobileProcesos && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden"
                      >
                        <div className="mb-2 ml-2 space-y-0.5 border-l border-borde pl-3">
                          {PROCESOS.map((proceso) => {
                            const Icon = ICONOS[proceso.icono] ?? Layers;
                            return (
                              <Link
                                key={proceso.slug}
                                href={`/procesos/${proceso.slug}`}
                                className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] text-slate-600 hover:bg-nube"
                              >
                                <Icon className="h-3.5 w-3.5 text-electrico" />
                                {proceso.corto}
                              </Link>
                            );
                          })}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {links.slice(2).map((link) => (
                    <Link
                      key={link.href}
                      href={link.href}
                      className={cn(
                        "flex items-center justify-between rounded-xl px-3 py-2.5 text-[14px] font-medium",
                        isActive(link.href) ? "bg-nube text-electrico" : "text-pizarra",
                      )}
                    >
                      {link.label}
                      <ArrowRight className="h-4 w-4 opacity-40" />
                    </Link>
                  ))}
                </nav>

                <div className="my-4 divider" />

                {session ? (
                  <div className="space-y-2">
                    <Link href={panelUrl} className="btn btn-primary w-full">
                      <LayoutDashboard className="h-4 w-4" /> Ir a mi panel
                    </Link>
                    <button type="button" onClick={cerrarSesion} className="btn btn-secondary w-full text-red-600">
                      <LogOut className="h-4 w-4" /> Cerrar sesión
                    </button>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <Link href="/login" className="btn btn-primary w-full">
                      <LogIn className="h-4 w-4" /> Acceso al Sistema
                    </Link>
                    <Link href="/registro" className="btn btn-secondary w-full">
                      <UserRound className="h-4 w-4" /> Crear cuenta
                    </Link>
                  </div>
                )}

                <div className="mt-6 rounded-xl bg-nube p-4">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Atención directa
                  </p>
                  <a href={`tel:${INSTITUCION.telefono}`} className="mt-2 flex items-center gap-2 text-[12.5px] font-medium text-institucional-700">
                    <Phone className="h-3.5 w-3.5 text-electrico" /> {INSTITUCION.telefono}
                  </a>
                  <a href={`mailto:${INSTITUCION.email}`} className="mt-1.5 flex items-center gap-2 text-[12.5px] font-medium text-institucional-700">
                    <Mail className="h-3.5 w-3.5 text-electrico" /> {INSTITUCION.email}
                  </a>
                  <a href={TELEGRAM_URL} target="_blank" rel="noreferrer" className="mt-3 flex items-center justify-center gap-2 rounded-lg bg-[#229ED9] px-3 py-2 text-[12px] font-semibold text-white">
                    <Send className="h-3.5 w-3.5" /> Escribir por Telegram
                  </a>
                </div>
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
