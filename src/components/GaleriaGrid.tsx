"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Expand, X } from "lucide-react";
import type { GaleriaItem } from "@/types";
import { CATEGORIAS_GALERIA } from "@/lib/constants";
import { cn, formatDate } from "@/lib/utils";

export default function GaleriaGrid({ items }: { items: GaleriaItem[] }) {
  const [categoria, setCategoria] = useState<string>("TODAS");
  const [activo, setActivo] = useState<number | null>(null);

  const filtrados = useMemo(
    () => (categoria === "TODAS" ? items : items.filter((item) => item.categoria === categoria)),
    [items, categoria],
  );

  const close = useCallback(() => setActivo(null), []);
  const mover = useCallback(
    (delta: number) => {
      setActivo((actual) => {
        if (actual === null) return actual;
        const total = filtrados.length;
        return (actual + delta + total) % total;
      });
    },
    [filtrados.length],
  );

  useEffect(() => {
    if (activo === null) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
      if (event.key === "ArrowRight") mover(1);
      if (event.key === "ArrowLeft") mover(-1);
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [activo, close, mover]);

  const seleccionada = activo !== null ? filtrados[activo] : null;

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setCategoria("TODAS")}
          className={cn(
            "rounded-full border px-4 py-2 text-[12px] font-semibold transition",
            categoria === "TODAS"
              ? "border-institucional-700 bg-institucional-700 text-white"
              : "border-borde bg-white text-pizarra hover:border-slate-300",
          )}
        >
          Todas
          <span className="ml-1.5 text-[10px] opacity-60">{items.length}</span>
        </button>
        {CATEGORIAS_GALERIA.map((cat) => {
          const total = items.filter((item) => item.categoria === cat.value).length;
          return (
            <button
              key={cat.value}
              type="button"
              onClick={() => setCategoria(cat.value)}
              className={cn(
                "rounded-full border px-4 py-2 text-[12px] font-semibold transition",
                categoria === cat.value
                  ? "border-institucional-700 bg-institucional-700 text-white"
                  : "border-borde bg-white text-pizarra hover:border-slate-300",
              )}
            >
              {cat.label}
              <span className="ml-1.5 text-[10px] opacity-60">{total}</span>
            </button>
          );
        })}
      </div>

      <div className="mt-7 columns-1 gap-4 sm:columns-2 lg:columns-3 [&>*]:mb-4">
        <AnimatePresence mode="popLayout">
          {filtrados.map((item, index) => (
            <motion.button
              layout
              key={item.id}
              type="button"
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.25 }}
              onClick={() => setActivo(index)}
              className="group relative block w-full break-inside-avoid overflow-hidden rounded-2xl border border-borde bg-nube text-left shadow-card"
              aria-label={`Ampliar imagen: ${item.titulo}`}
            >
              <div
                className="relative w-full"
                style={{ aspectRatio: index % 3 === 1 ? "4 / 5" : index % 3 === 2 ? "1 / 1" : "4 / 3" }}
              >
                <Image
                  src={item.imagenUrl}
                  alt={item.titulo}
                  fill
                  unoptimized
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-[1.05]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-institucional-700/80 via-institucional-700/10 to-transparent opacity-80 transition-opacity group-hover:opacity-95" />
                <span className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-institucional-700 opacity-0 shadow-sm transition-all group-hover:opacity-100">
                  <Expand className="h-3.5 w-3.5" />
                </span>
                <div className="absolute inset-x-0 bottom-0 p-4 text-white">
                  <p className="text-[9.5px] font-bold uppercase tracking-[0.14em] text-blue-200">
                    {CATEGORIAS_GALERIA.find((c) => c.value === item.categoria)?.label}
                  </p>
                  <h3 className="mt-1 text-[13.5px] font-semibold leading-snug text-white">
                    {item.titulo}
                  </h3>
                </div>
              </div>
            </motion.button>
          ))}
        </AnimatePresence>
      </div>

      {!filtrados.length && (
        <p className="mt-8 rounded-xl border border-dashed border-borde bg-nube/50 p-8 text-center text-[13px] text-slate-500">
          Aún no hay imágenes publicadas en esta categoría.
        </p>
      )}

      <AnimatePresence>
        {seleccionada && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[95] flex items-center justify-center bg-institucional-900/92 p-4 backdrop-blur-sm sm:p-8"
            onClick={close}
            role="dialog"
            aria-modal="true"
            aria-label={seleccionada.titulo}
          >
            <button
              type="button"
              onClick={close}
              className="absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white transition hover:bg-white/20"
              aria-label="Cerrar visor"
            >
              <X className="h-5 w-5" />
            </button>

            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                mover(-1);
              }}
              className="absolute left-2 z-10 flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white transition hover:bg-white/20 sm:left-6"
              aria-label="Imagen anterior"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                mover(1);
              }}
              className="absolute right-2 z-10 flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white transition hover:bg-white/20 sm:right-6"
              aria-label="Imagen siguiente"
            >
              <ArrowRight className="h-5 w-5" />
            </button>

            <motion.div
              key={seleccionada.id}
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.2 }}
              className="w-full max-w-4xl overflow-hidden rounded-2xl bg-white shadow-2xl"
              onClick={(event) => event.stopPropagation()}
            >
              <div className="relative aspect-[16/10] w-full bg-institucional-900">
                <Image
                  src={seleccionada.imagenUrl}
                  alt={seleccionada.titulo}
                  fill
                  unoptimized
                  className="object-contain"
                />
              </div>
              <div className="flex flex-wrap items-end justify-between gap-3 p-5">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-electrico">
                    {CATEGORIAS_GALERIA.find((c) => c.value === seleccionada.categoria)?.label} ·{" "}
                    {formatDate(seleccionada.fechaPublicacion)}
                  </p>
                  <h3 className="mt-1.5 text-[17px] font-semibold text-institucional-700">
                    {seleccionada.titulo}
                  </h3>
                  {seleccionada.descripcion && (
                    <p className="mt-1 max-w-xl text-[12.5px] text-slate-500">
                      {seleccionada.descripcion}
                    </p>
                  )}
                </div>
                <p className="text-[11px] text-slate-400">
                  {(activo ?? 0) + 1} / {filtrados.length}
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
