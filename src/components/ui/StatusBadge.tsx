import { CheckCircle2, Clock3, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";

const MAP = {
  PENDIENTE: {
    label: "Pendiente",
    className: "badge-pendiente",
    Icon: Clock3,
  },
  APROBADO: {
    label: "Aprobado",
    className: "badge-aprobado",
    Icon: CheckCircle2,
  },
  RECHAZADO: {
    label: "Rechazado",
    className: "badge-rechazado",
    Icon: XCircle,
  },
} as const;

export default function StatusBadge({
  estado,
  className,
  withIcon = true,
}: {
  estado: string;
  className?: string;
  withIcon?: boolean;
}) {
  const config = MAP[estado as keyof typeof MAP] ?? {
    label: estado,
    className: "badge-neutral",
    Icon: Clock3,
  };
  const Icon = config.Icon;

  return (
    <span className={cn("badge", config.className, className)}>
      {withIcon && <Icon className="h-3 w-3" />}
      {config.label}
    </span>
  );
}
