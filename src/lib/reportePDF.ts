import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { formatDate } from "./utils";
import { INSTITUCION } from "./constants";
import type { ReporteRow as Row } from "./repo";
import type { Stats } from "@/types";

const NAVY = rgb(10 / 255, 37 / 255, 64 / 255);
const BLUE = rgb(29 / 255, 78 / 255, 216 / 255);
const SLATE = rgb(51 / 255, 65 / 255, 85 / 255);
const MUTED = rgb(100 / 255, 116 / 255, 139 / 255);
const LIGHT = rgb(244 / 255, 246 / 255, 249 / 255);
const WHITE = rgb(1, 1, 1);

const PAGE_W = 595.28;
const PAGE_H = 841.89;
const MARGIN = 38;
const CONTENT_W = PAGE_W - MARGIN * 2;

function safe(value: unknown): string {
  return String(value ?? "")
    .replace(/[«»“”]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/[–—]/g, "-")
    .replace(/…/g, "...")
    .replace(/[^\x20-\x7E\u00A0-\u00FF]/g, "");
}

function fit(text: string, maxWidth: number, font: any, size: number): string {
  let value = safe(text);
  if (font.widthOfTextAtSize(value, size) <= maxWidth) return value;
  while (value.length > 3 && font.widthOfTextAtSize(`${value}...`, size) > maxWidth) {
    value = value.slice(0, -1);
  }
  return `${value}...`;
}

export async function generarReporteGeneralPDF(
  stats: Stats,
  rows: Row[],
  emitidoPor: string,
): Promise<Uint8Array> {
  const pdf = await PDFDocument.create();
  pdf.setTitle("Reporte general de Extensión Universitaria");
  pdf.setAuthor(INSTITUCION.nombreCompleto);
  pdf.setCreator("Sistema Integral de Extensión Universitaria - UPT Aragua FBF");

  const regular = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);

  let page = pdf.addPage([PAGE_W, PAGE_H]);

  const header = () => {
    page.drawRectangle({ x: 0, y: PAGE_H - 84, width: PAGE_W, height: 84, color: NAVY });
    page.drawRectangle({ x: 0, y: PAGE_H - 87, width: PAGE_W, height: 3, color: BLUE });
    page.drawText(safe(INSTITUCION.nombre), {
      x: MARGIN,
      y: PAGE_H - 32,
      size: 10.5,
      font: bold,
      color: WHITE,
    });
    page.drawText(safe(`${INSTITUCION.departamento} · ${INSTITUCION.siglas}`), {
      x: MARGIN,
      y: PAGE_H - 46,
      size: 7.6,
      font: regular,
      color: rgb(0.78, 0.85, 0.95),
    });
    page.drawText("REPORTE GENERAL DE GESTIÓN", {
      x: MARGIN,
      y: PAGE_H - 67,
      size: 11,
      font: bold,
      color: WHITE,
    });
    page.drawText(safe(`Emitido: ${formatDate(new Date())}`), {
      x: PAGE_W - MARGIN - 120,
      y: PAGE_H - 67,
      size: 7,
      font: regular,
      color: rgb(0.78, 0.85, 0.95),
    });
  };

  header();
  let y = PAGE_H - 110;

  /* Resumen ejecutivo */
  page.drawText("Resumen ejecutivo", { x: MARGIN, y, size: 10, font: bold, color: NAVY });
  y -= 16;

  const cards: [string, number][] = [
    ["Actividades activas", stats.actividadesActivas],
    ["Inscripciones totales", stats.inscripcionesTotales],
    ["Inscripciones aprobadas", stats.inscripcionesAprobadas],
    ["Pendientes por validar", stats.pendientesValidacion],
    ["Usuarios registrados", stats.usuariosRegistrados],
    ["Emprendimientos", stats.emprendimientos],
    ["Proyectos comunitarios", stats.proyectos],
    ["Graduados registrados", stats.graduados],
  ];

  const cardW = (CONTENT_W - 3 * 8) / 4;
  cards.forEach(([label, value], index) => {
    const col = index % 4;
    const row = Math.floor(index / 4);
    const x = MARGIN + col * (cardW + 8);
    const cardY = y - row * 52;
    page.drawRectangle({
      x,
      y: cardY - 42,
      width: cardW,
      height: 46,
      color: LIGHT,
      borderColor: rgb(226 / 255, 232 / 255, 240 / 255),
      borderWidth: 0.7,
    });
    page.drawText(String(value), { x: x + 9, y: cardY - 20, size: 17, font: bold, color: NAVY });
    page.drawText(safe(label), { x: x + 9, y: cardY - 33, size: 6.5, font: regular, color: MUTED });
  });
  y -= 122;

  page.drawText("Detalle de inscripciones", { x: MARGIN, y, size: 10, font: bold, color: NAVY });
  y -= 16;

  const columns: { label: string; width: number; key: keyof Row }[] = [
    { label: "Código", width: 70, key: "codigo" },
    { label: "Estudiante", width: 118, key: "estudiante" },
    { label: "Cédula", width: 48, key: "cedula" },
    { label: "Actividad", width: 128, key: "actividad" },
    { label: "Tipo", width: 48, key: "tipo" },
    { label: "Estado", width: 52, key: "estado" },
    { label: "Pago", width: 47, key: "pagoVerificado" },
  ];

  const drawTableHeader = () => {
    page.drawRectangle({ x: MARGIN, y: y - 16, width: CONTENT_W, height: 20, color: NAVY });
    let x = MARGIN + 4;
    columns.forEach((col) => {
      page.drawText(safe(col.label), { x, y: y - 10, size: 6.8, font: bold, color: WHITE });
      x += col.width;
    });
    y -= 20;
  };

  drawTableHeader();

  rows.forEach((row, index) => {
    if (y < 74) {
      page = pdf.addPage([PAGE_W, PAGE_H]);
      header();
      y = PAGE_H - 110;
      drawTableHeader();
    }
    if (index % 2 === 1) {
      page.drawRectangle({ x: MARGIN, y: y - 14, width: CONTENT_W, height: 16, color: LIGHT });
    }
    let x = MARGIN + 4;
    columns.forEach((col) => {
      const value = col.key === "fecha" ? formatDate(String(row[col.key])) : String(row[col.key] ?? "");
      page.drawText(fit(value, col.width - 5, regular, 6.6), {
        x,
        y: y - 9,
        size: 6.6,
        font: regular,
        color: SLATE,
      });
      x += col.width;
    });
    y -= 16;
  });

  if (!rows.length) {
    page.drawText("Sin inscripciones registradas en el período.", {
      x: MARGIN,
      y: y - 12,
      size: 8,
      font: regular,
      color: MUTED,
    });
    y -= 24;
  }

  const totalPages = pdf.getPageCount();
  pdf.getPages().forEach((p, index) => {
    p.drawLine({
      start: { x: MARGIN, y: 46 },
      end: { x: PAGE_W - MARGIN, y: 46 },
      thickness: 0.7,
      color: rgb(226 / 255, 232 / 255, 240 / 255),
    });
    p.drawText(
      safe(`Generado por ${emitidoPor} · Sistema de Extensión Universitaria UPT Aragua FBF`),
      { x: MARGIN, y: 34, size: 6.4, font: regular, color: MUTED },
    );
    p.drawText(`Página ${index + 1} de ${totalPages}`, {
      x: PAGE_W - MARGIN - 70,
      y: 34,
      size: 6.6,
      font: bold,
      color: NAVY,
    });
  });

  return pdf.save();
}
