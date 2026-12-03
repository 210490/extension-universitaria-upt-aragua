import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

export function Logo({
  className,
  variant = "dark",
  withText = true,
}: {
  className?: string;
  variant?: "dark" | "light";
  withText?: boolean;
}) {
  return (
    <Link href="/" className={cn("group flex items-center gap-3", className)} aria-label="Ir al inicio">
      <span className="relative flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-white shadow-[0_6px_18px_-8px_rgba(10,37,64,0.6)] ring-1 ring-black/5 transition-transform duration-300 group-hover:scale-[1.04]">
        <Image
          src="/images/logo-upta.png"
          alt="Escudo de la Universidad Politécnica Territorial de Aragua Federico Brito Figueroa"
          width={48}
          height={48}
          unoptimized
          priority
          className="h-11 w-11 object-contain"
        />
      </span>
      {withText && (
        <span className="flex flex-col leading-none">
          <span
            className={cn(
              "text-[14px] font-bold tracking-tight",
              variant === "light" ? "text-white" : "text-institucional-700",
            )}
          >
            UPT Aragua <span className="text-electrico">FBF</span>
          </span>
          <span
            className={cn(
              "mt-1 text-[9.5px] font-semibold uppercase tracking-[0.14em]",
              variant === "light" ? "text-slate-300" : "text-slate-500",
            )}
          >
            Vinculación Social
          </span>
        </span>
      )}
    </Link>
  );
}
