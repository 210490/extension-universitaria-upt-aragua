import type { Metadata, Viewport } from "next";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import FloatingSocial from "@/components/FloatingSocial";
import { getSession } from "@/lib/auth";
import { INSTITUCION } from "@/lib/constants";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Extensión Universitaria y Vinculación Social · UPT Aragua FBF",
    template: "%s · UPT Aragua FBF",
  },
  description:
    "Sistema Integral de Extensión Universitaria y Vinculación Social de la UPT Aragua «Federico Brito Figueroa»: cultura, deportes, unidades acreditables, cursos, emprendimiento y proyectos comunitarios.",
  keywords: [
    "UPT Aragua",
    "Federico Brito Figueroa",
    "Extensión Universitaria",
    "Vinculación Social",
    "Cultura",
    "Deportes",
    "Acreditables",
    "Cursos",
  ],
  authors: [{ name: INSTITUCION.nombreCompleto }],
  openGraph: {
    type: "website",
    locale: "es_VE",
    url: siteUrl,
    siteName: "Extensión UPT Aragua FBF",
    title: "Extensión Universitaria y Vinculación Social · UPT Aragua FBF",
    description:
      "Conocimiento que transforma comunidades. Inscripciones, planillas oficiales y validación en línea.",
    images: [{ url: "/images/og-extension.svg", width: 1200, height: 630, alt: "Extensión UPT Aragua FBF" }],
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#0A2540",
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();

  return (
    <html lang="es">
      <body className="flex min-h-screen flex-col">
        <a
          href="#contenido"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-institucional-700 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
        >
          Saltar al contenido principal
        </a>
        <Navbar session={session} />
        <main id="contenido" className="flex-1">
          {children}
        </main>
        <Footer />
        <FloatingSocial />
      </body>
    </html>
  );
}
