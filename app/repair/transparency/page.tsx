import type { Metadata } from "next";
import { TransparencyRepairTool } from "@/components/TransparencyRepairTool";

export const metadata: Metadata = {
  title: "Repair Transparency | DTF AI Studio",
  description: "Detecta y corrige alpha parcial para preparar PNG aptos para DTF.",
};

export default function RepairTransparencyPage() {
  return (
    <main className="min-h-screen bg-[#08090c] text-zinc-100">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-5 py-8 sm:px-8 lg:px-10">
        <header className="flex flex-col gap-5 border-b border-white/10 pb-8 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.22em] text-amber-300">
              DTF AI Studio
            </p>
            <h1 className="mt-4 max-w-3xl text-4xl font-semibold tracking-tight text-white sm:text-5xl">
              Repair Transparency
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-7 text-zinc-400">
              Detecta pixeles con alpha parcial y convierte la transparencia a valores binarios
              para evitar bordes sucios en produccion DTF.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2 rounded-lg border border-white/10 bg-white/[0.03] p-2 text-center">
            <div className="px-3 py-2">
              <p className="text-lg font-semibold text-white">1-254</p>
              <p className="text-xs text-zinc-500">Detecta</p>
            </div>
            <div className="px-3 py-2">
              <p className="text-lg font-semibold text-white">0/255</p>
              <p className="text-xs text-zinc-500">Corrige</p>
            </div>
            <div className="px-3 py-2">
              <p className="text-lg font-semibold text-white">PNG</p>
              <p className="text-xs text-zinc-500">Salida</p>
            </div>
          </div>
        </header>

        <TransparencyRepairTool />
      </div>
    </main>
  );
}
