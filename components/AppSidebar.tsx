"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

type NavigationItem = {
  href: "/inspector" | "/upscale" | "/remove-bg" | "/repair/transparency" | "/halftone";
  label: string;
  description: string;
  accent: string;
};

const navigationItems: NavigationItem[] = [
  {
    href: "/inspector",
    label: "Inspector",
    description: "Metadatos y preflight",
    accent: "bg-emerald-300",
  },
  {
    href: "/upscale",
    label: "Upscale",
    description: "Mejora de resolucion",
    accent: "bg-sky-300",
  },
  {
    href: "/remove-bg",
    label: "Remove BG",
    description: "PNG transparente",
    accent: "bg-fuchsia-300",
  },
  {
    href: "/repair/transparency",
    label: "Repair Alpha",
    description: "Transparencia binaria",
    accent: "bg-amber-300",
  },
  {
    href: "/halftone",
    label: "Halftone",
    description: "Trama por canvas",
    accent: "bg-cyan-300",
  },
];

export function AppSidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed inset-x-0 top-0 z-40 border-b border-white/10 bg-zinc-950/95 backdrop-blur lg:inset-x-auto lg:bottom-0 lg:left-0 lg:h-screen lg:w-72 lg:border-b-0 lg:border-r">
      <div className="flex h-full flex-col">
        <div className="border-b border-white/10 px-5 py-5">
          <Link href="/inspector" className="block">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-zinc-500">DTF AI</p>
            <h1 className="mt-2 text-xl font-semibold tracking-tight text-white">Studio</h1>
          </Link>
        </div>

        <nav className="flex gap-2 overflow-x-auto px-3 py-3 lg:flex-1 lg:flex-col lg:overflow-visible lg:px-4 lg:py-5">
          {navigationItems.map((item) => {
            const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={`group flex min-w-[170px] items-center gap-3 rounded-lg border px-3 py-3 text-left transition lg:min-w-0 ${
                  isActive
                    ? "border-white/15 bg-white/[0.08] text-white shadow-[0_1px_0_rgba(255,255,255,0.08)_inset]"
                    : "border-transparent text-zinc-400 hover:border-white/10 hover:bg-white/[0.04] hover:text-zinc-100"
                }`}
              >
                <span
                  className={`h-2.5 w-2.5 shrink-0 rounded-full ${item.accent} ${
                    isActive ? "opacity-100" : "opacity-45 group-hover:opacity-80"
                  }`}
                />
                <span className="min-w-0">
                  <span className="block truncate text-sm font-semibold">{item.label}</span>
                  <span className="mt-0.5 block truncate text-xs text-zinc-500">{item.description}</span>
                </span>
              </Link>
            );
          })}
        </nav>

        <div className="hidden border-t border-white/10 p-4 lg:block">
          <div className="rounded-lg border border-white/10 bg-white/[0.03] p-4">
            <p className="text-sm font-semibold text-zinc-200">Flujo DTF</p>
            <p className="mt-2 text-sm leading-6 text-zinc-500">
              Inspecciona, mejora y prepara artes con herramientas locales.
            </p>
          </div>
        </div>
      </div>
    </aside>
  );
}
