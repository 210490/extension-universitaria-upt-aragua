"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, ArrowRight, CheckCircle2, Eye, EyeOff } from "lucide-react";
import { PNF, TRAYECTOS, SECCIONES } from "@/lib/constants";
import { apiSend } from "@/lib/client";
import { cn } from "@/lib/utils";
import type { User } from "@/types";

type Form = {
  nombres: string;
  apellidos: string;
  cedula: string;
  telefono: string;
  email: string;
  password: string;
  confirmarPassword: string;
  pnf: string;
  trayecto: string;
  seccion: string;
};

const inicial: Form = {
  nombres: "",
  apellidos: "",
  cedula: "",
  telefono: "",
  email: "",
  password: "",
  confirmarPassword: "",
  pnf: "",
  trayecto: "",
  seccion: "",
};

export default function RegisterForm() {
  const router = useRouter();
  const [form, setForm] = useState<Form>(inicial);
  const [visible, setVisible] = useState(false);
  const [acepta, setAcepta] = useState(false);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState("");

  const set = (campo: keyof Form) => (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm((actual) => ({ ...actual, [campo]: event.target.value }));

  const fuerza = useMemo(() => {
    let score = 0;
    if (form.password.length >= 8) score += 1;
    if (/[A-Z]/.test(form.password)) score += 1;
    if (/[0-9]/.test(form.password)) score += 1;
    if (/[^A-Za-z0-9]/.test(form.password)) score += 1;
    return score;
  }, [form.password]);

  const esComunidad = form.pnf === "Comunidad / Externo";

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!acepta) {
      setError("Debe aceptar las condiciones de uso y el tratamiento de datos.");
      return;
    }
    if (form.password !== form.confirmarPassword) {
      setError("Las contraseñas no coinciden.");
      return;
    }

    setCargando(true);
    const result = await apiSend<{ user: User }>("/api/auth/register", "POST", {
      nombres: form.nombres,
      apellidos: form.apellidos,
      cedula: form.cedula,
      telefono: form.telefono,
      email: form.email,
      password: form.password,
      confirmarPassword: form.confirmarPassword,
      pnf: esComunidad ? "Comunidad / Externo" : form.pnf,
      trayecto: esComunidad ? "Comunidad / Externo" : form.trayecto,
      seccion: esComunidad ? "Comunidad" : form.seccion,
    });
    setCargando(false);

    if (!result.ok) {
      setError(result.error);
      return;
    }

    router.push("/dashboard/estudiante");
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5" noValidate>
      <div>
        <p className="eyebrow">
          <span className="h-px w-6 bg-electrico" /> Registro de participantes
        </p>
        <h1 className="mt-3 text-[30px] font-semibold leading-tight tracking-tight text-institucional-700">
          Crea tu cuenta
        </h1>
        <p className="mt-2 text-[13px] leading-relaxed text-slate-500">
          Un solo registro para inscribirte en cultura, deportes, acreditables y cursos de
          extensión.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="nombres">Nombres</label>
          <input id="nombres" required className="input" value={form.nombres} onChange={set("nombres")} placeholder="María Andrea" autoComplete="given-name" />
        </div>
        <div>
          <label className="label" htmlFor="apellidos">Apellidos</label>
          <input id="apellidos" required className="input" value={form.apellidos} onChange={set("apellidos")} placeholder="González Pérez" autoComplete="family-name" />
        </div>
        <div>
          <label className="label" htmlFor="cedula">Cédula de identidad</label>
          <div className="flex">
            <span className="flex items-center rounded-l-xl border border-r-0 border-borde bg-nube px-3 text-[12px] font-semibold text-slate-500">V-</span>
            <input id="cedula" required inputMode="numeric" className="input rounded-l-none" value={form.cedula} onChange={(event) => setForm({ ...form, cedula: event.target.value.replace(/[^0-9]/g, "").slice(0, 9) })} placeholder="28765432" />
          </div>
          <p className="help">Sin puntos ni guiones.</p>
        </div>
        <div>
          <label className="label" htmlFor="telefono">Teléfono</label>
          <input id="telefono" required className="input" value={form.telefono} onChange={set("telefono")} placeholder="0414-1234567" autoComplete="tel" />
        </div>
        <div className="sm:col-span-2">
          <label className="label" htmlFor="email">Correo electrónico</label>
          <input id="email" type="email" required className="input" value={form.email} onChange={set("email")} placeholder="tu-correo@ejemplo.com" autoComplete="email" />
        </div>
        <div>
          <label className="label" htmlFor="password">Contraseña</label>
          <div className="relative">
            <input id="password" type={visible ? "text" : "password"} required minLength={8} className="input pr-11" value={form.password} onChange={set("password")} placeholder="Mínimo 8 caracteres" autoComplete="new-password" />
            <button type="button" onClick={() => setVisible((value) => !value)} className="absolute right-2.5 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-md text-slate-400 hover:bg-nube" aria-label="Mostrar u ocultar contraseña">
              {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          <div className="mt-2 flex gap-1">
            {[1, 2, 3, 4].map((nivel) => (
              <span key={nivel} className={cn("h-1 flex-1 rounded-full transition-colors", fuerza >= nivel ? (fuerza >= 3 ? "bg-emerald-500" : "bg-amber-400") : "bg-slate-200")} />
            ))}
          </div>
          <p className="help">Usa mayúsculas, números y símbolos para mayor seguridad.</p>
        </div>
        <div>
          <label className="label" htmlFor="confirmar">Confirmar contraseña</label>
          <input id="confirmar" type={visible ? "text" : "password"} required className="input" value={form.confirmarPassword} onChange={set("confirmarPassword")} placeholder="Repite la contraseña" autoComplete="new-password" />
          {form.confirmarPassword.length > 0 && form.password === form.confirmarPassword && (
            <p className="mt-1.5 inline-flex items-center gap-1 text-[10.5px] font-semibold text-emerald-600">
              <CheckCircle2 className="h-3 w-3" /> Coinciden
            </p>
          )}
        </div>
      </div>

      <div className="rounded-xl border border-borde bg-nube/60 p-4">
        <p className="text-[10.5px] font-bold uppercase tracking-wider text-slate-400">Datos académicos</p>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="label" htmlFor="pnf">PNF / Carrera</label>
            <select id="pnf" className="select" value={form.pnf} onChange={set("pnf")}>
              <option value="">Seleccione su programa</option>
              {PNF.map((item) => (
                <option key={item} value={item}>{item}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label" htmlFor="trayecto">Trayecto</label>
            <select id="trayecto" className="select" value={esComunidad ? "Comunidad / Externo" : form.trayecto} onChange={set("trayecto")} disabled={esComunidad}>
              <option value="">Seleccione</option>
              {TRAYECTOS.map((item) => (
                <option key={item} value={item}>{item}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label" htmlFor="seccion">Sección</label>
            <select id="seccion" className="select" value={esComunidad ? "Comunidad" : form.seccion} onChange={set("seccion")} disabled={esComunidad}>
              <option value="">Seleccione</option>
              {SECCIONES.map((item) => (
                <option key={item} value={item}>{item}</option>
              ))}
            </select>
          </div>
        </div>
        <p className="help">
          Si participas como miembro de la comunidad, selecciona «Comunidad / Externo».
        </p>
      </div>

      <label className="flex items-start gap-2.5 text-[11.5px] leading-relaxed text-slate-500">
        <input
          type="checkbox"
          checked={acepta}
          onChange={(event) => setAcepta(event.target.checked)}
          className="mt-0.5 h-4 w-4 rounded border-borde text-electrico focus:ring-electrico/20"
        />
        Acepto las condiciones de uso y el tratamiento de mis datos personales para fines
        académicos y administrativos de la UPT Aragua FBF.
      </label>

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
            Creando cuenta…
          </>
        ) : (
          <>
            Crear mi cuenta <ArrowRight className="h-4 w-4" />
          </>
        )}
      </button>

      <p className="text-center text-[12px] text-slate-500">
        ¿Ya tienes cuenta?{" "}
        <Link href="/login" className="font-semibold text-electrico hover:underline">
          Inicia sesión
        </Link>
      </p>
    </form>
  );
}
