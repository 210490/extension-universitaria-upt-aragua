import Link from "next/link";
import {
  ArrowRight,
  Facebook,
  Instagram,
  Mail,
  MapPin,
  Phone,
  Send,
  Youtube,
} from "lucide-react";
import { Logo } from "./Logo";
import { INSTITUCION, PROCESOS, TELEGRAM_URL } from "@/lib/constants";

const enlacesInstitucionales = [
  { href: "/quienes-somos", label: "Quiénes somos" },
  { href: "/quienes-somos#autoridades", label: "Autoridades" },
  { href: "/quienes-somos#estructura", label: "Estructura organizativa" },
  { href: "/galeria", label: "Galería institucional" },
  { href: "/contacto", label: "Contacto y redes" },
  { href: "/validar", label: "Validar planilla" },
];

export default function Footer() {
  return (
    <footer className="relative overflow-hidden bg-institucional-700 text-slate-300">
      <div className="pointer-events-none absolute inset-0 bg-grid opacity-[0.18]" />
      <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-electrico/25 blur-3xl" />

      <div className="container-page relative py-14">
        <div className="grid gap-10 lg:grid-cols-[1.3fr_1fr_1fr_1.1fr]">
          <div>
            <Logo variant="light" />
            <p className="mt-5 max-w-sm text-[13px] leading-relaxed text-slate-400">
              Conectamos el conocimiento universitario con las comunidades del estado Aragua a
              través de la cultura, el deporte, la formación continua y los proyectos
              socio-comunitarios.
            </p>
            <div className="mt-5 flex items-center gap-2">
              {[
                { href: INSTITUCION.redes.instagram, icon: Instagram, label: "Instagram" },
                { href: INSTITUCION.redes.facebook, icon: Facebook, label: "Facebook" },
                { href: INSTITUCION.redes.youtube, icon: Youtube, label: "YouTube" },
                { href: TELEGRAM_URL, icon: Send, label: "Telegram" },
              ].map(({ href, icon: Icon, label }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={label}
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-slate-300 transition hover:border-white/25 hover:bg-white/10 hover:text-white"
                >
                  <Icon className="h-4 w-4" />
                </a>
              ))}
              <a
                href={INSTITUCION.redes.x}
                target="_blank"
                rel="noreferrer"
                aria-label="X (Twitter)"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-[12px] font-bold text-slate-300 transition hover:border-white/25 hover:bg-white/10 hover:text-white"
              >
                X
              </a>
            </div>
          </div>

          <div>
            <h3 className="text-[11px] font-bold uppercase tracking-[0.16em] text-white">
              Procesos
            </h3>
            <ul className="mt-4 space-y-2.5">
              {PROCESOS.slice(0, 6).map((proceso) => (
                <li key={proceso.slug}>
                  <Link
                    href={`/procesos/${proceso.slug}`}
                    className="text-[12.5px] text-slate-400 transition hover:text-white"
                  >
                    {proceso.corto}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-[11px] font-bold uppercase tracking-[0.16em] text-white">
              Institucional
            </h3>
            <ul className="mt-4 space-y-2.5">
              {enlacesInstitucionales.map((enlace) => (
                <li key={enlace.href + enlace.label}>
                  <Link
                    href={enlace.href}
                    className="text-[12.5px] text-slate-400 transition hover:text-white"
                  >
                    {enlace.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-[11px] font-bold uppercase tracking-[0.16em] text-white">
              Contacto directo
            </h3>
            <ul className="mt-4 space-y-3 text-[12.5px] text-slate-400">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-blue-300" />
                <span>{INSTITUCION.direccion}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-blue-300" />
                <a href={`tel:${INSTITUCION.telefono}`} className="hover:text-white">
                  {INSTITUCION.telefono}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-blue-300" />
                <a href={`mailto:${INSTITUCION.email}`} className="hover:text-white">
                  {INSTITUCION.email}
                </a>
              </li>
            </ul>

            <a
              href={TELEGRAM_URL}
              target="_blank"
              rel="noreferrer"
              className="mt-5 flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-[12px] font-semibold text-white transition hover:bg-white/10"
            >
              <span className="flex items-center gap-2">
                <Send className="h-4 w-4 text-blue-300" /> Atención por Telegram
              </span>
              <ArrowRight className="h-4 w-4 text-blue-300" />
            </a>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t border-white/10 pt-6 text-[11px] text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {INSTITUCION.nombreCompleto}. Todos los derechos
            reservados.
          </p>
          <p className="flex flex-wrap items-center gap-3">
            <span>{INSTITUCION.rif}</span>
            <span className="h-1 w-1 rounded-full bg-slate-600" />
            <span>Sistema Integral de Extensión Universitaria</span>
            <span className="h-1 w-1 rounded-full bg-slate-600" />
            <span>Maracay, Venezuela</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
