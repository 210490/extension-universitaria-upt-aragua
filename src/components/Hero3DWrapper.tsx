"use client";

import dynamic from "next/dynamic";

const Hero3D = dynamic(() => import("./Hero3D"), {
  ssr: false,
  loading: () => (
    <div className="absolute inset-0 flex items-center justify-center">
      <div className="relative">
        <div className="h-44 w-44 animate-pulse rounded-full bg-gradient-to-br from-blue-200/60 via-white to-blue-100/40 blur-xl" />
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="h-16 w-16 animate-spin rounded-full border-2 border-electrico/20 border-t-electrico/70" />
        </div>
      </div>
    </div>
  ),
});

export default function Hero3DWrapper() {
  return <Hero3D />;
}
