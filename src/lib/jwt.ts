import { SignJWT, jwtVerify } from "jose";
import type { Role, SessionUser } from "@/types";

export const SESSION_COOKIE = "upt_session";
export const SESSION_MAX_AGE = 60 * 60 * 24 * 7; // 7 días

const secret = new TextEncoder().encode(
  process.env.JWT_SECRET && process.env.JWT_SECRET.length >= 16
    ? process.env.JWT_SECRET
    : "upt-aragua-fbf-desarrollo-secreto-local-2026",
);

export type SessionPayload = SessionUser & { iat?: number; exp?: number };

export async function signSession(user: SessionUser): Promise<string> {
  return new SignJWT({
    id: user.id,
    email: user.email,
    nombres: user.nombres,
    apellidos: user.apellidos,
    cedula: user.cedula,
    role: user.role,
    pnf: user.pnf ?? null,
    trayecto: user.trayecto ?? null,
    seccion: user.seccion ?? null,
    telefono: user.telefono ?? null,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setIssuer("upt-aragua-extension")
    .setExpirationTime(`${SESSION_MAX_AGE}s`)
    .sign(secret);
}

export async function verifySession(token: string | undefined | null): Promise<SessionPayload | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret, { issuer: "upt-aragua-extension" });
    if (!payload.id || !payload.role) return null;
    return payload as unknown as SessionPayload;
  } catch {
    return null;
  }
}

export const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
  maxAge: SESSION_MAX_AGE,
};

export function isRole(value: unknown): value is Role {
  return value === "ADMIN" || value === "PROFESOR" || value === "ESTUDIANTE";
}
