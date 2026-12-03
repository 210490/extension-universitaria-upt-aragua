import { handleError, requireApiSession } from "@/lib/api";
import { getReporteInscripciones, getStats } from "@/lib/repo";
import { generarCsv, formatDate } from "@/lib/utils";
import { generarReporteGeneralPDF } from "@/lib/reportePDF";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const session = await requireApiSession(["ADMIN"]);
    const { searchParams } = new URL(request.url);
    const formato = searchParams.get("formato") ?? "csv";
    const rows = await getReporteInscripciones();

    if (formato === "pdf") {
      const stats = await getStats();
      const bytes = await generarReporteGeneralPDF(
        stats,
        rows,
        `${session.nombres} ${session.apellidos}`,
      );
      const fecha = new Date().toISOString().slice(0, 10);
      return new Response(Buffer.from(bytes), {
        headers: {
          "Content-Type": "application/pdf",
          "Content-Disposition": `attachment; filename="reporte-extension-${fecha}.pdf"`,
          "Cache-Control": "private, no-store",
        },
      });
    }

    const csv = generarCsv(
      [
        "Código planilla",
        "Estudiante",
        "Cédula",
        "Correo",
        "Teléfono",
        "PNF / Carrera",
        "Trayecto",
        "Sección",
        "Actividad",
        "Tipo",
        "Estado",
        "Fecha de inscripción",
        "Referencia bancaria",
        "Pago verificado",
      ],
      rows.map((row) => [
        row.codigo,
        row.estudiante,
        `V-${row.cedula}`,
        row.email,
        row.telefono,
        row.pnf,
        row.trayecto,
        row.seccion,
        row.actividad,
        row.tipo,
        row.estado,
        formatDate(row.fecha),
        row.referencia,
        row.pagoVerificado,
      ]),
    );

    const fecha = new Date().toISOString().slice(0, 10);
    return new Response(csv, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="reporte-inscripciones-${fecha}.csv"`,
        "Cache-Control": "private, no-store",
      },
    });
  } catch (error) {
    return handleError(error);
  }
}
