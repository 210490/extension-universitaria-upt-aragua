import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, BadgeCheck, BookOpen, CalendarCheck2, ShieldCheck } from "lucide-react";
import RegisterForm from "@/components/RegisterForm";
import { Logo } from "@/components/Logo";
import { getSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Registro de participantes",
  description:
    "Crea tu cuenta para inscribirte en los procesos de Extensión Universitaria de la UPT Aragua FBF.",
};

export default async function RegistroPage() {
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
    <div className="grid min-h-[calc(100dvh-68px)] lg:grid-cols-[1.05fr_0.95fr]">
      <section className="flex flex-col bg-white px-5 py-10 sm:px-10 lg:px-14">
        <div className="mx-auto w-full max-w-2xl">
          <div className="mb-6 flex items-center justify-between lg:hidden">
            <Logo withText={false} />
            <Link href="/" className="inline-flex items-center gap-1 text-[11.5px] font-semibold text-slate-500">
              <ArrowLeft className="h-3.5 w-3.5" /> Volver
            </Link>
          </div>
          <RegisterForm />
          <div className="mt-8 border-t border-borde pt-4">
            <Link href="/" className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-slate-500 hover:text-electrico">
              <ArrowLeft className="h-3.5 w-3.5" /> Volver al sitio
            </Link>
          </div>
        </div>
      </section>

      <aside className="relative hidden overflow-hidden bg-nube/80 lg:block">
        <div className="pointer-events-none absolute inset-0 bg-grid opacity-60" />
        <div className="pointer-events-none absolute -right-20 top-10 h-80 w-80 rounded-full bg-blue-200/40 blur-3xl" />
        <div className="relative flex h-full flex-col justify-between p-10 xl:p-14">
          <div>
            <p className="eyebrow">
              <span className="h-px w-8 bg-electrico" /> Una cuenta, todos los procesos
            </p>
            <h2 className="mt-4 max-w-md text-[34px] font-semibold leading-[1.15] tracking-tight text-institucional-700 xl:text-[40px]">
              Todo tu recorrido de extensión, en un solo panel.
            </h2>
            <p className="mt-4 max-w-md text-[13px] leading-relaxed text-slate-600">
              Desde tu registro podrás inscribirte, subir comprobantes, consultar el estado de
              validación y descargar tus planillas oficiales en PDF.
            </p>

            <div className="mt-8 space-y-3">
              {[
                { icon: BookOpen, titulo: "Catálogo completo", texto: "Cursos, talleres, cultura, deportes y acreditables." },
                { icon: CalendarCheck2, titulo: "Seguimiento en línea", texto: "Consulta el estado de cada inscripción en tiempo real." },
                { icon: BadgeCheck, titulo: "Planilla oficial", texto: "Documento PDF con código QR de validación." },
                { icon: ShieldCheck, titulo: "Datos protegidos", texto: "Autenticación segura y roles diferenciados." },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.titulo} className="flex items-start gap-3 rounded-xl border border-white bg-white/70 p-4 backdrop-blur">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-electrico">
                      <Icon className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="text-[12px] font-semibold text-institucional-700">{item.titulo}</p>
                      <p className="mt-0.5 text-[11px] leading-relaxed text-slate-500">{item.texto}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="rounded-2xl border border-borde bg-white p-5 shadow-sm">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Nota</p>
            <p className="mt-1.5 text-[11.5px] leading-relaxed text-slate-500">
              Las cuentas de <strong className="text-institucional-700">profesor</strong> y{" "}
              <strong className="text-institucional-700">administrador</strong> son creadas por la
              coordinación del departamento. Si eres docente, contacta a{" "}
              <a href="mailto:vinculacionsociointegral@gmail.com" className="font-semibold text-electrico">
                vinculacionsociointegral@gmail.com
              </a>
              .
            </p>
          </div>
        </div>
      </aside>
    </div>
  );
}
