import Link from "next/link";
import { Camera, Sparkles } from "lucide-react";
import GaleriaGrid from "@/components/GaleriaGrid";
import { listGaleria } from "@/lib/repo";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Galería institucional",
  description:
    "Memoria visual de las actividades culturales, deportivas, comunitarias y eventos de la UPT Aragua FBF.",
};

export default async function GaleriaPage() {
  const items = await listGaleria();

  return (
    <>
      <section className="relative overflow-hidden border-b border-borde bg-nube/60 py-14 sm:py-16">
        <div className="pointer-events-none absolute inset-0 bg-grid opacity-50" />
        <div className="pointer-events-none absolute right-0 top-0 h-64 w-64 rounded-full bg-blue-200/30 blur-3xl" />

        <div className="container-page relative">
          <nav className="flex items-center gap-2 text-[11px] text-slate-400" aria-label="Ruta de navegación">
            <Link href="/" className="hover:text-electrico">
              Inicio
            </Link>
            <span>/</span>
            <span className="text-slate-600">Galería</span>
          </nav>

          <div className="mt-5 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <p className="eyebrow">
                <span className="h-px w-8 bg-electrico" /> Memoria visual
              </p>
              <h1 className="mt-3 text-4xl font-semibold leading-tight tracking-tight text-institucional-700 sm:text-5xl">
                La comunidad en imágenes.
              </h1>
              <p className="mt-4 text-[14px] leading-relaxed text-slate-600">
                Un recorrido por los festivales, competencias, jornadas comunitarias y actos
                institucionales que dan vida a la extensión universitaria.
              </p>
            </div>

            <div className="flex items-center gap-3 rounded-2xl border border-borde bg-white/80 p-4 shadow-sm backdrop-blur">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-electrico">
                <Camera className="h-5 w-5" />
              </span>
              <div>
                <p className="text-[18px] font-bold leading-none text-institucional-700">
                  {items.length}
                </p>
                <p className="mt-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  Imágenes publicadas
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container-page">
          <GaleriaGrid items={items} />
        </div>
      </section>

      <section className="pb-20">
        <div className="container-page">
          <div className="flex flex-col items-center justify-between gap-4 rounded-2xl border border-borde bg-nube/70 p-6 text-center sm:flex-row sm:text-left">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-electrico shadow-sm ring-1 ring-borde">
                <Sparkles className="h-4 w-4" />
              </span>
              <div>
                <p className="text-[13.5px] font-semibold text-institucional-700">
                  ¿Participaste en alguna actividad?
                </p>
                <p className="text-[12px] text-slate-500">
                  Comparte tus fotografías con el equipo de comunicación de extensión.
                </p>
              </div>
            </div>
            <Link href="/contacto" className="btn btn-secondary btn-sm shrink-0">
              Enviar material
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
