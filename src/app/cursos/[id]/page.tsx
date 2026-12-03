import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Building2,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  Clock3,
  Copy,
  Download,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  UserRound,
  Users,
} from "lucide-react";
import InscripcionModal from "@/components/InscripcionModal";
import FichaActividad from "@/components/FichaActividad";
import StatusBadge from "@/components/ui/StatusBadge";
import { getSession } from "@/lib/auth";
import { getActividad, listActividades } from "@/lib/repo";
import {
  formatCurrency,
  formatDate,
  porcentaje,
  tituloTipo,
  truncate,
} from "@/lib/utils";
import { INSTITUCION } from "@/lib/constants";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: { id: string } }) {
  const actividad = await getActividad(params.id);
  if (!actividad) return { title: "Actividad no encontrada" };
  return {
    title: actividad.titulo,
    description: truncate(actividad.resena, 160),
  };
}

export default async function ActividadDetallePage({ params }: { params: { id: string } }) {
  const [actividad, session] = await Promise.all([getActividad(params.id), getSession()]);
  if (!actividad) notFound();

  const puedeVerInactiva = session?.role === "ADMIN" || session?.role === "PROFESOR";
  if (!actividad.activo && !puedeVerInactiva) notFound();

  const relacionadas = (await listActividades({ tipo: actividad.tipo, activo: true }))
    .filter((item) => item.id !== actividad.id)
    .slice(0, 3);

  const inscritos = actividad.inscritos ?? 0;
  const ocupacion = porcentaje(inscritos, actividad.cuposMaximos);
  const disponibles = Math.max(actividad.cuposMaximos - inscritos, 0);

  return (
    <>
      <section className="border-b border-borde bg-nube/50">
        <div className="container-page py-5">
          <nav className="flex flex-wrap items-center gap-2 text-[11px] text-slate-400" aria-label="Ruta de navegación">
            <Link href="/" className="hover:text-electrico">Inicio</Link>
            <span>/</span>
            <Link href="/cursos" className="hover:text-electrico">Cursos y actividades</Link>
            <span>/</span>
            <span className="max-w-[240px] truncate text-slate-600">{actividad.titulo}</span>
          </nav>
        </div>
      </section>

      <section className="relative overflow-hidden bg-hero-radial pb-10 pt-8">
        <div className="pointer-events-none absolute inset-0 bg-grid opacity-50 mask-fade-b" />
        <div className="container-page relative">
          <div className="grid gap-8 lg:grid-cols-[1.35fr_0.65fr]">
            <div>
              <div className="relative h-56 overflow-hidden rounded-2xl border border-white shadow-card sm:h-72">
                {actividad.imagenUrl ? (
                  <Image
                    src={actividad.imagenUrl}
                    alt={actividad.titulo}
                    fill
                    unoptimized
                    priority
                    sizes="(max-width: 1024px) 100vw, 65vw"
                    className="object-cover"
                  />
                ) : (
                  <div className="absolute inset-0 bg-gradient-to-br from-institucional-700 to-electrico" />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-institucional-700/80 via-institucional-700/20 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-white/95 px-2.5 py-1 text-[9.5px] font-bold uppercase tracking-wider text-institucional-700">
                      {tituloTipo(actividad.tipo)}
                    </span>
                    {!actividad.activo && (
                      <span className="rounded-full bg-red-600 px-2.5 py-1 text-[9.5px] font-bold uppercase tracking-wider text-white">
                        Inactiva
                      </span>
                    )}
                  </div>
                  <h1 className="mt-3 max-w-3xl text-2xl font-semibold leading-tight tracking-tight text-white sm:text-3xl">
                    {actividad.titulo}
                  </h1>
                  <p className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-slate-200">
                    <span className="inline-flex items-center gap-1.5">
                      <Clock3 className="h-3.5 w-3.5" /> {actividad.duracion}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <CalendarDays className="h-3.5 w-3.5" /> Inicia {formatDate(actividad.fechaInicio)}
                    </span>
                    {actividad.profesor && (
                      <span className="inline-flex items-center gap-1.5">
                        <UserRound className="h-3.5 w-3.5" /> {actividad.profesor.nombres}{" "}
                        {actividad.profesor.apellidos}
                      </span>
                    )}
                  </p>
                </div>
              </div>

              <div className="mt-6 grid gap-3 sm:grid-cols-4">
                {[
                  { label: "Duración", valor: actividad.duracion, icon: Clock3 },
                  { label: "Inicio", valor: formatDate(actividad.fechaInicio), icon: CalendarDays },
                  { label: "Cupos", valor: `${disponibles} disponibles`, icon: Users },
                  {
                    label: "Arancel",
                    valor: actividad.costo > 0 ? formatCurrency(actividad.costo) : "Sin costo",
                    icon: Award,
                  },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <div key={item.label} className="card p-4">
                      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-electrico">
                        <Icon className="h-4 w-4" />
                      </span>
                      <p className="mt-2.5 text-[9.5px] font-bold uppercase tracking-wider text-slate-400">
                        {item.label}
                      </p>
                      <p className="mt-0.5 text-[12px] font-semibold leading-snug text-institucional-700">
                        {item.valor}
                      </p>
                    </div>
                  );
                })}
              </div>

              <div className="mt-7 space-y-6">
                <div className="card p-6">
                  <h2 className="flex items-center gap-2 text-[16px] font-semibold text-institucional-700">
                    <ClipboardList className="h-4 w-4 text-electrico" /> Sobre esta actividad
                  </h2>
                  <p className="mt-3 whitespace-pre-line text-[13px] leading-relaxed text-slate-600">
                    {actividad.resena}
                  </p>
                </div>

                {actividad.cronograma && (
                  <div className="card p-6">
                    <h2 className="flex items-center gap-2 text-[16px] font-semibold text-institucional-700">
                      <CalendarDays className="h-4 w-4 text-electrico" /> Cronograma
                    </h2>
                    <p className="mt-3 whitespace-pre-line text-[13px] leading-relaxed text-slate-600">
                      {actividad.cronograma}
                    </p>
                  </div>
                )}

                {actividad.costo > 0 && (
                  <div className="card overflow-hidden">
                    <div className="flex items-center gap-2 border-b border-borde bg-nube/60 px-6 py-4">
                      <Building2 className="h-4 w-4 text-electrico" />
                      <h2 className="text-[14px] font-semibold text-institucional-700">
                        Datos bancarios para el pago
                      </h2>
                    </div>
                    <div className="p-6">
                      <p className="text-[12.5px] leading-relaxed text-slate-600">
                        {actividad.datosBancarios || "Consulte los datos con la coordinación."}
                      </p>
                      <div className="mt-4 grid gap-2 sm:grid-cols-3">
                        <div className="rounded-xl bg-nube p-3">
                          <p className="text-[9px] font-bold uppercase tracking-wider text-slate-400">Arancel</p>
                          <p className="mt-0.5 text-[13px] font-bold text-institucional-700">
                            {formatCurrency(actividad.costo)}
                          </p>
                        </div>
                        <div className="rounded-xl bg-nube p-3">
                          <p className="text-[9px] font-bold uppercase tracking-wider text-slate-400">Modalidad de pago</p>
                          <p className="mt-0.5 text-[12px] font-semibold text-institucional-700">Transferencia</p>
                        </div>
                        <div className="rounded-xl bg-nube p-3">
                          <p className="text-[9px] font-bold uppercase tracking-wider text-slate-400">Comprobante</p>
                          <p className="mt-0.5 text-[12px] font-semibold text-institucional-700">PDF o imagen</p>
                        </div>
                      </div>
                      <p className="mt-4 flex items-start gap-1.5 text-[10.5px] leading-relaxed text-slate-400">
                        <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                        Conserve su referencia bancaria. La coordinación validará el pago antes de
                        aprobar la inscripción.
                      </p>
                    </div>
                  </div>
                )}

                <div className="card p-6">
                  <h2 className="flex items-center gap-2 text-[16px] font-semibold text-institucional-700">
                    <CheckCircle2 className="h-4 w-4 text-electrico" /> Requisitos y recomendaciones
                  </h2>
                  <ul className="mt-3 space-y-2">
                    {[
                      "Pertenecer a la comunidad universitaria o registrarse como participante comunitario.",
                      "Consignar datos académicos veraces (PNF, trayecto y sección).",
                      "Para actividades con arancel, adjuntar el comprobante de pago al inscribirse.",
                      "Descargar y conservar la planilla oficial emitida por el sistema.",
                    ].map((item) => (
                      <li key={item} className="flex items-start gap-2 text-[12.5px] leading-relaxed text-slate-600">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            {/* Panel lateral */}
            <aside className="lg:sticky lg:top-24 lg:self-start">
              <div className="card overflow-hidden">
                <div className="border-b border-borde bg-institucional-700 p-5 text-white">
                  <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-blue-200">
                    Inscripción
                  </p>
                  <p className="mt-1 text-[26px] font-bold leading-none">
                    {actividad.costo > 0 ? formatCurrency(actividad.costo) : "Sin costo"}
                  </p>
                  <p className="mt-1.5 text-[11px] text-slate-300">
                    {actividad.costo > 0
                      ? "Pago por transferencia · validación administrativa"
                      : "Actividad gratuita · cupos limitados"}
                  </p>
                </div>

                <div className="p-5">
                  <div className="flex items-center justify-between text-[10.5px] font-semibold uppercase tracking-wider text-slate-400">
                    <span>Cupos ocupados</span>
                    <span>{inscritos} / {actividad.cuposMaximos}</span>
                  </div>
                  <div className="mt-2 h-2 overflow-hidden rounded-full bg-nube">
                    <div
                      className="h-full rounded-full bg-electrico"
                      style={{ width: `${Math.min(ocupacion, 100)}%` }}
                    />
                  </div>
                  <p className="mt-1.5 text-[10.5px] text-slate-500">
                    {disponibles > 0
                      ? `${disponibles} cupos disponibles para este período`
                      : "No hay cupos disponibles"}
                  </p>

                  <div className="mt-5">
                    <InscripcionModal
                      actividad={actividad}
                      session={session}
                      label="Inscribirme ahora"
                      className="w-full"
                    />
                  </div>

                  <div className="mt-4 space-y-2.5 border-t border-borde pt-4">
                    <a
                      href={`tel:${actividad.telefonoContacto}`}
                      className="flex items-center gap-2.5 text-[11.5px] text-slate-600 hover:text-electrico"
                    >
                      <Phone className="h-3.5 w-3.5 text-slate-400" /> {actividad.telefonoContacto}
                    </a>
                    <a
                      href={`mailto:${actividad.emailContacto}`}
                      className="flex items-center gap-2.5 break-all text-[11.5px] text-slate-600 hover:text-electrico"
                    >
                      <Mail className="h-3.5 w-3.5 shrink-0 text-slate-400" /> {actividad.emailContacto}
                    </a>
                    <p className="flex items-start gap-2.5 text-[11.5px] text-slate-600">
                      <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                      {INSTITUCION.direccion}
                    </p>
                  </div>

                  {actividad.profesor && (
                    <div className="mt-4 flex items-center gap-3 rounded-xl bg-nube p-3">
                      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-institucional-700 text-[11px] font-bold text-white">
                        {actividad.profesor.nombres.charAt(0)}
                        {actividad.profesor.apellidos.charAt(0)}
                      </span>
                      <div className="min-w-0">
                        <p className="text-[9px] font-bold uppercase tracking-wider text-slate-400">
                          Facilitador
                        </p>
                        <p className="truncate text-[11.5px] font-semibold text-institucional-700">
                          {actividad.profesor.nombres} {actividad.profesor.apellidos}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-4 rounded-xl border border-borde bg-white p-4">
                <p className="flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-wider text-slate-400">
                  <Download className="h-3.5 w-3.5" /> Planilla oficial
                </p>
                <p className="mt-1.5 text-[11px] leading-relaxed text-slate-500">
                  Después de inscribirte podrás descargar tu planilla en PDF con código QR de
                  validación desde tu panel.
                </p>
                <Link href="/validar" className="mt-2 inline-flex items-center gap-1 text-[10.5px] font-semibold text-electrico">
                  Verificar una planilla <ArrowRight className="h-3 w-3" />
                </Link>
              </div>
            </aside>
          </div>
        </div>
      </section>

      {relacionadas.length > 0 && (
        <section className="section border-t border-borde bg-nube/50">
          <div className="container-page">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="eyebrow">
                  <span className="h-px w-8 bg-electrico" /> También te puede interesar
                </p>
                <h2 className="mt-2 text-2xl font-semibold text-institucional-700">
                  Otras actividades de {tituloTipo(actividad.tipo).toLowerCase()}
                </h2>
              </div>
              <Link href={`/cursos?tipo=${actividad.tipo}`} className="btn btn-secondary btn-sm">
                <ArrowLeft className="h-3.5 w-3.5" /> Ver todas
              </Link>
            </div>
            <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {relacionadas.map((item) => (
                <FichaActividad key={item.id} actividad={item} />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
