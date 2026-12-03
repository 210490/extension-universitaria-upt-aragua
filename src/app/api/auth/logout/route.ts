import { SESSION_COOKIE } from "@/lib/jwt";
import { ok } from "@/lib/api";

export const dynamic = "force-dynamic";

export async function POST() {
  const response = ok({ message: "Sesión finalizada." });
  response.cookies.set(SESSION_COOKIE, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  return response;
}
