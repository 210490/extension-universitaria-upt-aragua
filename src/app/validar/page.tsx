import Link from "next/link";
import { ArrowLeft, QrCode, Search, ShieldCheck } from "lucide-react";
import ValidacionResultado from "@/components/ValidacionResultado";
import { getInscripcionPorCodigo } from "@/lib/repo";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Validar planilla",
  description:
    "Compruebe la autenticidad de una planilla oficial de Extensión Universitaria mediante su código único de validación.",
};

export default async function ValidarPage({
  searchParams,
}: {
  searchParams: { codigo?: string };
}) {
  const codigo = (searchParams.codigo ?? "").trim().toUpperCase();
  const inscripcion = codigo ? await getInscripcionPorCodigo(codigo) : null;

  return (
    <>
      <section className="relative overflow-hidden border-b border-borde bg-hero-radial py-14">
        <div className="pointer-events-none absolute inset-0 bg-grid opacity-50 mask-fade-b" />
        <div className="container-page relative max-w-4xl">
          <p className="eyebrow"><span className="h-px w-8 bg-electrico" /> Verificación documental</p>
          <h1 className="mt-3 text-4xl font-semibold leading-tight tracking-tight text-institucional-700 sm:text-5xl">
            Valide una planilla oficial.
          </h1>
          <p className="mt-4 max-w-2xl text-[14px] leading-relaxed text-slate-600">
            Toda planilla emitida por el sistema incluye un código único y un código QR. Introduzca el
            código para comprobar su autenticidad y el estado del registro.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container-page max-w-4xl">
          <form action="/validar" method="GET" className="card p-5 sm:p-6">
            <label className="label" htmlFor="codigo">
              Código de planilla
            </label>
            <div className="mt-1 flex flex-col gap-2 sm:flex-row">
              <div className="relative flex-1">
                <QrCode className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="codigo"
                  name="codigo"
                  defaultValue={codigo}
                  placeholder="Ej.: UPT-2026-A1B2C3"
                  className="input h-12 rounded-xl pl-11 font-mono uppercase tracking-wide"
                  autoComplete="off"
                  required
                />
              </div>
              <button type="submit" className="btn btn-primary h-12 shrink-0">
                <Search className="h-4 w-4" /> Validar planilla
              </button>
            </div>
            <p className="help mt-2">
              El código aparece en el encabezado del PDF, debajo del código QR.
            </p>
          </form>

          {codigo && !inscripcion && (
            <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-5">
              <p className="text-[13px] font-semibold text-red-800">No se encontró ninguna planilla con ese código.</p>
              <p className="mt-1 text-[11.5px] leading-relaxed text-red-700">
                Verifique que el código esté completo y sin espacios adicionales. Si el problema
                persiste, escriba a vinculacionsociointegral@gmail.com.
              </p>
            </div>
          )}

          {inscripcion && (
            <div className="mt-6">
              <ValidacionResultado inscripcion={inscripcion} />
            </div>
          )}

          <div className="mt-8 grid gap-3 rounded-2xl border border-borde bg-nube/60 p-5 sm:grid-cols-3">
            {[
              { titulo: "Código único", texto: "Generado automáticamente al registrar la inscripción." },
              { titulo: "QR verificable", texto: "Apunta a esta misma página con el código precargado." },
              { titulo: "Registro oficial", texto: "Consultado en la base de datos de extensión universitaria." },
            ].map((item) => (
              <div key={item.titulo} className="flex items-start gap-2.5">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                <div>
                  <p className="text-[11.5px] font-semibold text-institucional-700">{item.titulo}</p>
                  <p className="mt-0.5 text-[10.5px] leading-relaxed text-slate-500">{item.texto}</p>
                </div>
              </div>
            ))}
          </div>

          <Link href="/" className="mt-6 inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-slate-500 hover:text-electrico">
            <ArrowLeft className="h-3.5 w-3.5" /> Volver al inicio
          </Link>
        </div>
      </section>
    </>
  );
}
