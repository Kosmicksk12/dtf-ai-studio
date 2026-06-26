import type { ReactNode } from "react";

type AnalysisCardProps = {
  label: string;
  value: string;
  detail?: string;
  children?: ReactNode;
};

export function AnalysisCard({ label, value, detail, children }: AnalysisCardProps) {
  return (
    <section className="rounded-lg border border-white/10 bg-white/[0.04] p-4 shadow-[0_1px_0_rgba(255,255,255,0.08)_inset]">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-zinc-500">{label}</p>
          <p className="mt-2 text-2xl font-semibold text-zinc-50">{value}</p>
          {detail ? <p className="mt-1 text-sm text-zinc-400">{detail}</p> : null}
        </div>
        {children ? <div className="shrink-0 text-zinc-300">{children}</div> : null}
      </div>
    </section>
  );
}
