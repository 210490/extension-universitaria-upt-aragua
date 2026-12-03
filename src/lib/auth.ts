import { cookies } from "next/headers";
import { cache } from "react";
import { SESSION_COOKIE, verifySession, type SessionPayload } from "./jwt";
import type { Role } from "@/types";

/** Sesión actual (Server Components, Route Handlers y Server Actions). */
export const getSession = cache(async (): Promise<SessionPayload | null> => {
  const token = cookies().get(SESSION_COOKIE)?.value;
  return verifySession(token);
});

export async function requireSession(): Promise<SessionPayload> {
  const session = await getSession();
  if (!session) throw new Error("No autenticado");
  return session;
}

export function hasRole(session: SessionPayload | null, ...roles: Role[]): boolean {
  if (!session) return false;
  return roles.includes(session.role);
}

export function canManage(session: SessionPayload | null): boolean {
  return hasRole(session, "ADMIN");
}

export function canTeach(session: SessionPayload | null): boolean {
  return hasRole(session, "ADMIN", "PROFESOR");
}
