"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, ArrowRight, Eye, EyeOff, Lock, Mail, ShieldCheck } from "lucide-react";
import { DEMO_CREDENTIALS } from "@/lib/constants";
import { apiSend } from "@/lib/client";
import type { User } from "@/types";

export default function LoginForm({ next }: { next?: string }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [visible, setVisible] = useState(false);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState("");

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setCargando(true);

    const result = await apiSend<{ user: User }>("/api/auth/login", "POST", { email, password });
    setCargando(false);

    if (!result.ok) {
      setError(result.error);
      return;
    }

    const role = result.data.user.role;
    const destino =
      next && next.startsWith("/")
        ? next
        : role === "ADMIN"
          ? "/dashboard/admin"
          : role === "PROFESOR"
            ? "/dashboard/profesor"
            : "/dashboard/estudiante";

    router.push(destino);
    router.refresh();
  }

  return (
    <div className="w-full max-w-md">
      <div className="mb-6">
        <p className="eyebrow">
          <span className="h-px w-6 bg-electrico" /> Acceso institucional
        </p>
        <h1 className="mt-3 text-[30px] font-semibold leading-tight tracking-tight text-institucional-700">
          Bienvenido de nuevo
        </h1>
        <p className="mt-2 text-[13px] leading-relaxed text-slate-500">
          Ingresa a tu panel para gestionar inscripciones, pagos y planillas oficiales.
        </p>
      </div>

      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        <div>
          <label className="label" htmlFor="email">
            Correo electrónico
          </label>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              id="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="input pl-10"
              placeholder="usuario@uptaragua.edu.ve"
            />
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between">
            <label className="label" htmlFor="password">
              Contraseña
            </label>
            <Link href="/contacto" className="mb-1.5 text-[11px] font-semibold text-electrico">
              ¿Olvidaste tu contraseña?
            </Link>
          </div>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              id="password"
              type={visible ? "text" : "password"}
              autoComplete="current-password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="input pl-10 pr-11"
              placeholder="••••••••"
            />
            <button
              type="button"
              onClick={() => setVisible((value) => !value)}
              className="absolute right-2.5 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-md text-slate-400 hover:bg-nube hover:text-slate-600"
              aria-label={visible ? "Ocultar contraseña" : "Mostrar contraseña"}
            >
              {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {error && (
          <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-[12px] text-red-700">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            {error}
          </div>
        )}

        <button type="submit" className="btn btn-primary w-full" disabled={cargando}>
          {cargando ? (
            <>
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
              Verificando…
            </>
          ) : (
            <>
              Iniciar sesión <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>

        <div className="flex items-center gap-3 py-1">
          <span className="h-px flex-1 bg-borde" />
          <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
            Acceso de demostración
          </span>
          <span className="h-px flex-1 bg-borde" />
        </div>

        <div className="grid gap-2">
          {DEMO_CREDENTIALS.map((cred) => (
            <button
              key={cred.role}
              type="button"
              onClick={() => {
                setEmail(cred.email);
                setPassword(cred.password);
                setError("");
              }}
              className="flex items-center justify-between rounded-xl border border-borde bg-nube/50 px-3 py-2 text-left transition hover:border-blue-200 hover:bg-blue-50/50"
            >
              <span>
                <span className="block text-[11.5px] font-semibold text-institucional-700">
                  {cred.role}
                </span>
                <span className="block text-[10.5px] text-slate-500">{cred.email}</span>
              </span>
              <span className="rounded-md bg-white px-2 py-1 text-[9.5px] font-semibold text-slate-500 ring-1 ring-borde">
                Usar
              </span>
            </button>
          ))}
        </div>
      </form>

      <p className="mt-6 text-center text-[12.5px] text-slate-500">
        ¿Aún no tienes cuenta?{" "}
        <Link href="/registro" className="font-semibold text-electrico hover:underline">
          Regístrate aquí
        </Link>
      </p>

      <div className="mt-5 flex items-start gap-2 rounded-xl border border-borde bg-white px-3.5 py-3">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
        <p className="text-[10.5px] leading-relaxed text-slate-500">
          Conexión protegida con cifrado y sesión JWT. La contraseña de demostración es{" "}
          <code className="rounded bg-nube px-1 py-0.5 font-mono text-[10px] text-institucional-700">
            UptAragua2026*
          </code>
          .
        </p>
      </div>
    </div>
  );
}
