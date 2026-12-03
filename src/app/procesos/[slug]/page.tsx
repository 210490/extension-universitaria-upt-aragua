import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  Clock3,
  FileText,
  Flag,
  GraduationCap,
  HeartHandshake,
  Lightbulb,
  Music,
  Network,
  Phone,
  Rocket,
  Send,
  ShieldCheck,
  Sparkles,
  Trophy,
  Users,
} from "lucide-react";
import FichaActividad from "@/components/FichaActividad";
import ProgramaForm from "@/components/ProgramaForm";
import EmptyState from "@/components/ui/EmptyState";
import { getSession } from "@/lib/auth";
import {
  INSTITUCION,
  PROCESOS,
  TELEGRAM_URL,
  getProceso,
  type ProcesoSlug,
} from "@/lib/constants";
import { listActividades } from "@/lib/repo";

export const dynamic = "force-dynamic";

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

const DETALLES: Record<
  ProcesoSlug,
  {
    eyebrow: string;
    titulo: string;
    lead: string;
    beneficios: { titulo: string; texto: string; icon: React.ComponentType<{ className?: string }> }[];
    requisitos: string[];
    nota: string;
  }
> = {
  cultura: {
    eyebrow: "Departamento de Cultura",
    titulo: "La identidad cultural también se forma.",
    lead: "Corales, estudiantinas, danza y teatro articulan la sensibilidad artística con la vida universitaria y el territorio aragüeño.",
    beneficios: [
      { titulo: "Agrupaciones estables", texto: "Ciclos anuales con ensayos permanentes y presentaciones institucionales.", icon: Music },
      { titulo: "Formación artística", texto: "Acompañamiento de docentes y cultores con experiencia regional.", icon: Sparkles },
      { titulo: "Circuito cultural", texto: "Participación en encuentros, festivales y actos de la universidad.", icon: Users },
    ],
    requisitos: [
      "Ser estudiante activo, personal universitario o miembro de la comunidad.",
      "Disponibilidad para los ensayos y presentaciones del cronograma.",
      "Completar la inscripción con los datos académicos y específicos del área.",
    ],
    nota: "Las agrupaciones culturales no poseen costo de inscripción. La constancia de participación se emite al cierre del ciclo.",
  },
  deportes: {
    eyebrow: "Departamento de Deportes",
    titulo: "Disciplina, salud y representación universitaria.",
    lead: "Selecciones y escuelas deportivas abiertas a estudiantes y comunidad, con entrenamiento técnico y participación en los Juegos Universitarios.",
    beneficios: [
      { titulo: "Selecciones UPT", texto: "Fútbol sala, baloncesto, voleibol y ajedrez con proyección regional.", icon: Trophy },
      { titulo: "Acondicionamiento", texto: "Planes de entrenamiento orientados al rendimiento y la salud.", icon: HeartHandshake },
      { titulo: "Planilla automática", texto: "Al inscribirte en una disciplina deportiva, tu planilla PDF se genera al instante.", icon: FileText },
    ],
    requisitos: [
      "Presentar constancia de aptitud física vigente (para selecciones).",
      "Asistir a las evaluaciones diagnósticas del departamento.",
      "Cumplir con el cronograma de entrenamientos y competencias.",
    ],
    nota: "Las disciplinas deportivas son gratuitas. El departamento coordina el chequeo médico y la indumentaria de representación.",
  },
  acreditables: {
    eyebrow: "Unidades Acreditables",
    titulo: "Cupos controlados para complementar tu formación.",
    lead: "Unidades curriculares de actividad física, cultura, ambiente e idiomas que aportan créditos académicos y competencias para la vida universitaria.",
    beneficios: [
      { titulo: "Control de cupos", texto: "Cada unidad posee un límite máximo validado en tiempo real.", icon: Users },
      { titulo: "Valor curricular", texto: "Reconocimiento académico según la normativa institucional vigente.", icon: Award },
      { titulo: "Oferta diversa", texto: "Salud, patrimonio, sustentabilidad e idiomas en un mismo proceso.", icon: BookOpen },
    ],
    requisitos: [
      "Estar inscrito en el período académico activo.",
      "Seleccionar la unidad acreditable y registrar PNF, trayecto y sección.",
      "Respetar el cupo máximo; una vez agotado, el sistema bloquea nuevas solicitudes.",
    ],
    nota: "La aprobación de la unidad depende de la asistencia mínima y de la evaluación del docente responsable.",
  },
  cursos: {
    eyebrow: "Cursos y Talleres",
    titulo: "Formación continua con certificación institucional.",
    lead: "Programas intensivos y talleres prácticos para fortalecer competencias profesionales, con arancel y validación de comprobante de pago.",
    beneficios: [],
    requisitos: [],
    nota: "",
  },
  emprendimiento: {
    eyebrow: "Emprendimiento Comunitario",
    titulo: "Ideas que se convierten en proyectos productivos.",
    lead: "Acompañamos iniciativas socio-productivas de estudiantes y comunidades con formación, mentoría y vinculación con redes de apoyo.",
    beneficios: [
      { titulo: "Mentoría técnica", texto: "Acompañamiento para modelo de negocio, costos y planificación.", icon: Lightbulb },
      { titulo: "Vinculación", texto: "Conexión con ferias, convocatorias y aliados del ecosistema local.", icon: Network },
      { titulo: "Registro institucional", texto: "Tu iniciativa queda incorporada al mapa de emprendimiento de la UPT.", icon: Rocket },
    ],
    requisitos: [
      "Iniciativa en etapa de idea, prototipo o funcionamiento inicial.",
      "Responsable mayor de edad con cédula de identidad vigente.",
      "Describir el rubro, la comunidad y el problema que atiende el emprendimiento.",
    ],
    nota: "El registro no representa financiamiento automático. La coordinación evaluará el caso y orientará las rutas de apoyo disponibles.",
  },
  proyectos: {
    eyebrow: "Proyectos Socio-Comunitarios",
    titulo: "El PNF se articula con las comunidades.",
    lead: "Registra proyectos de vinculación social con tutor académico, comunidad beneficiada y equipo responsable. La universidad acompaña el ciclo del proyecto.",
    beneficios: [
      { titulo: "Tutoría académica", texto: "Acompañamiento docente durante el diseño y la ejecución.", icon: GraduationCap },
      { titulo: "Impacto territorial", texto: "Priorización de comunidades y problemas identificados participativamente.", icon: Network },
      { titulo: "Seguimiento", texto: "Registro de avances, estados y resultados del proyecto.", icon: CheckCircle2 },
    ],
    requisitos: [
      "Proyecto vinculado a un PNF y a una comunidad organizada.",
      "Tutor académico responsable y equipo de trabajo identificado.",
      "Descripción clara del problema, objetivos y resultados esperados.",
    ],
    nota: "Los proyectos registrados pasan por revisión de pertinencia antes de su incorporación al portafolio institucional.",
  },
  protocolo: {
    eyebrow: "Protocolo Institucional",
    titulo: "Cada acto institucional, con la solemnidad que merece.",
    lead: "Solicita apoyo de protocolo, logística, sonido y acompañamiento institucional para eventos académicos, culturales y comunitarios.",
    beneficios: [
      { titulo: "Ceremonial", texto: "Orientación sobre precedencias, guion y desarrollo del acto.", icon: Flag },
      { titulo: "Logística", texto: "Coordinación de mobiliario, sonido y recursos según disponibilidad.", icon: ShieldCheck },
      { titulo: "Trazabilidad", texto: "Cada solicitud recibe un estado y seguimiento por la coordinación.", icon: FileText },
    ],
    requisitos: [
      "Registrar la solicitud con al menos siete días hábiles de anticipación.",
      "Indicar fecha, hora, lugar y tipo de apoyo requerido.",
      "Designar un responsable de contacto para la coordinación logística.",
    ],
    nota: "La confirmación del apoyo depende de la disponibilidad de recursos y del calendario institucional.",
  },
  graduados: {
    eyebrow: "Seguimiento al Graduado",
    titulo: "La comunidad egresada sigue siendo parte de la UPT.",
    lead: "Actualiza tus datos, conecta con la oferta de formación continua y participa en la red de egresados de la universidad.",
    beneficios: [
      { titulo: "Red de egresados", texto: "Encuentros, actividades y vínculos con otras cohortes.", icon: Users },
      { titulo: "Formación continua", texto: "Prioridad informativa sobre cursos, talleres y postgrados.", icon: BookOpen },
      { titulo: "Vinculación", texto: "Oportunidades para apoyar proyectos y procesos comunitarios.", icon: HeartHandshake },
    ],
    requisitos: [
      "Haber culminado un programa de la UPT Aragua FBF.",
      "Mantener actualizados tus datos de contacto y situación laboral.",
      "Autorizar el uso de tus datos para fines de seguimiento institucional.",
    ],
    nota: "La actualización de datos es voluntaria y gratuita. Puedes modificarla cuando lo requieras.",
  },
};

export function generateStaticParams() {
  return PROCESOS.map((proceso) => ({ slug: proceso.slug }));
}

export async function generateMetadata({ params }: { params: { slug: string } }) {
  const proceso = getProceso(params.slug);
  if (!proceso) return { title: "Proceso no encontrado" };
  return {
    title: proceso.nombre,
    description: proceso.descripcion,
  };
}

export default async function ProcesoPage({ params }: { params: { slug: string } }) {
  const proceso = getProceso(params.slug);
  if (!proceso) notFound();
  if (proceso.slug === "cursos") redirect("/cursos");

  const detalle = DETALLES[proceso.slug];
  const Icon = ICONOS[proceso.icono] ?? Sparkles;
  const session = await getSession();

  const actividades = proceso.tipoActividad
    ? await listActividades({ tipo: proceso.tipoActividad, activo: true })
    : [];

  const esFormulario =
    proceso.slug === "emprendimiento" ||
    proceso.slug === "proyectos" ||
    proceso.slug === "protocolo" ||
    proceso.slug === "graduados";

  return (
    <>
      <section className="relative overflow-hidden border-b border-borde bg-hero-radial py-14 sm:py-16">
        <div className="pointer-events-none absolute inset-0 bg-grid opacity-60 mask-fade-b" />
        <div className="pointer-events-none absolute right-0 top-0 h-72 w-72 rounded-full bg-blue-200/30 blur-3xl" />
        <div className="container-page relative">
          <nav className="flex items-center gap-2 text-[11px] text-slate-400" aria-label="Ruta de navegación">
            <Link href="/" className="hover:text-electrico">Inicio</Link>
            <span>/</span>
            <Link href="/#procesos" className="hover:text-electrico">Procesos</Link>
            <span>/</span>
            <span className="text-slate-600">{proceso.corto}</span>
          </nav>

          <div className="mt-5 grid gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:items-end">
            <div>
              <div className="flex items-center gap-3">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-institucional-700 text-white shadow-lg shadow-institucional-700/20">
                  <Icon className="h-5 w-5" />
                </span>
                <p className="eyebrow">
                  <span className="h-px w-8 bg-electrico" /> {detalle.eyebrow}
                </p>
              </div>
              <h1 className="mt-4 max-w-3xl text-4xl font-semibold leading-[1.08] tracking-tight text-institucional-700 sm:text-5xl">
                {detalle.titulo}
              </h1>
              <p className="mt-4 max-w-2xl text-[14.5px] leading-relaxed text-slate-600">
                {detalle.lead}
              </p>
              <div className="mt-6 flex flex-wrap gap-2.5">
                {proceso.tipoActividad ? (
                  <a href="#oferta" className="btn btn-primary">
                    Ver oferta disponible <ArrowRight className="h-4 w-4" />
                  </a>
                ) : (
                  <a href="#formulario" className="btn btn-primary">
                    Completar registro <ArrowRight className="h-4 w-4" />
                  </a>
                )}
                <a href={TELEGRAM_URL} target="_blank" rel="noreferrer" className="btn btn-secondary">
                  <Send className="h-4 w-4" /> Consultar por Telegram
                </a>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
              <div className="rounded-2xl border border-borde bg-white/85 p-4 shadow-sm backdrop-blur">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-electrico">
                    <CalendarDays className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Período</p>
                    <p className="text-[12.5px] font-semibold text-institucional-700">Inscripciones 2026 abiertas</p>
                  </div>
                </div>
              </div>
              <div className="rounded-2xl border border-borde bg-white/85 p-4 shadow-sm backdrop-blur">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
                    <Phone className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Atención</p>
                    <p className="text-[12.5px] font-semibold text-institucional-700">{INSTITUCION.telefono}</p>
                  </div>
                </div>
              </div>
              <div className="rounded-2xl border border-borde bg-institucional-700 p-4 text-white shadow-sm sm:col-span-2 lg:col-span-1">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 text-blue-200">
                    <Clock3 className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-blue-200">Horario de oficina</p>
                    <p className="text-[12.5px] font-semibold">{INSTITUCION.horario}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {proceso.tipoActividad && (
        <section id="oferta" className="section scroll-mt-24">
          <div className="container-page">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="eyebrow"><span className="h-px w-8 bg-electrico" /> Oferta vigente</p>
                <h2 className="section-title mt-3">
                  {proceso.slug === "acreditables" ? "Unidades con cupos disponibles." : "Actividades abiertas."}
                </h2>
                <p className="section-lead">
                  {proceso.slug === "acreditables"
                    ? "Selecciona una unidad, verifica el cupo y completa tu inscripción con tus datos académicos."
                    : "Revisa el cronograma, la duración y el docente responsable antes de inscribirte."}
                </p>
              </div>
              <span className="chip shrink-0">
                <Users className="h-3.5 w-3.5 text-electrico" /> {actividades.length} actividades activas
              </span>
            </div>

            {actividades.length ? (
              <div className="mt-9 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                {actividades.map((actividad) => (
                  <FichaActividad key={actividad.id} actividad={actividad} />
                ))}
              </div>
            ) : (
              <div className="mt-8">
                <EmptyState
                  title="No hay actividades publicadas por ahora"
                  description="La oferta se actualiza al inicio de cada período. Consulta por Telegram o revisa el catálogo general."
                  action={<Link href="/cursos" className="btn btn-primary btn-sm">Ver catálogo general</Link>}
                />
              </div>
            )}
          </div>
        </section>
      )}

      {esFormulario && (
        <section id="formulario" className="section scroll-mt-24 border-y border-borde bg-nube/60">
          <div className="container-page grid gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:items-start">
            <div className="card p-5 sm:p-7">
              <ProgramaForm slug={proceso.slug as "emprendimiento" | "proyectos" | "protocolo" | "graduados"} session={session} />
            </div>

            <aside className="space-y-4">
              <div className="card p-5">
                <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400">
                  Antes de enviar
                </p>
                <ul className="mt-3 space-y-2.5">
                  {detalle.requisitos.map((requisito) => (
                    <li key={requisito} className="flex items-start gap-2 text-[11.5px] leading-relaxed text-slate-600">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500" />
                      {requisito}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-2xl border border-blue-100 bg-blue-50/70 p-5">
                <p className="flex items-center gap-2 text-[11.5px] font-semibold text-institucional-700">
                  <ShieldCheck className="h-4 w-4 text-electrico" /> {detalle.nota ? "Tenga en cuenta" : "Acompañamiento"}
                </p>
                <p className="mt-2 text-[11px] leading-relaxed text-slate-600">
                  {detalle.nota || "El equipo de extensión puede orientarte durante el proceso."}
                </p>
              </div>

              <div className="card p-5">
                <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400">Contacto directo</p>
                <div className="mt-3 space-y-2.5 text-[11.5px]">
                  <a href={`mailto:${INSTITUCION.email}`} className="flex items-center gap-2 text-slate-600 hover:text-electrico">
                    <Send className="h-3.5 w-3.5 text-electrico" /> {INSTITUCION.email}
                  </a>
                  <a href={`tel:${INSTITUCION.telefono.replace(/[^0-9+]/g, "")}`} className="flex items-center gap-2 text-slate-600 hover:text-electrico">
                    <Phone className="h-3.5 w-3.5 text-electrico" /> {INSTITUCION.telefono}
                  </a>
                  <p className="flex items-start gap-2 text-slate-500">
                    <Users className="mt-0.5 h-3.5 w-3.5 shrink-0 text-electrico" />
                    {INSTITUCION.direccion}
                  </p>
                </div>
              </div>
            </aside>
          </div>
        </section>
      )}

      <section className="section">
        <div className="container-page">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {detalle.beneficios.map((beneficio) => {
              const BeneficioIcon = beneficio.icon;
              return (
                <div key={beneficio.titulo} className="card p-5">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-nube text-electrico ring-1 ring-borde">
                    <BeneficioIcon className="h-4 w-4" />
                  </span>
                  <h3 className="mt-3 text-[13.5px] font-semibold text-institucional-700">{beneficio.titulo}</h3>
                  <p className="mt-1.5 text-[11.5px] leading-relaxed text-slate-500">{beneficio.texto}</p>
                </div>
              );
            })}
          </div>

          <div className="mt-10 grid gap-4 rounded-2xl border border-borde bg-nube/60 p-5 sm:grid-cols-3">
            {[
              { icon: FileText, titulo: "Planilla oficial", texto: "Documento PDF con código QR de validación." },
              { icon: Clock3, titulo: "Respuesta oportuna", texto: "La coordinación revisa cada solicitud registrada." },
              { icon: ShieldCheck, titulo: "Datos protegidos", texto: "Uso exclusivo para la gestión de extensión." },
            ].map((item) => {
              const ItemIcon = item.icon;
              return (
                <div key={item.titulo} className="flex items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-electrico ring-1 ring-borde">
                    <ItemIcon className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-[12px] font-semibold text-institucional-700">{item.titulo}</p>
                    <p className="mt-0.5 text-[10.5px] leading-relaxed text-slate-500">{item.texto}</p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
            <Link href="/#procesos" className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-slate-500 hover:text-electrico">
              <ArrowLeft className="h-3.5 w-3.5" /> Ver todos los procesos
            </Link>
            <div className="flex gap-2">
              <Link href="/cursos" className="btn btn-secondary btn-sm">
                <BookOpen className="h-3.5 w-3.5" /> Catálogo completo
              </Link>
              <a href={TELEGRAM_URL} target="_blank" rel="noreferrer" className="btn btn-primary btn-sm">
                <Send className="h-3.5 w-3.5" /> Escribir por Telegram
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
