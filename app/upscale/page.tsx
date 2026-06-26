import type { Metadata } from "next";
import { UpscaleUploader } from "@/components/UpscaleUploader";

export const metadata: Metadata = {
  title: "Upscale DTF | DTF AI Studio",
  description: "Mejora imagenes para impresion DTF con vista previa antes y despues.",
};

export default function UpscalePage() {
  return (
    <main className="min-h-screen bg-[#08090c] text-zinc-100">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-5 py-8 sm:px-8 lg:px-10">
        <header className="flex flex-col gap-5 border-b border-white/10 pb-8 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.22em] text-sky-300">
              DTF AI Studio
            </p>
            <h1 className="mt-4 max-w-3xl text-4xl font-semibold tracking-tight text-white sm:text-5xl">
              Upscale DTF
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-7 text-zinc-400">
              Aumenta la resolucion de tus artes para preparar archivos mas nitidos antes de entrar
              al flujo de produccion.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2 rounded-lg border border-white/10 bg-white/[0.03] p-2 text-center">
            <div className="px-3 py-2">
              <p className="text-lg font-semibold text-white">2X</p>
              <p className="text-xs text-zinc-500">Rapido</p>
            </div>
            <div className="px-3 py-2">
              <p className="text-lg font-semibold text-white">4X</p>
              <p className="text-xs text-zinc-500">Detalle</p>
            </div>
            <div className="px-3 py-2">
              <p className="text-lg font-semibold text-white">API</p>
              <p className="text-xs text-zinc-500">Lista</p>
            </div>
          </div>
        </header>

        <UpscaleUploader />
      </div>
    </main>
  );
}
