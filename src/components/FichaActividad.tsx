import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, CalendarDays, Clock3, MapPin, Users } from "lucide-react";
import type { Actividad } from "@/types";
import { cn, formatCurrency, formatDate, porcentaje, tituloTipo, truncate } from "@/lib/utils";

export default function FichaActividad({
  actividad,
  className,
  featured = false,
}: {
  actividad: Actividad;
  className?: string;
  featured?: boolean;
}) {
  const inscritos = actividad.inscritos ?? 0;
  const ocupacion = porcentaje(inscritos, actividad.cuposMaximos);
  const sinCupos = inscritos >= actividad.cuposMaximos;

  return (
    <article
      className={cn(
        "card card-hover group flex h-full flex-col overflow-hidden",
        featured && "lg:flex-row",
        className,
      )}
    >
      <div
        className={cn(
          "relative overflow-hidden bg-nube",
          featured ? "h-48 lg:h-auto lg:w-[42%]" : "h-40",
        )}
      >
        {actividad.imagenUrl ? (
          <Image
            src={actividad.imagenUrl}
            alt={actividad.titulo}
            fill
            unoptimized
            sizes="(max-width: 768px) 100vw, 33vw"
            className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-institucional-700 via-institucional-600 to-electrico" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-institucional-700/55 via-transparent to-transparent" />
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          <span className="rounded-full bg-white/95 px-2.5 py-1 text-[9.5px] font-bold uppercase tracking-wider text-institucional-700 shadow-sm backdrop-blur">
            {tituloTipo(actividad.tipo)}
          </span>
          {sinCupos && (
            <span className="rounded-full bg-red-600 px-2.5 py-1 text-[9.5px] font-bold uppercase tracking-wider text-white shadow-sm">
              Cupos agotados
            </span>
          )}
        </div>
        <span className="absolute bottom-3 left-3 inline-flex items-center gap-1 rounded-full bg-institucional-700/65 px-2.5 py-1 text-[10px] font-semibold text-white backdrop-blur">
          <Users className="h-3 w-3" /> {inscritos}/{actividad.cuposMaximos} inscritos
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="text-[16px] font-semibold leading-snug text-institucional-700 transition-colors group-hover:text-electrico">
          <Link href={`/cursos/${actividad.id}`} className="focus-visible:outline-none">
            {actividad.titulo}
          </Link>
        </h3>
        <p className="mt-2 line-clamp-2 text-[12.5px] leading-relaxed text-slate-500">
          {truncate(actividad.resena, 160)}
        </p>

        <div className="mt-4 grid grid-cols-2 gap-2 text-[11.5px] text-slate-500">
          <span className="inline-flex items-center gap-1.5">
            <Clock3 className="h-3.5 w-3.5 text-slate-400" /> {actividad.duracion}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <CalendarDays className="h-3.5 w-3.5 text-slate-400" /> {formatDate(actividad.fechaInicio)}
          </span>
          {actividad.profesor && (
            <span className="col-span-2 inline-flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-slate-400" /> Prof. {actividad.profesor.nombres}{" "}
              {actividad.profesor.apellidos}
            </span>
          )}
        </div>

        <div className="mt-4">
          <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-wider text-slate-400">
            <span>Cupos</span>
            <span>{ocupacion}%</span>
          </div>
          <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-nube">
            <div
              className={cn(
                "h-full rounded-full transition-all",
                sinCupos ? "bg-red-500" : ocupacion > 75 ? "bg-amber-500" : "bg-electrico",
              )}
              style={{ width: `${Math.min(ocupacion, 100)}%` }}
            />
          </div>
        </div>

        <div className="mt-auto flex items-center justify-between gap-3 pt-4">
          <div>
            <p className="text-[9.5px] font-semibold uppercase tracking-wider text-slate-400">Arancel</p>
            <p className="text-[15px] font-bold text-institucional-700">
              {actividad.costo > 0 ? formatCurrency(actividad.costo) : "Sin costo"}
            </p>
          </div>
          <Link
            href={`/cursos/${actividad.id}`}
            className="btn btn-secondary btn-sm group/btn"
            aria-label={`Ver detalle de ${actividad.titulo}`}
          >
            Ver detalle
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover/btn:-translate-y-0.5 group-hover/btn:translate-x-0.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}
