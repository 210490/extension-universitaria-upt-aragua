import Link from "next/link";
import {
  Clock3,
  Facebook,
  Instagram,
  Mail,
  MapPin,
  Phone,
  Send,
  Youtube,
} from "lucide-react";
import ContactoForm from "@/components/ContactoForm";
import { Reveal } from "@/components/Reveal";
import { INSTITUCION, TELEGRAM_URL } from "@/lib/constants";

export const metadata = {
  title: "Contacto y redes",
  description:
    "Canales de atención directa, redes sociales y ubicación del Departamento de Extensión Universitaria y Vinculación Social.",
};

const FAQ = [
  {
    pregunta: "¿Cómo sé si mi inscripción fue aprobada?",
    respuesta:
      "Ingresa a tu panel de estudiante. Cada inscripción muestra su estado: Pendiente, Aprobado o Rechazado. Cuando el comprobante es validado, el estado cambia a Aprobado automáticamente.",
  },
  {
    pregunta: "¿Dónde consigo mi planilla oficial?",
    respuesta:
      "Desde tu panel de estudiante, en cada inscripción, pulsa «Descargar planilla». El PDF incluye un código QR que permite verificar su autenticidad en la sección Validar planilla.",
  },
  {
    pregunta: "¿Los cursos tienen costo?",
    respuesta:
      "Las actividades culturales, deportivas y acreditables son gratuitas. Los cursos y talleres de extensión poseen un arancel que se indica en el catálogo, junto con los datos bancarios para el pago.",
  },
  {
    pregunta: "¿Puedo inscribirme si soy de la comunidad?",
    respuesta:
      "Sí. En los formularios selecciona «Comunidad / Externo» como PNF y trayecto. La oferta de extensión está abierta a la ciudadanía, salvo que una actividad indique lo contrario.",
  },
];

export default function ContactoPage() {
  return (
    <>
      <section className="relative overflow-hidden bg-institucional-700 py-14 text-white sm:py-16">
        <div className="pointer-events-none absolute inset-0 bg-grid opacity-20" />
        <div className="pointer-events-none absolute -right-20 top-0 h-72 w-72 rounded-full bg-electrico/30 blur-3xl" />
        <div className="container-page relative">
          <nav className="flex items-center gap-2 text-[11px] text-slate-400" aria-label="Ruta de navegación">
            <Link href="/" className="hover:text-white">
              Inicio
            </Link>
            <span>/</span>
            <span className="text-slate-200">Contacto</span>
          </nav>
          <div className="mt-6 grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-end">
            <div>
              <p className="eyebrow-light">
                <span className="h-px w-8 bg-blue-300" /> Atención directa
              </p>
              <h1 className="mt-3 text-4xl font-semibold leading-tight tracking-tight text-white sm:text-5xl">
                Estamos para escucharte.
              </h1>
              <p className="mt-4 max-w-xl text-[14px] leading-relaxed text-slate-300">
                Escríbenos por correo, visítanos en oficina o conversa con nuestro equipo por
                Telegram. Atendemos a estudiantes, docentes y comunidad en general.
              </p>
            </div>
            <a
              href={TELEGRAM_URL}
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-between gap-4 rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur transition hover:bg-white/15"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#229ED9] text-white">
                  <Send className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-blue-200">
                    Canal preferente
                  </p>
                  <p className="text-[13.5px] font-semibold text-white">Telegram de extensión</p>
                </div>
              </div>
              <span className="rounded-lg bg-white/10 px-2.5 py-1 text-[10.5px] font-semibold text-white">
                Abrir chat
              </span>
            </a>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container-page grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              {[
                {
                  icon: Phone,
                  titulo: "Teléfono",
                  valor: INSTITUCION.telefono,
                  href: `tel:${INSTITUCION.telefono}`,
                  detalle: "Lunes a viernes, 8:00 a.m. a 4:00 p.m.",
                },
                {
                  icon: Mail,
                  titulo: "Correo institucional",
                  valor: INSTITUCION.email,
                  href: `mailto:${INSTITUCION.email}`,
                  detalle: "Respuesta en un plazo de 48 horas hábiles.",
                },
                {
                  icon: MapPin,
                  titulo: "Oficina",
                  valor: "Rectorado · Planta baja",
                  href: "#mapa",
                  detalle: INSTITUCION.direccion,
                },
                {
                  icon: Clock3,
                  titulo: "Horario",
                  valor: "8:00 a.m. – 4:00 p.m.",
                  href: undefined,
                  detalle: "Atención presencial y telefónica.",
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.titulo} className="card p-5">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-electrico">
                      <Icon className="h-4 w-4" />
                    </span>
                    <p className="mt-3 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      {item.titulo}
                    </p>
                    {item.href ? (
                      <a
                        href={item.href}
                        className="mt-1 block break-words text-[13.5px] font-semibold text-institucional-700 hover:text-electrico"
                      >
                        {item.valor}
                      </a>
                    ) : (
                      <p className="mt-1 text-[13.5px] font-semibold text-institucional-700">
                        {item.valor}
                      </p>
                    )}
                    <p className="mt-1 text-[11px] leading-relaxed text-slate-500">{item.detalle}</p>
                  </div>
                );
              })}
            </div>

            <div className="card p-5">
              <h2 className="text-[15px] font-semibold text-institucional-700">Redes sociales</h2>
              <p className="mt-1 text-[11.5px] text-slate-500">
                Sigue nuestra agenda de actividades y convocatorias.
              </p>
              <div className="mt-4 grid gap-2 sm:grid-cols-2">
                {[
                  { href: INSTITUCION.redes.instagram, label: "Instagram", handle: "@uptaragua", icon: Instagram },
                  { href: INSTITUCION.redes.facebook, label: "Facebook", handle: "UPT Aragua FBF", icon: Facebook },
                  { href: INSTITUCION.redes.x, label: "X (Twitter)", handle: "@uptaragua", icon: null },
                  { href: INSTITUCION.redes.youtube, label: "YouTube", handle: "UPT Aragua", icon: Youtube },
                ].map((red) => {
                  const Icon = red.icon;
                  return (
                    <a
                      key={red.label}
                      href={red.href}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center justify-between rounded-xl border border-borde px-3.5 py-2.5 transition hover:border-blue-200 hover:bg-blue-50/40"
                    >
                      <span className="flex items-center gap-2.5">
                        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-nube text-electrico">
                          {Icon ? <Icon className="h-4 w-4" /> : <span className="text-[11px] font-bold">X</span>}
                        </span>
                        <span>
                          <span className="block text-[12px] font-semibold text-institucional-700">
                            {red.label}
                          </span>
                          <span className="block text-[10.5px] text-slate-500">{red.handle}</span>
                        </span>
                      </span>
                      <span className="text-[10px] font-semibold text-slate-400">Seguir</span>
                    </a>
                  );
                })}
              </div>
            </div>

            <div id="mapa" className="card relative overflow-hidden">
              <div className="relative h-64 bg-[#E8EEF6]">
                <div className="absolute inset-0 bg-grid opacity-70" />
                <div className="absolute left-1/4 top-0 h-full w-3 bg-white/70" />
                <div className="absolute left-0 top-2/3 h-3 w-full bg-white/70" />
                <div className="absolute left-[58%] top-[18%] h-20 w-24 rounded-lg bg-blue-200/50" />
                <div className="absolute left-[18%] top-[42%] h-16 w-20 rounded-lg bg-blue-200/40" />
                <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-center">
                  <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-institucional-700 text-white shadow-lg ring-4 ring-white">
                    <MapPin className="h-5 w-5" />
                  </span>
                  <span className="mt-2 block rounded-lg bg-white px-2.5 py-1 text-[10px] font-semibold text-institucional-700 shadow">
                    UPT Aragua FBF
                  </span>
                </div>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-borde p-4">
                <div>
                  <p className="text-[12.5px] font-semibold text-institucional-700">Sede principal</p>
                  <p className="text-[11px] text-slate-500">{INSTITUCION.direccion}</p>
                </div>
                <a
                  href="https://maps.google.com/?q=Maracay+Aragua+Venezuela"
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-secondary btn-sm"
                >
                  Abrir en mapas
                </a>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <ContactoForm />

            <div className="card p-6">
              <h2 className="text-[15px] font-semibold text-institucional-700">Preguntas frecuentes</h2>
              <div className="mt-3 divide-y divide-borde">
                {FAQ.map((item) => (
                  <details key={item.pregunta} className="group py-3">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-[12.5px] font-semibold text-institucional-700">
                      {item.pregunta}
                      <span className="text-slate-400 transition-transform group-open:rotate-45">+</span>
                    </summary>
                    <p className="mt-2 text-[11.5px] leading-relaxed text-slate-500">{item.respuesta}</p>
                  </details>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="pb-20">
        <div className="container-page">
          <Reveal className="rounded-2xl border border-borde bg-nube/60 p-6 sm:p-8">
            <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">
                  Transparencia
                </p>
                <p className="mt-1 text-[14px] font-semibold text-institucional-700">
                  Verifica la autenticidad de una planilla oficial
                </p>
                <p className="mt-1 text-[12px] text-slate-500">
                  Ingresa el código impreso en el documento y consulta su estado en línea.
                </p>
              </div>
              <Link href="/validar" className="btn btn-primary shrink-0">
                Validar planilla
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
