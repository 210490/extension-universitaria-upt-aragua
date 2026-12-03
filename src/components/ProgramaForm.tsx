"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Loader2,
  Send,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { PNF, TRAYECTOS, SECCIONES } from "@/lib/constants";
import { apiSend } from "@/lib/client";
import type { SessionUser } from "@/types";
import { cn } from "@/lib/utils";

type Slug = "emprendimiento" | "proyectos" | "protocolo" | "graduados";

type FormState = Record<string, string | boolean>;

const CONFIG: Record<
  Slug,
  {
    titulo: string;
    intro: string;
    cta: string;
    endpoint: string;
    exito: string;
    secciones: { titulo: string; campos: Campo[] }[];
  }
> = {
  emprendimiento: {
    titulo: "Registra tu emprendimiento",
    intro:
      "Comparte los datos de tu iniciativa socio-productiva. El equipo de extensión evaluará el registro y te contactará para orientar el acompañamiento.",
    cta: "Enviar registro",
    endpoint: "/api/programas/emprendimiento",
    exito:
      "Tu emprendimiento quedó registrado. La coordinación revisará la información y se comunicará contigo.",
    secciones: [
      {
        titulo: "Datos del responsable",
        campos: [
          { name: "nombres", label: "Nombres", required: true, placeholder: "Nombres del responsable" },
          { name: "apellidos", label: "Apellidos", required: true, placeholder: "Apellidos del responsable" },
          { name: "cedula", label: "Cédula de identidad", required: true, placeholder: "Ej.: 18456789" },
          { name: "telefono", label: "Teléfono", required: true, placeholder: "Ej.: 0414-1234567" },
          { name: "email", label: "Correo electrónico", type: "email", required: true, placeholder: "correo@ejemplo.com", span: true },
        ],
      },
      {
        titulo: "Datos del emprendimiento",
        campos: [
          { name: "nombre", label: "Nombre del emprendimiento", required: true, span: true },
          {
            name: "rubro",
            label: "Rubro",
            type: "select",
            required: true,
            options: [
              "Alimentos y bebidas",
              "Textil y confección",
              "Artesanía",
              "Servicios técnicos",
              "Tecnología",
              "Agrícola",
              "Comercio",
              "Turismo",
              "Otro",
            ],
          },
          { name: "comunidad", label: "Comunidad / sector", placeholder: "Ej.: Los Tacarigua, Maracay" },
          { name: "descripcion", label: "Descripción del emprendimiento", type: "textarea", required: true, span: true, placeholder: "Qué produce, a quién atiende y cuál es su etapa actual." },
        ],
      },
    ],
  },
  proyectos: {
    titulo: "Registra un proyecto socio-comunitario",
    intro:
      "Vincula tu proyecto de PNF con una comunidad organizada. Registra el alcance, el tutor académico y los responsables del equipo.",
    cta: "Enviar proyecto",
    endpoint: "/api/programas/proyectos",
    exito:
      "El proyecto quedó registrado. La coordinación de vinculación social revisará la propuesta y el tutor será contactado.",
    secciones: [
      {
        titulo: "Responsable del proyecto",
        campos: [
          { name: "nombres", label: "Nombres", required: true },
          { name: "apellidos", label: "Apellidos", required: true },
          { name: "cedula", label: "Cédula de identidad", required: true },
          { name: "telefono", label: "Teléfono", required: true },
          { name: "email", label: "Correo electrónico", type: "email", required: true, span: true },
        ],
      },
      {
        titulo: "Información académica",
        campos: [
          {
            name: "pnf",
            label: "PNF / Carrera",
            type: "select",
            required: true,
            options: [...PNF],
            span: true,
          },
          { name: "trayecto", label: "Trayecto", type: "select", required: true, options: [...TRAYECTOS] },
          { name: "seccion", label: "Sección", type: "select", required: true, options: [...SECCIONES] },
        ],
      },
      {
        titulo: "Datos del proyecto",
        campos: [
          { name: "titulo", label: "Título del proyecto", required: true, span: true },
          { name: "comunidadBeneficiada", label: "Comunidad beneficiada", required: true, span: true },
          { name: "tutorAcademico", label: "Tutor académico", required: true },
          { name: "fechaInicio", label: "Fecha de inicio", type: "date" },
          { name: "descripcion", label: "Descripción y objetivos", type: "textarea", required: true, span: true },
        ],
      },
    ],
  },
  protocolo: {
    titulo: "Solicita apoyo protocolar",
    intro:
      "Registra con anticipación los requerimientos de protocolo, logística y atención institucional para tu evento académico.",
    cta: "Enviar solicitud",
    endpoint: "/api/programas/protocolo",
    exito:
      "La solicitud de protocolo fue recibida. La coordinación confirmará la disponibilidad logística por correo o teléfono.",
    secciones: [
      {
        titulo: "Datos del solicitante",
        campos: [
          { name: "nombres", label: "Nombres", required: true },
          { name: "apellidos", label: "Apellidos", required: true },
          { name: "cedula", label: "Cédula de identidad", required: true },
          { name: "telefono", label: "Teléfono", required: true },
          { name: "email", label: "Correo electrónico", type: "email", required: true, span: true },
        ],
      },
      {
        titulo: "Datos del evento",
        campos: [
          { name: "evento", label: "Nombre del evento", required: true, span: true },
          { name: "fechaEvento", label: "Fecha del evento", type: "date", required: true },
          { name: "hora", label: "Hora", type: "time", required: true },
          { name: "lugar", label: "Lugar", required: true, span: true },
          {
            name: "tipoApoyo",
            label: "Tipo de apoyo requerido",
            type: "select",
            required: true,
            span: true,
            options: [
              "Protocolo y ceremonial",
              "Sonido y audiovisuales",
              "Logística y mobiliario",
              "Acompañamiento institucional",
              "Difusión y comunicación",
              "Apoyo integral",
            ],
          },
          { name: "descripcion", label: "Descripción de la solicitud", type: "textarea", required: true, span: true },
        ],
      },
    ],
  },
  graduados: {
    titulo: "Actualiza tus datos como egresado",
    intro:
      "Mantén actualizada tu información profesional y accede a la oferta de formación continua, encuentros y beneficios de la red de egresados.",
    cta: "Actualizar mis datos",
    endpoint: "/api/programas/graduados",
    exito:
      "Tus datos fueron actualizados. Formas parte de la red de seguimiento al graduado de la UPT Aragua FBF.",
    secciones: [
      {
        titulo: "Datos personales",
        campos: [
          { name: "nombres", label: "Nombres", required: true },
          { name: "apellidos", label: "Apellidos", required: true },
          { name: "cedula", label: "Cédula de identidad", required: true },
          { name: "telefono", label: "Teléfono", required: true },
          { name: "email", label: "Correo electrónico", type: "email", required: true, span: true },
        ],
      },
      {
        titulo: "Información académica y laboral",
        campos: [
          {
            name: "pnf",
            label: "PNF / Carrera",
            type: "select",
            required: true,
            options: [...PNF],
            span: true,
          },
          { name: "trayecto", label: "Trayecto", type: "select", required: true, options: [...TRAYECTOS] },
          { name: "seccion", label: "Sección", type: "select", required: true, options: [...SECCIONES] },
          { name: "anioEgreso", label: "Año de egreso", type: "number", required: true, placeholder: "Ej.: 2024" },
          { name: "titulo", label: "Título obtenido", required: true },
          { name: "empresaActual", label: "Empresa u organización actual" },
          { name: "cargo", label: "Cargo actual" },
          {
            name: "situacionLaboral",
            label: "Situación laboral",
            type: "select",
            options: ["Empleado", "Emprendedor", "Independiente", "Estudiando", "En búsqueda"],
          },
        ],
      },
      {
        titulo: "Intereses",
        campos: [
          { name: "interesCursos", label: "Deseo recibir información de cursos y talleres", type: "checkbox", span: true },
          { name: "interesPostgrado", label: "Deseo recibir información de postgrados", type: "checkbox", span: true },
        ],
      },
    ],
  },
};

type Campo = {
  name: string;
  label: string;
  type?: string;
  required?: boolean;
  placeholder?: string;
  options?: string[];
  span?: boolean;
};

export default function ProgramaForm({
  slug,
  session,
}: {
  slug: Slug;
  session: SessionUser | null;
}) {
  const config = CONFIG[slug];
  const [valores, setValores] = useState<FormState>(() => ({
    nombres: session?.nombres ?? "",
    apellidos: session?.apellidos ?? "",
    cedula: session?.cedula ?? "",
    telefono: session?.telefono ?? "",
    email: session?.email ?? "",
    pnf: session?.pnf ?? "",
    trayecto: session?.trayecto ?? "",
    seccion: session?.seccion ?? "",
    interesCursos: true,
    interesPostgrado: false,
  }));
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState("");
  const [listo, setListo] = useState(false);

  const campos = useMemo(() => config.secciones.flatMap((s) => s.campos), [config]);

  function set(name: string, value: string | boolean) {
    setValores((prev) => ({ ...prev, [name]: value }));
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setCargando(true);

    try {
      for (const campo of campos) {
        if (campo.required && !String(valores[campo.name] ?? "").trim()) {
          setError(`El campo «${campo.label}» es obligatorio.`);
          setCargando(false);
          return;
        }
      }

      const comun = {
        pnf: String(valores.pnf ?? ""),
        trayecto: String(valores.trayecto ?? ""),
        seccion: String(valores.seccion ?? ""),
      };

      let payload: Record<string, unknown>;
      if (slug === "emprendimiento") {
        payload = {
          nombre: valores.nombre,
          rubro: valores.rubro,
          descripcion: valores.descripcion,
          responsableNombre: `${valores.nombres} ${valores.apellidos}`.trim(),
          cedula: valores.cedula,
          telefono: valores.telefono,
          email: valores.email,
          comunidad: valores.comunidad,
          ...comun,
        };
      } else if (slug === "proyectos") {
        payload = {
          titulo: valores.titulo,
          descripcion: valores.descripcion,
          comunidadBeneficiada: valores.comunidadBeneficiada,
          tutorAcademico: valores.tutorAcademico,
          responsables: `${valores.nombres} ${valores.apellidos}`.trim(),
          telefonoContacto: valores.telefono,
          emailContacto: valores.email,
          fechaInicio: valores.fechaInicio,
          ...comun,
        };
      } else if (slug === "protocolo") {
        payload = {
          evento: valores.evento,
          fechaEvento: valores.fechaEvento,
          hora: valores.hora,
          lugar: valores.lugar,
          solicitante: `${valores.nombres} ${valores.apellidos}`.trim(),
          cedula: valores.cedula,
          telefono: valores.telefono,
          email: valores.email,
          tipoApoyo: valores.tipoApoyo,
          descripcion: valores.descripcion,
          ...comun,
        };
      } else {
        payload = {
          nombres: valores.nombres,
          apellidos: valores.apellidos,
          cedula: valores.cedula,
          anioEgreso: valores.anioEgreso,
          titulo: valores.titulo,
          empresaActual: valores.empresaActual,
          cargo: valores.cargo,
          situacionLaboral: valores.situacionLaboral,
          telefono: valores.telefono,
          email: valores.email,
          interesCursos: Boolean(valores.interesCursos),
          interesPostgrado: Boolean(valores.interesPostgrado),
          ...comun,
        };
      }

      const resultado = await apiSend(config.endpoint, "POST", payload);
      if (!resultado.ok) {
        setError(resultado.error);
        return;
      }
      setListo(true);
    } finally {
      setCargando(false);
    }
  }

  if (listo) {
    return (
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-7 text-center">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500 text-white shadow-lg shadow-emerald-500/30">
          <CheckCircle2 className="h-7 w-7" />
        </span>
        <h3 className="mt-4 text-[20px] font-semibold text-emerald-900">Registro completado</h3>
        <p className="mx-auto mt-2 max-w-md text-[12.5px] leading-relaxed text-emerald-700">
          {config.exito}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button type="button" onClick={() => setListo(false)} className="btn btn-secondary btn-sm">
            Enviar otro registro
          </button>
          <Link href="/dashboard/estudiante" className="btn btn-primary btn-sm">
            Ir a mi panel
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <div className="flex items-start gap-3 rounded-xl border border-blue-100 bg-blue-50/60 p-4">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-electrico ring-1 ring-blue-100">
          <Sparkles className="h-4 w-4" />
        </span>
        <div>
          <p className="text-[12.5px] font-semibold text-institucional-700">{config.titulo}</p>
          <p className="mt-1 text-[11.5px] leading-relaxed text-slate-600">{config.intro}</p>
        </div>
      </div>

      {slug === "emprendimiento" || slug === "proyectos" || slug === "protocolo" ? (
        <div className="grid gap-3 rounded-xl border border-borde bg-nube/50 p-4 sm:grid-cols-3">
          <div>
            <label className="label" htmlFor="pf-pnf">PNF / Carrera <span className="text-red-500">*</span></label>
            <select
              id="pf-pnf"
              className="select"
              required
              value={String(valores.pnf ?? "")}
              onChange={(event) => set("pnf", event.target.value)}
            >
              <option value="">Seleccione</option>
              {PNF.map((item) => (
                <option key={item} value={item}>{item}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label" htmlFor="pf-trayecto">Trayecto <span className="text-red-500">*</span></label>
            <select
              id="pf-trayecto"
              className="select"
              required
              value={String(valores.trayecto ?? "")}
              onChange={(event) => set("trayecto", event.target.value)}
            >
              <option value="">Seleccione</option>
              {TRAYECTOS.map((item) => (
                <option key={item} value={item}>{item}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label" htmlFor="pf-seccion">Sección <span className="text-red-500">*</span></label>
            <select
              id="pf-seccion"
              className="select"
              required
              value={String(valores.seccion ?? "")}
              onChange={(event) => set("seccion", event.target.value)}
            >
              <option value="">Seleccione</option>
              {SECCIONES.map((item) => (
                <option key={item} value={item}>{item}</option>
              ))}
            </select>
          </div>
          {slug !== "proyectos" && (
            <p className="text-[10.5px] leading-relaxed text-slate-400 sm:col-span-3">
              Si participa como persona de la comunidad, seleccione «Comunidad / Externo» en PNF y trayecto,
              y «Comunidad» como sección.
            </p>
          )}
        </div>
      ) : null}

      {config.secciones.map((seccion) => (
        <fieldset key={seccion.titulo}>
          <legend className="mb-3 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400">
            {seccion.titulo}
          </legend>
          <div className="grid gap-3.5 rounded-xl border border-borde p-4 sm:grid-cols-2">
            {seccion.campos.map((campo) => {
              const id = `pf-${campo.name}`;
              const valor = valores[campo.name];
              if (campo.type === "checkbox") {
                return (
                  <label
                    key={campo.name}
                    className={cn(
                      "flex cursor-pointer items-start gap-2.5 rounded-lg border border-borde bg-white p-3 text-[11.5px]",
                      campo.span && "sm:col-span-2",
                    )}
                  >
                    <input
                      type="checkbox"
                      className="mt-0.5 h-4 w-4 rounded border-slate-300 text-electrico focus:ring-electrico"
                      checked={Boolean(valor)}
                      onChange={(event) => set(campo.name, event.target.checked)}
                    />
                    <span className="text-slate-600">{campo.label}</span>
                  </label>
                );
              }
              return (
                <div key={campo.name} className={cn(campo.span && "sm:col-span-2")}>
                  <label className="label" htmlFor={id}>
                    {campo.label} {campo.required && <span className="text-red-500">*</span>}
                  </label>
                  {campo.type === "select" ? (
                    <select
                      id={id}
                      className="select"
                      required={campo.required}
                      value={String(valor ?? "")}
                      onChange={(event) => set(campo.name, event.target.value)}
                    >
                      <option value="">Seleccione</option>
                      {(campo.options ?? []).map((option) => (
                        <option key={option} value={option}>{option}</option>
                      ))}
                    </select>
                  ) : campo.type === "textarea" ? (
                    <textarea
                      id={id}
                      className="textarea"
                      required={campo.required}
                      placeholder={campo.placeholder}
                      value={String(valor ?? "")}
                      onChange={(event) => set(campo.name, event.target.value)}
                    />
                  ) : (
                    <input
                      id={id}
                      type={campo.type ?? "text"}
                      className="input"
                      required={campo.required}
                      min={campo.type === "number" ? 1950 : undefined}
                      max={campo.type === "number" ? new Date().getFullYear() + 1 : undefined}
                      placeholder={campo.placeholder}
                      value={String(valor ?? "")}
                      onChange={(event) => set(campo.name, event.target.value)}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </fieldset>
      ))}

      {error && (
        <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-[12px] text-red-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          {error}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-borde pt-4">
        <p className="flex items-center gap-1.5 text-[10.5px] leading-relaxed text-slate-400">
          <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
          Sus datos se usan exclusivamente para la gestión de extensión universitaria.
        </p>
        <button type="submit" className="btn btn-primary" disabled={cargando}>
          {cargando ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" /> Enviando…
            </>
          ) : (
            <>
              {config.cta} <Send className="h-4 w-4" />
            </>
          )}
        </button>
      </div>

      <p className="flex items-center justify-center gap-1.5 text-[10.5px] text-slate-400">
        <ArrowRight className="h-3 w-3" />
        También puede escribir a{" "}
        <a href="mailto:vinculacionsociointegral@gmail.com" className="font-semibold text-electrico">
          vinculacionsociointegral@gmail.com
        </a>
      </p>
    </form>
  );
}
