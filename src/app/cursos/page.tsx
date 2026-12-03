import Link from "next/link";
import { Award, BookOpen, CalendarDays, Filter, Music, Search, Trophy, Users } from "lucide-react";
import FichaActividad from "@/components/FichaActividad";
import EmptyState from "@/components/ui/EmptyState";
import { listActividades } from "@/lib/repo";
import { TIPOS_ACTIVIDAD } from "@/lib/constants";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Cursos, talleres y actividades",
  description:
    "Catálogo de cursos de extensión, talleres, disciplinas deportivas, agrupaciones culturales y unidades acreditables de la UPT Aragua FBF.",
};

const FILTROS = [
  { value: "", label: "Todas", icon: Filter },
  ...TIPOS_ACTIVIDAD.filter((tipo) =>
    ["CURSO", "TALLER", "DEPORTE", "CULTURA", "ACREDITABLE"].includes(tipo.value),
  ).map((tipo) => ({
    ...tipo,
    icon:
      tipo.value === "CULTURA"
        ? Music
        : tipo.value === "DEPORTE"
          ? Trophy
          : tipo.value === "ACREDITABLE"
            ? Award
            : BookOpen,
  })),
];

export default async function CursosPage({
  searchParams,
}: {
  searchParams: { tipo?: string; q?: string };
}) {
  const actividades = await listActividades({ activo: true });
  const tipo = searchParams.tipo ?? "";
  const q = (searchParams.q ?? "").trim().toLowerCase();

  const filtradas = actividades.filter((actividad) => {
    const coincideTipo = !tipo || actividad.tipo === tipo;
    const coincideTexto =
      !q ||
      actividad.titulo.toLowerCase().includes(q) ||
      actividad.resena.toLowerCase().includes(q) ||
      (actividad.profesor &&
        `${actividad.profesor.nombres} ${actividad.profesor.apellidos}`.toLowerCase().includes(q));
    return coincideTipo && coincideTexto;
  });

  const conteo = (value: string) =>
    value ? actividades.filter((a) => a.tipo === value).length : actividades.length;

  return (
    <>
      <section className="relative overflow-hidden border-b border-borde bg-hero-radial py-14 sm:py-16">
        <div className="pointer-events-none absolute inset-0 bg-grid opacity-60 mask-fade-b" />
        <div className="pointer-events-none absolute right-10 top-0 h-64 w-64 rounded-full bg-blue-200/30 blur-3xl" />
        <div className="container-page relative">
          <nav className="flex items-center gap-2 text-[11px] text-slate-400" aria-label="Ruta de navegación">
            <Link href="/" className="hover:text-electrico">Inicio</Link>
            <span>/</span>
            <span className="text-slate-600">Cursos y actividades</span>
          </nav>

          <div className="mt-5 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <p className="eyebrow">
                <span className="h-px w-8 bg-electrico" /> Catálogo 2026
              </p>
              <h1 className="mt-3 text-4xl font-semibold leading-tight tracking-tight text-institucional-700 sm:text-5xl">
                Formación y actividades abiertas.
              </h1>
              <p className="mt-4 text-[14px] leading-relaxed text-slate-600">
                Explora la oferta vigente de extensión universitaria: cursos con certificación,
                talleres, disciplinas deportivas, agrupaciones culturales y unidades acreditables.
              </p>
            </div>

            <form action="/cursos" method="GET" className="w-full max-w-md">
              {tipo && <input type="hidden" name="tipo" value={tipo} />}
              <div className="relative">
                <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="search"
                  name="q"
                  defaultValue={searchParams.q ?? ""}
                  placeholder="Buscar curso, taller o disciplina…"
                  className="input h-12 rounded-2xl pl-11 pr-28 shadow-sm"
                  aria-label="Buscar actividades"
                />
                <button type="submit" className="btn btn-primary btn-sm absolute right-1.5 top-1/2 -translate-y-1/2">
                  Buscar
                </button>
              </div>
            </form>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-2">
            {FILTROS.map((filtro) => {
              const Icon = filtro.icon;
              const activo = tipo === filtro.value;
              const params = new URLSearchParams();
              if (filtro.value) params.set("tipo", filtro.value);
              if (searchParams.q) params.set("q", searchParams.q);
              return (
                <Link
                  key={filtro.value || "todas"}
                  href={`/cursos${params.toString() ? `?${params.toString()}` : ""}`}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-[11.5px] font-semibold transition",
                    activo
                      ? "border-institucional-700 bg-institucional-700 text-white"
                      : "border-borde bg-white text-pizarra hover:border-slate-300",
                  )}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {filtro.label}
                  <span className={cn("rounded-full px-1.5 text-[9.5px]", activo ? "bg-white/20" : "bg-nube text-slate-500")}>
                    {conteo(filtro.value)}
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container-page">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-[12.5px] text-slate-500">
              <strong className="font-semibold text-institucional-700">{filtradas.length}</strong>{" "}
              {filtradas.length === 1 ? "actividad encontrada" : "actividades encontradas"}
              {searchParams.q && (
                <>
                  {" "}para <span className="font-semibold text-institucional-700">“{searchParams.q}”</span>
                </>
              )}
            </p>
            {(tipo || q) && (
              <Link href="/cursos" className="text-[11.5px] font-semibold text-electrico hover:underline">
                Limpiar filtros
              </Link>
            )}
          </div>

          {filtradas.length ? (
            <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {filtradas.map((actividad) => (
                <FichaActividad key={actividad.id} actividad={actividad} />
              ))}
            </div>
          ) : (
            <div className="mt-8">
              <EmptyState
                title="No encontramos actividades con esos criterios"
                description="Pruebe con otro término de búsqueda o revise las categorías disponibles."
                action={
                  <Link href="/cursos" className="btn btn-primary btn-sm">
                    Ver todo el catálogo
                  </Link>
                }
              />
            </div>
          )}

          <div className="mt-10 grid gap-3 rounded-2xl border border-borde bg-nube/60 p-5 sm:grid-cols-3">
            {[
              { icon: Users, titulo: "Cupos controlados", texto: "Cada actividad posee un límite máximo validado por el sistema." },
              { icon: CalendarDays, titulo: "Fechas actualizadas", texto: "Consulte el cronograma y la duración antes de inscribirse." },
              { icon: Award, titulo: "Planilla oficial", texto: "Descargue su comprobante PDF con validación QR." },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.titulo} className="flex items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-electrico ring-1 ring-borde">
                    <Icon className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-[12px] font-semibold text-institucional-700">{item.titulo}</p>
                    <p className="mt-0.5 text-[10.5px] leading-relaxed text-slate-500">{item.texto}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
