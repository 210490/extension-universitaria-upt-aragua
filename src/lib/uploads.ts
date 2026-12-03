import { mkdir, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { sanitizeFilename } from "./utils";
import { ApiError } from "./api";

const MAX_BYTES = 8 * 1024 * 1024; // 8 MB
const ALLOWED = new Map<string, string>([
  ["image/png", ".png"],
  ["image/jpeg", ".jpg"],
  ["image/jpg", ".jpg"],
  ["image/webp", ".webp"],
  ["image/svg+xml", ".svg"],
  ["application/pdf", ".pdf"],
]);

const EN_VERCEL = Boolean(process.env.VERCEL);
const USAR_BLOB = Boolean(
  process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID,
);

export function uploadsDir(): string {
  return EN_VERCEL
    ? path.join(os.tmpdir(), "upt-extension-uploads")
    : path.join(process.cwd(), "public", "uploads");
}

export function uploadUrl(nombre: string): string {
  return EN_VERCEL ? `/api/uploads/${nombre}` : `/uploads/${nombre}`;
}

export async function guardarArchivo(
  file: File,
  prefijo = "archivo",
): Promise<{ url: string; nombre: string; bytes: number }> {
  if (!(file instanceof File) || file.size === 0) {
    throw new ApiError("Debe adjuntar un archivo válido.", 400);
  }
  if (file.size > MAX_BYTES) {
    throw new ApiError("El archivo supera el tamaño máximo permitido (8 MB).", 400);
  }
  const ext = ALLOWED.get(file.type);
  if (!ext) {
    throw new ApiError("Formato no permitido. Use PDF, PNG, JPG, WEBP o SVG.", 400);
  }

  const base = sanitizeFilename(file.name.replace(/\.[^.]+$/, "")).slice(0, 50);
  const nombre = `${prefijo}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}-${base}${ext}`;
  const buffer = Buffer.from(await file.arrayBuffer());

  if (USAR_BLOB) {
    // Vercel Blob persiste los archivos fuera del sistema de archivos efímero
    // de las funciones serverless, de modo que siguen disponibles tras un
    // reinicio o desde otra instancia.
    const { put } = await import("@vercel/blob");
    const blob = await put(nombre, buffer, {
      access: "public",
      contentType: file.type,
      addRandomSuffix: false,
    });
    return { url: blob.url, nombre: file.name, bytes: file.size };
  }

  const uploadDir = uploadsDir();
  await mkdir(uploadDir, { recursive: true });
  await writeFile(path.join(uploadDir, nombre), buffer);

  return { url: uploadUrl(nombre), nombre: file.name, bytes: file.size };
}
