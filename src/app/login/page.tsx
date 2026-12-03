import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, Award, CheckCircle2, Music, Trophy, Users } from "lucide-react";
import LoginForm from "@/components/LoginForm";
import { Logo } from "@/components/Logo";
import { getSession } from "@/lib/auth";
import { INSTITUCION } from "@/lib/constants";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Acceso al sistema",
  description:
    "Inicia sesión en el Sistema Integral de Extensión Universitaria y Vinculación Social de la UPT Aragua FBF.",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: { next?: string };
}) {
  const session = await getSession();
  if (session) {
    redirect(
      session.role === "ADMIN"
        ? "/dashboard/admin"
        : session.role === "PROFESOR"
          ? "/dashboard/profesor"
          : "/dashboard/estudiante",
    );
  }

  return (
    <div className="grid min-h-[calc(100dvh-68px)] lg:grid-cols-[0.95fr_1.05fr]">
      {/* Panel institucional */}
      <aside className="relative hidden overflow-hidden bg-institucional-700 p-10 text-white lg:flex lg:flex-col lg:justify-between xl:p-14">
        <div className="pointer-events-none absolute inset-0 bg-grid opacity-20" />
        <div className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-electrico/25 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 -left-20 h-96 w-96 rounded-full border border-white/10" />
        <div className="pointer-events-none absolute bottom-24 right-10 h-52 w-52 rounded-full border border-white/10" />

        <div className="relative">
          <Logo variant="light" />
          <div className="mt-14 max-w-md">
            <p className="eyebrow-light">
              <span className="h-px w-8 bg-blue-300" /> Sistema Integral
            </p>
            <h2 className="mt-4 text-[38px] font-semibold leading-[1.1] tracking-tight text-white xl:text-[44px]">
              Extensión y vinculación, en un solo lugar.
            </h2>
            <p className="mt-4 text-[13.5px] leading-relaxed text-slate-300">
              Gestiona inscripciones, valida comprobantes, administra cupos y descarga planillas
              oficiales con código QR verificable.
            </p>

            <div className="mt-8 space-y-3">
              {[
                { icon: Music, texto: "Cultura: corales, estudiantinas, danza y teatro" },
                { icon: Trophy, texto: "Deportes: disciplinas y selecciones universitarias" },
                { icon: Award, texto: "Acreditables con control de cupos" },
                { icon: Users, texto: "Cursos, emprendimiento y proyectos comunitarios" },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.texto} className="flex items-center gap-3">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-blue-200">
                      <Icon className="h-4 w-4" />
                    </span>
                    <span className="text-[12.5px] text-slate-300">{item.texto}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="relative mt-12 rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur">
          <div className="flex items-start gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-300">
              <CheckCircle2 className="h-4 w-4" />
            </span>
            <div>
              <p className="text-[12px] font-semibold text-white">Planillas verificables</p>
              <p className="mt-1 text-[11px] leading-relaxed text-slate-400">
                Cada documento emitido posee un código único y un QR que permite comprobar su
                autenticidad desde cualquier dispositivo.
              </p>
            </div>
          </div>
        </div>

        <p className="relative mt-8 text-[10px] uppercase tracking-[0.16em] text-slate-500">
          {INSTITUCION.departamento}
        </p>
      </aside>

      {/* Formulario */}
      <section className="flex flex-col justify-center bg-white px-5 py-10 sm:px-10 lg:px-14">
        <div className="mx-auto w-full max-w-md">
          <div className="mb-8 flex items-center justify-between lg:hidden">
            <Logo withText={false} />
            <Link href="/" className="inline-flex items-center gap-1 text-[11.5px] font-semibold text-slate-500">
              <ArrowLeft className="h-3.5 w-3.5" /> Volver
            </Link>
          </div>

          <LoginForm next={searchParams.next} />

          <div className="mt-8 hidden items-center justify-between border-t border-borde pt-4 lg:flex">
            <Link href="/" className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-slate-500 hover:text-electrico">
              <ArrowLeft className="h-3.5 w-3.5" /> Volver al sitio
            </Link>
            <Link href="/validar" className="text-[11.5px] font-semibold text-slate-500 hover:text-electrico">
              Validar una planilla
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
