"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  Building2,
  CalendarDays,
  CheckCircle2,
  ClipboardCopy,
  Clock3,
  Download,
  FileText,
  Loader2,
  LogIn,
  QrCode,
  ShieldCheck,
  Upload,
  Users,
  X,
} from "lucide-react";
import Modal from "./ui/Modal";
import StatusBadge from "./ui/StatusBadge";
import { CAMPOS_EXTRA, PNF, SECCIONES, TRAYECTOS } from "@/lib/constants";
import { apiSend } from "@/lib/client";
import type { Actividad, Inscripcion, SessionUser } from "@/types";
import { cn, formatCurrency, formatDate, tituloTipo } from "@/lib/utils";

type ExtraField = {
  name: string;
  label: string;
  type?: string;
  options?: string[];
  required?: boolean;
  placeholder?: string;
};

export default function InscripcionModal({
  actividad,
  session,
  label = "Inscribirme",
  className,
  variant = "primary",
}: {
  actividad: Actividad;
  session: SessionUser | null;
  label?: string;
  className?: string;
  variant?: "primary" | "secondary" | "compact";
}) {
  const [open, setOpen] = useState(false);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState("");
  const [resultado, setResultado] = useState<Inscripcion | null>(null);
  const [copiado, setCopiado] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const [archivo, setArchivo] = useState<File | null>(null);

  const campos = useMemo<ExtraField[]>(
    () => (CAMPOS_EXTRA[actividad.tipo] ?? []) as ExtraField[],
    [actividad.tipo],
  );

  const [academia, setAcademia] = useState({
    carreraPnf: session?.pnf ?? "",
    trayecto: session?.trayecto ?? "",
    seccion: session?.seccion ?? "",
  });
  const [extra, setExtra] = useState<Record<string, string>>(() =>
    actividad.tipo === "ACREDITABLE"
      ? { unidadAcreditable: actividad.titulo }
      : ({} as Record<string, string>),
  );
  const [pago, setPago] = useState({
    referenciaBancaria: "",
    fechaPago: new Date().toISOString().slice(0, 10),
    monto: String(actividad.costo || ""),
  });

  const requierePago = actividad.costo > 0;
  const disponibles = Math.max(actividad.cuposMaximos - (actividad.inscritos ?? 0), 0);

  useEffect(() => {
    if (!open) return;
    setError("");
    setResultado(null);
    setArchivo(null);
  }, [open]);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setCargando(true);

    try {
      for (const campo of campos) {
        if (campo.required && !String(extra[campo.name] ?? "").trim()) {
          setError(`El campo «${campo.label}» es obligatorio.`);
          setCargando(false);
          return;
        }
      }
      if (!academia.carreraPnf || !academia.trayecto || !academia.seccion) {
        setError("Complete su PNF, trayecto y sección.");
        setCargando(false);
        return;
      }
      if (requierePago) {
        if (!pago.referenciaBancaria.trim()) {
          setError("Indique la referencia bancaria del pago.");
          setCargando(false);
          return;
        }
        if (!pago.fechaPago) {
          setError("Indique la fecha del pago.");
          setCargando(false);
          return;
        }
        if (!archivo) {
          setError("Adjunte el comprobante de pago en PDF o imagen.");
          setCargando(false);
          return;
        }
      }

      const formData = new FormData();
      formData.append("actividadId", actividad.id);
      formData.append("trayecto", academia.trayecto);
      formData.append("seccion", academia.seccion);
      formData.append("carreraPnf", academia.carreraPnf);
      formData.append("datosExtra", JSON.stringify(extra));
      if (requierePago) {
        formData.append("referenciaBancaria", pago.referenciaBancaria);
        formData.append("fechaPago", pago.fechaPago);
        formData.append("monto", pago.monto || "0");
        if (archivo) formData.append("comprobante", archivo);
      }

      const response = await apiSend<Inscripcion>("/api/inscripciones", "POST", formData);
      if (!response.ok) {
        setError(response.error);
        return;
      }

      setResultado(response.data);

      // Generación automática de la planilla para procesos deportivos.
      if (actividad.tipo === "DEPORTE") {
        setTimeout(() => {
          window.open(`/api/inscripciones/${response.data.id}/pdf`, "_blank", "noopener");
        }, 650);
      }
    } finally {
      setCargando(false);
    }
  }

  async function copiarDatos() {
    if (!actividad.datosBancarios) return;
    try {
      await navigator.clipboard.writeText(actividad.datosBancarios);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 1800);
    } catch {
      setCopiado(false);
    }
  }

  if (!session) {
    return (
      <Link
        href={`/login?next=/cursos/${actividad.id}`}
        className={cn(
          "btn",
          variant === "secondary" && "btn-secondary",
          variant === "primary" && "btn-primary",
          variant === "compact" && "btn-primary btn-sm",
          className,
        )}
      >
        <LogIn className="h-4 w-4" /> Iniciar sesión para inscribirse
      </Link>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={cn(
          "btn",
          variant === "secondary" && "btn-secondary",
          variant === "primary" && "btn-primary",
          variant === "compact" && "btn-primary btn-sm",
          className,
        )}
        disabled={disponibles === 0}
      >
        {disponibles === 0 ? "Cupos agotados" : label}
        {disponibles > 0 && <ArrowRight className="h-4 w-4" />}
      </button>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        size="lg"
        title={resultado ? "¡Inscripción registrada!" : `Inscripción: ${actividad.titulo}`}
        description={
          resultado
            ? "Su solicitud quedó registrada en el sistema de extensión universitaria."
            : `${tituloTipo(actividad.tipo)} · ${actividad.duracion}`
        }
      >
        {resultado ? (
          <div>
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-center">
              <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500 text-white shadow-lg shadow-emerald-500/30">
                <CheckCircle2 className="h-7 w-7" />
              </span>
              <h3 className="mt-3 text-[18px] font-semibold text-emerald-900">
                Inscripción enviada correctamente
              </h3>
              <p className="mt-1 text-[12px] text-emerald-700">
                {requierePago
                  ? "Su comprobante será revisado por la coordinación administrativa."
                  : "La coordinación del área confirmará su participación."}
              </p>
              <div className="mx-auto mt-4 grid max-w-md gap-2 rounded-xl border border-emerald-200 bg-white p-4 text-left">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-[10.5px] font-bold uppercase tracking-wider text-slate-400">
                    Código de planilla
                  </span>
                  <span className="font-mono text-[12.5px] font-bold text-institucional-700">
                    {resultado.codigoPlanilla}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-[10.5px] font-bold uppercase tracking-wider text-slate-400">
                    Estado
                  </span>
                  <StatusBadge estado={resultado.estado} />
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-[10.5px] font-bold uppercase tracking-wider text-slate-400">
                    Actividad
                  </span>
                  <span className="max-w-[65%] text-right text-[11.5px] font-semibold text-institucional-700">
                    {actividad.titulo}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-5 grid gap-2 sm:grid-cols-2">
              <a
                href={`/api/inscripciones/${resultado.id}/pdf`}
                className="btn btn-primary w-full"
                download
              >
                <Download className="h-4 w-4" /> Descargar planilla PDF
              </a>
              <Link href="/dashboard/estudiante" className="btn btn-secondary w-full">
                Ir a mi panel
              </Link>
            </div>

            <div className="mt-4 flex items-start gap-2 rounded-xl bg-nube p-3.5">
              <QrCode className="mt-0.5 h-4 w-4 shrink-0 text-electrico" />
              <p className="text-[10.5px] leading-relaxed text-slate-500">
                La planilla incluye un código QR de validación. Compártala o imprímala cuando la
                coordinación lo solicite.
              </p>
            </div>
          </div>
        ) : (
          <form onSubmit={onSubmit} className="space-y-5">
            {/* Resumen */}
            <div className="grid gap-3 rounded-xl border border-borde bg-nube/60 p-4 sm:grid-cols-3">
              <div>
                <p className="text-[9.5px] font-bold uppercase tracking-wider text-slate-400">
                  Arancel
                </p>
                <p className="mt-0.5 text-[13px] font-bold text-institucional-700">
                  {requierePago ? formatCurrency(actividad.costo) : "Sin costo"}
                </p>
              </div>
              <div>
                <p className="text-[9.5px] font-bold uppercase tracking-wider text-slate-400">
                  Inicio
                </p>
                <p className="mt-0.5 text-[12.5px] font-semibold text-institucional-700">
                  {formatDate(actividad.fechaInicio)}
                </p>
              </div>
              <div>
                <p className="text-[9.5px] font-bold uppercase tracking-wider text-slate-400">
                  Cupos disponibles
                </p>
                <p className="mt-0.5 text-[12.5px] font-semibold text-institucional-700">
                  {disponibles} de {actividad.cuposMaximos}
                </p>
              </div>
            </div>

            {/* Datos personales */}
            <div>
              <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400">
                1. Datos del participante
              </p>
              <div className="grid gap-3 rounded-xl border border-borde p-4 sm:grid-cols-2">
                <div>
                  <p className="label mb-1">Nombres y apellidos</p>
                  <p className="rounded-lg bg-nube px-3 py-2 text-[12.5px] font-semibold text-institucional-700">
                    {session.nombres} {session.apellidos}
                  </p>
                </div>
                <div>
                  <p className="label mb-1">Cédula de identidad</p>
                  <p className="rounded-lg bg-nube px-3 py-2 text-[12.5px] font-semibold text-institucional-700">
                    V-{session.cedula}
                  </p>
                </div>
                <div>
                  <p className="label mb-1">Correo electrónico</p>
                  <p className="truncate rounded-lg bg-nube px-3 py-2 text-[12px] text-slate-600">
                    {session.email}
                  </p>
                </div>
                <div>
                  <p className="label mb-1">Teléfono</p>
                  <p className="rounded-lg bg-nube px-3 py-2 text-[12px] text-slate-600">
                    {session.telefono ?? "—"}
                  </p>
                </div>
              </div>
            </div>

            {/* Datos académicos */}
            <div>
              <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400">
                2. Datos académicos
              </p>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="label" htmlFor="pnf">
                    PNF / Carrera <span className="text-red-500">*</span>
                  </label>
                  <select
                    id="pnf"
                    required
                    className="select"
                    value={academia.carreraPnf}
                    onChange={(event) => setAcademia({ ...academia, carreraPnf: event.target.value })}
                  >
                    <option value="">Seleccione su programa</option>
                    {PNF.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="label" htmlFor="trayecto">
                    Trayecto <span className="text-red-500">*</span>
                  </label>
                  <select
                    id="trayecto"
                    required
                    className="select"
                    value={academia.trayecto}
                    onChange={(event) => setAcademia({ ...academia, trayecto: event.target.value })}
                  >
                    <option value="">Seleccione</option>
                    {TRAYECTOS.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="label" htmlFor="seccion">
                    Sección <span className="text-red-500">*</span>
                  </label>
                  <select
                    id="seccion"
                    required
                    className="select"
                    value={academia.seccion}
                    onChange={(event) => setAcademia({ ...academia, seccion: event.target.value })}
                  >
                    <option value="">Seleccione</option>
                    {SECCIONES.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Datos específicos */}
            {campos.filter((campo) => campo.name !== "unidadAcreditable").length > 0 && (
              <div>
                <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400">
                  3. Datos específicos del proceso
                </p>
                <div className="grid gap-3 sm:grid-cols-2">
                  {campos
                    .filter((campo) => campo.name !== "unidadAcreditable")
                    .map((campo) => (
                      <div key={campo.name} className={campo.type === "textarea" ? "sm:col-span-2" : ""}>
                        <label className="label" htmlFor={`extra-${campo.name}`}>
                          {campo.label} {campo.required && <span className="text-red-500">*</span>}
                        </label>
                        {campo.type === "select" ? (
                          <select
                            id={`extra-${campo.name}`}
                            className="select"
                            required={campo.required}
                            value={extra[campo.name] ?? ""}
                            onChange={(event) =>
                              setExtra({ ...extra, [campo.name]: event.target.value })
                            }
                          >
                            <option value="">Seleccione</option>
                            {(campo.options ?? []).map((option) => (
                              <option key={option} value={option}>
                                {option}
                              </option>
                            ))}
                          </select>
                        ) : campo.type === "textarea" ? (
                          <textarea
                            id={`extra-${campo.name}`}
                            className="textarea"
                            required={campo.required}
                            placeholder={campo.placeholder}
                            value={extra[campo.name] ?? ""}
                            onChange={(event) =>
                              setExtra({ ...extra, [campo.name]: event.target.value })
                            }
                          />
                        ) : (
                          <input
                            id={`extra-${campo.name}`}
                            className="input"
                            required={campo.required}
                            placeholder={campo.placeholder}
                            value={extra[campo.name] ?? ""}
                            onChange={(event) =>
                              setExtra({ ...extra, [campo.name]: event.target.value })
                            }
                          />
                        )}
                      </div>
                    ))}
                </div>
              </div>
            )}

            {/* Pago */}
            {requierePago && (
              <div>
                <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400">
                  4. Pago y comprobante
                </p>
                <div className="rounded-xl border border-borde bg-nube/50 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-2.5">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-electrico ring-1 ring-borde">
                        <Building2 className="h-4 w-4" />
                      </span>
                      <div>
                        <p className="text-[10.5px] font-bold uppercase tracking-wider text-slate-400">
                          Datos bancarios
                        </p>
                        <p className="mt-1 text-[11.5px] leading-relaxed text-slate-600">
                          {actividad.datosBancarios || "Consulte los datos de pago con la coordinación."}
                        </p>
                      </div>
                    </div>
                    {actividad.datosBancarios && (
                      <button
                        type="button"
                        onClick={copiarDatos}
                        className="flex h-8 shrink-0 items-center gap-1 rounded-lg border border-borde bg-white px-2.5 text-[10.5px] font-semibold text-slate-600 hover:border-blue-200 hover:text-electrico"
                      >
                        <ClipboardCopy className="h-3 w-3" /> {copiado ? "Copiado" : "Copiar"}
                      </button>
                    )}
                  </div>

                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="label" htmlFor="referencia">
                        Referencia bancaria <span className="text-red-500">*</span>
                      </label>
                      <input
                        id="referencia"
                        className="input"
                        required
                        value={pago.referenciaBancaria}
                        onChange={(event) =>
                          setPago({ ...pago, referenciaBancaria: event.target.value })
                        }
                        placeholder="Ej.: 0012345678"
                      />
                    </div>
                    <div>
                      <label className="label" htmlFor="fechaPago">
                        Fecha de pago <span className="text-red-500">*</span>
                      </label>
                      <input
                        id="fechaPago"
                        type="date"
                        className="input"
                        required
                        value={pago.fechaPago}
                        onChange={(event) => setPago({ ...pago, fechaPago: event.target.value })}
                      />
                    </div>
                    <div>
                      <label className="label" htmlFor="monto">
                        Monto (Bs.)
                      </label>
                      <input
                        id="monto"
                        type="number"
                        min="0"
                        step="0.01"
                        className="input"
                        value={pago.monto}
                        onChange={(event) => setPago({ ...pago, monto: event.target.value })}
                      />
                    </div>
                    <div>
                      <label className="label" htmlFor="comprobante">
                        Comprobante <span className="text-red-500">*</span>
                      </label>
                      <input
                        id="comprobante"
                        ref={fileRef}
                        type="file"
                        accept="application/pdf,image/png,image/jpeg,image/webp"
                        className="sr-only"
                        onChange={(event) => setArchivo(event.target.files?.[0] ?? null)}
                      />
                      <button
                        type="button"
                        onClick={() => fileRef.current?.click()}
                        className={cn(
                          "flex w-full items-center gap-2 rounded-xl border border-dashed px-3 py-2.5 text-left text-[11.5px] transition",
                          archivo
                            ? "border-emerald-300 bg-emerald-50 text-emerald-700"
                            : "border-borde bg-white text-slate-500 hover:border-blue-300",
                        )}
                      >
                        {archivo ? (
                          <>
                            <FileText className="h-4 w-4 shrink-0" />
                            <span className="truncate">{archivo.name}</span>
                          </>
                        ) : (
                          <>
                            <Upload className="h-4 w-4 shrink-0" />
                            Adjuntar PDF o imagen
                          </>
                        )}
                      </button>
                      {archivo && (
                        <button
                          type="button"
                          onClick={() => {
                            setArchivo(null);
                            if (fileRef.current) fileRef.current.value = "";
                          }}
                          className="mt-1 inline-flex items-center gap-1 text-[10px] font-semibold text-red-500"
                        >
                          <X className="h-3 w-3" /> Quitar archivo
                        </button>
                      )}
                    </div>
                  </div>
                  <p className="mt-3 flex items-start gap-1.5 text-[10px] leading-relaxed text-slate-400">
                    <ShieldCheck className="mt-0.5 h-3 w-3 shrink-0" />
                    El comprobante quedará en revisión hasta que la coordinación valide el pago.
                    Formatos: PDF, PNG, JPG o WEBP (máx. 8 MB).
                  </p>
                </div>
              </div>
            )}

            {error && (
              <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-[12px] text-red-700">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                {error}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-borde pt-4">
              <p className="flex items-center gap-1.5 text-[10.5px] text-slate-400">
                <Users className="h-3.5 w-3.5" /> Quedan {disponibles} cupos disponibles
              </p>
              <div className="flex gap-2">
                <button type="button" onClick={() => setOpen(false)} className="btn btn-secondary btn-sm">
                  Cancelar
                </button>
                <button type="submit" className="btn btn-primary btn-sm" disabled={cargando}>
                  {cargando ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" /> Procesando…
                    </>
                  ) : (
                    <>
                      Confirmar inscripción <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </button>
              </div>
            </div>
          </form>
        )}
      </Modal>
    </>
  );
}
