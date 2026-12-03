"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  BookOpen,
  CalendarDays,
  Check,
  CheckCircle2,
  Clock3,
  Download,
  Eye,
  FileBarChart2,
  FileText,
  Filter,
  ImagePlus,
  Loader2,
  Pencil,
  Plus,
  ReceiptText,
  RefreshCw,
  Search,
  Send,
  Sparkles,
  Trash2,
  TrendingUp,
  UserPlus,
  Users,
  Wallet,
  X,
  XCircle,
} from "lucide-react";
import Modal from "@/components/ui/Modal";
import StatusBadge from "@/components/ui/StatusBadge";
import EmptyState from "@/components/ui/EmptyState";
import { apiSend } from "@/lib/client";
import {
  CATEGORIAS_GALERIA,
  ESTADOS_INSCRIPCION,
  PNF,
  SECCIONES,
  TIPOS_ACTIVIDAD,
  TRAYECTOS,
} from "@/lib/constants";
import type {
  Actividad,
  Emprendimiento,
  GaleriaItem,
  Inscripcion,
  Noticia,
  PeriodoAcademico,
  ProyectoComunitario,
  SeguimientoGraduado,
  SessionUser,
  SolicitudProtocolo,
  Stats,
  User,
} from "@/types";
import {
  cn,
  formatCedula,
  formatCurrency,
  formatDate,
  formatDateShort,
  formatNumber,
  initials,
  porcentaje,
  tituloTipo,
  toInputDate,
  truncate,
} from "@/lib/utils";

export type ReporteFila = {
  codigo: string;
  estudiante: string;
  cedula: string;
  email: string;
  telefono: string;
  pnf: string;
  trayecto: string;
  seccion: string;
  actividad: string;
  tipo: string;
  estado: string;
  fecha: string;
  referencia: string;
  pagoVerificado: string;
};

export type AdminData = {
  stats: Stats;
  actividades: Actividad[];
  inscripciones: Inscripcion[];
  usuarios: User[];
  profesores: User[];
  emprendimientos: Emprendimiento[];
  proyectos: ProyectoComunitario[];
  protocolos: SolicitudProtocolo[];
  graduados: SeguimientoGraduado[];
  galeria: GaleriaItem[];
  noticias: Noticia[];
  periodos: PeriodoAcademico[];
  reporte: ReporteFila[];
  session: SessionUser;
};

const TABS = [
  { id: "resumen", label: "Resumen" },
  { id: "oferta", label: "Oferta" },
  { id: "inscripciones", label: "Inscripciones y pagos" },
  { id: "usuarios", label: "Usuarios" },
  { id: "programas", label: "Programas" },
  { id: "galeria", label: "Galería" },
  { id: "noticias", label: "Noticias" },
  { id: "periodos", label: "Períodos" },
  { id: "reportes", label: "Reportes" },
] as const;

type TabId = (typeof TABS)[number]["id"];

type Aviso = { tipo: "ok" | "error"; texto: string } | null;

export default function AdminDashboard({
  data,
  initialTab = "resumen",
}: {
  data: AdminData;
  initialTab?: string;
}) {
  const [tab, setTab] = useState<TabId>(
    (TABS.some((item) => item.id === initialTab) ? initialTab : "resumen") as TabId,
  );
  const [aviso, setAviso] = useState<Aviso>(null);

  const [actividades, setActividades] = useState(data.actividades);
  const [inscripciones, setInscripciones] = useState(data.inscripciones);
  const [usuarios, setUsuarios] = useState(data.usuarios);
  const [emprendimientos, setEmprendimientos] = useState(data.emprendimientos);
  const [proyectos, setProyectos] = useState(data.proyectos);
  const [protocolos, setProtocolos] = useState(data.protocolos);
  const [galeria, setGaleria] = useState(data.galeria);
  const [noticias, setNoticias] = useState(data.noticias);
  const [periodos, setPeriodos] = useState(data.periodos);

  const [modalActividad, setModalActividad] = useState<{ open: boolean; item: Actividad | null }>({ open: false, item: null });
  const [modalUsuario, setModalUsuario] = useState(false);
  const [detalle, setDetalle] = useState<Inscripcion | null>(null);
  const [pagoAccion, setPagoAccion] = useState<{ inscripcion: Inscripcion; estado: "APROBADO" | "RECHAZADO" } | null>(null);
  const [observaciones, setObservaciones] = useState("");
  const [modalGaleria, setModalGaleria] = useState(false);
  const [modalNoticia, setModalNoticia] = useState(false);
  const [modalPeriodo, setModalPeriodo] = useState(false);

  useEffect(() => {
    if (!aviso) return;
    const timer = setTimeout(() => setAviso(null), 4500);
    return () => clearTimeout(timer);
  }, [aviso]);

  function cambiarTab(next: TabId) {
    setTab(next);
    const url = next === "resumen" ? "/dashboard/admin" : `/dashboard/admin?tab=${next}`;
    window.history.replaceState({}, "", url);
    window.dispatchEvent(new PopStateEvent("popstate"));
  }

  function notificar(tipo: "ok" | "error", texto: string) {
    setAviso({ tipo, texto });
  }

  const stats = useMemo(() => {
    const pendientes = inscripciones.filter((i) => i.estado === "PENDIENTE").length;
    const aprobadas = inscripciones.filter((i) => i.estado === "APROBADO").length;
    const pagosPendientes = inscripciones.filter((i) => i.pago && !i.pago.verificadoPorAdmin).length;
    const recaudado = inscripciones
      .filter((i) => i.pago?.verificadoPorAdmin)
      .reduce((total, i) => total + Number(i.actividad?.costo ?? 0), 0);
    return { ...data.stats, pendientes, aprobadas, pagosPendientes, recaudado };
  }, [data.stats, inscripciones]);

  function actualizarInscripcion(actualizada: Inscripcion) {
    setInscripciones((prev) => prev.map((item) => (item.id === actualizada.id ? actualizada : item)));
  }

  async function validarPago(inscripcion: Inscripcion, estado: "APROBADO" | "RECHAZADO", obs?: string) {
    const resultado = await apiSend<Inscripcion>(`/api/inscripciones/${inscripcion.id}`, "PATCH", {
      estado,
      observaciones: obs ?? "",
    });
    if (!resultado.ok) {
      notificar("error", resultado.error);
      return;
    }
    actualizarInscripcion(resultado.data);
    setPagoAccion(null);
    setObservaciones("");
    setDetalle(null);
    notificar("ok", estado === "APROBADO" ? "Pago validado y planilla aprobada." : "Inscripción rechazada y observación registrada.");
  }

  async function eliminarInscripcion(inscripcion: Inscripcion) {
    if (!window.confirm(`¿Anular la inscripción de ${inscripcion.user?.nombres ?? "este participante"}? Esta acción no se puede deshacer.`)) return;
    const resultado = await apiSend(`/api/inscripciones/${inscripcion.id}`, "DELETE");
    if (!resultado.ok) return notificar("error", resultado.error);
    setInscripciones((prev) => prev.filter((item) => item.id !== inscripcion.id));
    notificar("ok", "Inscripción anulada correctamente.");
  }

  async function alternarActividad(actividad: Actividad) {
    const resultado = await apiSend<Actividad>(`/api/actividades/${actividad.id}`, "PATCH", {
      activo: !actividad.activo,
    });
    if (!resultado.ok) return notificar("error", resultado.error);
    setActividades((prev) => prev.map((item) => (item.id === actividad.id ? resultado.data : item)));
    notificar("ok", resultado.data.activo ? "Actividad publicada." : "Actividad despublicada.");
  }

  async function eliminarActividad(actividad: Actividad) {
    if (!window.confirm(`¿Eliminar «${actividad.titulo}» y todas sus inscripciones?`)) return;
    const resultado = await apiSend(`/api/actividades/${actividad.id}`, "DELETE");
    if (!resultado.ok) return notificar("error", resultado.error);
    setActividades((prev) => prev.filter((item) => item.id !== actividad.id));
    setInscripciones((prev) => prev.filter((item) => item.actividadId !== actividad.id));
    notificar("ok", "Actividad eliminada.");
  }

  return (
    <div className="space-y-5">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow"><span className="h-px w-8 bg-electrico" /> Panel administrativo</p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-institucional-700 sm:text-[30px]">
            Gestión de extensión universitaria
          </h1>
          <p className="mt-1.5 text-[12.5px] text-slate-500">
            Bienvenido, {data.session.nombres}. {formatDate(new Date())} · Coordinación administrativa.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => setModalActividad({ open: true, item: null })} className="btn btn-primary btn-sm">
            <Plus className="h-3.5 w-3.5" /> Nueva actividad
          </button>
          <a href="/api/reportes?formato=csv" className="btn btn-secondary btn-sm">
            <Download className="h-3.5 w-3.5" /> Exportar CSV
          </a>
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
                tab === item.id ? "bg-institucional-700 text-white" : "text-slate-500 hover:bg-nube hover:text-institucional-700",
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {tab === "resumen" && (
        <ResumenTab
          stats={stats}
          inscripciones={inscripciones}
          actividades={actividades}
          emprendimientos={emprendimientos}
          proyectos={proyectos}
          protocolos={protocolos}
          onTab={cambiarTab}
          onDetalle={setDetalle}
          onValidar={(inscripcion, estado) => {
            setPagoAccion({ inscripcion, estado });
            setObservaciones("");
          }}
        />
      )}

      {tab === "oferta" && (
        <OfertaTab
          actividades={actividades}
          onNueva={() => setModalActividad({ open: true, item: null })}
          onEditar={(item) => setModalActividad({ open: true, item })}
          onAlternar={alternarActividad}
          onEliminar={eliminarActividad}
        />
      )}

      {tab === "inscripciones" && (
        <InscripcionesTab
          inscripciones={inscripciones}
          onDetalle={setDetalle}
          onValidar={(inscripcion, estado) => {
            setPagoAccion({ inscripcion, estado });
            setObservaciones("");
          }}
          onEliminar={eliminarInscripcion}
        />
      )}

      {tab === "usuarios" && (
        <UsuariosTab
          usuarios={usuarios}
          session={data.session}
          onNuevo={() => setModalUsuario(true)}
          onActualizado={(user) => setUsuarios((prev) => prev.map((item) => (item.id === user.id ? user : item)))}
          onEliminado={(id) => setUsuarios((prev) => prev.filter((item) => item.id !== id))}
          notificar={notificar}
        />
      )}

      {tab === "programas" && (
        <ProgramasTab
          emprendimientos={emprendimientos}
          proyectos={proyectos}
          protocolos={protocolos}
          graduados={data.graduados}
          setEmprendimientos={setEmprendimientos}
          setProyectos={setProyectos}
          setProtocolos={setProtocolos}
          notificar={notificar}
        />
      )}

      {tab === "galeria" && (
        <GaleriaTab
          galeria={galeria}
          onNueva={() => setModalGaleria(true)}
          onEliminada={(id) => setGaleria((prev) => prev.filter((item) => item.id !== id))}
          notificar={notificar}
        />
      )}

      {tab === "noticias" && (
        <NoticiasTab
          noticias={noticias}
          onNueva={() => setModalNoticia(true)}
          onEliminada={(id) => setNoticias((prev) => prev.filter((item) => item.id !== id))}
          notificar={notificar}
        />
      )}

      {tab === "periodos" && (
        <PeriodosTab
          periodos={periodos}
          onNuevo={() => setModalPeriodo(true)}
          setPeriodos={setPeriodos}
          notificar={notificar}
        />
      )}

      {tab === "reportes" && <ReportesTab stats={stats} reporte={data.reporte} />}

      {/* ------------------------------ MODALES ------------------------------ */}
      <ModalActividad
        state={modalActividad}
        profesores={data.profesores}
        onClose={() => setModalActividad({ open: false, item: null })}
        onSaved={(actividad, esNueva) => {
          setActividades((prev) => (esNueva ? [actividad, ...prev] : prev.map((item) => (item.id === actividad.id ? actividad : item))));
          setModalActividad({ open: false, item: null });
          notificar("ok", esNueva ? "Actividad creada y publicada." : "Actividad actualizada.");
        }}
        notificar={notificar}
      />

      <ModalUsuario
        open={modalUsuario}
        onClose={() => setModalUsuario(false)}
        onSaved={(user) => {
          setUsuarios((prev) => [user, ...prev]);
          setModalUsuario(false);
          notificar("ok", "Usuario creado correctamente.");
        }}
        notificar={notificar}
      />

      <ModalDetalle
        inscripcion={detalle}
        onClose={() => setDetalle(null)}
        onValidar={(inscripcion, estado) => {
          setPagoAccion({ inscripcion, estado });
          setObservaciones("");
        }}
      />

      <ModalPago
        accion={pagoAccion}
        observaciones={observaciones}
        setObservaciones={setObservaciones}
        onClose={() => setPagoAccion(null)}
        onConfirm={() => pagoAccion && validarPago(pagoAccion.inscripcion, pagoAccion.estado, observaciones)}
      />

      <ModalGaleria
        open={modalGaleria}
        onClose={() => setModalGaleria(false)}
        onSaved={(item) => {
          setGaleria((prev) => [item, ...prev]);
          setModalGaleria(false);
          notificar("ok", "Imagen agregada a la galería.");
        }}
        notificar={notificar}
      />

      <ModalNoticia
        open={modalNoticia}
        onClose={() => setModalNoticia(false)}
        onSaved={(item) => {
          setNoticias((prev) => [item, ...prev]);
          setModalNoticia(false);
          notificar("ok", "Noticia publicada.");
        }}
        notificar={notificar}
      />

      <ModalPeriodo
        open={modalPeriodo}
        onClose={() => setModalPeriodo(false)}
        onSaved={(periodo) => {
          setPeriodos((prev) => [periodo, ...prev.map((item) => ({ ...item, activo: false }))]);
          setModalPeriodo(false);
          notificar("ok", "Período académico creado.");
        }}
        notificar={notificar}
      />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  RESUMEN                                                            */
/* ------------------------------------------------------------------ */

function ResumenTab({
  stats,
  inscripciones,
  actividades,
  emprendimientos,
  proyectos,
  protocolos,
  onTab,
  onDetalle,
  onValidar,
}: {
  stats: Stats & { pendientes: number; aprobadas: number; pagosPendientes: number; recaudado: number };
  inscripciones: Inscripcion[];
  actividades: Actividad[];
  emprendimientos: Emprendimiento[];
  proyectos: ProyectoComunitario[];
  protocolos: SolicitudProtocolo[];
  onTab: (tab: TabId) => void;
  onDetalle: (inscripcion: Inscripcion) => void;
  onValidar: (inscripcion: Inscripcion, estado: "APROBADO" | "RECHAZADO") => void;
}) {
  const recientes = inscripciones.slice(0, 6);
  const pagos = inscripciones.filter((i) => i.pago && !i.pago.verificadoPorAdmin).slice(0, 4);
  const topActividades = [...actividades]
    .filter((a) => a.activo)
    .sort((a, b) => (b.inscritos ?? 0) / Math.max(b.cuposMaximos, 1) - (a.inscritos ?? 0) / Math.max(a.cuposMaximos, 1))
    .slice(0, 5);

  const tarjetas = [
    { label: "Inscripciones", value: stats.inscripcionesTotales, hint: `${stats.aprobadas} aprobadas`, icon: ReceiptText, tone: "blue" },
    { label: "Por validar", value: stats.pendientes, hint: `${stats.pagosPendientes} comprobantes pendientes`, icon: Clock3, tone: "amber" },
    { label: "Usuarios registrados", value: stats.usuariosRegistrados, hint: "Estudiantes y docentes", icon: Users, tone: "violet" },
    { label: "Actividades activas", value: stats.actividadesActivas, hint: "Oferta publicada", icon: BookOpen, tone: "emerald" },
  ];

  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {tarjetas.map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.label} className="card p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">{item.label}</p>
                  <p className="mt-1.5 text-[26px] font-bold leading-none tracking-tight text-institucional-700">
                    {formatNumber(item.value)}
                  </p>
                  <p className="mt-1.5 text-[10.5px] text-slate-500">{item.hint}</p>
                </div>
                <span className={cn(
                  "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ring-1",
                  item.tone === "blue" && "bg-blue-50 text-electrico ring-blue-100",
                  item.tone === "amber" && "bg-amber-50 text-amber-600 ring-amber-100",
                  item.tone === "violet" && "bg-violet-50 text-violet-600 ring-violet-100",
                  item.tone === "emerald" && "bg-emerald-50 text-emerald-600 ring-emerald-100",
                )}>
                  <Icon className="h-4 w-4" />
                </span>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.35fr_0.65fr]">
        <div className="card overflow-hidden">
          <div className="flex items-center justify-between gap-3 border-b border-borde px-4 py-3">
            <div>
              <p className="text-[12.5px] font-semibold text-institucional-700">Inscripciones recientes</p>
              <p className="text-[10.5px] text-slate-400">Últimos registros del sistema</p>
            </div>
            <button type="button" onClick={() => onTab("inscripciones")} className="inline-flex items-center gap-1 text-[11px] font-semibold text-electrico">
              Ver todas <ArrowRight className="h-3 w-3" />
            </button>
          </div>

          {recientes.length ? (
            <div className="overflow-x-auto">
              <table className="table min-w-[640px]">
                <thead>
                  <tr>
                    <th>Participante</th>
                    <th>Actividad</th>
                    <th>Estado</th>
                    <th>Fecha</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {recientes.map((inscripcion) => (
                    <tr key={inscripcion.id}>
                      <td>
                        <p className="text-[12px] font-semibold text-institucional-700">
                          {inscripcion.user?.nombres} {inscripcion.user?.apellidos}
                        </p>
                        <p className="text-[10px] text-slate-400">{formatCedula(inscripcion.user?.cedula ?? "")}</p>
                      </td>
                      <td>
                        <p className="max-w-[210px] truncate text-[11.5px] text-slate-600">{inscripcion.actividad?.titulo}</p>
                        <p className="text-[10px] text-slate-400">{inscripcion.actividad ? tituloTipo(inscripcion.actividad.tipo) : "—"}</p>
                      </td>
                      <td><StatusBadge estado={inscripcion.estado} /></td>
                      <td className="whitespace-nowrap text-[10.5px] text-slate-500">{formatDateShort(inscripcion.createdAt)}</td>
                      <td className="text-right">
                        <button type="button" onClick={() => onDetalle(inscripcion)} className="rounded-lg p-1.5 text-slate-400 hover:bg-nube hover:text-electrico" aria-label="Ver detalle">
                          <Eye className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-6"><EmptyState title="Sin inscripciones aún" description="Cuando los participantes se registren aparecerán aquí." /></div>
          )}
        </div>

        <div className="space-y-4">
          <div className="card p-4">
            <div className="flex items-center justify-between">
              <p className="text-[12.5px] font-semibold text-institucional-700">Pagos por validar</p>
              <span className="badge badge-pendiente">{stats.pagosPendientes}</span>
            </div>
            <div className="mt-3 space-y-2.5">
              {pagos.length ? pagos.map((inscripcion) => (
                <div key={inscripcion.id} className="rounded-xl border border-borde p-3">
                  <p className="text-[11.5px] font-semibold text-institucional-700">
                    {inscripcion.user?.nombres} {inscripcion.user?.apellidos}
                  </p>
                  <p className="mt-0.5 truncate text-[10.5px] text-slate-500">{inscripcion.actividad?.titulo}</p>
                  <div className="mt-2 flex items-center justify-between gap-2">
                    <span className="font-mono text-[10px] text-slate-400">Ref. {inscripcion.pago?.referenciaBancaria}</span>
                    <div className="flex gap-1">
                      <button type="button" onClick={() => onValidar(inscripcion, "APROBADO")} className="rounded-lg bg-emerald-50 p-1.5 text-emerald-600 hover:bg-emerald-100" aria-label="Aprobar pago">
                        <Check className="h-3.5 w-3.5" />
                      </button>
                      <button type="button" onClick={() => onValidar(inscripcion, "RECHAZADO")} className="rounded-lg bg-red-50 p-1.5 text-red-600 hover:bg-red-100" aria-label="Rechazar pago">
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              )) : (
                <p className="rounded-xl bg-nube px-3 py-4 text-center text-[11px] text-slate-500">No hay pagos pendientes.</p>
              )}
            </div>
            <button type="button" onClick={() => onTab("inscripciones")} className="mt-3 inline-flex w-full items-center justify-center gap-1 text-[11px] font-semibold text-electrico">
              Gestionar pagos <ArrowRight className="h-3 w-3" />
            </button>
          </div>

          <div className="rounded-2xl border border-borde bg-institucional-700 p-4 text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-blue-200">Recaudación verificada</p>
                <p className="mt-1 text-[22px] font-bold">{formatCurrency(stats.recaudado)}</p>
              </div>
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 text-blue-200">
                <Wallet className="h-4 w-4" />
              </span>
            </div>
            <p className="mt-2 text-[10px] leading-relaxed text-slate-300">
              Monto asociado a inscripciones con comprobante aprobado.
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="card p-4">
          <div className="flex items-center justify-between">
            <p className="text-[12.5px] font-semibold text-institucional-700">Ocupación de la oferta</p>
            <button type="button" onClick={() => onTab("oferta")} className="text-[11px] font-semibold text-electrico">Gestionar</button>
          </div>
          <div className="mt-3 space-y-3">
            {topActividades.length ? topActividades.map((actividad) => {
              const ocupacion = porcentaje(actividad.inscritos ?? 0, actividad.cuposMaximos);
              return (
                <div key={actividad.id}>
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-[11.5px] text-slate-600">{actividad.titulo}</p>
                    <span className="shrink-0 text-[10px] font-semibold text-slate-400">{actividad.inscritos ?? 0}/{actividad.cuposMaximos}</span>
                  </div>
                  <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-nube">
                    <div className={cn("h-full rounded-full", ocupacion > 85 ? "bg-amber-500" : "bg-electrico")} style={{ width: `${Math.min(ocupacion, 100)}%` }} />
                  </div>
                </div>
              );
            }) : <p className="text-[11px] text-slate-500">Sin actividades activas.</p>}
          </div>
        </div>

        <div className="card p-4">
          <div className="flex items-center justify-between">
            <p className="text-[12.5px] font-semibold text-institucional-700">Programas y solicitudes</p>
            <button type="button" onClick={() => onTab("programas")} className="text-[11px] font-semibold text-electrico">Revisar</button>
          </div>
          <div className="mt-3 grid grid-cols-3 gap-2">
            {[
              { label: "Emprendimientos", value: emprendimientos.length, icon: Sparkles },
              { label: "Proyectos", value: proyectos.length, icon: TrendingUp },
              { label: "Protocolo", value: protocolos.length, icon: FileText },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.label} className="rounded-xl bg-nube p-3 text-center">
                  <Icon className="mx-auto h-4 w-4 text-electrico" />
                  <p className="mt-1.5 text-[18px] font-bold leading-none text-institucional-700">{item.value}</p>
                  <p className="mt-1 text-[9px] font-semibold uppercase tracking-wide text-slate-400">{item.label}</p>
                </div>
              );
            })}
          </div>
          <div className="mt-3 space-y-2">
            {[...emprendimientos.slice(0, 2).map((e) => ({ tipo: "Emprendimiento", texto: e.nombre, estado: e.estado })), ...protocolos.slice(0, 2).map((p) => ({ tipo: "Protocolo", texto: p.evento, estado: p.estado }))].map((item, index) => (
              <div key={`${item.tipo}-${index}`} className="flex items-center justify-between gap-2 rounded-lg border border-borde px-2.5 py-2">
                <div className="min-w-0">
                  <p className="text-[9px] font-bold uppercase tracking-wide text-slate-400">{item.tipo}</p>
                  <p className="truncate text-[11px] text-slate-600">{item.texto}</p>
                </div>
                <span className="shrink-0 rounded-full bg-blue-50 px-2 py-0.5 text-[8.5px] font-bold uppercase text-electrico">{item.estado}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  OFERTA                                                             */
/* ------------------------------------------------------------------ */

function OfertaTab({
  actividades,
  onNueva,
  onEditar,
  onAlternar,
  onEliminar,
}: {
  actividades: Actividad[];
  onNueva: () => void;
  onEditar: (actividad: Actividad) => void;
  onAlternar: (actividad: Actividad) => void;
  onEliminar: (actividad: Actividad) => void;
}) {
  const [q, setQ] = useState("");
  const [tipo, setTipo] = useState("");
  const [soloActivas, setSoloActivas] = useState(false);

  const filtradas = actividades.filter((actividad) => {
    const texto = q.trim().toLowerCase();
    const coincideTexto = !texto || actividad.titulo.toLowerCase().includes(texto) || actividad.resena.toLowerCase().includes(texto);
    const coincideTipo = !tipo || actividad.tipo === tipo;
    const coincideEstado = !soloActivas || actividad.activo;
    return coincideTexto && coincideTipo && coincideEstado;
  });

  return (
    <div className="space-y-4">
      <div className="card p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-[13px] font-semibold text-institucional-700">Oferta académica</p>
            <p className="text-[10.5px] text-slate-400">{actividades.length} actividades registradas · {actividades.filter((a) => a.activo).length} publicadas</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input value={q} onChange={(event) => setQ(event.target.value)} placeholder="Buscar actividad…" className="input h-9 w-52 rounded-lg pl-9 text-[11.5px]" aria-label="Buscar actividad" />
            </div>
            <select value={tipo} onChange={(event) => setTipo(event.target.value)} className="select h-9 w-40 rounded-lg text-[11.5px]" aria-label="Filtrar por tipo">
              <option value="">Todos los tipos</option>
              {TIPOS_ACTIVIDAD.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
            </select>
            <button type="button" onClick={() => setSoloActivas((v) => !v)} className={cn("btn btn-sm", soloActivas ? "btn-navy" : "btn-secondary")}>
              <Filter className="h-3.5 w-3.5" /> Solo activas
            </button>
            <button type="button" onClick={onNueva} className="btn btn-primary btn-sm">
              <Plus className="h-3.5 w-3.5" /> Nueva
            </button>
          </div>
        </div>
      </div>

      {filtradas.length ? (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Actividad</th>
                <th>Tipo</th>
                <th>Docente</th>
                <th>Inicio</th>
                <th>Cupos</th>
                <th>Costo</th>
                <th>Estado</th>
                <th className="text-right">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filtradas.map((actividad) => (
                <tr key={actividad.id}>
                  <td>
                    <p className="max-w-[260px] truncate text-[12px] font-semibold text-institucional-700">{actividad.titulo}</p>
                    <p className="max-w-[260px] truncate text-[10px] text-slate-400">{actividad.duracion}</p>
                  </td>
                  <td><span className="badge badge-blue">{tituloTipo(actividad.tipo)}</span></td>
                  <td className="text-[11px] text-slate-600">
                    {actividad.profesor ? `${actividad.profesor.nombres} ${actividad.profesor.apellidos}` : "Por asignar"}
                  </td>
                  <td className="whitespace-nowrap text-[10.5px] text-slate-500">{formatDateShort(actividad.fechaInicio)}</td>
                  <td className="text-[11px]">
                    <span className={cn("font-semibold", (actividad.inscritos ?? 0) >= actividad.cuposMaximos ? "text-red-600" : "text-institucional-700")}>
                      {actividad.inscritos ?? 0}
                    </span>
                    <span className="text-slate-400"> / {actividad.cuposMaximos}</span>
                  </td>
                  <td className="whitespace-nowrap text-[11px] text-slate-600">{actividad.costo > 0 ? formatCurrency(actividad.costo) : "Sin costo"}</td>
                  <td>
                    <span className={cn("badge", actividad.activo ? "badge-aprobado" : "badge-neutral")}>
                      {actividad.activo ? "Publicada" : "Oculta"}
                    </span>
                  </td>
                  <td>
                    <div className="flex justify-end gap-1">
                      <button type="button" onClick={() => onEditar(actividad)} className="rounded-lg p-1.5 text-slate-400 hover:bg-blue-50 hover:text-electrico" aria-label="Editar">
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button type="button" onClick={() => onAlternar(actividad)} className="rounded-lg p-1.5 text-slate-400 hover:bg-amber-50 hover:text-amber-600" aria-label={actividad.activo ? "Ocultar" : "Publicar"}>
                        <RefreshCw className="h-3.5 w-3.5" />
                      </button>
                      <button type="button" onClick={() => onEliminar(actividad)} className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600" aria-label="Eliminar">
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyState title="No hay actividades con esos filtros" description="Cambie el término de búsqueda o cree una nueva actividad." action={<button type="button" onClick={onNueva} className="btn btn-primary btn-sm"><Plus className="h-3.5 w-3.5" /> Nueva actividad</button>} />
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  INSCRIPCIONES                                                      */
/* ------------------------------------------------------------------ */

function InscripcionesTab({
  inscripciones,
  onDetalle,
  onValidar,
  onEliminar,
}: {
  inscripciones: Inscripcion[];
  onDetalle: (inscripcion: Inscripcion) => void;
  onValidar: (inscripcion: Inscripcion, estado: "APROBADO" | "RECHAZADO") => void;
  onEliminar: (inscripcion: Inscripcion) => void;
}) {
  const [q, setQ] = useState("");
  const [estado, setEstado] = useState("");
  const [pagosPendientes, setPagosPendientes] = useState(false);

  const filtradas = inscripciones.filter((inscripcion) => {
    const texto = q.trim().toLowerCase();
    const coincideTexto =
      !texto ||
      `${inscripcion.user?.nombres} ${inscripcion.user?.apellidos}`.toLowerCase().includes(texto) ||
      (inscripcion.user?.cedula ?? "").includes(texto) ||
      inscripcion.codigoPlanilla.toLowerCase().includes(texto) ||
      (inscripcion.actividad?.titulo ?? "").toLowerCase().includes(texto);
    const coincideEstado = !estado || inscripcion.estado === estado;
    const coincidePago = !pagosPendientes || Boolean(inscripcion.pago && !inscripcion.pago.verificadoPorAdmin);
    return coincideTexto && coincideEstado && coincidePago;
  });

  return (
    <div className="space-y-4">
      <div className="card p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-[13px] font-semibold text-institucional-700">Inscripciones y comprobantes</p>
            <p className="text-[10.5px] text-slate-400">
              {inscripciones.length} registros · {inscripciones.filter((i) => i.pago && !i.pago.verificadoPorAdmin).length} pagos pendientes
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input value={q} onChange={(event) => setQ(event.target.value)} placeholder="Cédula, nombre o código…" className="input h-9 w-56 rounded-lg pl-9 text-[11.5px]" aria-label="Buscar inscripción" />
            </div>
            <select value={estado} onChange={(event) => setEstado(event.target.value)} className="select h-9 w-36 rounded-lg text-[11.5px]" aria-label="Filtrar por estado">
              <option value="">Todos</option>
              {ESTADOS_INSCRIPCION.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
            </select>
            <button type="button" onClick={() => setPagosPendientes((v) => !v)} className={cn("btn btn-sm", pagosPendientes ? "btn-navy" : "btn-secondary")}>
              <ReceiptText className="h-3.5 w-3.5" /> Pagos pendientes
            </button>
          </div>
        </div>
      </div>

      {filtradas.length ? (
        <div className="table-wrap">
          <table className="table min-w-[960px]">
            <thead>
              <tr>
                <th>Código</th>
                <th>Participante</th>
                <th>Actividad</th>
                <th>Pago</th>
                <th>Estado</th>
                <th>Fecha</th>
                <th className="text-right">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filtradas.map((inscripcion) => (
                <tr key={inscripcion.id}>
                  <td className="whitespace-nowrap font-mono text-[10.5px] font-semibold text-institucional-700">{inscripcion.codigoPlanilla}</td>
                  <td>
                    <p className="text-[11.5px] font-semibold text-institucional-700">{inscripcion.user?.nombres} {inscripcion.user?.apellidos}</p>
                    <p className="text-[10px] text-slate-400">{formatCedula(inscripcion.user?.cedula ?? "")} · {inscripcion.carreraPnf}</p>
                  </td>
                  <td>
                    <p className="max-w-[200px] truncate text-[11px] text-slate-600">{inscripcion.actividad?.titulo}</p>
                    <p className="text-[10px] text-slate-400">{inscripcion.trayecto} · Sec. {inscripcion.seccion}</p>
                  </td>
                  <td>
                    {inscripcion.pago ? (
                      <div>
                        <span className={cn("badge", inscripcion.pago.verificadoPorAdmin ? "badge-aprobado" : "badge-pendiente")}>
                          {inscripcion.pago.verificadoPorAdmin ? "Verificado" : "En revisión"}
                        </span>
                        <p className="mt-0.5 font-mono text-[9px] text-slate-400">Ref. {inscripcion.pago.referenciaBancaria}</p>
                      </div>
                    ) : (
                      <span className="badge badge-neutral">No requerido</span>
                    )}
                  </td>
                  <td><StatusBadge estado={inscripcion.estado} /></td>
                  <td className="whitespace-nowrap text-[10.5px] text-slate-500">{formatDateShort(inscripcion.createdAt)}</td>
                  <td>
                    <div className="flex justify-end gap-1">
                      <button type="button" onClick={() => onDetalle(inscripcion)} className="rounded-lg p-1.5 text-slate-400 hover:bg-blue-50 hover:text-electrico" aria-label="Ver detalle">
                        <Eye className="h-3.5 w-3.5" />
                      </button>
                      {inscripcion.estado !== "APROBADO" && (
                        <button type="button" onClick={() => onValidar(inscripcion, "APROBADO")} className="rounded-lg p-1.5 text-slate-400 hover:bg-emerald-50 hover:text-emerald-600" aria-label="Aprobar">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                      {inscripcion.estado !== "RECHAZADO" && (
                        <button type="button" onClick={() => onValidar(inscripcion, "RECHAZADO")} className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600" aria-label="Rechazar">
                          <XCircle className="h-3.5 w-3.5" />
                        </button>
                      )}
                      <a href={`/api/inscripciones/${inscripcion.id}/pdf`} className="rounded-lg p-1.5 text-slate-400 hover:bg-blue-50 hover:text-electrico" aria-label="Descargar planilla">
                        <Download className="h-3.5 w-3.5" />
                      </a>
                      <button type="button" onClick={() => onEliminar(inscripcion)} className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600" aria-label="Anular">
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyState title="Sin inscripciones para mostrar" description="Ajuste los filtros o espere nuevos registros." />
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  USUARIOS                                                           */
/* ------------------------------------------------------------------ */

function UsuariosTab({
  usuarios,
  session,
  onNuevo,
  onActualizado,
  onEliminado,
  notificar,
}: {
  usuarios: User[];
  session: SessionUser;
  onNuevo: () => void;
  onActualizado: (user: User) => void;
  onEliminado: (id: string) => void;
  notificar: (tipo: "ok" | "error", texto: string) => void;
}) {
  const [q, setQ] = useState("");
  const [role, setRole] = useState("");

  const filtrados = usuarios.filter((user) => {
    const texto = q.trim().toLowerCase();
    const coincideTexto = !texto || `${user.nombres} ${user.apellidos}`.toLowerCase().includes(texto) || user.email.toLowerCase().includes(texto) || user.cedula.includes(texto);
    return coincideTexto && (!role || user.role === role);
  });

  async function actualizar(user: User, patch: Record<string, unknown>) {
    const resultado = await apiSend<User>(`/api/usuarios/${user.id}`, "PATCH", patch);
    if (!resultado.ok) return notificar("error", resultado.error);
    onActualizado(resultado.data);
    notificar("ok", "Usuario actualizado.");
  }

  async function eliminar(user: User) {
    if (!window.confirm(`¿Eliminar a ${user.nombres} ${user.apellidos}? Se eliminarán sus inscripciones.`)) return;
    const resultado = await apiSend(`/api/usuarios/${user.id}`, "DELETE");
    if (!resultado.ok) return notificar("error", resultado.error);
    onEliminado(user.id);
    notificar("ok", "Usuario eliminado.");
  }

  return (
    <div className="space-y-4">
      <div className="card p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-[13px] font-semibold text-institucional-700">Usuarios y roles</p>
            <p className="text-[10.5px] text-slate-400">
              {usuarios.length} cuentas · {usuarios.filter((u) => u.role === "ESTUDIANTE").length} estudiantes · {usuarios.filter((u) => u.role === "PROFESOR").length} docentes
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input value={q} onChange={(event) => setQ(event.target.value)} placeholder="Nombre, cédula o correo…" className="input h-9 w-56 rounded-lg pl-9 text-[11.5px]" aria-label="Buscar usuario" />
            </div>
            <select value={role} onChange={(event) => setRole(event.target.value)} className="select h-9 w-36 rounded-lg text-[11.5px]" aria-label="Filtrar por rol">
              <option value="">Todos los roles</option>
              <option value="ADMIN">Administrador</option>
              <option value="PROFESOR">Profesor</option>
              <option value="ESTUDIANTE">Estudiante</option>
            </select>
            <button type="button" onClick={onNuevo} className="btn btn-primary btn-sm">
              <UserPlus className="h-3.5 w-3.5" /> Nuevo usuario
            </button>
          </div>
        </div>
      </div>

      {filtrados.length ? (
        <div className="table-wrap">
          <table className="table min-w-[900px]">
            <thead>
              <tr>
                <th>Usuario</th>
                <th>Cédula</th>
                <th>Contacto</th>
                <th>Rol</th>
                <th>Estado</th>
                <th>Alta</th>
                <th className="text-right">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filtrados.map((user) => (
                <tr key={user.id}>
                  <td>
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-nube text-[9.5px] font-bold text-electrico ring-1 ring-borde">
                        {initials(user.nombres, user.apellidos)}
                      </span>
                      <div>
                        <p className="text-[11.5px] font-semibold text-institucional-700">{user.nombres} {user.apellidos}</p>
                        <p className="text-[10px] text-slate-400">{user.pnf ?? "Sin PNF registrado"}</p>
                      </div>
                    </div>
                  </td>
                  <td className="whitespace-nowrap text-[11px] text-slate-600">{formatCedula(user.cedula)}</td>
                  <td>
                    <p className="text-[10.5px] text-slate-600">{user.email}</p>
                    <p className="text-[10px] text-slate-400">{user.telefono}</p>
                  </td>
                  <td>
                    <select
                      value={user.role}
                      onChange={(event) => actualizar(user, { role: event.target.value })}
                      disabled={user.id === session.id}
                      className="rounded-lg border border-borde bg-white px-2 py-1 text-[10.5px] font-semibold text-slate-600 disabled:opacity-50"
                      aria-label={`Rol de ${user.nombres}`}
                    >
                      <option value="ADMIN">Administrador</option>
                      <option value="PROFESOR">Profesor</option>
                      <option value="ESTUDIANTE">Estudiante</option>
                    </select>
                  </td>
                  <td>
                    <button
                      type="button"
                      onClick={() => actualizar(user, { activo: !user.activo })}
                      disabled={user.id === session.id}
                      className={cn("badge transition", user.activo ? "badge-aprobado hover:bg-emerald-100" : "badge-rechazado hover:bg-red-100", user.id === session.id && "opacity-60")}
                    >
                      {user.activo ? "Activo" : "Suspendido"}
                    </button>
                  </td>
                  <td className="whitespace-nowrap text-[10.5px] text-slate-500">{formatDateShort(user.createdAt)}</td>
                  <td>
                    <div className="flex justify-end gap-1">
                      <button type="button" onClick={() => eliminar(user)} disabled={user.id === session.id} className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 disabled:opacity-30" aria-label="Eliminar">
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyState title="Sin usuarios para mostrar" description="Cambie los filtros o cree una nueva cuenta." />
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  PROGRAMAS                                                          */
/* ------------------------------------------------------------------ */

function ProgramasTab({
  emprendimientos,
  proyectos,
  protocolos,
  graduados,
  setEmprendimientos,
  setProyectos,
  setProtocolos,
  notificar,
}: {
  emprendimientos: Emprendimiento[];
  proyectos: ProyectoComunitario[];
  protocolos: SolicitudProtocolo[];
  graduados: SeguimientoGraduado[];
  setEmprendimientos: React.Dispatch<React.SetStateAction<Emprendimiento[]>>;
  setProyectos: React.Dispatch<React.SetStateAction<ProyectoComunitario[]>>;
  setProtocolos: React.Dispatch<React.SetStateAction<SolicitudProtocolo[]>>;
  notificar: (tipo: "ok" | "error", texto: string) => void;
}) {
  const [sub, setSub] = useState<"emprendimiento" | "proyectos" | "protocolo" | "graduados">("emprendimiento");

  async function cambiarEstado(tipo: string, id: string, estado: string) {
    const resultado = await apiSend(`/api/programas/${tipo}/${id}`, "PATCH", { estado });
    if (!resultado.ok) return notificar("error", resultado.error);
    if (tipo === "emprendimiento") setEmprendimientos((prev) => prev.map((item) => (item.id === id ? { ...item, estado } : item)));
    if (tipo === "proyectos") setProyectos((prev) => prev.map((item) => (item.id === id ? { ...item, estado: estado as ProyectoComunitario["estado"] } : item)));
    if (tipo === "protocolo") setProtocolos((prev) => prev.map((item) => (item.id === id ? { ...item, estado } : item)));
    notificar("ok", "Estado actualizado.");
  }

  const opciones: Record<string, string[]> = {
    emprendimiento: ["EN_REVISION", "APROBADO", "EN_EJECUCION", "CULMINADO", "RECHAZADO"],
    proyectos: ["EN_EJECUCION", "CULMINADO", "SUSPENDIDO"],
    protocolo: ["RECIBIDA", "EN_REVISION", "APROBADA", "ATENDIDA", "RECHAZADA"],
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-1 rounded-xl border border-borde bg-white p-1 shadow-sm">
        {[
          { id: "emprendimiento", label: `Emprendimientos (${emprendimientos.length})` },
          { id: "proyectos", label: `Proyectos (${proyectos.length})` },
          { id: "protocolo", label: `Protocolo (${protocolos.length})` },
          { id: "graduados", label: `Graduados (${graduados.length})` },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setSub(item.id as typeof sub)}
            className={cn("rounded-lg px-3 py-2 text-[11px] font-semibold", sub === item.id ? "bg-institucional-700 text-white" : "text-slate-500 hover:bg-nube")}
          >
            {item.label}
          </button>
        ))}
      </div>

      {sub === "emprendimiento" && (
        <div className="grid gap-3 md:grid-cols-2">
          {emprendimientos.length ? emprendimientos.map((item) => (
            <div key={item.id} className="card p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[12.5px] font-semibold text-institucional-700">{item.nombre}</p>
                  <p className="text-[10px] uppercase tracking-wide text-slate-400">{item.rubro}</p>
                </div>
                <select value={item.estado} onChange={(event) => cambiarEstado("emprendimiento", item.id, event.target.value)} className="rounded-lg border border-borde px-2 py-1 text-[9.5px] font-semibold text-slate-600" aria-label="Estado">
                  {opciones.emprendimiento.map((estado) => <option key={estado} value={estado}>{estado.replaceAll("_", " ")}</option>)}
                </select>
              </div>
              <p className="mt-2 line-clamp-3 text-[11px] leading-relaxed text-slate-500">{item.descripcion}</p>
              <div className="mt-3 space-y-1 border-t border-borde pt-2.5 text-[10.5px] text-slate-500">
                <p><span className="font-semibold text-slate-600">Responsable:</span> {item.responsableNombre}</p>
                <p><span className="font-semibold text-slate-600">Cédula:</span> {formatCedula(item.cedula)} · {item.telefono}</p>
                <p><span className="font-semibold text-slate-600">Correo:</span> {item.email}</p>
                {item.comunidad && <p><span className="font-semibold text-slate-600">Comunidad:</span> {item.comunidad}</p>}
              </div>
            </div>
          )) : <div className="md:col-span-2"><EmptyState title="Sin emprendimientos registrados" description="Los registros del formulario público aparecerán aquí." /></div>}
        </div>
      )}

      {sub === "proyectos" && (
        <div className="space-y-3">
          {proyectos.length ? proyectos.map((item) => (
            <div key={item.id} className="card p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[12.5px] font-semibold text-institucional-700">{item.titulo}</p>
                  <p className="text-[10px] text-slate-400">{item.pnf} · {item.comunidadBeneficiada}</p>
                </div>
                <select value={item.estado} onChange={(event) => cambiarEstado("proyectos", item.id, event.target.value)} className="rounded-lg border border-borde px-2 py-1 text-[9.5px] font-semibold text-slate-600" aria-label="Estado">
                  {opciones.proyectos.map((estado) => <option key={estado} value={estado}>{estado.replaceAll("_", " ")}</option>)}
                </select>
              </div>
              <p className="mt-2 text-[11px] leading-relaxed text-slate-500">{item.descripcion}</p>
              <div className="mt-3 grid gap-1 border-t border-borde pt-2.5 text-[10.5px] text-slate-500 sm:grid-cols-2">
                <p><span className="font-semibold text-slate-600">Tutor:</span> {item.tutorAcademico}</p>
                <p><span className="font-semibold text-slate-600">Equipo:</span> {item.responsables}</p>
                <p><span className="font-semibold text-slate-600">Contacto:</span> {item.telefonoContacto}</p>
                <p><span className="font-semibold text-slate-600">Correo:</span> {item.emailContacto}</p>
              </div>
            </div>
          )) : <EmptyState title="Sin proyectos registrados" description="Los proyectos socio-comunitarios aparecerán en esta sección." />}
        </div>
      )}

      {sub === "protocolo" && (
        <div className="space-y-3">
          {protocolos.length ? protocolos.map((item) => (
            <div key={item.id} className="card p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[12.5px] font-semibold text-institucional-700">{item.evento}</p>
                  <p className="text-[10px] text-slate-400">{formatDate(item.fechaEvento)} · {item.hora} · {item.lugar}</p>
                </div>
                <select value={item.estado} onChange={(event) => cambiarEstado("protocolo", item.id, event.target.value)} className="rounded-lg border border-borde px-2 py-1 text-[9.5px] font-semibold text-slate-600" aria-label="Estado">
                  {opciones.protocolo.map((estado) => <option key={estado} value={estado}>{estado.replaceAll("_", " ")}</option>)}
                </select>
              </div>
              <p className="mt-2 text-[11px] leading-relaxed text-slate-500">{item.descripcion}</p>
              <div className="mt-3 grid gap-1 border-t border-borde pt-2.5 text-[10.5px] text-slate-500 sm:grid-cols-2">
                <p><span className="font-semibold text-slate-600">Solicitante:</span> {item.solicitante} · {formatCedula(item.cedula)}</p>
                <p><span className="font-semibold text-slate-600">Apoyo:</span> {item.tipoApoyo}</p>
                <p><span className="font-semibold text-slate-600">Teléfono:</span> {item.telefono}</p>
                <p><span className="font-semibold text-slate-600">Correo:</span> {item.email}</p>
              </div>
            </div>
          )) : <EmptyState title="Sin solicitudes de protocolo" description="Las solicitudes de apoyo protocolar aparecerán aquí." />}
        </div>
      )}

      {sub === "graduados" && (
        <div className="table-wrap">
          {graduados.length ? (
            <table className="table min-w-[760px]">
              <thead>
                <tr>
                  <th>Egresado</th>
                  <th>Cédula</th>
                  <th>Año</th>
                  <th>Título</th>
                  <th>Situación laboral</th>
                  <th>Contacto</th>
                  <th>Intereses</th>
                </tr>
              </thead>
              <tbody>
                {graduados.map((item) => (
                  <tr key={item.id}>
                    <td className="text-[11.5px] font-semibold text-institucional-700">{item.nombres} {item.apellidos}</td>
                    <td className="text-[11px]">{formatCedula(item.cedula)}</td>
                    <td className="text-[11px]">{item.anioEgreso}</td>
                    <td className="text-[11px]">{item.titulo}</td>
                    <td className="text-[11px]">{item.situacionLaboral ?? "—"}{item.empresaActual ? ` · ${item.empresaActual}` : ""}</td>
                    <td>
                      <p className="text-[10.5px] text-slate-600">{item.email}</p>
                      <p className="text-[10px] text-slate-400">{item.telefono}</p>
                    </td>
                    <td className="text-[10px] text-slate-500">
                      {[item.interesCursos ? "Cursos" : "", item.interesPostgrado ? "Postgrado" : ""].filter(Boolean).join(" · ") || "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : <div className="p-6"><EmptyState title="Sin egresados registrados" description="Los datos del formulario de seguimiento al graduado aparecerán aquí." /></div>}
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  GALERÍA                                                            */
/* ------------------------------------------------------------------ */

function GaleriaTab({
  galeria,
  onNueva,
  onEliminada,
  notificar,
}: {
  galeria: GaleriaItem[];
  onNueva: () => void;
  onEliminada: (id: string) => void;
  notificar: (tipo: "ok" | "error", texto: string) => void;
}) {
  async function eliminar(item: GaleriaItem) {
    if (!window.confirm(`¿Eliminar «${item.titulo}» de la galería?`)) return;
    const resultado = await apiSend(`/api/galeria/${item.id}`, "DELETE");
    if (!resultado.ok) return notificar("error", resultado.error);
    onEliminada(item.id);
    notificar("ok", "Imagen eliminada.");
  }

  return (
    <div className="space-y-4">
      <div className="card flex flex-wrap items-center justify-between gap-3 p-4">
        <div>
          <p className="text-[13px] font-semibold text-institucional-700">Galería institucional</p>
          <p className="text-[10.5px] text-slate-400">{galeria.length} imágenes · {galeria.filter((g) => g.destacado).length} destacadas</p>
        </div>
        <button type="button" onClick={onNueva} className="btn btn-primary btn-sm">
          <ImagePlus className="h-3.5 w-3.5" /> Agregar imagen
        </button>
      </div>

      {galeria.length ? (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {galeria.map((item) => (
            <div key={item.id} className="card group overflow-hidden">
              <div className="relative h-36 bg-nube">
                <Image src={item.imagenUrl} alt={item.titulo} fill unoptimized sizes="(max-width: 768px) 50vw, 25vw" className="object-cover" />
                <span className="absolute left-2 top-2 rounded-full bg-white/90 px-2 py-0.5 text-[8.5px] font-bold uppercase tracking-wide text-institucional-700 backdrop-blur">
                  {item.categoria}
                </span>
                {item.destacado && <span className="absolute right-2 top-2 rounded-full bg-electrico px-2 py-0.5 text-[8.5px] font-bold text-white">Destacada</span>}
              </div>
              <div className="p-3">
                <p className="line-clamp-2 text-[11.5px] font-semibold text-institucional-700">{item.titulo}</p>
                <div className="mt-2 flex items-center justify-between">
                  <span className="text-[9.5px] text-slate-400">{formatDateShort(item.fechaPublicacion)}</span>
                  <button type="button" onClick={() => eliminar(item)} className="rounded-lg p-1 text-slate-400 hover:bg-red-50 hover:text-red-600" aria-label="Eliminar imagen">
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <EmptyState title="Galería vacía" description="Agregue imágenes para mostrarlas en el sitio público." action={<button type="button" onClick={onNueva} className="btn btn-primary btn-sm">Agregar imagen</button>} />
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  NOTICIAS                                                           */
/* ------------------------------------------------------------------ */

function NoticiasTab({
  noticias,
  onNueva,
  onEliminada,
  notificar,
}: {
  noticias: Noticia[];
  onNueva: () => void;
  onEliminada: (id: string) => void;
  notificar: (tipo: "ok" | "error", texto: string) => void;
}) {
  async function eliminar(item: Noticia) {
    if (!window.confirm(`¿Eliminar la noticia «${item.titulo}»?`)) return;
    const resultado = await apiSend(`/api/noticias/${item.id}`, "DELETE");
    if (!resultado.ok) return notificar("error", resultado.error);
    onEliminada(item.id);
    notificar("ok", "Noticia eliminada.");
  }

  return (
    <div className="space-y-4">
      <div className="card flex flex-wrap items-center justify-between gap-3 p-4">
        <div>
          <p className="text-[13px] font-semibold text-institucional-700">Noticias y comunicados</p>
          <p className="text-[10.5px] text-slate-400">{noticias.length} publicaciones · {noticias.filter((n) => n.publicada).length} visibles</p>
        </div>
        <button type="button" onClick={onNueva} className="btn btn-primary btn-sm">
          <Plus className="h-3.5 w-3.5" /> Redactar noticia
        </button>
      </div>

      {noticias.length ? (
        <div className="space-y-3">
          {noticias.map((item) => (
            <div key={item.id} className="card flex flex-col gap-3 p-4 sm:flex-row">
              <div className="relative h-32 w-full shrink-0 overflow-hidden rounded-xl bg-nube sm:h-24 sm:w-36">
                {item.imagenUrl ? (
                  <Image src={item.imagenUrl} alt={item.titulo} fill unoptimized sizes="144px" className="object-cover" />
                ) : (
                  <div className="absolute inset-0 bg-gradient-to-br from-institucional-700 to-electrico" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className={cn("badge", item.publicada ? "badge-aprobado" : "badge-neutral")}>{item.publicada ? "Publicada" : "Borrador"}</span>
                  <span className="text-[9.5px] text-slate-400">{formatDate(item.createdAt)}</span>
                </div>
                <p className="mt-1.5 text-[12.5px] font-semibold text-institucional-700">{item.titulo}</p>
                <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-slate-500">{truncate(item.resumen, 220)}</p>
              </div>
              <div className="flex items-start gap-1 sm:flex-col">
                <Link href={`/noticias/${item.id}`} className="rounded-lg p-1.5 text-slate-400 hover:bg-blue-50 hover:text-electrico" aria-label="Ver noticia">
                  <Eye className="h-3.5 w-3.5" />
                </Link>
                <button type="button" onClick={() => eliminar(item)} className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600" aria-label="Eliminar noticia">
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <EmptyState title="Sin noticias publicadas" description="Redacte la primera noticia para el sitio público." action={<button type="button" onClick={onNueva} className="btn btn-primary btn-sm">Redactar noticia</button>} />
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  PERÍODOS                                                           */
/* ------------------------------------------------------------------ */

function PeriodosTab({
  periodos,
  onNuevo,
  setPeriodos,
  notificar,
}: {
  periodos: PeriodoAcademico[];
  onNuevo: () => void;
  setPeriodos: React.Dispatch<React.SetStateAction<PeriodoAcademico[]>>;
  notificar: (tipo: "ok" | "error", texto: string) => void;
}) {
  async function activar(periodo: PeriodoAcademico) {
    const resultado = await apiSend(`/api/periodos/${periodo.id}`, "PATCH");
    if (!resultado.ok) return notificar("error", resultado.error);
    setPeriodos((prev) => prev.map((item) => ({ ...item, activo: item.id === periodo.id })));
    notificar("ok", `Período «${periodo.nombre}» activado.`);
  }

  async function eliminar(periodo: PeriodoAcademico) {
    if (!window.confirm(`¿Eliminar el período «${periodo.nombre}»?`)) return;
    const resultado = await apiSend(`/api/periodos/${periodo.id}`, "DELETE");
    if (!resultado.ok) return notificar("error", resultado.error);
    setPeriodos((prev) => prev.filter((item) => item.id !== periodo.id));
    notificar("ok", "Período eliminado.");
  }

  return (
    <div className="space-y-4">
      <div className="card flex flex-wrap items-center justify-between gap-3 p-4">
        <div>
          <p className="text-[13px] font-semibold text-institucional-700">Períodos académicos</p>
          <p className="text-[10.5px] text-slate-400">Solo un período puede estar activo a la vez.</p>
        </div>
        <button type="button" onClick={onNuevo} className="btn btn-primary btn-sm">
          <Plus className="h-3.5 w-3.5" /> Nuevo período
        </button>
      </div>

      {periodos.length ? (
        <div className="grid gap-3 sm:grid-cols-2">
          {periodos.map((periodo) => (
            <div key={periodo.id} className={cn("card p-4", periodo.activo && "border-emerald-200 bg-emerald-50/40")}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[12.5px] font-semibold text-institucional-700">{periodo.nombre}</p>
                  <p className="mt-0.5 text-[10.5px] text-slate-500">{formatDate(periodo.inicio)} — {formatDate(periodo.fin)}</p>
                </div>
                <span className={cn("badge", periodo.activo ? "badge-aprobado" : "badge-neutral")}>{periodo.activo ? "Activo" : "Cerrado"}</span>
              </div>
              <div className="mt-3 flex justify-end gap-2">
                {!periodo.activo && (
                  <button type="button" onClick={() => activar(periodo)} className="btn btn-secondary btn-sm">
                    <CheckCircle2 className="h-3.5 w-3.5" /> Activar
                  </button>
                )}
                <button type="button" onClick={() => eliminar(periodo)} className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600" aria-label="Eliminar período">
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <EmptyState title="Sin períodos registrados" description="Cree el período académico vigente para organizar la oferta." action={<button type="button" onClick={onNuevo} className="btn btn-primary btn-sm">Nuevo período</button>} />
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  REPORTES                                                           */
/* ------------------------------------------------------------------ */

function ReportesTab({ stats, reporte }: { stats: Stats; reporte: ReporteFila[] }) {
  return (
    <div className="space-y-4">
      <div className="grid gap-3 md:grid-cols-2">
        <div className="card p-5">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-electrico">
            <FileBarChart2 className="h-5 w-5" />
          </span>
          <p className="mt-3 text-[13px] font-semibold text-institucional-700">Reporte general en PDF</p>
          <p className="mt-1 text-[11.5px] leading-relaxed text-slate-500">
            Documento institucional con resumen ejecutivo, estadísticas y listado completo de inscripciones.
          </p>
          <a href="/api/reportes?formato=pdf" className="btn btn-primary btn-sm mt-4">
            <Download className="h-3.5 w-3.5" /> Descargar PDF
          </a>
        </div>

        <div className="card p-5">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
            <FileText className="h-5 w-5" />
          </span>
          <p className="mt-3 text-[13px] font-semibold text-institucional-700">Base de datos en Excel / CSV</p>
          <p className="mt-1 text-[11.5px] leading-relaxed text-slate-500">
            Exportación tabulada compatible con Excel, con datos de contacto, pago y estado de cada inscripción.
          </p>
          <a href="/api/reportes?formato=csv" className="btn btn-secondary btn-sm mt-4">
            <Download className="h-3.5 w-3.5" /> Descargar CSV
          </a>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Inscripciones", value: stats.inscripcionesTotales },
          { label: "Aprobadas", value: stats.inscripcionesAprobadas },
          { label: "Pendientes", value: stats.pendientesValidacion },
          { label: "Usuarios", value: stats.usuariosRegistrados },
        ].map((item) => (
          <div key={item.label} className="card p-4">
            <p className="text-[9.5px] font-bold uppercase tracking-wider text-slate-400">{item.label}</p>
            <p className="mt-1 text-[22px] font-bold text-institucional-700">{formatNumber(item.value)}</p>
          </div>
        ))}
      </div>

      <div className="table-wrap">
        <table className="table min-w-[980px]">
          <thead>
            <tr>
              <th>Código</th>
              <th>Estudiante</th>
              <th>PNF</th>
              <th>Actividad</th>
              <th>Tipo</th>
              <th>Estado</th>
              <th>Pago</th>
              <th>Fecha</th>
            </tr>
          </thead>
          <tbody>
            {reporte.map((row) => (
              <tr key={row.codigo}>
                <td className="font-mono text-[10px] font-semibold text-institucional-700">{row.codigo}</td>
                <td>
                  <p className="text-[11px] font-semibold text-slate-700">{row.estudiante}</p>
                  <p className="text-[9.5px] text-slate-400">{formatCedula(row.cedula)}</p>
                </td>
                <td className="text-[10.5px] text-slate-500">{row.pnf}</td>
                <td className="max-w-[200px] truncate text-[10.5px] text-slate-600">{row.actividad}</td>
                <td className="text-[10px] text-slate-500">{tituloTipo(row.tipo)}</td>
                <td><StatusBadge estado={row.estado} /></td>
                <td className="text-[10px] text-slate-500">{row.pagoVerificado}</td>
                <td className="whitespace-nowrap text-[10px] text-slate-500">{formatDateShort(row.fecha)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  MODALES                                                            */
/* ------------------------------------------------------------------ */

function ModalActividad({
  state,
  profesores,
  onClose,
  onSaved,
  notificar,
}: {
  state: { open: boolean; item: Actividad | null };
  profesores: User[];
  onClose: () => void;
  onSaved: (actividad: Actividad, esNueva: boolean) => void;
  notificar: (tipo: "ok" | "error", texto: string) => void;
}) {
  const [form, setForm] = useState({
    titulo: "",
    tipo: "CURSO",
    resena: "",
    cronograma: "",
    duracion: "",
    fechaInicio: new Date().toISOString().slice(0, 10),
    cuposMaximos: "30",
    telefonoContacto: "",
    emailContacto: "",
    datosBancarios: "",
    costo: "0",
    profesorId: "",
    imagenUrl: "",
    activo: true,
  });
  const [cargando, setCargando] = useState(false);

  useEffect(() => {
    if (!state.open) return;
    const item = state.item;
    setForm({
      titulo: item?.titulo ?? "",
      tipo: item?.tipo ?? "CURSO",
      resena: item?.resena ?? "",
      cronograma: item?.cronograma ?? "",
      duracion: item?.duracion ?? "",
      fechaInicio: item ? toInputDate(item.fechaInicio) : new Date().toISOString().slice(0, 10),
      cuposMaximos: String(item?.cuposMaximos ?? 30),
      telefonoContacto: item?.telefonoContacto ?? "",
      emailContacto: item?.emailContacto ?? "",
      datosBancarios: item?.datosBancarios ?? "",
      costo: String(item?.costo ?? 0),
      profesorId: item?.profesorId ?? "",
      imagenUrl: item?.imagenUrl ?? "",
      activo: item?.activo ?? true,
    });
  }, [state]);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setCargando(true);
    try {
      const payload = {
        ...form,
        cuposMaximos: Number(form.cuposMaximos),
        costo: Number(form.costo),
        profesorId: form.profesorId || null,
      };
      const resultado = state.item
        ? await apiSend<Actividad>(`/api/actividades/${state.item.id}`, "PATCH", payload)
        : await apiSend<Actividad>("/api/actividades", "POST", payload);
      if (!resultado.ok) return notificar("error", resultado.error);
      onSaved(resultado.data, !state.item);
    } finally {
      setCargando(false);
    }
  }

  return (
    <Modal
      open={state.open}
      onClose={onClose}
      size="lg"
      title={state.item ? "Editar actividad" : "Nueva actividad"}
      description={state.item ? state.item.titulo : "Registre una nueva oferta de extensión universitaria."}
    >
      <form onSubmit={onSubmit} className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="label" htmlFor="act-titulo">Título <span className="text-red-500">*</span></label>
            <input id="act-titulo" className="input" required value={form.titulo} onChange={(e) => setForm({ ...form, titulo: e.target.value })} />
          </div>
          <div>
            <label className="label" htmlFor="act-tipo">Tipo <span className="text-red-500">*</span></label>
            <select id="act-tipo" className="select" value={form.tipo} onChange={(e) => setForm({ ...form, tipo: e.target.value })}>
              {TIPOS_ACTIVIDAD.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
            </select>
          </div>
          <div>
            <label className="label" htmlFor="act-duracion">Duración <span className="text-red-500">*</span></label>
            <input id="act-duracion" className="input" required placeholder="Ej.: 5 semanas · 40 horas" value={form.duracion} onChange={(e) => setForm({ ...form, duracion: e.target.value })} />
          </div>
          <div className="sm:col-span-2">
            <label className="label" htmlFor="act-resena">Reseña <span className="text-red-500">*</span></label>
            <textarea id="act-resena" className="textarea" required value={form.resena} onChange={(e) => setForm({ ...form, resena: e.target.value })} />
          </div>
          <div className="sm:col-span-2">
            <label className="label" htmlFor="act-cronograma">Cronograma</label>
            <input id="act-cronograma" className="input" placeholder="Días, horas y lugar" value={form.cronograma} onChange={(e) => setForm({ ...form, cronograma: e.target.value })} />
          </div>
          <div>
            <label className="label" htmlFor="act-fecha">Fecha de inicio <span className="text-red-500">*</span></label>
            <input id="act-fecha" type="date" className="input" required value={form.fechaInicio} onChange={(e) => setForm({ ...form, fechaInicio: e.target.value })} />
          </div>
          <div>
            <label className="label" htmlFor="act-cupos">Cupos máximos <span className="text-red-500">*</span></label>
            <input id="act-cupos" type="number" min={1} max={1000} className="input" required value={form.cuposMaximos} onChange={(e) => setForm({ ...form, cuposMaximos: e.target.value })} />
          </div>
          <div>
            <label className="label" htmlFor="act-profesor">Docente responsable</label>
            <select id="act-profesor" className="select" value={form.profesorId} onChange={(e) => setForm({ ...form, profesorId: e.target.value })}>
              <option value="">Por asignar</option>
              {profesores.map((profesor) => (
                <option key={profesor.id} value={profesor.id}>{profesor.nombres} {profesor.apellidos}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label" htmlFor="act-costo">Costo (Bs.)</label>
            <input id="act-costo" type="number" min={0} step="0.01" className="input" value={form.costo} onChange={(e) => setForm({ ...form, costo: e.target.value })} />
          </div>
          <div>
            <label className="label" htmlFor="act-telefono">Teléfono de contacto <span className="text-red-500">*</span></label>
            <input id="act-telefono" className="input" required placeholder="0414-1234567" value={form.telefonoContacto} onChange={(e) => setForm({ ...form, telefonoContacto: e.target.value })} />
          </div>
          <div>
            <label className="label" htmlFor="act-email">Correo de contacto <span className="text-red-500">*</span></label>
            <input id="act-email" type="email" className="input" required value={form.emailContacto} onChange={(e) => setForm({ ...form, emailContacto: e.target.value })} />
          </div>
          <div className="sm:col-span-2">
            <label className="label" htmlFor="act-banco">Datos bancarios</label>
            <textarea id="act-banco" className="textarea min-h-[72px]" placeholder="Banco, cuenta, RIF y titular" value={form.datosBancarios} onChange={(e) => setForm({ ...form, datosBancarios: e.target.value })} />
          </div>
          <div className="sm:col-span-2">
            <label className="label" htmlFor="act-imagen">URL de imagen</label>
            <input id="act-imagen" className="input" placeholder="/images/galeria/cultura-1.svg" value={form.imagenUrl} onChange={(e) => setForm({ ...form, imagenUrl: e.target.value })} />
          </div>
          <label className="flex items-center gap-2 text-[12px] text-slate-600 sm:col-span-2">
            <input type="checkbox" checked={form.activo} onChange={(e) => setForm({ ...form, activo: e.target.checked })} className="h-4 w-4 rounded border-slate-300 text-electrico" />
            Publicar en el catálogo público
          </label>
        </div>

        <div className="flex justify-end gap-2 border-t border-borde pt-4">
          <button type="button" onClick={onClose} className="btn btn-secondary btn-sm">Cancelar</button>
          <button type="submit" className="btn btn-primary btn-sm" disabled={cargando}>
            {cargando ? <><Loader2 className="h-3.5 w-3.5 animate-spin" /> Guardando…</> : <><Check className="h-3.5 w-3.5" /> Guardar actividad</>}
          </button>
        </div>
      </form>
    </Modal>
  );
}

function ModalUsuario({
  open,
  onClose,
  onSaved,
  notificar,
}: {
  open: boolean;
  onClose: () => void;
  onSaved: (user: User) => void;
  notificar: (tipo: "ok" | "error", texto: string) => void;
}) {
  const [form, setForm] = useState({
    nombres: "",
    apellidos: "",
    cedula: "",
    email: "",
    telefono: "",
    password: "",
    role: "ESTUDIANTE",
    pnf: "",
    trayecto: "",
    seccion: "",
  });
  const [cargando, setCargando] = useState(false);

  useEffect(() => {
    if (open) {
      setForm({ nombres: "", apellidos: "", cedula: "", email: "", telefono: "", password: "", role: "ESTUDIANTE", pnf: "", trayecto: "", seccion: "" });
    }
  }, [open]);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setCargando(true);
    try {
      const resultado = await apiSend<User>("/api/usuarios", "POST", form);
      if (!resultado.ok) return notificar("error", resultado.error);
      onSaved(resultado.data);
    } finally {
      setCargando(false);
    }
  }

  return (
    <Modal open={open} onClose={onClose} title="Nuevo usuario" description="Cree una cuenta con rol administrativo, docente o estudiantil.">
      <form onSubmit={onSubmit} className="space-y-3">
        <div className="grid gap-3 sm:grid-cols-2">
          <div><label className="label" htmlFor="usr-nombres">Nombres *</label><input id="usr-nombres" className="input" required value={form.nombres} onChange={(e) => setForm({ ...form, nombres: e.target.value })} /></div>
          <div><label className="label" htmlFor="usr-apellidos">Apellidos *</label><input id="usr-apellidos" className="input" required value={form.apellidos} onChange={(e) => setForm({ ...form, apellidos: e.target.value })} /></div>
          <div><label className="label" htmlFor="usr-cedula">Cédula *</label><input id="usr-cedula" className="input" required value={form.cedula} onChange={(e) => setForm({ ...form, cedula: e.target.value })} /></div>
          <div><label className="label" htmlFor="usr-telefono">Teléfono *</label><input id="usr-telefono" className="input" required value={form.telefono} onChange={(e) => setForm({ ...form, telefono: e.target.value })} /></div>
          <div className="sm:col-span-2"><label className="label" htmlFor="usr-email">Correo *</label><input id="usr-email" type="email" className="input" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
          <div><label className="label" htmlFor="usr-role">Rol *</label>
            <select id="usr-role" className="select" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
              <option value="ESTUDIANTE">Estudiante</option>
              <option value="PROFESOR">Profesor</option>
              <option value="ADMIN">Administrador</option>
            </select>
          </div>
          <div><label className="label" htmlFor="usr-password">Contraseña *</label><input id="usr-password" type="password" className="input" required minLength={8} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /></div>
          <div><label className="label" htmlFor="usr-pnf">PNF</label>
            <select id="usr-pnf" className="select" value={form.pnf} onChange={(e) => setForm({ ...form, pnf: e.target.value })}>
              <option value="">No aplica</option>
              {PNF.map((item) => <option key={item} value={item}>{item}</option>)}
            </select>
          </div>
          <div><label className="label" htmlFor="usr-trayecto">Trayecto</label>
            <select id="usr-trayecto" className="select" value={form.trayecto} onChange={(e) => setForm({ ...form, trayecto: e.target.value })}>
              <option value="">No aplica</option>
              {TRAYECTOS.map((item) => <option key={item} value={item}>{item}</option>)}
            </select>
          </div>
          <div><label className="label" htmlFor="usr-seccion">Sección</label>
            <select id="usr-seccion" className="select" value={form.seccion} onChange={(e) => setForm({ ...form, seccion: e.target.value })}>
              <option value="">No aplica</option>
              {SECCIONES.map((item) => <option key={item} value={item}>{item}</option>)}
            </select>
          </div>
        </div>
        <div className="flex justify-end gap-2 border-t border-borde pt-4">
          <button type="button" onClick={onClose} className="btn btn-secondary btn-sm">Cancelar</button>
          <button type="submit" className="btn btn-primary btn-sm" disabled={cargando}>
            {cargando ? <><Loader2 className="h-3.5 w-3.5 animate-spin" /> Creando…</> : <><UserPlus className="h-3.5 w-3.5" /> Crear usuario</>}
          </button>
        </div>
      </form>
    </Modal>
  );
}

function ModalDetalle({
  inscripcion,
  onClose,
  onValidar,
}: {
  inscripcion: Inscripcion | null;
  onClose: () => void;
  onValidar: (inscripcion: Inscripcion, estado: "APROBADO" | "RECHAZADO") => void;
}) {
  if (!inscripcion) return null;
  const extras = Object.entries(inscripcion.datosExtraJson ?? {});
  return (
    <Modal open={Boolean(inscripcion)} onClose={onClose} size="lg" title="Detalle de la inscripción" description={inscripcion.codigoPlanilla}>
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-nube p-4">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Participante</p>
            <p className="text-[14px] font-semibold text-institucional-700">{inscripcion.user?.nombres} {inscripcion.user?.apellidos}</p>
            <p className="text-[11px] text-slate-500">{formatCedula(inscripcion.user?.cedula ?? "")} · {inscripcion.user?.email}</p>
          </div>
          <div className="text-right">
            <StatusBadge estado={inscripcion.estado} />
            <p className="mt-1 text-[10px] text-slate-400">{formatDate(inscripcion.createdAt)}</p>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-borde p-3">
            <p className="text-[9.5px] font-bold uppercase tracking-wider text-slate-400">Actividad</p>
            <p className="mt-0.5 text-[12px] font-semibold text-institucional-700">{inscripcion.actividad?.titulo}</p>
            <p className="text-[10.5px] text-slate-500">{inscripcion.actividad ? tituloTipo(inscripcion.actividad.tipo) : "—"}</p>
            <p className="mt-1 text-[10px] text-slate-400">{inscripcion.actividad?.cronograma}</p>
          </div>
          <div className="rounded-xl border border-borde p-3">
            <p className="text-[9.5px] font-bold uppercase tracking-wider text-slate-400">Datos académicos</p>
            <p className="mt-0.5 text-[11.5px] text-slate-600">{inscripcion.carreraPnf}</p>
            <p className="text-[10.5px] text-slate-500">{inscripcion.trayecto} · Sección {inscripcion.seccion}</p>
            <p className="mt-1 text-[10px] text-slate-400">Tel. {inscripcion.user?.telefono}</p>
          </div>
        </div>

        {extras.length > 0 && (
          <div className="rounded-xl border border-borde p-3">
            <p className="text-[9.5px] font-bold uppercase tracking-wider text-slate-400">Datos específicos del proceso</p>
            <div className="mt-2 grid gap-2 sm:grid-cols-2">
              {extras.map(([key, value]) => (
                <div key={key}>
                  <p className="text-[9.5px] uppercase tracking-wide text-slate-400">{key}</p>
                  <p className="text-[11px] text-slate-600">{String(value)}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="rounded-xl border border-borde p-3">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[9.5px] font-bold uppercase tracking-wider text-slate-400">Comprobante de pago</p>
            {inscripcion.pago && (
              <a href={inscripcion.pago.archivoUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-[10.5px] font-semibold text-electrico">
                Ver archivo <ArrowUpRight className="h-3 w-3" />
              </a>
            )}
          </div>
          {inscripcion.pago ? (
            <div className="mt-2 grid gap-2 text-[11px] text-slate-600 sm:grid-cols-3">
              <p><span className="text-slate-400">Referencia:</span> {inscripcion.pago.referenciaBancaria}</p>
              <p><span className="text-slate-400">Fecha:</span> {formatDate(inscripcion.pago.fechaPago)}</p>
              <p><span className="text-slate-400">Monto:</span> {formatCurrency(inscripcion.pago.monto ?? 0)}</p>
              <p className="sm:col-span-3">
                <span className="text-slate-400">Estado:</span>{" "}
                {inscripcion.pago.verificadoPorAdmin ? "Verificado por la coordinación" : "Pendiente de verificación"}
              </p>
              {inscripcion.pago.observaciones && <p className="sm:col-span-3"><span className="text-slate-400">Observación:</span> {inscripcion.pago.observaciones}</p>}
            </div>
          ) : (
            <p className="mt-1.5 text-[11px] text-slate-500">Esta actividad no requiere comprobante de pago.</p>
          )}
        </div>

        {inscripcion.observaciones && (
          <div className="rounded-xl bg-amber-50 p-3 text-[11px] text-amber-800">
            <span className="font-semibold">Observaciones: </span>{inscripcion.observaciones}
          </div>
        )}

        <div className="flex flex-wrap justify-end gap-2 border-t border-borde pt-4">
          <a href={`/api/inscripciones/${inscripcion.id}/pdf`} className="btn btn-secondary btn-sm">
            <Download className="h-3.5 w-3.5" /> Planilla PDF
          </a>
          <button type="button" onClick={() => onValidar(inscripcion, "RECHAZADO")} className="btn btn-danger btn-sm">
            <XCircle className="h-3.5 w-3.5" /> Rechazar
          </button>
          <button type="button" onClick={() => onValidar(inscripcion, "APROBADO")} className="btn btn-primary btn-sm">
            <BadgeCheck className="h-3.5 w-3.5" /> Aprobar pago
          </button>
        </div>
      </div>
    </Modal>
  );
}

function ModalPago({
  accion,
  observaciones,
  setObservaciones,
  onClose,
  onConfirm,
}: {
  accion: { inscripcion: Inscripcion; estado: "APROBADO" | "RECHAZADO" } | null;
  observaciones: string;
  setObservaciones: (value: string) => void;
  onClose: () => void;
  onConfirm: () => void;
}) {
  if (!accion) return null;
  const aprobar = accion.estado === "APROBADO";
  return (
    <Modal
      open={Boolean(accion)}
      onClose={onClose}
      size="sm"
      title={aprobar ? "Aprobar pago" : "Rechazar inscripción"}
      description={`${accion.inscripcion.user?.nombres} ${accion.inscripcion.user?.apellidos} · ${accion.inscripcion.actividad?.titulo}`}
    >
      <div className="space-y-4">
        <div className={cn("rounded-xl p-3.5 text-[11.5px] leading-relaxed", aprobar ? "bg-emerald-50 text-emerald-800" : "bg-red-50 text-red-800")}>
          {aprobar
            ? "El comprobante quedará marcado como verificado y la inscripción será aprobada."
            : "La inscripción quedará rechazada. Puede registrar una observación para el participante."}
        </div>
        <div>
          <label className="label" htmlFor="obs-pago">Observaciones</label>
          <textarea
            id="obs-pago"
            className="textarea min-h-[88px]"
            placeholder={aprobar ? "Opcional: nota interna o para el participante" : "Indique el motivo del rechazo"}
            value={observaciones}
            onChange={(event) => setObservaciones(event.target.value)}
          />
        </div>
        <div className="flex justify-end gap-2 border-t border-borde pt-4">
          <button type="button" onClick={onClose} className="btn btn-secondary btn-sm">Cancelar</button>
          <button type="button" onClick={onConfirm} className={cn("btn btn-sm", aprobar ? "btn-primary" : "btn-danger")}>
            {aprobar ? <><Check className="h-3.5 w-3.5" /> Confirmar aprobación</> : <><X className="h-3.5 w-3.5" /> Confirmar rechazo</>}
          </button>
        </div>
      </div>
    </Modal>
  );
}

function ModalGaleria({
  open,
  onClose,
  onSaved,
  notificar,
}: {
  open: boolean;
  onClose: () => void;
  onSaved: (item: GaleriaItem) => void;
  notificar: (tipo: "ok" | "error", texto: string) => void;
}) {
  const [form, setForm] = useState({ titulo: "", categoria: "CULTURA", descripcion: "", imagenUrl: "/images/galeria/cultura-1.svg", destacado: false });
  const [cargando, setCargando] = useState(false);
  const [subiendo, setSubiendo] = useState(false);

  useEffect(() => {
    if (open) setForm({ titulo: "", categoria: "CULTURA", descripcion: "", imagenUrl: "/images/galeria/cultura-1.svg", destacado: false });
  }, [open]);

  async function subirArchivo(file: File) {
    setSubiendo(true);
    try {
      const data = new FormData();
      data.append("file", file);
      data.append("prefijo", "galeria");
      const resultado = await apiSend<{ url: string }>("/api/upload", "POST", data);
      if (!resultado.ok) return notificar("error", resultado.error);
      setForm((prev) => ({ ...prev, imagenUrl: resultado.data.url }));
      notificar("ok", "Archivo cargado. Guarde la imagen para publicarla.");
    } finally {
      setSubiendo(false);
    }
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setCargando(true);
    try {
      const resultado = await apiSend<GaleriaItem>("/api/galeria", "POST", form);
      if (!resultado.ok) return notificar("error", resultado.error);
      onSaved(resultado.data);
    } finally {
      setCargando(false);
    }
  }

  return (
    <Modal open={open} onClose={onClose} title="Agregar imagen a la galería" description="La imagen se mostrará en el sitio público con filtros por categoría.">
      <form onSubmit={onSubmit} className="space-y-3">
        <div><label className="label" htmlFor="gal-titulo">Título *</label><input id="gal-titulo" className="input" required value={form.titulo} onChange={(e) => setForm({ ...form, titulo: e.target.value })} /></div>
        <div><label className="label" htmlFor="gal-categoria">Categoría *</label>
          <select id="gal-categoria" className="select" value={form.categoria} onChange={(e) => setForm({ ...form, categoria: e.target.value })}>
            {CATEGORIAS_GALERIA.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
          </select>
        </div>
        <div><label className="label" htmlFor="gal-descripcion">Descripción</label><textarea id="gal-descripcion" className="textarea min-h-[72px]" value={form.descripcion} onChange={(e) => setForm({ ...form, descripcion: e.target.value })} /></div>
        <div>
          <label className="label" htmlFor="gal-imagen">URL de la imagen *</label>
          <input id="gal-imagen" className="input" required value={form.imagenUrl} onChange={(e) => setForm({ ...form, imagenUrl: e.target.value })} />
          <label className="mt-2 inline-flex cursor-pointer items-center gap-1.5 text-[10.5px] font-semibold text-electrico">
            <ImagePlus className="h-3.5 w-3.5" /> {subiendo ? "Cargando…" : "Subir archivo desde mi equipo"}
            <input type="file" accept="image/*" className="sr-only" onChange={(event) => { const file = event.target.files?.[0]; if (file) subirArchivo(file); }} />
          </label>
        </div>
        <label className="flex items-center gap-2 text-[12px] text-slate-600">
          <input type="checkbox" checked={form.destacado} onChange={(e) => setForm({ ...form, destacado: e.target.checked })} className="h-4 w-4 rounded border-slate-300 text-electrico" />
          Marcar como destacada
        </label>
        <div className="flex justify-end gap-2 border-t border-borde pt-4">
          <button type="button" onClick={onClose} className="btn btn-secondary btn-sm">Cancelar</button>
          <button type="submit" className="btn btn-primary btn-sm" disabled={cargando || subiendo}>
            {cargando ? <><Loader2 className="h-3.5 w-3.5 animate-spin" /> Guardando…</> : <><Check className="h-3.5 w-3.5" /> Publicar imagen</>}
          </button>
        </div>
      </form>
    </Modal>
  );
}

function ModalNoticia({
  open,
  onClose,
  onSaved,
  notificar,
}: {
  open: boolean;
  onClose: () => void;
  onSaved: (item: Noticia) => void;
  notificar: (tipo: "ok" | "error", texto: string) => void;
}) {
  const [form, setForm] = useState({ titulo: "", resumen: "", contenido: "", imagenUrl: "", publicada: true });
  const [cargando, setCargando] = useState(false);

  useEffect(() => {
    if (open) setForm({ titulo: "", resumen: "", contenido: "", imagenUrl: "", publicada: true });
  }, [open]);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setCargando(true);
    try {
      const resultado = await apiSend<Noticia>("/api/noticias", "POST", form);
      if (!resultado.ok) return notificar("error", resultado.error);
      onSaved(resultado.data);
    } finally {
      setCargando(false);
    }
  }

  return (
    <Modal open={open} onClose={onClose} size="lg" title="Redactar noticia" description="La noticia se publicará en el sitio institucional.">
      <form onSubmit={onSubmit} className="space-y-3">
        <div><label className="label" htmlFor="not-titulo">Título *</label><input id="not-titulo" className="input" required value={form.titulo} onChange={(e) => setForm({ ...form, titulo: e.target.value })} /></div>
        <div><label className="label" htmlFor="not-resumen">Resumen *</label><textarea id="not-resumen" className="textarea min-h-[72px]" required value={form.resumen} onChange={(e) => setForm({ ...form, resumen: e.target.value })} /></div>
        <div><label className="label" htmlFor="not-contenido">Contenido *</label><textarea id="not-contenido" className="textarea min-h-[180px]" required value={form.contenido} onChange={(e) => setForm({ ...form, contenido: e.target.value })} /></div>
        <div><label className="label" htmlFor="not-imagen">URL de imagen</label><input id="not-imagen" className="input" placeholder="/images/galeria/eventos-1.svg" value={form.imagenUrl} onChange={(e) => setForm({ ...form, imagenUrl: e.target.value })} /></div>
        <label className="flex items-center gap-2 text-[12px] text-slate-600">
          <input type="checkbox" checked={form.publicada} onChange={(e) => setForm({ ...form, publicada: e.target.checked })} className="h-4 w-4 rounded border-slate-300 text-electrico" />
          Publicar inmediatamente
        </label>
        <div className="flex justify-end gap-2 border-t border-borde pt-4">
          <button type="button" onClick={onClose} className="btn btn-secondary btn-sm">Cancelar</button>
          <button type="submit" className="btn btn-primary btn-sm" disabled={cargando}>
            {cargando ? <><Loader2 className="h-3.5 w-3.5 animate-spin" /> Publicando…</> : <><Send className="h-3.5 w-3.5" /> Publicar noticia</>}
          </button>
        </div>
      </form>
    </Modal>
  );
}

function ModalPeriodo({
  open,
  onClose,
  onSaved,
  notificar,
}: {
  open: boolean;
  onClose: () => void;
  onSaved: (periodo: PeriodoAcademico) => void;
  notificar: (tipo: "ok" | "error", texto: string) => void;
}) {
  const [form, setForm] = useState({ nombre: "", inicio: "", fin: "", activo: true });
  const [cargando, setCargando] = useState(false);

  useEffect(() => {
    if (open) setForm({ nombre: "", inicio: "", fin: "", activo: true });
  }, [open]);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setCargando(true);
    try {
      const resultado = await apiSend<PeriodoAcademico>("/api/periodos", "POST", form);
      if (!resultado.ok) return notificar("error", resultado.error);
      onSaved(resultado.data);
    } finally {
      setCargando(false);
    }
  }

  return (
    <Modal open={open} onClose={onClose} size="sm" title="Nuevo período académico" description="Solo un período puede estar activo a la vez.">
      <form onSubmit={onSubmit} className="space-y-3">
        <div><label className="label" htmlFor="per-nombre">Nombre *</label><input id="per-nombre" className="input" required placeholder="Ej.: Período 2026-I" value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} /></div>
        <div><label className="label" htmlFor="per-inicio">Inicio *</label><input id="per-inicio" type="date" className="input" required value={form.inicio} onChange={(e) => setForm({ ...form, inicio: e.target.value })} /></div>
        <div><label className="label" htmlFor="per-fin">Fin *</label><input id="per-fin" type="date" className="input" required value={form.fin} onChange={(e) => setForm({ ...form, fin: e.target.value })} /></div>
        <label className="flex items-center gap-2 text-[12px] text-slate-600">
          <input type="checkbox" checked={form.activo} onChange={(e) => setForm({ ...form, activo: e.target.checked })} className="h-4 w-4 rounded border-slate-300 text-electrico" />
          Marcar como período activo
        </label>
        <div className="flex justify-end gap-2 border-t border-borde pt-4">
          <button type="button" onClick={onClose} className="btn btn-secondary btn-sm">Cancelar</button>
          <button type="submit" className="btn btn-primary btn-sm" disabled={cargando}>
            {cargando ? <><Loader2 className="h-3.5 w-3.5 animate-spin" /> Creando…</> : <><CalendarDays className="h-3.5 w-3.5" /> Crear período</>}
          </button>
        </div>
      </form>
    </Modal>
  );
}
