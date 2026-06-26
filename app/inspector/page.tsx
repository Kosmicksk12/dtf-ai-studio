import type { Metadata } from "next";
import { UploadZone } from "@/components/UploadZone";

export const metadata: Metadata = {
  title: "Inspector DTF | DTF AI Studio",
  description: "Inspeccion local de imagenes PNG, JPG y WEBP para flujos DTF.",
};

export default function InspectorPage() {
  return (
    <main className="min-h-screen bg-[#08090c] text-zinc-100">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-5 py-8 sm:px-8 lg:px-10">
        <header className="flex flex-col gap-5 border-b border-white/10 pb-8 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.22em] text-emerald-300">
              DTF AI Studio
            </p>
            <h1 className="mt-4 max-w-3xl text-4xl font-semibold tracking-tight text-white sm:text-5xl">
              Inspector DTF
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-7 text-zinc-400">
              Carga una imagen y revisa sus dimensiones, peso, formato y megapixeles sin enviar
              archivos a un servidor.
            </p>
          </div>
          <div className="grid grid-cols-3 gap-2 rounded-lg border border-white/10 bg-white/[0.03] p-2 text-center">
            <div className="px-3 py-2">
              <p className="text-lg font-semibold text-white">PNG</p>
              <p className="text-xs text-zinc-500">Transparencia</p>
            </div>
            <div className="px-3 py-2">
              <p className="text-lg font-semibold text-white">JPG</p>
              <p className="text-xs text-zinc-500">Fotografia</p>
            </div>
            <div className="px-3 py-2">
              <p className="text-lg font-semibold text-white">WEBP</p>
              <p className="text-xs text-zinc-500">Optimizado</p>
            </div>
          </div>
        </header>

        <UploadZone />
      </div>
    </main>
  );
}
