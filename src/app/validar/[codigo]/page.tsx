import Link from "next/link";
import { ArrowLeft, QrCode, Search, ShieldX } from "lucide-react";
import ValidacionResultado from "@/components/ValidacionResultado";
import { getInscripcionPorCodigo } from "@/lib/repo";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: { codigo: string } }) {
  return {
    title: `Validación ${decodeURIComponent(params.codigo)}`,
    description: "Verificación de planilla oficial de Extensión Universitaria UPT Aragua FBF.",
  };
}

export default async function ValidarCodigoPage({ params }: { params: { codigo: string } }) {
  const codigo = decodeURIComponent(params.codigo).trim().toUpperCase();
  const inscripcion = await getInscripcionPorCodigo(codigo);

  return (
    <section className="section">
      <div className="container-page max-w-3xl">
        <Link href="/validar" className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-slate-500 hover:text-electrico">
          <ArrowLeft className="h-3.5 w-3.5" /> Validar otro código
        </Link>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="eyebrow"><span className="h-px w-8 bg-electrico" /> Verificación QR</p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight text-institucional-700">
              Resultado de la validación
            </h1>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-borde bg-white px-3 py-1.5 text-[11px] font-semibold text-slate-500">
            <QrCode className="h-3.5 w-3.5 text-electrico" /> {codigo}
          </span>
        </div>

        <div className="mt-6">
          {inscripcion ? (
            <ValidacionResultado inscripcion={inscripcion} />
          ) : (
            <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
              <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-red-600">
                <ShieldX className="h-6 w-6" />
              </span>
              <h2 className="mt-3 text-[18px] font-semibold text-red-900">Planilla no encontrada</h2>
              <p className="mx-auto mt-1 max-w-md text-[12px] leading-relaxed text-red-700">
                El código «{codigo}» no corresponde a ninguna planilla emitida por el sistema. Si
                recibió un documento con este código, podría no ser auténtico.
              </p>
              <Link href="/validar" className="btn btn-secondary btn-sm mt-5">
                <Search className="h-3.5 w-3.5" /> Intentar con otro código
              </Link>
            </div>
          )}
        </div>

        <div className="mt-8 rounded-xl border border-borde bg-nube/60 p-4 text-[10.5px] leading-relaxed text-slate-500">
          Esta verificación consulta el registro oficial de Extensión Universitaria y Vinculación
          Social de la Universidad Politécnica Territorial de Aragua «Federico Brito Figueroa». La
          validez del documento está sujeta al estado mostrado en esta página.
        </div>
      </div>
    </section>
  );
}
