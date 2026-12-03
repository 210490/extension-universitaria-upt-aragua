"use client";

import { useState } from "react";
import { Mail, Send } from "lucide-react";
import { INSTITUCION } from "@/lib/constants";

export default function ContactoForm() {
  const [enviado, setEnviado] = useState(false);
  const [form, setForm] = useState({ nombre: "", email: "", asunto: "", mensaje: "" });

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const subject = encodeURIComponent(`[Extensión UPT] ${form.asunto}`);
    const body = encodeURIComponent(
      `Nombre y apellido: ${form.nombre}\nCorreo: ${form.email}\n\n${form.mensaje}`,
    );
    window.location.href = `mailto:${INSTITUCION.email}?subject=${subject}&body=${body}`;
    setEnviado(true);
  }

  return (
    <form onSubmit={onSubmit} className="card p-6 sm:p-7">
      <h2 className="text-[18px] font-semibold text-institucional-700">Escríbenos</h2>
      <p className="mt-1 text-[12px] text-slate-500">
        Completa el formulario y se abrirá tu cliente de correo con el mensaje listo para enviar.
      </p>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className="label" htmlFor="nombre">
            Nombre y apellido
          </label>
          <input
            id="nombre"
            required
            className="input"
            value={form.nombre}
            onChange={(event) => setForm({ ...form, nombre: event.target.value })}
            placeholder="Ej.: María Rodríguez"
          />
        </div>
        <div>
          <label className="label" htmlFor="email">
            Correo electrónico
          </label>
          <input
            id="email"
            type="email"
            required
            className="input"
            value={form.email}
            onChange={(event) => setForm({ ...form, email: event.target.value })}
            placeholder="tu-correo@ejemplo.com"
          />
        </div>
        <div>
          <label className="label" htmlFor="asunto">
            Asunto
          </label>
          <input
            id="asunto"
            required
            className="input"
            value={form.asunto}
            onChange={(event) => setForm({ ...form, asunto: event.target.value })}
            placeholder="Consulta sobre inscripciones"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="label" htmlFor="mensaje">
            Mensaje
          </label>
          <textarea
            id="mensaje"
            required
            className="textarea"
            value={form.mensaje}
            onChange={(event) => setForm({ ...form, mensaje: event.target.value })}
            placeholder="Cuéntanos en qué podemos ayudarte…"
          />
        </div>
      </div>

      {enviado && (
        <p className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-[12px] text-emerald-700">
          Se abrió tu gestor de correo. Si no ocurrió, escríbenos directamente a{" "}
          <a href={`mailto:${INSTITUCION.email}`} className="font-semibold underline">
            {INSTITUCION.email}
          </a>
          .
        </p>
      )}

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <button type="submit" className="btn btn-primary">
          <Mail className="h-4 w-4" /> Preparar correo
        </button>
        <a
          href={`https://t.me/UPTAraguaExtension?text=${encodeURIComponent(
            "Hola, necesito información sobre los procesos de Extensión Universitaria de la UPT Aragua FBF.",
          )}`}
          target="_blank"
          rel="noreferrer"
          className="btn btn-secondary"
        >
          <Send className="h-4 w-4" /> Prefiero Telegram
        </a>
      </div>
    </form>
  );
}
