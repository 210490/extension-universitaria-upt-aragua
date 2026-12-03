import { readFile } from "node:fs/promises";
import path from "node:path";
import { uploadsDir } from "@/lib/uploads";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MIME: Record<string, string> = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".pdf": "application/pdf",
};

export async function GET(
  _request: Request,
  { params }: { params: { name: string } },
) {
  const nombre = path.basename(params.name);
  if (!nombre || nombre.includes("..")) {
    return new Response("Archivo no encontrado.", { status: 404 });
  }

  try {
    const contenido = await readFile(path.join(uploadsDir(), nombre));
    const ext = path.extname(nombre).toLowerCase();
    return new Response(contenido, {
      status: 200,
      headers: {
        "Content-Type": MIME[ext] ?? "application/octet-stream",
        "Content-Disposition": `inline; filename="${nombre}"`,
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch {
    return new Response("Archivo no encontrado.", { status: 404 });
  }
}
