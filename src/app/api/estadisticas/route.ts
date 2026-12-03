import { getSession } from "@/lib/auth";
import { handleError, ok } from "@/lib/api";
import { getEstadisticasPublicas, getStats } from "@/lib/repo";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const publicas = await getEstadisticasPublicas();
    const session = await getSession();
    if (session?.role === "ADMIN") {
      return ok({ publicas, internas: await getStats() });
    }
    return ok({ publicas });
  } catch (error) {
    return handleError(error);
  }
}
