import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function DashboardIndexPage() {
  const session = await getSession();
  if (!session) redirect("/login?next=/dashboard");

  if (session.role === "ADMIN") redirect("/dashboard/admin");
  if (session.role === "PROFESOR") redirect("/dashboard/profesor");
  redirect("/dashboard/estudiante");
}
