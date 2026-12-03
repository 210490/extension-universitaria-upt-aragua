"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  ArrowUpRight,
  Award,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Download,
  FileText,
  GraduationCap,
  Loader2,
  Mail,
  MapPin,
  Phone,
  QrCode,
  ReceiptText,
  Save,
  Search,
  ShieldCheck,
  Sparkles,
  Upload,
  UserRound,
  Wallet,
  X,
} from "lucide-react";
import Modal from "@/components/ui/Modal";
import StatusBadge from "@/components/ui/StatusBadge";
import EmptyState from "@/components/ui/EmptyState";
import { apiSend } from "@/lib/client";
import { PNF, SECCIONES, TRAYECTOS } from "@/lib/constants";
import type { Actividad, Inscripcion, SessionUser } from "@/types";
import {
  cn,
  formatCedula,
  formatCurrency,
  formatDate,
  formatDateShort,
  initials,
  porcentaje,
  tituloTipo,
} from "@/lib/utils";

export type EstudianteData = {
  inscripciones: Inscripcion[];
  actividades: Actividad[];
  session: SessionUser;
};

const TABS = [
  { id: "resumen", label: "Resumen" },
  { id: "inscripciones", label: "Mis inscripciones" },
  { id: "pagos", label: "Pagos" },
  { id: "explorar", label: "Explorar actividades" },
  { id: "perfil", label: "Mis datos" },
] as const;

type TabId = (typeof TABS)[number]["id"];
type Aviso = { tipo: "ok" | "error"; texto: string } | null;

export default function EstudianteDashboard({
  data,
  initialTab = "resumen",
}: {
  data: EstudianteData;
  initialTab?: string;
}) {
  const [tab, setTab] = useState<TabId>(
    (TABS.some((item) => item.id === initialTab) ? initialTab : "resumen") as TabId,
  );
  const [inscripciones, setInscripciones] = useState(data.inscripciones);
  const [aviso, setAviso] = useState<Aviso>(null);
  const [comprobante, setComprobante] = useState<Inscripcion | null>(null);

  useEffect(() => {
    if (!aviso) return;
    const timer = setTimeout(() => setAviso(null), 4500);
    return () => clearTimeout(timer);
  }, [aviso]);

  function cambiarTab(next: TabId) {
    setTab(next);
    const url = next === "resumen" ? "/dashboard/estudiante" : `/dashboard/estudiante?tab=${next}`;
    window.history.replaceState({}, "", url);
    window.dispatchEvent(new PopStateEvent("popstate"));
  }

  function notificar(tipo: "ok" | "error", texto: string) {
    setAviso({ tipo, texto });
  }

  const resumen = useMemo(() => {
    const aprobadas = inscripciones.filter((i) => i.estado === "APROBADO").length;
    const pendientes = inscripciones.filter((i) => i.estado === "PENDIENTE").length;
    const pagosPendientes = inscripciones.filter(
      (i) => i.actividad && i.actividad.costo > 0 && (!i.pago || !i.pago.verificadoPorAdmin),
    ).length;
    const actividadesIds = new Set(inscripciones.map((i) => i.actividadId));
    const recomendadas = data.actividades.filter((a) => !actividadesIds.has(a.id)).slice(0, 4);
    return { aprobadas, pendientes, pagosPendientes, recomendadas };
  }, [inscripciones, data.actividades]);

  async function anular(inscripcion: Inscripcion) {
    if (!window.confirm(`¿Anular su inscripción en «${inscripcion.actividad?.titulo}»?`)) return;
    const resultado = await apiSend(`/api/inscripciones/${inscripcion.id}`, "DELETE");
    if (!resultado.ok) return notificar("error", resultado.error);
    setInscripciones((prev) => prev.filter((item) => item.id !== inscripcion.id));
    notificar("ok", "Inscripción anulada.");
  }

  return (
    <div className="space-y-5">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow"><span className="h-px w-8 bg-electrico" /> Panel del participante</p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-institucional-700 sm:text-[30px]">
            Hola, {data.session.nombres}
          </h1>
          <p className="mt-1.5 text-[12.5px] text-slate-500">
            Consulta tus inscripciones, consigna pagos y descarga tus planillas oficiales.
          </p>
        </div>
        <div className="flex gap-2">
          <Link href="/cursos" className="btn btn-primary btn-sm">
            <BookOpen className="h-3.5 w-3.5" /> Explorar oferta
          </Link>
          <Link href="/validar" className="btn btn-secondary btn-sm">
            <QrCode className="h-3.5 w-3.5" /> Validar planilla
          </Link>
        </div>
      </header>

      {aviso && (
        <div
          className={cn(
            "sticky top-20 z-30 flex items-start gap-2 rounded-xl border px-4 py-3 text-[12px] shadow-sm",
            aviso.tipo === "ok" ? "border-emerald-200 bg-emerald-50 text-emerald-800" : "border-red-200 bg-red-50 text-red-800",
          )}
          role="status"
        >
          {aviso.tipo === "ok" ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" /> : <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />}
          <span className="flex-1">{aviso.texto}</span>
          <button type="button" onClick={() => setAviso(null)} aria-label="Cerrar aviso"><X className="h-3.5 w-3.5" /></button>
        </div>
      )}

      <div className="overflow-x-auto">
        <div className="flex min-w-max gap-1 rounded-xl border border-borde bg-white p-1 shadow-sm">
          {TABS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => cambiarTab(item.id)}
              className={cn(
                "rounded-lg px-3 py-2 text-[11.5px] font-semibold transition-colors",
                tab === item.id ? "bg-institucional-700 text-white" : "text-slate-500 hover:bg-nube",
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {tab === "resumen" && (
        <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {[
              { label: "Mis inscripciones", value: inscripciones.length, hint: "Actividades registradas", icon: ReceiptText },
              { label: "Aprobadas", value: resumen.aprobadas, hint: "Participación confirmada", icon: CheckCircle2 },
              { label: "En revisión", value: resumen.pendientes, hint: "Esperando validación", icon: Clock3 },
              { label: "Pagos pendientes", value: resumen.pagosPendientes, hint: "Comprobantes por consignar", icon: Wallet },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.label} className="card p-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-[9.5px] font-bold uppercase tracking-wider text-slate-400">{item.label}</p>
                      <p className="mt-1 text-[24px] font-bold leading-none text-institucional-700">{item.value}</p>
                      <p className="mt-1.5 text-[10px] text-slate-500">{item.hint}</p>
                    </div>
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-electrico ring-1 ring-blue-100">
                      <Icon className="h-4 w-4" />
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="grid gap-4 xl:grid-cols-[1.15fr_0.85fr]">
            <div className="card overflow-hidden">
              <div className="flex items-center justify-between border-b border-borde px-4 py-3">
                <p className="text-[12.5px] font-semibold text-institucional-700">Mis inscripciones recientes</p>
                <button type="button" onClick={() => cambiarTab("inscripciones")} className="text-[11px] font-semibold text-electrico">Ver todas</button>
              </div>
              {inscripciones.length ? (
                <div className="divide-y divide-borde">
                  {inscripciones.slice(0, 4).map((inscripcion) => (
                    <div key={inscripcion.id} className="flex flex-col gap-2 p-4 sm:flex-row sm:items-center">
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[12px] font-semibold text-institucional-700">{inscripcion.actividad?.titulo}</p>
                        <p className="text-[10px] text-slate-400">{inscripcion.codigoPlanilla} · {formatDateShort(inscripcion.createdAt)}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <StatusBadge estado={inscripcion.estado} />
                        <a href={`/api/inscripciones/${inscripcion.id}/pdf`} className="rounded-lg p-1.5 text-slate-400 hover:bg-blue-50 hover:text-electrico" aria-label="Descargar planilla">
                          <Download className="h-3.5 w-3.5" />
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-6"><EmptyState title="Aún no tienes inscripciones" description="Explora la oferta y regístrate en la actividad de tu interés." action={<Link href="/cursos" className="btn btn-primary btn-sm">Ver oferta</Link>} /></div>
              )}
            </div>

            <div className="space-y-4">
              <div className="rounded-2xl border border-borde bg-institucional-700 p-4 text-white">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[9.5px] font-bold uppercase tracking-wider text-blue-200">Mi perfil académico</p>
                    <p className="mt-1 text-[14px] font-semibold">{data.session.pnf ?? "PNF no registrado"}</p>
                    <p className="text-[10.5px] text-slate-300">{data.session.trayecto ?? "—"} · Sección {data.session.seccion ?? "—"}</p>
                  </div>
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-[11px] font-bold ring-1 ring-white/15">
                    {initials(data.session.nombres, data.session.apellidos)}
                  </span>
                </div>
                <button type="button" onClick={() => cambiarTab("perfil")} className="mt-3 inline-flex items-center gap-1 text-[10.5px] font-semibold text-blue-200">
                  Actualizar datos <ArrowRight className="h-3 w-3" />
                </button>
              </div>

              <div className="card p-4">
                <p className="text-[12.5px] font-semibold text-institucional-700">Recomendadas para ti</p>
                <div className="mt-3 space-y-2.5">
                  {resumen.recomendadas.length ? resumen.recomendadas.map((actividad) => (
                    <Link key={actividad.id} href={`/cursos/${actividad.id}`} className="group flex items-center gap-2.5 rounded-xl border border-borde p-2.5 hover:border-blue-200">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-nube text-electrico">
                        <Sparkles className="h-3.5 w-3.5" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[11px] font-semibold text-institucional-700 group-hover:text-electrico">{actividad.titulo}</p>
                        <p className="text-[9.5px] text-slate-400">{tituloTipo(actividad.tipo)} · {actividad.costo > 0 ? formatCurrency(actividad.costo) : "Sin costo"}</p>
                      </div>
                      <ArrowUpRight className="h-3.5 w-3.5 text-slate-300 group-hover:text-electrico" />
                    </Link>
                  )) : <p className="rounded-xl bg-nube px-3 py-4 text-center text-[11px] text-slate-500">Ya estás inscrito en toda la oferta disponible.</p>}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === "inscripciones" && (
        <div className="space-y-3">
          {inscripciones.length ? inscripciones.map((inscripcion) => (
            <div key={inscripcion.id} className="card overflow-hidden">
              <div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-start">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-[10px] font-bold tracking-wide text-slate-400">{inscripcion.codigoPlanilla}</span>
                    <StatusBadge estado={inscripcion.estado} />
                    {inscripcion.pago && (
                      <span className={cn("badge", inscripcion.pago.verificadoPorAdmin ? "badge-aprobado" : "badge-pendiente")}>
                        Pago {inscripcion.pago.verificadoPorAdmin ? "verificado" : "en revisión"}
                      </span>
                    )}
                  </div>
                  <h3 className="mt-1.5 text-[14px] font-semibold text-institucional-700">{inscripcion.actividad?.titulo}</h3>
                  <p className="text-[10.5px] text-slate-400">
                    {inscripcion.actividad ? tituloTipo(inscripcion.actividad.tipo) : "—"} · {inscripcion.actividad?.duracion}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[10.5px] text-slate-500">
                    <span className="inline-flex items-center gap-1"><CalendarDays className="h-3 w-3 text-slate-400" /> Inscrito el {formatDate(inscripcion.createdAt)}</span>
                    {inscripcion.actividad?.profesor && (
                      <span className="inline-flex items-center gap-1"><UserRound className="h-3 w-3 text-slate-400" /> {inscripcion.actividad.profesor.nombres} {inscripcion.actividad.profesor.apellidos}</span>
                    )}
                    <span className="inline-flex items-center gap-1"><GraduationCap className="h-3 w-3 text-slate-400" /> {inscripcion.trayecto} · Sec. {inscripcion.seccion}</span>
                  </div>
                  {inscripcion.observaciones && (
                    <p className="mt-2 rounded-lg bg-amber-50 px-2.5 py-1.5 text-[10.5px] text-amber-800">
                      <span className="font-semibold">Observación: </span>{inscripcion.observaciones}
                    </p>
                  )}
                </div>
                <div className="flex shrink-0 flex-wrap gap-2">
                  <a href={`/api/inscripciones/${inscripcion.id}/pdf`} className="btn btn-secondary btn-sm">
                    <Download className="h-3.5 w-3.5" /> Planilla
                  </a>
                  {inscripcion.actividad && inscripcion.actividad.costo > 0 && (!inscripcion.pago || !inscripcion.pago.verificadoPorAdmin) && (
                    <button type="button" onClick={() => setComprobante(inscripcion)} className="btn btn-primary btn-sm">
                      <Upload className="h-3.5 w-3.5" /> {inscripcion.pago ? "Actualizar pago" : "Consignar pago"}
                    </button>
                  )}
                  {inscripcion.estado !== "APROBADO" && (
                    <button type="button" onClick={() => anular(inscripcion)} className="btn btn-ghost btn-sm text-red-500 hover:bg-red-50">
                      <X className="h-3.5 w-3.5" /> Anular
                    </button>
                  )}
                </div>
              </div>
              {inscripcion.actividad?.cronograma && (
                <div className="border-t border-borde bg-nube/50 px-4 py-2.5 text-[10.5px] text-slate-500">
                  <Clock3 className="mr-1 inline h-3 w-3 text-slate-400" /> {inscripcion.actividad.cronograma}
                </div>
              )}
            </div>
          )) : (
            <EmptyState title="No tienes inscripciones registradas" description="Consulta la oferta de cursos, talleres, deportes y cultura." action={<Link href="/cursos" className="btn btn-primary btn-sm">Explorar oferta</Link>} />
          )}
        </div>
      )}

      {tab === "pagos" && (
        <div className="space-y-4">
          <div className="card p-4">
            <p className="text-[13px] font-semibold text-institucional-700">Pagos y comprobantes</p>
            <p className="mt-0.5 text-[10.5px] text-slate-400">
              Consigna la referencia bancaria y adjunta el comprobante. La coordinación validará el pago.
            </p>
          </div>

          {inscripciones.filter((i) => (i.actividad?.costo ?? 0) > 0).length ? (
            <div className="space-y-3">
              {inscripciones.filter((i) => (i.actividad?.costo ?? 0) > 0).map((inscripcion) => (
                <div key={inscripcion.id} className="card p-4">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0">
                      <p className="text-[12.5px] font-semibold text-institucional-700">{inscripcion.actividad?.titulo}</p>
                      <p className="mt-0.5 text-[10.5px] text-slate-400">Arancel: {formatCurrency(inscripcion.actividad?.costo ?? 0)} · {inscripcion.codigoPlanilla}</p>
                      {inscripcion.actividad?.datosBancarios && (
                        <p className="mt-2 max-w-xl rounded-lg bg-nube px-2.5 py-1.5 text-[10px] leading-relaxed text-slate-500">{inscripcion.actividad.datosBancarios}</p>
                      )}
                    </div>
                    <div className="flex shrink-0 flex-col items-start gap-2 sm:items-end">
                      {inscripcion.pago ? (
                        <>
                          <span className={cn("badge", inscripcion.pago.verificadoPorAdmin ? "badge-aprobado" : "badge-pendiente")}>
                            {inscripcion.pago.verificadoPorAdmin ? "Pago verificado" : "En revisión"}
                          </span>
                          <p className="font-mono text-[9.5px] text-slate-400">Ref. {inscripcion.pago.referenciaBancaria}</p>
                          <a href={inscripcion.pago.archivoUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-[10px] font-semibold text-electrico">
                            Ver comprobante <ArrowUpRight className="h-3 w-3" />
                          </a>
                        </>
                      ) : (
                        <span className="badge badge-rechazado">Sin comprobante</span>
                      )}
                      {!inscripcion.pago?.verificadoPorAdmin && (
                        <button type="button" onClick={() => setComprobante(inscripcion)} className="btn btn-primary btn-sm">
                          <Upload className="h-3.5 w-3.5" /> {inscripcion.pago ? "Reemplazar" : "Consignar pago"}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState title="No tienes pagos pendientes" description="Las actividades sin costo no requieren comprobante." />
          )}
        </div>
      )}

      {tab === "explorar" && (
        <div className="space-y-4">
          <div className="card p-4">
            <p className="text-[13px] font-semibold text-institucional-700">Actividades disponibles</p>
            <p className="mt-0.5 text-[10.5px] text-slate-400">{data.actividades.length} actividades activas en el período actual.</p>
          </div>
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {data.actividades.map((actividad) => {
              const inscrito = inscripciones.some((i) => i.actividadId === actividad.id);
              const disponibles = Math.max(actividad.cuposMaximos - (actividad.inscritos ?? 0), 0);
              return (
                <div key={actividad.id} className="card flex h-full flex-col p-4">
                  <div className="flex items-start justify-between gap-2">
                    <span className="badge badge-blue">{tituloTipo(actividad.tipo)}</span>
                    {inscrito ? <span className="badge badge-aprobado">Inscrito</span> : <span className="text-[9.5px] font-semibold text-slate-400">{disponibles} cupos</span>}
                  </div>
                  <h3 className="mt-2 text-[13px] font-semibold leading-snug text-institucional-700">{actividad.titulo}</h3>
                  <p className="mt-1 line-clamp-2 text-[10.5px] leading-relaxed text-slate-500">{actividad.resena}</p>
                  <div className="mt-2.5 flex flex-wrap gap-x-3 gap-y-1 text-[10px] text-slate-500">
                    <span className="inline-flex items-center gap-1"><CalendarDays className="h-3 w-3 text-slate-400" /> {formatDateShort(actividad.fechaInicio)}</span>
                    <span className="inline-flex items-center gap-1"><Clock3 className="h-3 w-3 text-slate-400" /> {actividad.duracion}</span>
                  </div>
                  <div className="mt-auto flex items-center justify-between pt-3">
                    <p className="text-[12px] font-bold text-institucional-700">{actividad.costo > 0 ? formatCurrency(actividad.costo) : "Sin costo"}</p>
                    <Link href={`/cursos/${actividad.id}`} className="btn btn-secondary btn-sm">
                      Ver detalle <ArrowRight className="h-3 w-3" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
          {!data.actividades.length && <EmptyState title="Sin actividades disponibles" description="La oferta se actualiza al inicio de cada período." />}
        </div>
      )}

      {tab === "perfil" && <PerfilEstudiante session={data.session} notificar={notificar} />}

      <ModalComprobante
        inscripcion={comprobante}
        onClose={() => setComprobante(null)}
        onSaved={(actualizada) => {
          setInscripciones((prev) => prev.map((item) => (item.id === actualizada.id ? actualizada : item)));
          setComprobante(null);
          notificar("ok", "Comprobante consignado. La coordinación validará el pago.");
          cambiarTab("pagos");
        }}
        notificar={notificar}
      />
    </div>
  );
}

function PerfilEstudiante({
  session,
  notificar,
}: {
  session: SessionUser;
  notificar: (tipo: "ok" | "error", texto: string) => void;
}) {
  const [form, setForm] = useState({
    nombres: session.nombres,
    apellidos: session.apellidos,
    telefono: session.telefono ?? "",
    pnf: session.pnf ?? "",
    trayecto: session.trayecto ?? "",
    seccion: session.seccion ?? "",
  });
  const [cargando, setCargando] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setCargando(true);
    try {
      const resultado = await apiSend("/api/auth/me", "PATCH", form);
      if (!resultado.ok) return notificar("error", resultado.error);
      notificar("ok", "Datos actualizados correctamente.");
    } finally {
      setCargando(false);
    }
  }

  return (
    <div className="grid gap-4 lg:grid-cols-[0.9fr_1.1fr]">
      <div className="card p-5">
        <div className="flex items-center gap-3">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-institucional-700 text-[16px] font-bold text-white">
            {initials(session.nombres, session.apellidos)}
          </span>
          <div>
            <p className="text-[15px] font-semibold text-institucional-700">{session.nombres} {session.apellidos}</p>
            <p className="text-[11px] text-slate-500">Participante de extensión</p>
          </div>
        </div>
        <div className="mt-5 space-y-3 border-t border-borde pt-4 text-[11.5px]">
          <p className="flex items-center gap-2 text-slate-600"><GraduationCap className="h-4 w-4 text-electrico" /> {formatCedula(session.cedula)}</p>
          <p className="flex items-center gap-2 text-slate-600"><Mail className="h-4 w-4 text-electrico" /> {session.email}</p>
          <p className="flex items-center gap-2 text-slate-600"><Phone className="h-4 w-4 text-electrico" /> {session.telefono ?? "Sin teléfono"}</p>
          <p className="flex items-center gap-2 text-slate-600"><BookOpen className="h-4 w-4 text-electrico" /> {session.pnf ?? "PNF no registrado"}</p>
          <p className="flex items-center gap-2 text-slate-600"><MapPin className="h-4 w-4 text-electrico" /> {session.trayecto ?? "—"} · Sección {session.seccion ?? "—"}</p>
        </div>
        <div className="mt-4 flex items-start gap-2 rounded-xl bg-blue-50 p-3 text-[10.5px] leading-relaxed text-slate-600">
          <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-electrico" />
          La cédula y el correo son verificados por la coordinación. Si necesita cambiarlos, escriba a vinculacionsociointegral@gmail.com.
        </div>
      </div>

      <form onSubmit={onSubmit} className="card p-5">
        <p className="text-[13px] font-semibold text-institucional-700">Actualizar mis datos</p>
        <p className="mt-0.5 text-[10.5px] text-slate-400">Estos datos se usan en tus planillas y certificados.</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div><label className="label" htmlFor="est-nombres">Nombres</label><input id="est-nombres" className="input" value={form.nombres} onChange={(event) => setForm({ ...form, nombres: event.target.value })} required /></div>
          <div><label className="label" htmlFor="est-apellidos">Apellidos</label><input id="est-apellidos" className="input" value={form.apellidos} onChange={(event) => setForm({ ...form, apellidos: event.target.value })} required /></div>
          <div className="sm:col-span-2"><label className="label" htmlFor="est-telefono">Teléfono</label><input id="est-telefono" className="input" value={form.telefono} onChange={(event) => setForm({ ...form, telefono: event.target.value })} required /></div>
          <div className="sm:col-span-2"><label className="label" htmlFor="est-pnf">PNF / Carrera</label>
            <select id="est-pnf" className="select" value={form.pnf} onChange={(event) => setForm({ ...form, pnf: event.target.value })}>
              <option value="">Seleccione</option>
              {PNF.map((item) => <option key={item} value={item}>{item}</option>)}
            </select>
          </div>
          <div><label className="label" htmlFor="est-trayecto">Trayecto</label>
            <select id="est-trayecto" className="select" value={form.trayecto} onChange={(event) => setForm({ ...form, trayecto: event.target.value })}>
              <option value="">Seleccione</option>
              {TRAYECTOS.map((item) => <option key={item} value={item}>{item}</option>)}
            </select>
          </div>
          <div><label className="label" htmlFor="est-seccion">Sección</label>
            <select id="est-seccion" className="select" value={form.seccion} onChange={(event) => setForm({ ...form, seccion: event.target.value })}>
              <option value="">Seleccione</option>
              {SECCIONES.map((item) => <option key={item} value={item}>{item}</option>)}
            </select>
          </div>
        </div>
        <button type="submit" className="btn btn-primary btn-sm mt-4" disabled={cargando}>
          {cargando ? <><Loader2 className="h-3.5 w-3.5 animate-spin" /> Guardando…</> : <><Save className="h-3.5 w-3.5" /> Guardar cambios</>}
        </button>
      </form>
    </div>
  );
}

function ModalComprobante({
  inscripcion,
  onClose,
  onSaved,
  notificar,
}: {
  inscripcion: Inscripcion | null;
  onClose: () => void;
  onSaved: (inscripcion: Inscripcion) => void;
  notificar: (tipo: "ok" | "error", texto: string) => void;
}) {
  const [form, setForm] = useState({ referenciaBancaria: "", fechaPago: new Date().toISOString().slice(0, 10), monto: "" });
  const [archivo, setArchivo] = useState<File | null>(null);
  const [cargando, setCargando] = useState(false);

  useEffect(() => {
    if (!inscripcion) return;
    setForm({
      referenciaBancaria: inscripcion.pago?.referenciaBancaria ?? "",
      fechaPago: inscripcion.pago ? inscripcion.pago.fechaPago.slice(0, 10) : new Date().toISOString().slice(0, 10),
      monto: String(inscripcion.actividad?.costo ?? ""),
    });
    setArchivo(null);
  }, [inscripcion]);

  if (!inscripcion) return null;

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!inscripcion) return;
    if (!archivo) {
      notificar("error", "Adjunte el comprobante en PDF o imagen.");
      return;
    }
    setCargando(true);
    try {
      const data = new FormData();
      data.append("comprobante", archivo);
      data.append("referenciaBancaria", form.referenciaBancaria);
      data.append("fechaPago", form.fechaPago);
      data.append("monto", form.monto);
      const resultado = await apiSend<Inscripcion>(`/api/inscripciones/${inscripcion.id}/comprobante`, "POST", data);
      if (!resultado.ok) return notificar("error", resultado.error);
      onSaved(resultado.data);
    } finally {
      setCargando(false);
    }
  }

  return (
    <Modal
      open={Boolean(inscripcion)}
      onClose={onClose}
      size="sm"
      title="Consignar comprobante de pago"
      description={inscripcion.actividad?.titulo}
    >
      <form onSubmit={onSubmit} className="space-y-3">
        {inscripcion.actividad?.datosBancarios && (
          <div className="rounded-xl bg-nube p-3">
            <p className="text-[9.5px] font-bold uppercase tracking-wider text-slate-400">Datos para el pago</p>
            <p className="mt-1 text-[10.5px] leading-relaxed text-slate-600">{inscripcion.actividad.datosBancarios}</p>
          </div>
        )}
        <div>
          <label className="label" htmlFor="comp-ref">Referencia bancaria *</label>
          <input id="comp-ref" className="input" required value={form.referenciaBancaria} onChange={(event) => setForm({ ...form, referenciaBancaria: event.target.value })} placeholder="Últimos dígitos o número de operación" />
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="comp-fecha">Fecha de pago *</label>
            <input id="comp-fecha" type="date" className="input" required value={form.fechaPago} onChange={(event) => setForm({ ...form, fechaPago: event.target.value })} />
          </div>
          <div>
            <label className="label" htmlFor="comp-monto">Monto (Bs.)</label>
            <input id="comp-monto" type="number" min={0} step="0.01" className="input" value={form.monto} onChange={(event) => setForm({ ...form, monto: event.target.value })} />
          </div>
        </div>
        <div>
          <label className="label" htmlFor="comp-archivo">Comprobante *</label>
          <input
            id="comp-archivo"
            type="file"
            accept="application/pdf,image/png,image/jpeg,image/webp"
            className="block w-full text-[11px] text-slate-500 file:mr-3 file:rounded-lg file:border-0 file:bg-blue-50 file:px-3 file:py-2 file:text-[11px] file:font-semibold file:text-electrico"
            onChange={(event) => setArchivo(event.target.files?.[0] ?? null)}
          />
          <p className="help">PDF, PNG, JPG o WEBP · máximo 8 MB.</p>
        </div>
        <div className="rounded-xl bg-blue-50 p-3 text-[10px] leading-relaxed text-slate-600">
          <ReceiptText className="mr-1 inline h-3 w-3 text-electrico" />
          El pago quedará en revisión hasta que la coordinación verifique el comprobante.
        </div>
        <div className="flex justify-end gap-2 border-t border-borde pt-4">
          <button type="button" onClick={onClose} className="btn btn-secondary btn-sm">Cancelar</button>
          <button type="submit" className="btn btn-primary btn-sm" disabled={cargando}>
            {cargando ? <><Loader2 className="h-3.5 w-3.5 animate-spin" /> Enviando…</> : <><Upload className="h-3.5 w-3.5" /> Enviar comprobante</>}
          </button>
        </div>
      </form>
    </Modal>
  );
}
