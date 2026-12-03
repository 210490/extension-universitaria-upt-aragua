"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  BookOpen,
  CalendarDays,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Clock3,
  Download,
  Eye,
  FileText,
  GraduationCap,
  Loader2,
  Mail,
  Pencil,
  Phone,
  Save,
  Search,
  Users,
  X,
} from "lucide-react";
import Modal from "@/components/ui/Modal";
import StatusBadge from "@/components/ui/StatusBadge";
import EmptyState from "@/components/ui/EmptyState";
import { apiSend } from "@/lib/client";
import type { Actividad, Inscripcion, SessionUser } from "@/types";
import {
  cn,
  formatCedula,
  formatDate,
  formatDateShort,
  initials,
  porcentaje,
  tituloTipo,
} from "@/lib/utils";

export type ProfesorData = {
  actividades: Actividad[];
  inscripciones: Inscripcion[];
  session: SessionUser;
};

const TABS = [
  { id: "resumen", label: "Resumen" },
  { id: "actividades", label: "Mis actividades" },
  { id: "estudiantes", label: "Estudiantes" },
  { id: "asistencia", label: "Asistencia" },
  { id: "perfil", label: "Mi perfil" },
] as const;

type TabId = (typeof TABS)[number]["id"];
type Aviso = { tipo: "ok" | "error"; texto: string } | null;

export default function ProfesorDashboard({
  data,
  initialTab = "resumen",
}: {
  data: ProfesorData;
  initialTab?: string;
}) {
  const [tab, setTab] = useState<TabId>(
    (TABS.some((item) => item.id === initialTab) ? initialTab : "resumen") as TabId,
  );
  const [actividades, setActividades] = useState(data.actividades);
  const [inscripciones, setInscripciones] = useState(data.inscripciones);
  const [aviso, setAviso] = useState<Aviso>(null);
  const [editar, setEditar] = useState<Actividad | null>(null);

  useEffect(() => {
    if (!aviso) return;
    const timer = setTimeout(() => setAviso(null), 4500);
    return () => clearTimeout(timer);
  }, [aviso]);

  function cambiarTab(next: TabId) {
    setTab(next);
    const url = next === "resumen" ? "/dashboard/profesor" : `/dashboard/profesor?tab=${next}`;
    window.history.replaceState({}, "", url);
    window.dispatchEvent(new PopStateEvent("popstate"));
  }

  function notificar(tipo: "ok" | "error", texto: string) {
    setAviso({ tipo, texto });
  }

  const resumen = useMemo(() => {
    const estudiantes = new Set(inscripciones.map((i) => i.userId)).size;
    const aprobadas = inscripciones.filter((i) => i.estado === "APROBADO").length;
    const pendientes = inscripciones.filter((i) => i.estado === "PENDIENTE").length;
    const sesiones = new Set<string>();
    inscripciones.forEach((i) => Object.keys(i.asistenciaJson ?? {}).forEach((fecha) => sesiones.add(fecha)));
    return { estudiantes, aprobadas, pendientes, sesiones: sesiones.size };
  }, [inscripciones]);

  return (
    <div className="space-y-5">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow"><span className="h-px w-8 bg-electrico" /> Panel docente</p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-institucional-700 sm:text-[30px]">
            Mis actividades de extensión
          </h1>
          <p className="mt-1.5 text-[12.5px] text-slate-500">
            Prof. {data.session.nombres} {data.session.apellidos} · {data.session.email}
          </p>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={() => cambiarTab("asistencia")} className="btn btn-primary btn-sm">
            <ClipboardCheck className="h-3.5 w-3.5" /> Registrar asistencia
          </button>
          <Link href="/cursos" className="btn btn-secondary btn-sm">
            <BookOpen className="h-3.5 w-3.5" /> Catálogo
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
              { label: "Actividades asignadas", value: actividades.length, hint: `${actividades.filter((a) => a.activo).length} publicadas`, icon: BookOpen },
              { label: "Estudiantes", value: resumen.estudiantes, hint: "Participantes únicos", icon: Users },
              { label: "Aprobadas", value: resumen.aprobadas, hint: `${resumen.pendientes} por revisar`, icon: CheckCircle2 },
              { label: "Sesiones registradas", value: resumen.sesiones, hint: "Fechas con asistencia", icon: CalendarDays },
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

          <div className="grid gap-4 xl:grid-cols-[1.1fr_0.9fr]">
            <div className="card overflow-hidden">
              <div className="flex items-center justify-between border-b border-borde px-4 py-3">
                <p className="text-[12.5px] font-semibold text-institucional-700">Actividades a cargo</p>
                <button type="button" onClick={() => cambiarTab("actividades")} className="text-[11px] font-semibold text-electrico">Ver todas</button>
              </div>
              <div className="divide-y divide-borde">
                {actividades.slice(0, 4).map((actividad) => (
                  <div key={actividad.id} className="flex items-center gap-3 p-4">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-nube text-electrico ring-1 ring-borde">
                      <GraduationCap className="h-4 w-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[12px] font-semibold text-institucional-700">{actividad.titulo}</p>
                      <p className="text-[10px] text-slate-400">{tituloTipo(actividad.tipo)} · {formatDateShort(actividad.fechaInicio)}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-[11px] font-semibold text-institucional-700">{actividad.inscritos ?? 0}/{actividad.cuposMaximos}</p>
                      <p className="text-[9.5px] text-slate-400">{porcentaje(actividad.inscritos ?? 0, actividad.cuposMaximos)}%</p>
                    </div>
                  </div>
                ))}
                {!actividades.length && <div className="p-6"><EmptyState title="Sin actividades asignadas" description="La coordinación administrativa le asignará actividades." /></div>}
              </div>
            </div>

            <div className="card p-4">
              <p className="text-[12.5px] font-semibold text-institucional-700">Últimos estudiantes</p>
              <div className="mt-3 space-y-2.5">
                {inscripciones.slice(0, 5).map((inscripcion) => (
                  <div key={inscripcion.id} className="flex items-center gap-2.5 rounded-xl border border-borde p-2.5">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-nube text-[9px] font-bold text-electrico ring-1 ring-borde">
                      {initials(inscripcion.user?.nombres, inscripcion.user?.apellidos)}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[11px] font-semibold text-institucional-700">
                        {inscripcion.user?.nombres} {inscripcion.user?.apellidos}
                      </p>
                      <p className="truncate text-[9.5px] text-slate-400">{inscripcion.actividad?.titulo}</p>
                    </div>
                    <StatusBadge estado={inscripcion.estado} />
                  </div>
                ))}
                {!inscripciones.length && <p className="rounded-xl bg-nube px-3 py-4 text-center text-[11px] text-slate-500">Aún no hay estudiantes inscritos.</p>}
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === "actividades" && (
        <ActividadesProfesor actividades={actividades} onEditar={setEditar} />
      )}

      {tab === "estudiantes" && (
        <EstudiantesProfesor inscripciones={inscripciones} actividades={actividades} />
      )}

      {tab === "asistencia" && (
        <AsistenciaProfesor
          inscripciones={inscripciones}
          actividades={actividades}
          onActualizada={(inscripcion) =>
            setInscripciones((prev) => prev.map((item) => (item.id === inscripcion.id ? inscripcion : item)))
          }
          notificar={notificar}
        />
      )}

      {tab === "perfil" && (
        <PerfilProfesor session={data.session} notificar={notificar} />
      )}

      <ModalEditarActividad
        actividad={editar}
        onClose={() => setEditar(null)}
        onSaved={(actividad) => {
          setActividades((prev) => prev.map((item) => (item.id === actividad.id ? actividad : item)));
          setEditar(null);
          notificar("ok", "Actividad actualizada correctamente.");
        }}
        notificar={notificar}
      />
    </div>
  );
}

function ActividadesProfesor({
  actividades,
  onEditar,
}: {
  actividades: Actividad[];
  onEditar: (actividad: Actividad) => void;
}) {
  return (
    <div className="space-y-3">
      {actividades.length ? actividades.map((actividad) => {
        const ocupacion = porcentaje(actividad.inscritos ?? 0, actividad.cuposMaximos);
        return (
          <div key={actividad.id} className="card overflow-hidden">
            <div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-start">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-nube text-electrico ring-1 ring-borde">
                <GraduationCap className="h-5 w-5" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-[13.5px] font-semibold text-institucional-700">{actividad.titulo}</h3>
                  <span className="badge badge-blue">{tituloTipo(actividad.tipo)}</span>
                  <span className={cn("badge", actividad.activo ? "badge-aprobado" : "badge-neutral")}>{actividad.activo ? "Publicada" : "Oculta"}</span>
                </div>
                <p className="mt-1.5 line-clamp-2 text-[11.5px] leading-relaxed text-slate-500">{actividad.resena}</p>
                <div className="mt-2.5 flex flex-wrap gap-x-5 gap-y-1.5 text-[10.5px] text-slate-500">
                  <span className="inline-flex items-center gap-1"><CalendarDays className="h-3 w-3 text-slate-400" /> {formatDate(actividad.fechaInicio)}</span>
                  <span className="inline-flex items-center gap-1"><Clock3 className="h-3 w-3 text-slate-400" /> {actividad.duracion}</span>
                  <span className="inline-flex items-center gap-1"><Users className="h-3 w-3 text-slate-400" /> {actividad.inscritos ?? 0}/{actividad.cuposMaximos} cupos</span>
                </div>
                {actividad.cronograma && (
                  <p className="mt-2 rounded-lg bg-nube px-2.5 py-1.5 text-[10.5px] text-slate-500">{actividad.cronograma}</p>
                )}
                <div className="mt-3 h-1.5 max-w-xs overflow-hidden rounded-full bg-nube">
                  <div className={cn("h-full rounded-full", ocupacion > 85 ? "bg-amber-500" : "bg-electrico")} style={{ width: `${Math.min(ocupacion, 100)}%` }} />
                </div>
              </div>
              <div className="flex shrink-0 gap-2">
                <button type="button" onClick={() => onEditar(actividad)} className="btn btn-secondary btn-sm">
                  <Pencil className="h-3.5 w-3.5" /> Editar contenido
                </button>
                <Link href={`/cursos/${actividad.id}`} className="btn btn-ghost btn-sm">
                  <Eye className="h-3.5 w-3.5" /> Ver ficha
                </Link>
              </div>
            </div>
          </div>
        );
      }) : (
        <EmptyState title="No tiene actividades asignadas" description="Contacte a la coordinación administrativa para recibir asignaciones." />
      )}
    </div>
  );
}

function EstudiantesProfesor({
  inscripciones,
  actividades,
}: {
  inscripciones: Inscripcion[];
  actividades: Actividad[];
}) {
  const [actividadId, setActividadId] = useState("");
  const [q, setQ] = useState("");

  const filtradas = inscripciones.filter((inscripcion) => {
    const texto = q.trim().toLowerCase();
    const coincideTexto = !texto ||
      `${inscripcion.user?.nombres} ${inscripcion.user?.apellidos}`.toLowerCase().includes(texto) ||
      (inscripcion.user?.cedula ?? "").includes(texto) ||
      inscripcion.codigoPlanilla.toLowerCase().includes(texto);
    return coincideTexto && (!actividadId || inscripcion.actividadId === actividadId);
  });

  return (
    <div className="space-y-4">
      <div className="card flex flex-col gap-3 p-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="text-[13px] font-semibold text-institucional-700">Estudiantes inscritos</p>
          <p className="text-[10.5px] text-slate-400">{inscripciones.length} registros en sus actividades</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input value={q} onChange={(event) => setQ(event.target.value)} placeholder="Nombre, cédula o código…" className="input h-9 w-56 rounded-lg pl-9 text-[11.5px]" aria-label="Buscar estudiante" />
          </div>
          <select value={actividadId} onChange={(event) => setActividadId(event.target.value)} className="select h-9 w-52 rounded-lg text-[11.5px]" aria-label="Filtrar por actividad">
            <option value="">Todas mis actividades</option>
            {actividades.map((actividad) => <option key={actividad.id} value={actividad.id}>{actividad.titulo}</option>)}
          </select>
        </div>
      </div>

      {filtradas.length ? (
        <div className="table-wrap">
          <table className="table min-w-[900px]">
            <thead>
              <tr>
                <th>Estudiante</th>
                <th>Cédula</th>
                <th>Actividad</th>
                <th>PNF / Trayecto</th>
                <th>Estado</th>
                <th>Asistencia</th>
                <th className="text-right">Planilla</th>
              </tr>
            </thead>
            <tbody>
              {filtradas.map((inscripcion) => {
                const asistencias = Object.values(inscripcion.asistenciaJson ?? {});
                const presentes = asistencias.filter((valor) => valor === "PRESENTE").length;
                return (
                  <tr key={inscripcion.id}>
                    <td>
                      <div className="flex items-center gap-2.5">
                        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-nube text-[9px] font-bold text-electrico ring-1 ring-borde">
                          {initials(inscripcion.user?.nombres, inscripcion.user?.apellidos)}
                        </span>
                        <div>
                          <p className="text-[11.5px] font-semibold text-institucional-700">{inscripcion.user?.nombres} {inscripcion.user?.apellidos}</p>
                          <p className="text-[9.5px] text-slate-400">{inscripcion.user?.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="whitespace-nowrap text-[11px] text-slate-600">{formatCedula(inscripcion.user?.cedula ?? "")}</td>
                    <td className="max-w-[200px] truncate text-[11px] text-slate-600">{inscripcion.actividad?.titulo}</td>
                    <td>
                      <p className="text-[10.5px] text-slate-600">{inscripcion.carreraPnf}</p>
                      <p className="text-[9.5px] text-slate-400">{inscripcion.trayecto} · Sec. {inscripcion.seccion}</p>
                    </td>
                    <td><StatusBadge estado={inscripcion.estado} /></td>
                    <td className="text-[10.5px] text-slate-500">
                      {asistencias.length ? `${presentes}/${asistencias.length} presentes` : "Sin registros"}
                    </td>
                    <td className="text-right">
                      <a href={`/api/inscripciones/${inscripcion.id}/pdf`} className="inline-flex rounded-lg p-1.5 text-slate-400 hover:bg-blue-50 hover:text-electrico" aria-label="Descargar planilla">
                        <Download className="h-3.5 w-3.5" />
                      </a>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyState title="Sin estudiantes para esos filtros" description="Cambie la actividad o el término de búsqueda." />
      )}
    </div>
  );
}

function AsistenciaProfesor({
  inscripciones,
  actividades,
  onActualizada,
  notificar,
}: {
  inscripciones: Inscripcion[];
  actividades: Actividad[];
  onActualizada: (inscripcion: Inscripcion) => void;
  notificar: (tipo: "ok" | "error", texto: string) => void;
}) {
  const [actividadId, setActividadId] = useState(actividades[0]?.id ?? "");
  const [fecha, setFecha] = useState(new Date().toISOString().slice(0, 10));
  const [guardando, setGuardando] = useState<string | null>(null);

  const estudiantes = inscripciones.filter((inscripcion) => inscripcion.actividadId === actividadId);

  async function marcar(inscripcion: Inscripcion, valor: "PRESENTE" | "AUSENTE" | "JUSTIFICADO" | null) {
    setGuardando(inscripcion.id);
    try {
      const resultado = await apiSend<Inscripcion>(`/api/inscripciones/${inscripcion.id}`, "PATCH", {
        asistencia: { fecha, valor },
      });
      if (!resultado.ok) return notificar("error", resultado.error);
      onActualizada(resultado.data);
      notificar("ok", "Asistencia actualizada.");
    } finally {
      setGuardando(null);
    }
  }

  return (
    <div className="space-y-4">
      <div className="card p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-[13px] font-semibold text-institucional-700">Control de asistencia</p>
            <p className="text-[10.5px] text-slate-400">Seleccione la actividad y la fecha de la sesión.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <div>
              <label className="mb-1 block text-[9.5px] font-bold uppercase tracking-wider text-slate-400" htmlFor="asis-actividad">Actividad</label>
              <select id="asis-actividad" value={actividadId} onChange={(event) => setActividadId(event.target.value)} className="select h-9 w-64 rounded-lg text-[11.5px]">
                <option value="">Seleccione una actividad</option>
                {actividades.map((actividad) => <option key={actividad.id} value={actividad.id}>{actividad.titulo}</option>)}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-[9.5px] font-bold uppercase tracking-wider text-slate-400" htmlFor="asis-fecha">Fecha</label>
              <input id="asis-fecha" type="date" value={fecha} onChange={(event) => setFecha(event.target.value)} className="input h-9 w-40 rounded-lg text-[11.5px]" />
            </div>
          </div>
        </div>
      </div>

      {!actividadId ? (
        <EmptyState title="Seleccione una actividad" description="Elija una de sus actividades para registrar la asistencia." />
      ) : estudiantes.length ? (
        <div className="space-y-2">
          {estudiantes.map((inscripcion) => {
            const actual = (inscripcion.asistenciaJson ?? {})[fecha] as string | undefined;
            return (
              <div key={inscripcion.id} className="card flex flex-col gap-3 p-3.5 sm:flex-row sm:items-center">
                <div className="flex min-w-0 flex-1 items-center gap-2.5">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-nube text-[9px] font-bold text-electrico ring-1 ring-borde">
                    {initials(inscripcion.user?.nombres, inscripcion.user?.apellidos)}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-[11.5px] font-semibold text-institucional-700">
                      {inscripcion.user?.nombres} {inscripcion.user?.apellidos}
                    </p>
                    <p className="text-[9.5px] text-slate-400">{formatCedula(inscripcion.user?.cedula ?? "")} · {inscripcion.carreraPnf}</p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    { valor: "PRESENTE" as const, label: "Presente", icon: Check, className: "border-emerald-200 bg-emerald-50 text-emerald-700", active: "bg-emerald-600 text-white border-emerald-600" },
                    { valor: "AUSENTE" as const, label: "Ausente", icon: X, className: "border-red-200 bg-red-50 text-red-700", active: "bg-red-600 text-white border-red-600" },
                    { valor: "JUSTIFICADO" as const, label: "Justificado", icon: FileText, className: "border-amber-200 bg-amber-50 text-amber-700", active: "bg-amber-500 text-white border-amber-500" },
                  ].map((opcion) => {
                    const Icon = opcion.icon;
                    return (
                      <button
                        key={opcion.valor}
                        type="button"
                        disabled={guardando === inscripcion.id}
                        onClick={() => marcar(inscripcion, actual === opcion.valor ? null : opcion.valor)}
                        className={cn(
                          "inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-[10px] font-semibold transition disabled:opacity-60",
                          actual === opcion.valor ? opcion.active : opcion.className,
                        )}
                      >
                        <Icon className="h-3 w-3" /> {opcion.label}
                      </button>
                    );
                  })}
                  {guardando === inscripcion.id && <Loader2 className="mt-1 h-3.5 w-3.5 animate-spin text-electrico" />}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <EmptyState title="Sin estudiantes inscritos" description="Esta actividad todavía no tiene participantes registrados." />
      )}
    </div>
  );
}

function PerfilProfesor({
  session,
  notificar,
}: {
  session: SessionUser;
  notificar: (tipo: "ok" | "error", texto: string) => void;
}) {
  const [form, setForm] = useState({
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
            <p className="text-[11px] text-slate-500">Docente de extensión</p>
          </div>
        </div>
        <div className="mt-5 space-y-3 border-t border-borde pt-4 text-[11.5px]">
          <p className="flex items-center gap-2 text-slate-600"><GraduationCap className="h-4 w-4 text-electrico" /> {formatCedula(session.cedula)}</p>
          <p className="flex items-center gap-2 text-slate-600"><Mail className="h-4 w-4 text-electrico" /> {session.email}</p>
          <p className="flex items-center gap-2 text-slate-600"><Phone className="h-4 w-4 text-electrico" /> {session.telefono ?? "Sin teléfono"}</p>
          <p className="flex items-center gap-2 text-slate-600"><BookOpen className="h-4 w-4 text-electrico" /> {session.pnf ?? "PNF no registrado"}</p>
        </div>
        <div className="mt-4 rounded-xl bg-nube p-3 text-[10.5px] leading-relaxed text-slate-500">
          El correo y la cédula solo pueden ser modificados por la coordinación administrativa.
        </div>
      </div>

      <form onSubmit={onSubmit} className="card p-5">
        <p className="text-[13px] font-semibold text-institucional-700">Actualizar datos de contacto</p>
        <p className="mt-0.5 text-[10.5px] text-slate-400">Esta información se muestra en las planillas de sus actividades.</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="label" htmlFor="prof-telefono">Teléfono</label>
            <input id="prof-telefono" className="input" value={form.telefono} onChange={(event) => setForm({ ...form, telefono: event.target.value })} />
          </div>
          <div>
            <label className="label" htmlFor="prof-pnf">PNF / Área</label>
            <input id="prof-pnf" className="input" value={form.pnf} onChange={(event) => setForm({ ...form, pnf: event.target.value })} />
          </div>
          <div>
            <label className="label" htmlFor="prof-trayecto">Trayecto</label>
            <input id="prof-trayecto" className="input" value={form.trayecto} onChange={(event) => setForm({ ...form, trayecto: event.target.value })} />
          </div>
          <div>
            <label className="label" htmlFor="prof-seccion">Sección</label>
            <input id="prof-seccion" className="input" value={form.seccion} onChange={(event) => setForm({ ...form, seccion: event.target.value })} />
          </div>
        </div>
        <button type="submit" className="btn btn-primary btn-sm mt-4" disabled={cargando}>
          {cargando ? <><Loader2 className="h-3.5 w-3.5 animate-spin" /> Guardando…</> : <><Save className="h-3.5 w-3.5" /> Guardar cambios</>}
        </button>
      </form>
    </div>
  );
}

function ModalEditarActividad({
  actividad,
  onClose,
  onSaved,
  notificar,
}: {
  actividad: Actividad | null;
  onClose: () => void;
  onSaved: (actividad: Actividad) => void;
  notificar: (tipo: "ok" | "error", texto: string) => void;
}) {
  const [form, setForm] = useState({ resena: "", cronograma: "", telefonoContacto: "", emailContacto: "" });
  const [cargando, setCargando] = useState(false);

  useEffect(() => {
    if (!actividad) return;
    setForm({
      resena: actividad.resena,
      cronograma: actividad.cronograma ?? "",
      telefonoContacto: actividad.telefonoContacto,
      emailContacto: actividad.emailContacto,
    });
  }, [actividad]);

  if (!actividad) return null;

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!actividad) return;
    setCargando(true);
    try {
      const resultado = await apiSend<Actividad>(`/api/actividades/${actividad.id}`, "PATCH", form);
      if (!resultado.ok) return notificar("error", resultado.error);
      onSaved(resultado.data);
    } finally {
      setCargando(false);
    }
  }

  return (
    <Modal open={Boolean(actividad)} onClose={onClose} size="md" title="Editar contenido de la actividad" description={actividad.titulo}>
      <form onSubmit={onSubmit} className="space-y-3">
        <div>
          <label className="label" htmlFor="edit-resena">Reseña</label>
          <textarea id="edit-resena" className="textarea" value={form.resena} onChange={(event) => setForm({ ...form, resena: event.target.value })} required />
        </div>
        <div>
          <label className="label" htmlFor="edit-cronograma">Cronograma</label>
          <textarea id="edit-cronograma" className="textarea min-h-[80px]" value={form.cronograma} onChange={(event) => setForm({ ...form, cronograma: event.target.value })} required />
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="edit-telefono">Teléfono de contacto</label>
            <input id="edit-telefono" className="input" value={form.telefonoContacto} onChange={(event) => setForm({ ...form, telefonoContacto: event.target.value })} required />
          </div>
          <div>
            <label className="label" htmlFor="edit-email">Correo de contacto</label>
            <input id="edit-email" type="email" className="input" value={form.emailContacto} onChange={(event) => setForm({ ...form, emailContacto: event.target.value })} required />
          </div>
        </div>
        <p className="rounded-lg bg-nube px-3 py-2 text-[10.5px] text-slate-500">
          Los cupos, fechas y costos son administrados por la coordinación. Puede solicitar cambios por correo.
        </p>
        <div className="flex justify-end gap-2 border-t border-borde pt-4">
          <button type="button" onClick={onClose} className="btn btn-secondary btn-sm">Cancelar</button>
          <button type="submit" className="btn btn-primary btn-sm" disabled={cargando}>
            {cargando ? <><Loader2 className="h-3.5 w-3.5 animate-spin" /> Guardando…</> : <><Save className="h-3.5 w-3.5" /> Guardar cambios</>}
          </button>
        </div>
      </form>
    </Modal>
  );
}
