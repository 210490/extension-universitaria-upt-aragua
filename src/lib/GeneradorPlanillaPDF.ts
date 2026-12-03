/**
 * GeneradorPlanillaPDF
 * -------------------------------------------------------------
 * Genera la Planilla Oficial de Inscripción en PDF (pdf-lib) con
 * código QR de validación institucional.
 *
 * Se usa tanto en el servidor (route handler) como en cualquier
 * proceso Node que necesite emitir la planilla.
 */
import {
  PDFDocument,
  PDFFont,
  PDFPage,
  StandardFonts,
  degrees,
  rgb,
  type RGB,
} from "pdf-lib";
import QRCode from "qrcode";
import type { PlanillaData } from "@/types";
import { formatCurrency, formatDate, tituloTipo } from "./utils";
import { INSTITUCION } from "./constants";

const NAVY = rgb(10 / 255, 37 / 255, 64 / 255);
const BLUE = rgb(29 / 255, 78 / 255, 216 / 255);
const SLATE = rgb(51 / 255, 65 / 255, 85 / 255);
const MUTED = rgb(100 / 255, 116 / 255, 139 / 255);
const LIGHT = rgb(244 / 255, 246 / 255, 249 / 255);
const BORDER = rgb(226 / 255, 232 / 255, 240 / 255);
const WHITE = rgb(1, 1, 1);
const GREEN = rgb(21 / 255, 128 / 255, 61 / 255);
const AMBER = rgb(180 / 255, 83 / 255, 9 / 255);
const RED = rgb(185 / 255, 28 / 255, 28 / 255);

const PAGE_W = 595.28;
const PAGE_H = 841.89;
const MARGIN = 42;
const CONTENT_W = PAGE_W - MARGIN * 2;

function safe(value: unknown): string {
  return String(value ?? "")
    .replace(/[«»]/g, '"')
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/[–—]/g, "-")
    .replace(/…/g, "...")
    .replace(/•/g, "-")
    .replace(/→/g, "->")
    .replace(/\u00a0/g, " ")
    .replace(/[^\x20-\x7E\u00A0-\u00FF]/g, "");
}

function wrapText(text: string, font: PDFFont, size: number, maxWidth: number): string[] {
  const clean = safe(text).replace(/\s+/g, " ").trim();
  if (!clean) return [""];
  const words = clean.split(" ");
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (font.widthOfTextAtSize(candidate, size) <= maxWidth) {
      current = candidate;
      continue;
    }
    if (current) lines.push(current);
    if (font.widthOfTextAtSize(word, size) > maxWidth) {
      let chunk = "";
      for (const char of word) {
        if (font.widthOfTextAtSize(chunk + char, size) > maxWidth) {
          lines.push(chunk);
          chunk = char;
        } else {
          chunk += char;
        }
      }
      current = chunk;
    } else {
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines.length ? lines : [""];
}

function drawParagraph(
  page: PDFPage,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  font: PDFFont,
  size = 9.5,
  color: RGB = SLATE,
  lineHeight = 13,
): number {
  const lines = wrapText(text, font, size, maxWidth);
  let cursor = y;
  for (const line of lines) {
    page.drawText(line, { x, y: cursor, size, font, color });
    cursor -= lineHeight;
  }
  return cursor + lineHeight;
}

function statusColor(estado: string): RGB {
  if (estado === "APROBADO") return GREEN;
  if (estado === "RECHAZADO") return RED;
  return AMBER;
}

function drawField(
  page: PDFPage,
  x: number,
  y: number,
  width: number,
  label: string,
  value: string,
  fontRegular: PDFFont,
  fontBold: PDFFont,
  highlighted = false,
): void {
  const height = 40;
  page.drawRectangle({
    x,
    y: y - height,
    width,
    height,
    color: highlighted ? rgb(238 / 255, 243 / 255, 255 / 255) : LIGHT,
    borderColor: BORDER,
    borderWidth: 0.8,
  });
  page.drawText(safe(label).toUpperCase(), {
    x: x + 8,
    y: y - 13,
    size: 6.6,
    font: fontBold,
    color: MUTED,
  });
  const valueLines = wrapText(value || "—", fontRegular, 9.4, width - 16).slice(0, 2);
  valueLines.forEach((line, index) => {
    page.drawText(line, {
      x: x + 8,
      y: y - 25 - index * 11,
      size: 9.4,
      font: fontBold,
      color: NAVY,
    });
  });
}

export async function generarPlanillaPDF(data: PlanillaData): Promise<Uint8Array> {
  const pdf = await PDFDocument.create();
  pdf.setTitle(`Planilla de Inscripción ${data.codigoPlanilla}`);
  pdf.setAuthor(INSTITUCION.nombreCompleto);
  pdf.setSubject(`${tituloTipo(data.actividad.tipo)} · ${data.actividad.titulo}`);
  pdf.setKeywords(["UPT Aragua", "Extensión Universitaria", "Planilla", "Vinculación Social"]);
  pdf.setCreator("Sistema Integral de Extensión Universitaria - UPT Aragua FBF");
  pdf.setCreationDate(new Date());

  const fontRegular = await pdf.embedFont(StandardFonts.Helvetica);
  const fontBold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const fontOblique = await pdf.embedFont(StandardFonts.HelveticaOblique);

  let page = pdf.addPage([PAGE_W, PAGE_H]);

  /* ---------------------- Encabezado institucional ---------------------- */
  const drawHeader = (target: PDFPage) => {
    target.drawRectangle({ x: 0, y: PAGE_H - 98, width: PAGE_W, height: 98, color: NAVY });
    target.drawRectangle({ x: 0, y: PAGE_H - 102, width: PAGE_W, height: 4, color: BLUE });

    // Emblema geométrico
    target.drawCircle({
      x: MARGIN + 22,
      y: PAGE_H - 48,
      size: 23,
      borderColor: WHITE,
      borderWidth: 1.4,
    });
    target.drawCircle({
      x: MARGIN + 22,
      y: PAGE_H - 48,
      size: 17,
      borderColor: rgb(0.55, 0.68, 0.95),
      borderWidth: 0.8,
    });
    target.drawText("UPT", {
      x: MARGIN + 9,
      y: PAGE_H - 51,
      size: 10,
      font: fontBold,
      color: WHITE,
    });

    target.drawText(safe(INSTITUCION.nombre), {
      x: MARGIN + 56,
      y: PAGE_H - 36,
      size: 10.5,
      font: fontBold,
      color: WHITE,
    });
    target.drawText(safe(`"${INSTITUCION.siglas}" · ${INSTITUCION.rif}`), {
      x: MARGIN + 56,
      y: PAGE_H - 49,
      size: 7.6,
      font: fontRegular,
      color: rgb(0.78, 0.85, 0.95),
    });
    target.drawText(safe(INSTITUCION.departamento), {
      x: MARGIN + 56,
      y: PAGE_H - 63,
      size: 8.4,
      font: fontBold,
      color: rgb(0.72, 0.82, 0.98),
    });
    target.drawText(safe(INSTITUCION.direccion), {
      x: MARGIN + 56,
      y: PAGE_H - 75,
      size: 6.8,
      font: fontRegular,
      color: rgb(0.72, 0.82, 0.98),
    });

    target.drawText("EXTENSIÓN", {
      x: PAGE_W - MARGIN - 74,
      y: PAGE_H - 40,
      size: 8,
      font: fontBold,
      color: rgb(0.72, 0.82, 0.98),
    });
    target.drawText("VINCULACIÓN SOCIAL", {
      x: PAGE_W - MARGIN - 104,
      y: PAGE_H - 52,
      size: 8,
      font: fontBold,
      color: WHITE,
    });
    target.drawText(safe(`Emitido: ${formatDate(data.fechaEmision)}`), {
      x: PAGE_W - MARGIN - 104,
      y: PAGE_H - 66,
      size: 6.8,
      font: fontRegular,
      color: rgb(0.78, 0.85, 0.95),
    });
  };

  drawHeader(page);

  const drawFooter = (target: PDFPage, pageNumber: number) => {
    target.drawLine({
      start: { x: MARGIN, y: 58 },
      end: { x: PAGE_W - MARGIN, y: 58 },
      thickness: 0.8,
      color: BORDER,
    });
    target.drawText(
      safe(
        `${INSTITUCION.nombreCompleto} · ${INSTITUCION.departamento} · ${INSTITUCION.email}`,
      ),
      { x: MARGIN, y: 44, size: 6.6, font: fontRegular, color: MUTED },
    );
    target.drawText(
      safe("Documento generado automáticamente. Valide su autenticidad escaneando el código QR."),
      { x: MARGIN, y: 33, size: 6.6, font: fontOblique, color: MUTED },
    );
    target.drawText(`Página ${pageNumber}`, {
      x: PAGE_W - MARGIN - 40,
      y: 44,
      size: 7,
      font: fontBold,
      color: NAVY,
    });
  };

  // Marca de agua
  page.drawText("UPT ARAGUA", {
    x: 120,
    y: 300,
    size: 62,
    font: fontBold,
    color: rgb(0.9, 0.93, 0.97),
    opacity: 0.55,
    rotate: degrees(38),
  });

  let y = PAGE_H - 128;

  /* ---------------------- Título y código ---------------------- */
  page.drawText("PLANILLA OFICIAL DE INSCRIPCIÓN", {
    x: MARGIN,
    y,
    size: 15,
    font: fontBold,
    color: NAVY,
  });
  page.drawText(safe(tituloTipo(data.actividad.tipo).toUpperCase()), {
    x: MARGIN,
    y: y - 15,
    size: 8,
    font: fontBold,
    color: BLUE,
  });

  const codeBoxW = 158;
  const codeBoxX = PAGE_W - MARGIN - codeBoxW;
  page.drawRectangle({
    x: codeBoxX,
    y: y - 26,
    width: codeBoxW,
    height: 40,
    color: LIGHT,
    borderColor: BORDER,
    borderWidth: 0.8,
  });
  page.drawText("CÓDIGO DE VALIDACIÓN", {
    x: codeBoxX + 9,
    y: y - 1,
    size: 6.2,
    font: fontBold,
    color: MUTED,
  });
  page.drawText(safe(data.codigoPlanilla), {
    x: codeBoxX + 9,
    y: y - 16,
    size: 11,
    font: fontBold,
    color: NAVY,
  });

  y -= 40;

  // Badge de estado
  const estado = data.estado;
  const badgeText =
    estado === "APROBADO" ? "INSCRIPCIÓN APROBADA" : estado === "RECHAZADO" ? "INSCRIPCIÓN RECHAZADA" : "INSCRIPCIÓN PENDIENTE";
  const badgeWidth = fontBold.widthOfTextAtSize(badgeText, 8) + 20;
  page.drawRectangle({
    x: MARGIN,
    y: y - 6,
    width: badgeWidth,
    height: 18,
    color: statusColor(estado),
  });
  page.drawText(badgeText, {
    x: MARGIN + 10,
    y: y,
    size: 8,
    font: fontBold,
    color: WHITE,
  });
  page.drawText(
    safe(`Actividad: ${data.actividad.titulo}`),
    {
      x: MARGIN + badgeWidth + 12,
      y: y,
      size: 8.5,
      font: fontRegular,
      color: SLATE,
      maxWidth: CONTENT_W - badgeWidth - 20,
    },
  );

  y -= 30;

  const sectionTitle = (title: string) => {
    page.drawRectangle({ x: MARGIN, y: y - 3, width: 4, height: 13, color: BLUE });
    page.drawText(safe(title.toUpperCase()), {
      x: MARGIN + 10,
      y: y,
      size: 8,
      font: fontBold,
      color: NAVY,
    });
    page.drawLine({
      start: { x: MARGIN + 10, y: y - 7 },
      end: { x: PAGE_W - MARGIN, y: y - 7 },
      thickness: 0.6,
      color: BORDER,
    });
    y -= 20;
  };

  const grid = (fields: [string, string][], columns = 2) => {
    const gap = 8;
    const width = (CONTENT_W - gap * (columns - 1)) / columns;
    fields.forEach((field, index) => {
      const col = index % columns;
      const row = Math.floor(index / columns);
      const x = MARGIN + col * (width + gap);
      const fieldY = y - row * 46;
      drawField(page, x, fieldY, width, field[0], field[1], fontRegular, fontBold);
    });
    y -= Math.ceil(fields.length / columns) * 46 + 10;
  };

  /* 1. Participante */
  sectionTitle("1. Datos del participante");
  grid([
    ["Nombres y apellidos", `${data.estudiante.nombres} ${data.estudiante.apellidos}`],
    ["Cédula de identidad", `V-${data.estudiante.cedula}`],
    ["Teléfono de contacto", data.estudiante.telefono],
    ["Correo electrónico", data.estudiante.email],
  ]);

  /* 2. Datos académicos */
  sectionTitle("2. Datos académicos");
  grid(
    [
      ["PNF / Carrera", data.academia.pnf],
      ["Trayecto", data.academia.trayecto],
      ["Sección", data.academia.seccion],
    ],
    3,
  );

  /* 3. Actividad */
  sectionTitle("3. Datos de la actividad");
  grid([
    ["Actividad", data.actividad.titulo],
    ["Profesor / responsable", data.actividad.profesor || "Por asignar"],
    ["Duración", data.actividad.duracion],
    ["Fecha de inicio", formatDate(data.actividad.fechaInicio)],
    ["Teléfono de contacto", data.actividad.telefonoContacto],
    ["Correo de contacto", data.actividad.emailContacto],
    ["Costo / arancel", data.actividad.costo > 0 ? formatCurrency(data.actividad.costo) : "Sin costo"],
    ["Estado de la actividad", "Activa"],
  ]);

  /* 4. Datos específicos */
  const extraEntries = Object.entries(data.datosExtra ?? {}).filter(
    ([, value]) => value !== null && value !== undefined && String(value).trim() !== "",
  );
  if (extraEntries.length) {
    sectionTitle("4. Datos específicos del proceso");
    const fields: [string, string][] = extraEntries.slice(0, 8).map(([key, value]) => [
      key.replace(/([A-Z])/g, " $1").replace(/^./, (c) => c.toUpperCase()),
      String(value),
    ]);
    grid(fields);
  }

  /* 5. Pago */
  if (data.pago) {
    sectionTitle("5. Comprobante de pago");
    grid([
      ["Referencia bancaria", data.pago.referenciaBancaria],
      ["Fecha de pago", formatDate(data.pago.fechaPago)],
      ["Monto declarado", data.pago.monto ? formatCurrency(data.pago.monto) : "No indicado"],
      ["Validación administrativa", data.pago.verificado ? "VERIFICADO" : "EN REVISIÓN"],
    ]);
    if (data.pago.observaciones) {
      page.drawText("Observaciones:", {
        x: MARGIN,
        y,
        size: 7,
        font: fontBold,
        color: MUTED,
      });
      y -= 12;
      y = drawParagraph(page, data.pago.observaciones, MARGIN, y, CONTENT_W, fontRegular, 8.6);
      y -= 6;
    }
  }

  if (data.actividad.datosBancarios) {
    page.drawRectangle({
      x: MARGIN,
      y: y - 34,
      width: CONTENT_W,
      height: 40,
      color: LIGHT,
      borderColor: BORDER,
      borderWidth: 0.8,
    });
    page.drawText("DATOS BANCARIOS PARA PAGOS", {
      x: MARGIN + 8,
      y: y - 9,
      size: 6.4,
      font: fontBold,
      color: MUTED,
    });
    const bankLines = wrapText(data.actividad.datosBancarios, fontRegular, 7.6, CONTENT_W - 16).slice(0, 2);
    bankLines.forEach((line, index) => {
      page.drawText(line, {
        x: MARGIN + 8,
        y: y - 20 - index * 9,
        size: 7.6,
        font: fontRegular,
        color: SLATE,
      });
    });
    y -= 50;
  }

  /* Observaciones generales */
  if (data.pago?.observaciones || data.estado !== "APROBADO") {
    const nota =
      data.estado === "PENDIENTE"
        ? "La inscripción se encuentra pendiente de validación por la coordinación. Conserve este documento y su comprobante de pago."
        : data.estado === "RECHAZADO"
          ? "La inscripción fue rechazada. Comuníquese con la coordinación para conocer las causas y opciones disponibles."
          : "Inscripción verificada y aprobada por la coordinación de extensión universitaria.";
    y = drawParagraph(page, nota, MARGIN, y, CONTENT_W, fontOblique, 7.8, MUTED, 11);
    y -= 8;
  }

  /* ---------------------- Pie: QR y firmas ---------------------- */
  const footerTop = Math.min(y - 8, 250);
  const qrSize = 86;

  const qrDataUrl = await QRCode.toDataURL(data.validacionUrl, {
    margin: 1,
    width: 320,
    errorCorrectionLevel: "M",
    color: { dark: "#0A2540", light: "#FFFFFF" },
  });
  const base64 = qrDataUrl.split(",")[1];
  const qrImage = await pdf.embedPng(Uint8Array.from(Buffer.from(base64, "base64")));

  page.drawRectangle({
    x: MARGIN,
    y: footerTop - qrSize - 22,
    width: qrSize + 16,
    height: qrSize + 30,
    color: WHITE,
    borderColor: BORDER,
    borderWidth: 0.8,
  });
  page.drawImage(qrImage, {
    x: MARGIN + 8,
    y: footerTop - qrSize - 14,
    width: qrSize,
    height: qrSize,
  });
  page.drawText("Escanee para validar", {
    x: MARGIN + 6,
    y: footerTop - qrSize - 20,
    size: 6.2,
    font: fontRegular,
    color: MUTED,
  });

  const signY = footerTop - 28;
  const sigWidth = 168;
  const sigX1 = MARGIN + qrSize + 42;
  const sigX2 = sigX1 + sigWidth + 26;

  [sigX1, sigX2].forEach((x) => {
    page.drawLine({
      start: { x, y: signY + 18 },
      end: { x: x + sigWidth, y: signY + 18 },
      thickness: 0.9,
      color: NAVY,
    });
  });
  page.drawText("Coordinación de Extensión", {
    x: sigX1,
    y: signY + 6,
    size: 7.2,
    font: fontBold,
    color: NAVY,
  });
  page.drawText("Dirección del Departamento", {
    x: sigX2,
    y: signY + 6,
    size: 7.2,
    font: fontBold,
    color: NAVY,
  });
  page.drawText("Sello institucional", {
    x: sigX1,
    y: signY - 4,
    size: 6.4,
    font: fontRegular,
    color: MUTED,
  });

  page.drawText(safe(`Validación en línea: ${data.validacionUrl}`), {
    x: MARGIN,
    y: signY - 16,
    size: 6.2,
    font: fontRegular,
    color: MUTED,
    maxWidth: CONTENT_W,
  });

  drawFooter(page, 1);

  if (pdf.getPageCount() > 1) {
    pdf.getPages().forEach((p, index) => {
      if (index > 0) drawFooter(p, index + 1);
    });
  }

  return pdf.save();
}

export function slugPlanilla(codigo: string): string {
  return `planilla-inscripcion-${safe(codigo).replace(/[^A-Za-z0-9-]/g, "")}.pdf`;
}
