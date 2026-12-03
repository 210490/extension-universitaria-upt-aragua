import { NextResponse } from "next/server";
import { getSession } from "./auth";
import type { Role } from "@/types";
import type { SessionPayload } from "./jwt";

export class ApiError extends Error {
  status: number;
  constructor(message: string, status = 400) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export function ok<T>(data: T, status = 200) {
  return NextResponse.json({ ok: true, data }, { status });
}

export function fail(message: string, status = 400) {
  return NextResponse.json({ ok: false, error: message }, { status });
}

export async function requireApiSession(roles?: Role[]): Promise<SessionPayload> {
  const session = await getSession();
  if (!session) throw new ApiError("Debe iniciar sesión para continuar.", 401);
  if (roles && roles.length > 0 && !roles.includes(session.role)) {
    throw new ApiError("No tiene permisos para realizar esta acción.", 403);
  }
  return session;
}

export function handleError(error: unknown) {
  if (error instanceof ApiError) {
    return fail(error.message, error.status);
  }
  const message = error instanceof Error ? error.message : "Error interno del servidor.";
  if (message.includes("Valor duplicado") || message.includes("Unique constraint")) {
    return fail(
      "Ya existe un registro con esos datos. Verifique el correo, la cédula o el código de planilla.",
      409,
    );
  }
  if (message.includes("No se encontró el registro")) {
    return fail("El registro solicitado no existe.", 404);
  }
  console.error("[API]", error);
  return fail("Ocurrió un error inesperado. Intente nuevamente.", 500);
}
