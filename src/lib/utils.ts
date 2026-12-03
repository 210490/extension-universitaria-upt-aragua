import { clsx, type ClassValue } from "clsx";

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

const MESES = [
  "enero",
  "febrero",
  "marzo",
  "abril",
  "mayo",
  "junio",
  "julio",
  "agosto",
  "septiembre",
  "octubre",
  "noviembre",
  "diciembre",
];

export function formatDate(value?: string | Date | null): string {
  if (!value) return "—";
  const date = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return "—";
  return `${date.getDate()} de ${MESES[date.getMonth()]} de ${date.getFullYear()}`;
}

export function formatDateShort(value?: string | Date | null): string {
  if (!value) return "—";
  const date = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return "—";
  const dd = String(date.getDate()).padStart(2, "0");
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  return `${dd}/${mm}/${date.getFullYear()}`;
}

export function formatDateTime(value?: string | Date | null): string {
  if (!value) return "—";
  const date = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return "—";
  const hh = String(date.getHours()).padStart(2, "0");
  const mi = String(date.getMinutes()).padStart(2, "0");
  return `${formatDateShort(date)} · ${hh}:${mi}`;
}

export function formatCurrency(value: number | string | null | undefined): string {
  const amount = Number(value ?? 0);
  if (Number.isNaN(amount)) return "Bs. 0,00";
  return new Intl.NumberFormat("es-VE", {
    style: "currency",
    currency: "VES",
    minimumFractionDigits: 2,
  })
    .format(amount)
    .replace("VES", "Bs.")
    .replace(/\s+/g, " ")
    .trim();
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat("es-VE").format(value);
}

export function toInputDate(value?: string | Date | null): string {
  if (!value) return "";
  const date = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return "";
  return date.toISOString().slice(0, 10);
}

export function initials(nombres = "", apellidos = ""): string {
  return `${nombres.charAt(0)}${apellidos.charAt(0)}`.toUpperCase();
}

export function normalizeCedula(value: string): string {
  return value.replace(/[^0-9]/g, "");
}

export function formatCedula(value: string): string {
  const digits = normalizeCedula(value);
  if (digits.length <= 3) return `V-${digits}`;
  return `V-${digits.replace(/\B(?=(\d{3})+(?!\d))/g, ".")}`;
}

/** Código único legible para validar la planilla: UPT-2026-A1B2C3 */
export function generarCodigoPlanilla(prefijo = "UPT"): string {
  const year = new Date().getFullYear();
  const random = Array.from({ length: 3 }, () =>
    Math.random().toString(36).slice(2, 4).toUpperCase(),
  ).join("");
  const stamp = Date.now().toString(36).slice(-4).toUpperCase();
  return `${prefijo}-${year}-${stamp}${random}`;
}

export function sanitizeFilename(name: string): string {
  const clean = name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9._-]/g, "-")
    .replace(/-+/g, "-")
    .toLowerCase();
  return clean.slice(-90) || "archivo";
}

export function truncate(text: string, length = 140): string {
  if (text.length <= length) return text;
  return `${text.slice(0, length).trimEnd()}…`;
}

export function porcentaje(part: number, total: number): number {
  if (!total) return 0;
  return Math.round((part / total) * 100);
}

export function tituloTipo(tipo: string): string {
  const map: Record<string, string> = {
    CURSO: "Curso de Extensión",
    TALLER: "Taller",
    DEPORTE: "Disciplina Deportiva",
    CULTURA: "Agrupación Cultural",
    ACREDITABLE: "Unidad Acreditable",
    EMPRENDIMIENTO: "Emprendimiento",
  };
  return map[tipo] ?? tipo;
}

export function rangoEtario(fechaNacimiento?: string | null): number | null {
  if (!fechaNacimiento) return null;
  const date = new Date(fechaNacimiento);
  if (Number.isNaN(date.getTime())) return null;
  const diff = Date.now() - date.getTime();
  return Math.floor(diff / (365.25 * 24 * 60 * 60 * 1000));
}

export function generarCsv(headers: string[], rows: (string | number | null | undefined)[][]): string {
  const escape = (value: string | number | null | undefined) => {
    const text = value === null || value === undefined ? "" : String(value);
    return `"${text.replace(/"/g, '""')}"`;
  };
  const lines = [headers.map(escape).join(";"), ...rows.map((row) => row.map(escape).join(";"))];
  return `\uFEFF${lines.join("\r\n")}`;
}

export function groupBy<T>(items: T[], key: (item: T) => string): Record<string, T[]> {
  return items.reduce<Record<string, T[]>>((acc, item) => {
    const k = key(item);
    acc[k] = [...(acc[k] ?? []), item];
    return acc;
  }, {});
}
