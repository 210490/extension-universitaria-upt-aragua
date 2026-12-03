import Link from "next/link";
import {
  CalendarDays,
  CheckCircle2,
  Clock3,
  Download,
  GraduationCap,
  ShieldCheck,
  UserRound,
  XCircle,
} from "lucide-react";
import StatusBadge from "@/components/ui/StatusBadge";
import { formatDate, formatCedula, tituloTipo } from "@/lib/utils";
import type { Inscripcion } from "@/types";

export default function ValidacionResultado({ inscripcion }: { inscripcion: Inscripcion }) {
  const aprobada = inscripcion.estado === "APROBADO";
  const rechazada = inscripcion.estado === "RECHAZADO";
  const pagoVerificado = inscripcion.pago?.verificadoPorAdmin ?? false;

  return (
    <div className="overflow-hidden rounded-2xl border border-borde bg-white shadow-card">
      <div className={aprobada ? "bg-emerald-600 p-5 text-white" : rechazada ? "bg-red-600 p-5 text-white" : "bg-amber-500 p-5 text-white"}>
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/15 backdrop-blur">
              {aprobada ? <CheckCircle2 className="h-6 w-6" /> : rechazada ? <XCircle className="h-6 w-6" /> : <Clock3 className="h-6 w-6" />}
            </span>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-white/70">
                Documento verificado
              </p>
              <h2 className="mt-0.5 text-[19px] font-semibold text-white">
                {aprobada ? "Planilla válida y aprobada" : rechazada ? "Planilla válida · rechazada" : "Planilla válida · en revisión"}
              </h2>
              <p className="mt-1 text-[11.5px] leading-relaxed text-white/80">
                El código existe en los registros oficiales de Extensión Universitaria.
              </p>
            </div>
          </div>
          <StatusBadge estado={inscripcion.estado} className="shrink-0 bg-white/90" />
        </div>
      </div>

      <div className="p-5 sm:p-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <p className="text-[9.5px] font-bold uppercase tracking-wider text-slate-400">Código de planilla</p>
            <p className="mt-0.5 font-mono text-[15px] font-bold tracking-wide text-institucional-700">
              {inscripcion.codigoPlanilla}
            </p>
          </div>

          <div>
            <p className="text-[9.5px] font-bold uppercase tracking-wider text-slate-400">Participante</p>
            <p className="mt-0.5 text-[12.5px] font-semibold text-institucional-700">
              {inscripcion.user?.nombres} {inscripcion.user?.apellidos}
            </p>
            <p className="mt-0.5 text-[11px] text-slate-500">
              {formatCedula(inscripcion.user?.cedula ?? "")}
            </p>
          </div>

          <div>
            <p className="text-[9.5px] font-bold uppercase tracking-wider text-slate-400">Actividad</p>
            <p className="mt-0.5 text-[12.5px] font-semibold text-institucional-700">
              {inscripcion.actividad?.titulo}
            </p>
            <p className="mt-0.5 text-[11px] text-slate-500">
              {inscripcion.actividad ? tituloTipo(inscripcion.actividad.tipo) : "—"}
            </p>
          </div>

          <div>
            <p className="text-[9.5px] font-bold uppercase tracking-wider text-slate-400">Datos académicos</p>
            <p className="mt-0.5 flex items-center gap-1.5 text-[11.5px] text-slate-600">
              <GraduationCap className="h-3.5 w-3.5 text-electrico" /> {inscripcion.carreraPnf}
            </p>
            <p className="mt-0.5 text-[11px] text-slate-500">
              {inscripcion.trayecto} · Sección {inscripcion.seccion}
            </p>
          </div>

          <div>
            <p className="text-[9.5px] font-bold uppercase tracking-wider text-slate-400">Emisión</p>
            <p className="mt-0.5 flex items-center gap-1.5 text-[11.5px] text-slate-600">
              <CalendarDays className="h-3.5 w-3.5 text-electrico" /> {formatDate(inscripcion.createdAt)}
            </p>
          </div>

          <div className="sm:col-span-2">
            <div className="divider my-1" />
          </div>

          <div>
            <p className="text-[9.5px] font-bold uppercase tracking-wider text-slate-400">Docente responsable</p>
            <p className="mt-0.5 flex items-center gap-1.5 text-[11.5px] text-slate-600">
              <UserRound className="h-3.5 w-3.5 text-electrico" />
              {inscripcion.actividad?.profesor
                ? `${inscripcion.actividad.profesor.nombres} ${inscripcion.actividad.profesor.apellidos}`
                : "Por asignar"}
            </p>
          </div>

          <div>
            <p className="text-[9.5px] font-bold uppercase tracking-wider text-slate-400">Estado del pago</p>
            <p className="mt-0.5 flex items-center gap-1.5 text-[11.5px] text-slate-600">
              <ShieldCheck className={pagoVerificado ? "h-3.5 w-3.5 text-emerald-500" : "h-3.5 w-3.5 text-amber-500"} />
              {inscripcion.pago
                ? pagoVerificado
                  ? "Comprobante verificado"
                  : "Comprobante en revisión"
                : "Sin comprobante requerido"}
            </p>
          </div>
        </div>

        {inscripcion.observaciones && (
          <div className="mt-4 rounded-xl bg-nube p-3.5">
            <p className="text-[9.5px] font-bold uppercase tracking-wider text-slate-400">Observaciones</p>
            <p className="mt-1 text-[11.5px] leading-relaxed text-slate-600">{inscripcion.observaciones}</p>
          </div>
        )}

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-borde pt-4">
          <p className="text-[10px] leading-relaxed text-slate-400">
            Verificación realizada contra el registro oficial de la UPT Aragua FBF.
          </p>
          <Link href={`/api/inscripciones/${inscripcion.id}/pdf`} className="btn btn-secondary btn-sm">
            <Download className="h-3.5 w-3.5" /> Planilla PDF
          </Link>
        </div>
      </div>
    </div>
  );
}
