import Image from "next/image";
import { DownloadButton } from "@/components/DownloadButton";
import { formatBytes, type ImageInfo } from "@/lib/image-info";

export type RemoveBgEngine = "local-onnx";

export type RemoveBgOutput = {
  url: string;
  width: number;
  height: number;
  size: number;
  engine: RemoveBgEngine;
  fileName: string;
};

type RemoveBgResultProps = {
  sourceUrl: string | null;
  sourceInfo: ImageInfo | null;
  output: RemoveBgOutput | null;
  isLoading: boolean;
  status: "idle" | "processing" | "success" | "error";
};

export function RemoveBgResult({ sourceUrl, sourceInfo, output, isLoading, status }: RemoveBgResultProps) {
  return (
    <section className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-2">
        <PreviewPanel
          title="Original"
          imageUrl={sourceUrl}
          width={sourceInfo?.width}
          height={sourceInfo?.height}
          size={sourceInfo?.size}
          alt={sourceInfo ? `Imagen original ${sourceInfo.name}` : "Imagen original"}
        />
        <PreviewPanel
          title="PNG transparente"
          imageUrl={output?.url ?? null}
          width={output?.width}
          height={output?.height}
          size={output?.size}
          alt="Resultado sin fondo"
          isLoading={isLoading}
          badge={output ? "PNG" : undefined}
        />
      </div>

      <div className="flex flex-col gap-3 rounded-lg border border-white/10 bg-zinc-950/80 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-zinc-200">Estado</p>
          <p className="mt-1 text-sm text-zinc-500">{getStatusLabel(status)}</p>
        </div>
        <DownloadButton href={output?.url} fileName={output?.fileName} accent="fuchsia" />
      </div>
    </section>
  );
}

type PreviewPanelProps = {
  title: string;
  imageUrl: string | null;
  width?: number;
  height?: number;
  size?: number;
  alt: string;
  isLoading?: boolean;
  badge?: string;
};

function PreviewPanel({ title, imageUrl, width, height, size, alt, isLoading, badge }: PreviewPanelProps) {
  return (
    <figure className="overflow-hidden rounded-lg border border-white/10 bg-zinc-950 shadow-2xl shadow-black/30">
      <div className="flex items-center justify-between border-b border-white/10 bg-white/[0.03] px-4 py-3">
        <div>
          <h2 className="text-sm font-semibold uppercase tracking-[0.18em] text-zinc-400">{title}</h2>
          <p className="mt-1 text-sm text-zinc-500">
            {width && height ? `${width} x ${height}px` : "Pendiente"}
            {size ? ` · ${formatBytes(size)}` : ""}
          </p>
        </div>
        {badge ? (
          <span className="rounded-md border border-fuchsia-300/25 bg-fuchsia-300/10 px-2.5 py-1 text-sm font-semibold text-fuchsia-200">
            {badge}
          </span>
        ) : null}
      </div>

      <div className="relative flex min-h-[360px] items-center justify-center bg-[linear-gradient(45deg,rgba(255,255,255,0.05)_25%,transparent_25%),linear-gradient(-45deg,rgba(255,255,255,0.05)_25%,transparent_25%),linear-gradient(45deg,transparent_75%,rgba(255,255,255,0.05)_75%),linear-gradient(-45deg,transparent_75%,rgba(255,255,255,0.05)_75%)] bg-[length:28px_28px] bg-[position:0_0,0_14px,14px_-14px,-14px_0] p-4">
        {isLoading ? (
          <div className="absolute inset-0 z-10 flex items-center justify-center bg-black/60 backdrop-blur-sm">
            <div className="h-10 w-10 animate-spin rounded-full border-2 border-fuchsia-200/25 border-t-fuchsia-200" />
          </div>
        ) : null}

        {imageUrl && width && height ? (
          <Image
            src={imageUrl}
            alt={alt}
            width={width}
            height={height}
            unoptimized
            className="max-h-[560px] w-auto max-w-full object-contain"
          />
        ) : (
          <div className="px-8 text-center">
            <p className="text-sm font-medium text-zinc-300">Sin vista previa</p>
            <p className="mt-2 text-sm text-zinc-500">El resultado aparecera aqui al eliminar el fondo.</p>
          </div>
        )}
      </div>
    </figure>
  );
}

function getStatusLabel(status: RemoveBgResultProps["status"]): string {
  if (status === "processing") {
    return "Procesando segmentacion profesional.";
  }

  if (status === "success") {
    return "Exito. PNG transparente listo para descargar.";
  }

  if (status === "error") {
    return "Error. Revisa la configuracion del proveedor o intenta con otra imagen.";
  }

  return "Carga una imagen para comenzar.";
}
