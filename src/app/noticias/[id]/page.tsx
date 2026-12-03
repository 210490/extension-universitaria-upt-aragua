import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, CalendarDays, Send, Share2 } from "lucide-react";
import { getNoticia, listNoticias } from "@/lib/repo";
import { formatDate, truncate } from "@/lib/utils";
import { TELEGRAM_URL } from "@/lib/constants";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: { id: string } }) {
  const noticia = await getNoticia(params.id);
  if (!noticia) return { title: "Noticia no encontrada" };
  return {
    title: noticia.titulo,
    description: noticia.resumen,
    openGraph: {
      title: noticia.titulo,
      description: noticia.resumen,
      images: noticia.imagenUrl ? [{ url: noticia.imagenUrl }] : undefined,
    },
  };
}

export default async function NoticiaPage({ params }: { params: { id: string } }) {
  const noticia = await getNoticia(params.id);
  if (!noticia || !noticia.publicada) notFound();

  const todas = await listNoticias(true);
  const relacionadas = todas.filter((item) => item.id !== noticia.id).slice(0, 3);

  return (
    <>
      <section className="relative overflow-hidden border-b border-borde bg-hero-radial py-12 sm:py-14">
        <div className="pointer-events-none absolute inset-0 bg-grid opacity-50 mask-fade-b" />
        <div className="container-page relative">
          <nav className="flex items-center gap-2 text-[11px] text-slate-400" aria-label="Ruta de navegación">
            <Link href="/" className="hover:text-electrico">Inicio</Link>
            <span>/</span>
            <Link href="/#noticias" className="hover:text-electrico">Noticias</Link>
            <span>/</span>
            <span className="line-clamp-1 text-slate-600">{noticia.titulo}</span>
          </nav>

          <div className="mt-5 max-w-3xl">
            <span className="chip">
              <CalendarDays className="h-3.5 w-3.5 text-electrico" /> {formatDate(noticia.createdAt)}
            </span>
            <h1 className="mt-4 text-3xl font-semibold leading-tight tracking-tight text-institucional-700 sm:text-[42px]">
              {noticia.titulo}
            </h1>
            <p className="mt-4 text-[14.5px] leading-relaxed text-slate-600">{noticia.resumen}</p>
          </div>
        </div>
      </section>

      <article className="section">
        <div className="container-page grid gap-8 lg:grid-cols-[1fr_300px] lg:items-start">
          <div>
            <div className="relative h-64 overflow-hidden rounded-2xl border border-borde bg-nube sm:h-96">
              {noticia.imagenUrl ? (
                <Image
                  src={noticia.imagenUrl}
                  alt={noticia.titulo}
                  fill
                  unoptimized
                  priority
                  sizes="(max-width: 1024px) 100vw, 70vw"
                  className="object-cover"
                />
              ) : (
                <div className="absolute inset-0 bg-gradient-to-br from-institucional-700 to-electrico" />
              )}
            </div>

            <div className="prose-upt mt-8 space-y-4 text-[14px] leading-[1.8] text-slate-700">
              {noticia.contenido.split(/\n{2,}/).map((parrafo, index) => (
                <p key={index} className={index === 0 ? "first-letter:float-left first-letter:mr-2 first-letter:text-5xl first-letter:font-semibold first-letter:leading-[0.85] first-letter:text-institucional-700" : undefined}>
                  {parrafo}
                </p>
              ))}
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-borde pt-5">
              <Link href="/#noticias" className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-slate-500 hover:text-electrico">
                <ArrowLeft className="h-3.5 w-3.5" /> Volver a las noticias
              </Link>
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 text-[11px] text-slate-400">
                  <Share2 className="h-3.5 w-3.5" /> Compartir
                </span>
                <a
                  href={`https://t.me/share/url?url=${encodeURIComponent(
                    `https://www.uptaragua.edu.ve/noticias/${noticia.id}`,
                  )}&text=${encodeURIComponent(noticia.titulo)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-secondary btn-sm"
                >
                  <Send className="h-3.5 w-3.5" /> Telegram
                </a>
              </div>
            </div>
          </div>

          <aside className="space-y-4">
            <div className="card p-5">
              <p className="eyebrow"><span className="h-px w-6 bg-electrico" /> Extensión UPT</p>
              <p className="mt-3 text-[12px] leading-relaxed text-slate-600">
                Noticias, convocatorias y resultados de los procesos de Extensión Universitaria y
                Vinculación Social de la UPT Aragua FBF.
              </p>
              <a href={TELEGRAM_URL} target="_blank" rel="noreferrer" className="btn btn-primary btn-sm mt-4 w-full">
                <Send className="h-3.5 w-3.5" /> Recibir novedades
              </a>
            </div>

            {relacionadas.length > 0 && (
              <div className="card p-5">
                <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400">
                  Otras noticias
                </p>
                <div className="mt-3 space-y-3">
                  {relacionadas.map((item) => (
                    <Link key={item.id} href={`/noticias/${item.id}`} className="group block border-b border-borde pb-3 last:border-0 last:pb-0">
                      <p className="text-[11.5px] font-semibold leading-snug text-institucional-700 group-hover:text-electrico">
                        {item.titulo}
                      </p>
                      <p className="mt-1 line-clamp-2 text-[10.5px] leading-relaxed text-slate-500">
                        {truncate(item.resumen, 100)}
                      </p>
                      <span className="mt-1.5 inline-flex items-center gap-1 text-[10px] font-semibold text-electrico">
                        Leer <ArrowRight className="h-3 w-3" />
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </aside>
        </div>
      </article>
    </>
  );
}
