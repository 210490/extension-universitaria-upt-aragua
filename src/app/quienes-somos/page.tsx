import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Compass,
  Eye,
  Facebook,
  Globe2,
  GraduationCap,
  HeartHandshake,
  Instagram,
  Mail,
  Music,
  Network,
  Send,
  ShieldCheck,
  Sparkles,
  Target,
  Trophy,
  Users,
} from "lucide-react";
import { Reveal } from "@/components/Reveal";
import CountUp from "@/components/CountUp";
import { INSTITUCION, PROCESOS, TELEGRAM_URL } from "@/lib/constants";
import { getEstadisticasPublicas } from "@/lib/repo";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Quiénes Somos",
  description:
    "Misión, visión, estructura organizativa y autoridades del Departamento de Extensión Universitaria y Vinculación Social de la UPT Aragua FBF.",
};

const ICONOS: Record<string, React.ComponentType<{ className?: string }>> = {
  music: Music,
  trophy: Trophy,
  award: Award,
  book: BookOpen,
  rocket: Sparkles,
  network: Network,
  flag: ShieldCheck,
  graduation: GraduationCap,
};

const AUTORIDADES = [
  {
    nombres: "Edeblangel",
    apellidos: "Vanegas",
    cargo: "Director(a) de Extensión Universitaria",
    correo: "vinculacionsociointegral@gmail.com",
    iniciales: "EV",
  },
  {
    nombres: "María Elena",
    apellidos: "Rodríguez",
    cargo: "Coordinación de Proyectos y Acreditables",
    correo: "vinculacionsociointegral@gmail.com",
    iniciales: "MR",
  },
  {
    nombres: "Luis Alejandro",
    apellidos: "Pérez",
    cargo: "Coordinación de Deportes",
    correo: "vinculacionsociointegral@gmail.com",
    iniciales: "LP",
  },
  {
    nombres: "José Gregorio",
    apellidos: "Martínez",
    cargo: "Coordinación de Cultura",
    correo: "vinculacionsociointegral@gmail.com",
    iniciales: "JM",
  },
];

const VALORES = [
  {
    icon: HeartHandshake,
    titulo: "Compromiso social",
    texto: "La universidad se debe a su pueblo: cada acción formativa retorna a la comunidad.",
  },
  {
    icon: Globe2,
    titulo: "Interculturalidad",
    texto: "Reconocemos y difundimos la diversidad cultural y el patrimonio aragüeño.",
  },
  {
    icon: ShieldCheck,
    titulo: "Transparencia",
    texto: "Procesos documentados, validación en línea y rendición de cuentas permanente.",
  },
  {
    icon: Sparkles,
    titulo: "Innovación",
    texto: "Tecnología al servicio de la gestión académica y la vinculación territorial.",
  },
];

export default async function QuienesSomosPage() {
  const stats = await getEstadisticasPublicas();

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-institucional-700 py-16 text-white sm:py-20">
        <div className="pointer-events-none absolute inset-0 bg-grid opacity-20" />
        <div className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-electrico/30 blur-3xl" />
        <div className="pointer-events-none absolute bottom-0 left-1/3 h-64 w-64 rounded-full border border-white/10" />

        <div className="container-page relative">
          <nav className="flex items-center gap-2 text-[11px] text-slate-400" aria-label="Ruta de navegación">
            <Link href="/" className="hover:text-white">
              Inicio
            </Link>
            <span>/</span>
            <span className="text-slate-200">Quiénes somos</span>
          </nav>

          <div className="mt-6 grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-end">
            <div>
              <p className="eyebrow-light">
                <span className="h-px w-8 bg-blue-300" /> Identidad institucional
              </p>
              <h1 className="mt-3 max-w-2xl text-4xl font-semibold leading-[1.08] tracking-tight text-white sm:text-5xl">
                Extensión que escucha, forma y transforma.
              </h1>
              <p className="mt-4 max-w-2xl text-[14.5px] leading-relaxed text-slate-300">
                Somos el Departamento de Extensión Universitaria y Vinculación Social de la UPT
                Aragua «Federico Brito Figueroa». Articulamos la docencia y la investigación con
                las necesidades reales de nuestras comunidades.
              </p>
              <div className="mt-6 flex flex-wrap gap-2">
                {["Cultura", "Deportes", "Acreditables", "Formación continua", "Proyectos"].map(
                  (item) => (
                    <span
                      key={item}
                      className="rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[10.5px] font-semibold uppercase tracking-wider text-slate-200"
                    >
                      {item}
                    </span>
                  ),
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {[
                { valor: stats.beneficiarios, label: "Beneficiarios", suffix: "+" },
                { valor: stats.actividades, label: "Actividades", suffix: "" },
                { valor: stats.comunidades, label: "Comunidades", suffix: "" },
                { valor: stats.egresados, label: "Egresados", suffix: "+" },
              ].map((item) => (
                <div key={item.label} className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur">
                  <p className="text-[26px] font-bold leading-none tracking-tight text-white">
                    <CountUp value={item.valor} suffix={item.suffix} />
                  </p>
                  <p className="mt-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                    {item.label}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Misión y visión */}
      <section className="section">
        <div className="container-page grid gap-5 lg:grid-cols-2">
          <Reveal>
            <article className="card relative h-full overflow-hidden p-7 sm:p-8">
              <span className="absolute right-6 top-6 flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-electrico">
                <Target className="h-5 w-5" />
              </span>
              <p className="eyebrow">Misión</p>
              <h2 className="mt-3 max-w-md text-2xl font-semibold leading-snug text-institucional-700">
                Formar y acompañar procesos de transformación social desde el conocimiento.
              </h2>
              <p className="mt-4 text-[13.5px] leading-relaxed text-slate-600">
                Promover la participación de estudiantes, docentes y comunidades en actividades
                culturales, deportivas, académicas y socio-productivas, garantizando el acceso
                democrático a la formación continua y la consolidación de una universidad
                territorialmente comprometida con el desarrollo del estado Aragua.
              </p>
              <div className="mt-6 space-y-2.5">
                {[
                  "Articulación permanente entre los PNF y las comunidades.",
                  "Formación integral con pertinencia social y territorial.",
                  "Gestión transparente de cupos, aranceles y validaciones.",
                ].map((item) => (
                  <p key={item} className="flex items-start gap-2 text-[12.5px] text-slate-600">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                    {item}
                  </p>
                ))}
              </div>
            </article>
          </Reveal>

          <Reveal delay={0.08}>
            <article className="card relative h-full overflow-hidden bg-institucional-700 p-7 text-white sm:p-8">
              <div className="pointer-events-none absolute inset-0 bg-grid opacity-20" />
              <span className="absolute right-6 top-6 flex h-11 w-11 items-center justify-center rounded-xl bg-white/10 text-blue-200">
                <Eye className="h-5 w-5" />
              </span>
              <p className="eyebrow-light">Visión</p>
              <h2 className="mt-3 max-w-md text-2xl font-semibold leading-snug text-white">
                Ser referencia regional en vinculación social universitaria.
              </h2>
              <p className="mt-4 text-[13.5px] leading-relaxed text-slate-300">
                Consolidar un sistema de extensión universitaria sostenible, digital y cercano,
                reconocido por la calidad de sus procesos, la formación de ciudadanos críticos y su
                capacidad de responder a las demandas de las comunidades aragüeñas.
              </p>
              <div className="mt-6 grid grid-cols-2 gap-3">
                {[
                  ["2026", "Digitalización total"],
                  ["8", "Procesos integrados"],
                  ["100%", "Trazabilidad"],
                  ["34", "Comunidades activas"],
                ].map(([valor, label]) => (
                  <div key={label} className="rounded-xl border border-white/10 bg-white/5 p-3">
                    <p className="text-[18px] font-bold text-white">{valor}</p>
                    <p className="text-[10px] uppercase tracking-wider text-slate-400">{label}</p>
                  </div>
                ))}
              </div>
            </article>
          </Reveal>
        </div>
      </section>

      {/* Historia + imagen */}
      <section className="section bg-nube/70">
        <div className="container-page grid items-center gap-10 lg:grid-cols-2">
          <Reveal className="relative">
            <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-white shadow-card">
              <Image
                src="/images/galeria/eventos-1.svg"
                alt="Encuentro institucional de la UPT Aragua"
                fill
                unoptimized
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
            <div className="absolute -bottom-6 -right-2 w-56 rounded-2xl border border-borde bg-white p-4 shadow-card sm:right-6">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Desde
              </p>
              <p className="mt-1 text-2xl font-bold text-institucional-700">1979</p>
              <p className="mt-1 text-[11px] leading-snug text-slate-500">
                Formando profesionales comprometidos con Aragua.
              </p>
            </div>
          </Reveal>

          <Reveal delay={0.06}>
            <p className="eyebrow">
              <span className="h-px w-8 bg-electrico" /> Nuestra historia
            </p>
            <h2 className="section-title mt-3">Una universidad que habita su territorio.</h2>
            <p className="mt-4 text-[13.5px] leading-relaxed text-slate-600">
              La UPT Aragua «Federico Brito Figueroa» nace del proceso de transformación de la
              educación universitaria venezolana y asume la extensión como función sustantiva. El
              Departamento de Extensión Universitaria y Vinculación Social coordina la cultura, el
              deporte, las unidades acreditables, la formación continua y los proyectos
              socio-comunitarios que vinculan a cada PNF con su entorno.
            </p>
            <p className="mt-3 text-[13.5px] leading-relaxed text-slate-600">
              Nuestro modelo articula tres dimensiones: la formación integral del estudiante, la
              producción de conocimiento pertinente y la devolución de ese conocimiento a las
              comunidades mediante acciones concretas, medibles y sostenibles.
            </p>

            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {VALORES.map((valor) => {
                const Icon = valor.icon;
                return (
                  <div key={valor.titulo} className="rounded-xl border border-borde bg-white p-4">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-electrico">
                      <Icon className="h-4 w-4" />
                    </span>
                    <p className="mt-2.5 text-[12.5px] font-semibold text-institucional-700">
                      {valor.titulo}
                    </p>
                    <p className="mt-1 text-[11px] leading-relaxed text-slate-500">{valor.texto}</p>
                  </div>
                );
              })}
            </div>
          </Reveal>
        </div>
      </section>

      {/* Estructura */}
      <section id="estructura" className="section scroll-mt-24">
        <div className="container-page">
          <Reveal className="mx-auto max-w-3xl text-center">
            <p className="eyebrow justify-center">
              <span className="h-px w-8 bg-electrico" /> Organización
            </p>
            <h2 className="section-title mt-3">Estructura organizativa</h2>
            <p className="section-lead mx-auto text-center">
              Una dirección que articula ocho procesos con coordinaciones específicas, docentes y
              enlaces comunitarios.
            </p>
          </Reveal>

          <Reveal className="mt-10">
            <div className="mx-auto max-w-md rounded-2xl bg-institucional-700 p-5 text-center text-white shadow-card">
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-blue-200">
                Dirección
              </p>
              <p className="mt-1 text-[16px] font-semibold">
                Departamento de Extensión Universitaria
              </p>
              <p className="mt-1 text-[11.5px] text-slate-300">y Vinculación Social</p>
            </div>
            <div className="mx-auto h-8 w-px bg-borde" />
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {PROCESOS.map((proceso) => {
                const Icon = ICONOS[proceso.icono] ?? Sparkles;
                return (
                  <div key={proceso.slug} className="card card-hover group flex h-full flex-col p-5">
                    <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-nube text-electrico transition-colors group-hover:bg-electrico group-hover:text-white">
                      <Icon className="h-4 w-4" />
                    </span>
                    <h3 className="mt-3 text-[12.5px] font-semibold text-institucional-700">
                      {proceso.nombre}
                    </h3>
                    <p className="mt-1.5 flex-1 text-[11px] leading-relaxed text-slate-500">
                      {proceso.descripcion}
                    </p>
                    <Link
                      href={`/procesos/${proceso.slug}`}
                      className="mt-3 inline-flex items-center gap-1 text-[10.5px] font-semibold text-electrico"
                    >
                      Ir al proceso <ArrowRight className="h-3 w-3" />
                    </Link>
                  </div>
                );
              })}
            </div>
          </Reveal>
        </div>
      </section>

      {/* Autoridades */}
      <section id="autoridades" className="section scroll-mt-24 bg-nube/70">
        <div className="container-page">
          <Reveal className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="eyebrow">
                <span className="h-px w-8 bg-electrico" /> Equipo de gestión
              </p>
              <h2 className="section-title mt-3">Autoridades y coordinaciones.</h2>
            </div>
            <Link href="/contacto" className="btn btn-secondary shrink-0">
              Contactar al equipo <ArrowRight className="h-4 w-4" />
            </Link>
          </Reveal>

          <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {AUTORIDADES.map((persona, index) => (
              <Reveal key={persona.correo} delay={index * 0.05}>
                <article className="card card-hover flex h-full flex-col items-center p-6 text-center">
                  <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-institucional-700 to-electrico text-[18px] font-bold text-white shadow-md">
                    {persona.iniciales}
                  </span>
                  <h3 className="mt-4 text-[14px] font-semibold text-institucional-700">
                    {persona.nombres} {persona.apellidos}
                  </h3>
                  <p className="mt-1 text-[11px] font-semibold uppercase tracking-wider text-electrico">
                    {persona.cargo}
                  </p>
                  <a
                    href={`mailto:${persona.correo}`}
                    className="mt-3 inline-flex items-center gap-1.5 text-[11px] text-slate-500 hover:text-electrico"
                  >
                    <Mail className="h-3.5 w-3.5" /> {persona.correo}
                  </a>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="section">
        <div className="container-page">
          <Reveal className="relative overflow-hidden rounded-3xl border border-borde bg-white p-8 shadow-card sm:p-10">
            <div className="pointer-events-none absolute inset-0 bg-dots opacity-50" />
            <div className="relative flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
              <div className="max-w-2xl">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-electrico">
                  <Compass className="h-5 w-5" />
                </span>
                <h2 className="mt-4 text-2xl font-semibold text-institucional-700 sm:text-3xl">
                  ¿Quieres sumarte a nuestros procesos?
                </h2>
                <p className="mt-2 text-[13px] leading-relaxed text-slate-500">
                  Explora las convocatorias activas, inscríbete en línea y forma parte de la red de
                  extensión de la UPT Aragua FBF.
                </p>
              </div>
              <div className="flex w-full flex-col gap-2.5 sm:w-auto sm:flex-row">
                <Link href="/cursos" className="btn btn-primary">
                  Ver convocatorias <ArrowRight className="h-4 w-4" />
                </Link>
                <a href={TELEGRAM_URL} target="_blank" rel="noreferrer" className="btn btn-secondary">
                  <Send className="h-4 w-4" /> Telegram
                </a>
              </div>
            </div>
          </Reveal>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-4 text-[11px] text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <Users className="h-3.5 w-3.5" /> {INSTITUCION.departamento}
            </span>
            <span className="h-1 w-1 rounded-full bg-slate-300" />
            <a href={INSTITUCION.redes.instagram} className="inline-flex items-center gap-1.5 hover:text-electrico">
              <Instagram className="h-3.5 w-3.5" /> @uptaragua
            </a>
            <span className="h-1 w-1 rounded-full bg-slate-300" />
            <a href={INSTITUCION.redes.facebook} className="inline-flex items-center gap-1.5 hover:text-electrico">
              <Facebook className="h-3.5 w-3.5" /> UPT Aragua FBF
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
