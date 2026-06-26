type DownloadButtonProps = {
  href?: string | null;
  fileName?: string;
  label?: string;
  accent?: "sky" | "fuchsia";
};

const accentStyles = {
  sky: {
    enabled: "bg-sky-300 text-zinc-950 hover:bg-sky-200",
    disabled: "bg-zinc-800 text-zinc-500",
  },
  fuchsia: {
    enabled: "bg-fuchsia-300 text-zinc-950 hover:bg-fuchsia-200",
    disabled: "bg-zinc-800 text-zinc-500",
  },
};

export function DownloadButton({
  href,
  fileName,
  label = "Descargar PNG",
  accent = "sky",
}: DownloadButtonProps) {
  const isEnabled = Boolean(href && fileName);
  const styles = accentStyles[accent];

  return (
    <a
      href={href ?? undefined}
      download={fileName}
      aria-disabled={!isEnabled}
      className={`flex h-11 items-center justify-center rounded-lg px-4 text-sm font-semibold transition ${
        isEnabled ? styles.enabled : `pointer-events-none ${styles.disabled}`
      }`}
    >
      {label}
    </a>
  );
}
