"use client";

import { useEffect, useState } from "react";
import { ArrowUp, Facebook, Instagram, Send, Youtube } from "lucide-react";
import { INSTITUCION, TELEGRAM_URL } from "@/lib/constants";
import { cn } from "@/lib/utils";

export default function FloatingSocial() {
  const [arriba, setArriba] = useState(false);
  const [expandido, setExpandido] = useState(false);

  useEffect(() => {
    const onScroll = () => setArriba(window.scrollY > 480);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      {/* Riel social vertical (escritorio) */}
      <div className="fixed left-3 top-1/2 z-40 hidden -translate-y-1/2 flex-col items-center gap-2 xl:flex">
        <span className="mb-1 h-10 w-px bg-gradient-to-b from-transparent to-borde" />
        {[
          { href: INSTITUCION.redes.instagram, icon: Instagram, label: "Instagram" },
          { href: INSTITUCION.redes.facebook, icon: Facebook, label: "Facebook" },
          { href: INSTITUCION.redes.youtube, icon: Youtube, label: "YouTube" },
        ].map(({ href, icon: Icon, label }) => (
          <a
            key={label}
            href={href}
            target="_blank"
            rel="noreferrer"
            aria-label={label}
            className="group flex h-9 w-9 items-center justify-center rounded-full border border-borde bg-white/80 text-slate-500 shadow-sm backdrop-blur transition hover:-translate-y-0.5 hover:border-blue-200 hover:text-electrico"
          >
            <Icon className="h-3.5 w-3.5" />
          </a>
        ))}
        <a
          href={INSTITUCION.redes.x}
          target="_blank"
          rel="noreferrer"
          aria-label="X (Twitter)"
          className="flex h-9 w-9 items-center justify-center rounded-full border border-borde bg-white/80 text-[10px] font-bold text-slate-500 shadow-sm backdrop-blur transition hover:-translate-y-0.5 hover:border-blue-200 hover:text-electrico"
        >
          X
        </a>
        <span className="mt-1 h-10 w-px bg-gradient-to-t from-transparent to-borde" />
      </div>

      {/* Botones flotantes */}
      <div className="fixed bottom-5 right-4 z-40 flex flex-col items-end gap-2.5 sm:bottom-6 sm:right-6">
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          aria-label="Volver arriba"
          className={cn(
            "flex h-9 w-9 items-center justify-center rounded-full border border-borde bg-white text-slate-500 shadow-md transition-all hover:text-electrico",
            arriba ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-2 opacity-0",
          )}
        >
          <ArrowUp className="h-4 w-4" />
        </button>

        <div
          className="flex items-center gap-2"
          onMouseEnter={() => setExpandido(true)}
          onMouseLeave={() => setExpandido(false)}
        >
          <span
            className={cn(
              "hidden rounded-lg bg-institucional-700 px-3 py-2 text-[11px] font-semibold text-white shadow-lg transition-all sm:block",
              expandido ? "translate-x-0 opacity-100" : "pointer-events-none translate-x-2 opacity-0",
            )}
          >
            Atención ciudadana y estudiantil
          </span>
          <a
            href={TELEGRAM_URL}
            target="_blank"
            rel="noreferrer"
            aria-label="Escribir por Telegram"
            className="group relative flex h-14 w-14 items-center justify-center rounded-full bg-[#229ED9] text-white shadow-[0_12px_30px_-10px_rgba(34,158,217,0.8)] transition hover:scale-105"
          >
            <span className="absolute inset-0 animate-ping rounded-full bg-[#229ED9] opacity-20" />
            <Send className="relative h-6 w-6" />
          </a>
        </div>
      </div>
    </>
  );
}
