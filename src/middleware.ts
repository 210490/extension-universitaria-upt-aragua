import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, verifySession } from "@/lib/jwt";

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  const session = await verifySession(token);

  if (!session) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  const roleHome: Record<string, string> = {
    ADMIN: "/dashboard/admin",
    PROFESOR: "/dashboard/profesor",
    ESTUDIANTE: "/dashboard/estudiante",
  };

  const forbidden =
    (pathname.startsWith("/dashboard/admin") && session.role !== "ADMIN") ||
    (pathname.startsWith("/dashboard/profesor") && session.role !== "PROFESOR" && session.role !== "ADMIN");

  if (forbidden) {
    return NextResponse.redirect(new URL(roleHome[session.role] ?? "/dashboard", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*"],
};
