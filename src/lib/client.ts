"use client";

export type ApiResult<T> = { ok: true; data: T } | { ok: false; error: string };

async function parse<T>(response: Response): Promise<ApiResult<T>> {
  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) {
    if (!response.ok) {
      return { ok: false, error: `Error ${response.status} al procesar la solicitud.` };
    }
    return { ok: true, data: undefined as T };
  }
  try {
    return (await response.json()) as ApiResult<T>;
  } catch {
    return { ok: false, error: "Respuesta inválida del servidor." };
  }
}

export async function apiGet<T>(url: string): Promise<ApiResult<T>> {
  try {
    const response = await fetch(url, { cache: "no-store" });
    return parse<T>(response);
  } catch {
    return { ok: false, error: "No se pudo conectar con el servidor." };
  }
}

export async function apiSend<T>(
  url: string,
  method: "POST" | "PATCH" | "DELETE",
  body?: unknown,
): Promise<ApiResult<T>> {
  try {
    const isForm = body instanceof FormData;
    const response = await fetch(url, {
      method,
      headers: isForm || body === undefined ? undefined : { "Content-Type": "application/json" },
      body: body === undefined ? undefined : isForm ? body : JSON.stringify(body),
    });
    return parse<T>(response);
  } catch {
    return { ok: false, error: "No se pudo conectar con el servidor." };
  }
}

export function errorDe(result: ApiResult<unknown>): string {
  return result.ok ? "" : result.error;
}
