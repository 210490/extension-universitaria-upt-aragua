import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  FileCheck2,
  GraduationCap,
  Music,
  Network,
  QrCode,
  Rocket,
  Send,
  ShieldCheck,
  Sparkles,
  Trophy,
  Users,
} from "lucide-react";
import Hero3DWrapper from "@/components/Hero3DWrapper";
import CountUp from "@/components/CountUp";
import FichaActividad from "@/components/FichaActividad";
import { Reveal } from "@/components/Reveal";
import { PROCESOS, TELEGRAM_URL, INSTITUCION } from "@/lib/constants";
import {
  getEstadisticasPublicas,
  listActividades,
  listGaleria,
  listNoticias,
} from "@/lib/repo";
import { formatDate, truncate } from "@/lib/utils";

export const dynamic = "force-dynamic";

const ICONOS: Record<string, React.ComponentType<{ className?: string }>> = {
  music: Music,
  trophy: Trophy,
  award: Award,
  book: BookOpen,
  rocket: Rocket,
  network: Network,
  flag: ShieldCheck,
  graduation: GraduationCap,
};

const PASOS = [
  {
    titulo: "Elige tu proceso",
    texto: "Explora cultura, deportes, acreditables, cursos o programas comunitarios.",
    icon: Sparkles,
  },
  {
    titulo: "Completa tu inscripción",
    texto: "Registra tus datos académicos y la información específica del área.",
    icon: FileCheck2,
  },
  {
    titulo: "Consigna tu pago",
    texto: "Sube la referencia y el comprobante bancario cuando el curso lo requiera.",
    icon: ShieldCheck,
  },
  {
    titulo: "Descarga tu planilla",
    texto: "Obtén tu planilla oficial en PDF con código QR de validación.",
    icon: QrCode,
  },
];

export default async function HomePage() {
  const [stats, actividades, noticias, galeria] = await Promise.all([
    getEstadisticasPublicas(),
    listActividades({ activo: true, limite: 40 }),
    listNoticias(true),
    listGaleria(),
  ]);

  const cursos = actividades
    .filter((a) => a.tipo === "CURSO" || a.tipo === "TALLER")
    .slice(0, 3);
  const destacadas = cursos.length ? cursos : actividades.slice(0, 3);

  return (
    <>
      {/* ------------------------------- HERO ------------------------------- */}
      <section className="relative overflow-hidden bg-hero-radial">
        <div className="pointer-events-none absolute inset-0 bg-grid opacity-70 mask-fade-b" />
        <div className="pointer-events-none absolute -left-32 top-20 h-72 w-72 rounded-full bg-blue-200/30 blur-3xl" />
        <div className="pointer-events-none absolute right-0 top-0 h-[420px] w-[420px] rounded-full bg-electrico/5 blur-3xl" />

        <div className="container-page relative grid items-center gap-10 pb-20 pt-12 lg:grid-cols-[1.02fr_0.98fr] lg:gap-4 lg:pb-24 lg:pt-16">
          <div className="max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-2 rounded-full border border-blue-200/80 bg-white/80 px-3 py-1.5 text-[10.5px] font-bold uppercase tracking-[0.14em] text-electrico shadow-sm backdrop-blur">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-500" />
                </span>
                Inscripciones 2026 abiertas
              </span>
              <span className="rounded-full border border-borde bg-white/70 px-3 py-1.5 text-[10.5px] font-semibold text-slate-500 backdrop-blur">
                UPT Aragua FBF
              </span>
            </div>

            <h1 className="mt-5 text-[38px] font-semibold leading-[1.05] tracking-tight text-institucional-700 sm:text-[52px] lg:text-[58px]">
              El conocimiento
              <br className="hidden sm:block" /> se encuentra con la{" "}
              <span className="relative inline-block text-electrico">
                comunidad
                <svg
                  className="absolute -bottom-2 left-0 w-full text-electrico/30"
                  height="10"
                  viewBox="0 0 220 10"
                  fill="none"
                  aria-hidden="true"
                >
                  <path d="M2 7C56 2 130 1 218 6" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
                </svg>
              </span>
              .
            </h1>

            <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-slate-600 sm:text-[16px]">
              Formación, cultura, deporte y proyectos socio-productivos que articulan a la
              universidad con los territorios. Inscríbete en línea, consigna tu comprobante y
              descarga tu planilla oficial.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link href="#procesos" className="btn btn-primary">
                Explorar procesos <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/cursos" className="btn btn-secondary">
                Cursos y talleres <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-9 flex flex-wrap items-center gap-x-8 gap-y-4">
              {[
                { valor: stats.beneficiarios, label: "Beneficiarios", suffix: "+" },
                { valor: stats.actividades, label: "Actividades", suffix: "" },
                { valor: stats.comunidades, label: "Comunidades", suffix: "" },
              ].map((item) => (
                <div key={item.label}>
                  <p className="text-[24px] font-bold leading-none tracking-tight text-institucional-700">
                    <CountUp value={item.valor} suffix={item.suffix} />
                  </p>
                  <p className="mt-1 text-[10.5px] font-semibold uppercase tracking-[0.12em] text-slate-400">
                    {item.label}
                  </p>
                </div>
              ))}
              <div className="hidden h-9 w-px bg-borde sm:block" />
              <div className="flex items-center gap-2.5">
                <div className="flex -space-x-2">
                  {["AG", "CR", "YB"].map((iniciales, index) => (
                    <span
                      key={iniciales}
                      className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-institucional-700 text-[9.5px] font-bold text-white shadow-sm"
                      style={{ zIndex: 3 - index, background: index === 1 ? "#1D4ED8" : undefined }}
                    >
                      {iniciales}
                    </span>
                  ))}
                </div>
                <p className="text-[11px] leading-tight text-slate-500">
                  <span className="font-semibold text-institucional-700">+2.500</span>
                  <br />
                  participantes activos
                </p>
              </div>
            </div>
          </div>

          {/* Canvas 3D */}
          <div className="relative mx-auto h-[360px] w-full max-w-[560px] sm:h-[430px] lg:h-[520px]">
            <div className="absolute inset-6 rounded-full bg-[radial-gradient(circle_at_center,rgba(29,78,216,0.14),transparent_65%)]" />
            <div className="absolute inset-0 rounded-[36px] border border-white/60 bg-white/20 backdrop-blur-[2px]" />
            <Hero3DWrapper />

            <div className="absolute left-0 top-8 animate-float rounded-xl border border-white/80 bg-white/85 px-3 py-2.5 shadow-card backdrop-blur-md sm:left-2">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-electrico">
                  <Music className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Cultura</p>
                  <p className="text-[11.5px] font-semibold text-institucional-700">Coral y estudiantina</p>
                </div>
              </div>
            </div>

            <div
              className="absolute bottom-20 left-0 animate-float rounded-xl border border-white/80 bg-white/85 px-3 py-2.5 shadow-card backdrop-blur-md sm:left-4"
              style={{ animationDelay: "1.4s" }}
            >
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-electrico">
                  <Trophy className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Deportes</p>
                  <p className="text-[11.5px] font-semibold text-institucional-700">4 disciplinas activas</p>
                </div>
              </div>
            </div>

            <div
              className="absolute right-0 top-1/3 animate-float rounded-xl border border-white/80 bg-white/85 px-3 py-2.5 shadow-card backdrop-blur-md"
              style={{ animationDelay: "0.7s" }}
            >
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
                  <CheckCircle2 className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Planilla</p>
                  <p className="text-[11.5px] font-semibold text-institucional-700">Validación QR</p>
                </div>
              </div>
            </div>

            <div
              className="absolute bottom-2 right-0 animate-float rounded-xl border border-white/80 bg-institucional-700 px-3.5 py-2.5 text-white shadow-card backdrop-blur-md sm:right-2"
              style={{ animationDelay: "2.1s" }}
            >
              <p className="text-[9.5px] font-bold uppercase tracking-wider text-blue-200">Acreditables</p>
              <p className="mt-0.5 flex items-center gap-1.5 text-[11.5px] font-semibold">
                <Award className="h-3.5 w-3.5 text-blue-300" /> Cupos disponibles
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------ STATS ------------------------------ */}
      <section className="relative z-10 -mt-10">
        <div className="container-page">
          <Reveal className="card overflow-hidden p-0 shadow-[0_24px_60px_-30px_rgba(10,37,64,0.35)]">
            <div className="grid divide-y divide-borde sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
              {[
                {
                  icon: Users,
                  label: "Beneficiarios",
                  value: stats.beneficiarios,
                  suffix: "+",
                  hint: "Comunidad universitaria y territorios",
                },
                {
                  icon: BookOpen,
                  label: "Actividades",
                  value: stats.actividades,
                  suffix: "",
                  hint: "Cursos, talleres y disciplinas",
                },
                {
                  icon: Network,
                  label: "Comunidades",
                  value: stats.comunidades,
                  suffix: "",
                  hint: "Aragua vinculada al territorio",
                },
                {
                  icon: GraduationCap,
                  label: "Graduados",
                  value: stats.egresados,
                  suffix: "+",
                  hint: "Red de seguimiento al egresado",
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.label} className="flex items-start gap-3 p-5 sm:p-6">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-nube text-electrico ring-1 ring-borde">
                      <Icon className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="text-[22px] font-bold leading-none tracking-tight text-institucional-700">
                        <CountUp value={item.value} suffix={item.suffix} />
                      </p>
                      <p className="mt-1 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                        {item.label}
                      </p>
                      <p className="mt-1 text-[10.5px] leading-snug text-slate-400">{item.hint}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </Reveal>
        </div>
      </section>

      {/* ----------------------------- PROCESOS ----------------------------- */}
      <section id="procesos" className="section scroll-mt-24">
        <div className="container-page">
          <Reveal className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="eyebrow">
                <span className="h-px w-8 bg-electrico" /> Procesos departamentales
              </p>
              <h2 className="section-title mt-3">Ocho procesos, una misma conexión.</h2>
              <p className="section-lead">
                Cada área tiene su propio formulario, requisitos y flujo de validación. Todos
                emiten planilla oficial y quedan registrados en el sistema.
              </p>
            </div>
            <Link href="/contacto" className="btn btn-secondary shrink-0">
              ¿No sabes cuál elegir? <ArrowRight className="h-4 w-4" />
            </Link>
          </Reveal>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {PROCESOS.map((proceso, index) => {
              const Icon = ICONOS[proceso.icono] ?? Sparkles;
              return (
                <Reveal key={proceso.slug} delay={index * 0.04}>
                  <Link
                    href={`/procesos/${proceso.slug}`}
                    className="card card-hover group relative flex h-full flex-col overflow-hidden p-5"
                  >
                    <div className="pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full bg-blue-50 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                    <div className="flex items-start justify-between">
                      <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-nube text-electrico ring-1 ring-borde transition-colors duration-300 group-hover:bg-electrico group-hover:text-white">
                        <Icon className="h-5 w-5" />
                      </span>
                      <ArrowUpRight className="h-4 w-4 text-slate-300 transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-electrico" />
                    </div>
                    <h3 className="mt-4 text-[14.5px] font-semibold leading-snug text-institucional-700">
                      {proceso.corto}
                    </h3>
                    <p className="mt-1.5 line-clamp-3 text-[11.5px] leading-relaxed text-slate-500">
                      {proceso.descripcion}
                    </p>
                    <span className="mt-4 inline-flex items-center gap-1 text-[11px] font-semibold text-electrico">
                      Gestionar proceso
                      <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </Link>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* ---------------------------- CURSOS ---------------------------- */}
      <section className="section bg-nube/70">
        <div className="container-page">
          <Reveal className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="eyebrow">
                <span className="h-px w-8 bg-electrico" /> Formación continua
              </p>
              <h2 className="section-title mt-3">Cursos y talleres destacados.</h2>
              <p className="section-lead">
                Certificación institucional, docentes especialistas y procesos de inscripción con
                comprobante de pago validado.
              </p>
            </div>
            <Link href="/cursos" className="btn btn-secondary shrink-0">
              Ver catálogo completo <ArrowRight className="h-4 w-4" />
            </Link>
          </Reveal>

          <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {destacadas.map((actividad, index) => (
              <Reveal key={actividad.id} delay={index * 0.06}>
                <FichaActividad actividad={actividad} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* --------------------------- CÓMO INSCRIBIRSE --------------------------- */}
      <section className="section">
        <div className="container-page grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:items-start">
          <Reveal>
            <p className="eyebrow">
              <span className="h-px w-8 bg-electrico" /> Ruta de inscripción
            </p>
            <h2 className="section-title mt-3">Cuatro pasos para vincularte.</h2>
            <p className="section-lead">
              Un flujo claro, con seguimiento en línea y documentos oficiales. Si necesitas apoyo,
              el equipo de extensión te acompaña por Telegram o en oficina.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/registro" className="btn btn-primary">
                Crear mi cuenta <ArrowRight className="h-4 w-4" />
              </Link>
              <a href={TELEGRAM_URL} target="_blank" rel="noreferrer" className="btn btn-secondary">
                <Send className="h-4 w-4" /> Solicitar orientación
              </a>
            </div>
            <div className="mt-8 rounded-2xl border border-borde bg-nube/60 p-5">
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-slate-400">
                Importante
              </p>
              <p className="mt-2 text-[12.5px] leading-relaxed text-slate-600">
                La planilla oficial incluye un código QR verificable. Cualquier persona puede
                comprobar su autenticidad desde{" "}
                <Link href="/validar" className="font-semibold text-electrico">
                  Validar planilla
                </Link>
                .
              </p>
            </div>
          </Reveal>

          <div className="grid gap-4 sm:grid-cols-2">
            {PASOS.map((paso, index) => {
              const Icon = paso.icon;
              return (
                <Reveal key={paso.titulo} delay={index * 0.06}>
                  <div className="card card-hover relative h-full overflow-hidden p-5">
                    <span className="absolute right-4 top-3 text-[42px] font-bold leading-none text-slate-100">
                      0{index + 1}
                    </span>
                    <span className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-electrico">
                      <Icon className="h-4 w-4" />
                    </span>
                    <h3 className="relative mt-4 text-[14px] font-semibold text-institucional-700">
                      {paso.titulo}
                    </h3>
                    <p className="relative mt-1.5 text-[12px] leading-relaxed text-slate-500">
                      {paso.texto}
                    </p>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* ----------------------------- NOTICIAS ----------------------------- */}
      <section className="section border-y border-borde bg-nube/60">
        <div className="container-page">
          <Reveal className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="eyebrow">
                <span className="h-px w-8 bg-electrico" /> Actualidad universitaria
              </p>
              <h2 className="section-title mt-3">Noticias de extensión.</h2>
            </div>
            <span className="chip shrink-0">
              <CalendarDays className="h-3.5 w-3.5 text-electrico" /> {INSTITUCION.horario}
            </span>
          </Reveal>

          <div className="mt-9 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {noticias.slice(0, 3).map((noticia, index) => (
              <Reveal key={noticia.id} delay={index * 0.05}>
                <Link
                  href={`/noticias/${noticia.id}`}
                  className="card card-hover group flex h-full flex-col overflow-hidden"
                >
                  <div className="relative h-44 overflow-hidden bg-nube">
                    {noticia.imagenUrl ? (
                      <Image
                        src={noticia.imagenUrl}
                        alt={noticia.titulo}
                        fill
                        unoptimized
                        sizes="(max-width: 768px) 100vw, 33vw"
                        className="object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                    ) : (
                      <div className="absolute inset-0 bg-gradient-to-br from-institucional-700 to-electrico" />
                    )}
                    <span className="absolute bottom-3 left-3 rounded-full bg-white/90 px-2.5 py-1 text-[9.5px] font-bold uppercase tracking-wider text-institucional-700 backdrop-blur">
                      {formatDate(noticia.createdAt)}
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <h3 className="text-[14.5px] font-semibold leading-snug text-institucional-700 transition-colors group-hover:text-electrico">
                      {noticia.titulo}
                    </h3>
                    <p className="mt-2 line-clamp-3 text-[12px] leading-relaxed text-slate-500">
                      {truncate(noticia.resumen, 160)}
                    </p>
                    <span className="mt-auto inline-flex items-center gap-1 pt-4 text-[11.5px] font-semibold text-electrico">
                      Leer noticia <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ----------------------------- GALERÍA ----------------------------- */}
      <section className="section">
        <div className="container-page">
          <Reveal className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="eyebrow">
                <span className="h-px w-8 bg-electrico" /> Memoria visual
              </p>
              <h2 className="section-title mt-3">La comunidad en imágenes.</h2>
              <p className="section-lead">
                Festivales, competencias, jornadas comunitarias y actos institucionales.
              </p>
            </div>
            <Link href="/galeria" className="btn btn-secondary shrink-0">
              Abrir galería <ArrowUpRight className="h-4 w-4" />
            </Link>
          </Reveal>

          <div className="mt-9 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {galeria.slice(0, 6).map((item, index) => (
              <Reveal
                key={item.id}
                delay={index * 0.04}
                className={index === 0 || index === 5 ? "col-span-2 row-span-1" : ""}
              >
                <Link
                  href="/galeria"
                  className="group relative block h-40 overflow-hidden rounded-2xl border border-borde sm:h-48"
                >
                  <Image
                    src={item.imagenUrl}
                    alt={item.titulo}
                    fill
                    unoptimized
                    sizes="(max-width: 640px) 50vw, 25vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-institucional-700/75 via-transparent to-transparent opacity-80" />
                  <p className="absolute bottom-3 left-3 right-3 line-clamp-2 text-[11.5px] font-semibold text-white">
                    {item.titulo}
                  </p>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ------------------------------- CTA ------------------------------- */}
      <section className="pb-20">
        <div className="container-page">
          <Reveal className="relative overflow-hidden rounded-3xl bg-institucional-700 px-6 py-12 text-white sm:px-12 sm:py-14">
            <div className="pointer-events-none absolute inset-0 bg-grid opacity-20" />
            <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full border border-white/10" />
            <div className="pointer-events-none absolute -right-10 -top-10 h-52 w-52 rounded-full border border-white/10" />
            <div className="pointer-events-none absolute bottom-0 right-24 h-40 w-40 rounded-full bg-electrico/30 blur-3xl" />

            <div className="relative flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
              <div className="max-w-2xl">
                <p className="eyebrow-light">
                  <span className="h-px w-8 bg-blue-300" /> Extensión universitaria
                </p>
                <h2 className="mt-3 text-3xl font-semibold leading-tight tracking-tight text-white sm:text-4xl">
                  Tu conocimiento también transforma territorios.
                </h2>
                <p className="mt-3 max-w-xl text-[13.5px] leading-relaxed text-slate-300">
                  Inscríbete, participa y construye comunidad junto a la UPT Aragua «Federico Brito
                  Figueroa».
                </p>
              </div>
              <div className="flex w-full flex-col gap-2.5 sm:w-auto sm:flex-row">
                <Link href="/registro" className="btn bg-white text-institucional-700 hover:bg-blue-50">
                  Inscribirme ahora <ArrowRight className="h-4 w-4" />
                </Link>
                <a href={TELEGRAM_URL} target="_blank" rel="noreferrer" className="btn border border-white/20 bg-white/10 text-white hover:bg-white/15">
                  <Send className="h-4 w-4" /> Hablar por Telegram
                </a>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}


