"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { DownloadButton } from "@/components/DownloadButton";
import {
  detectPartialTransparency,
  formatTransparencyPercentage,
  type TransparencyReport,
} from "@/lib/transparency-detector";
import { fixPartialTransparency } from "@/lib/transparency-fixer";

const acceptedExtensions = ".png,.webp";

type LoadedImage = {
  file: File;
  width: number;
  height: number;
  sourceUrl: string;
  imageData: ImageData;
  report: TransparencyReport;
};

type FixedImage = {
  url: string;
  fileName: string;
  width: number;
  height: number;
  report: TransparencyReport;
};

type RepairState = {
  loadedImage: LoadedImage | null;
  fixedImage: FixedImage | null;
  error: string | null;
  isReading: boolean;
  isFixing: boolean;
};

export function TransparencyRepairTool() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [state, setState] = useState<RepairState>({
    loadedImage: null,
    fixedImage: null,
    error: null,
    isReading: false,
    isFixing: false,
  });

  const clearLoadedImage = useCallback((loadedImage: LoadedImage | null) => {
    if (loadedImage?.sourceUrl) {
      URL.revokeObjectURL(loadedImage.sourceUrl);
    }
  }, []);

  const clearFixedImage = useCallback((fixedImage: FixedImage | null) => {
    if (fixedImage?.url) {
      URL.revokeObjectURL(fixedImage.url);
    }
  }, []);

  const handleFile = useCallback(
    async (file: File | undefined) => {
      if (!file) {
        return;
      }

      setState((current) => {
        clearLoadedImage(current.loadedImage);
        clearFixedImage(current.fixedImage);

        return {
          loadedImage: null,
          fixedImage: null,
          error: null,
          isReading: true,
          isFixing: false,
        };
      });

      try {
        const loadedImage = await loadImageData(file);

        setState({
          loadedImage,
          fixedImage: null,
          error: null,
          isReading: false,
          isFixing: false,
        });
      } catch (error) {
        setState({
          loadedImage: null,
          fixedImage: null,
          error: error instanceof Error ? error.message : "No se pudo leer la imagen.",
          isReading: false,
          isFixing: false,
        });
      }
    },
    [clearFixedImage, clearLoadedImage],
  );

  const repairTransparency = useCallback(async () => {
    if (!state.loadedImage) {
      setState((current) => ({ ...current, error: "Carga una imagen antes de corregir." }));
      return;
    }

    if (state.loadedImage.report.partialAlphaPixels === 0) {
      setState((current) => ({ ...current, error: "No hay pixeles con alpha parcial para corregir." }));
      return;
    }

    setState((current) => {
      clearFixedImage(current.fixedImage);
      return { ...current, fixedImage: null, error: null, isFixing: true };
    });

    try {
      const fixedImageData = fixPartialTransparency(state.loadedImage.imageData);
      const fixedBlob = await imageDataToPngBlob(fixedImageData);
      const fixedReport = detectPartialTransparency(fixedImageData);

      setState((current) => ({
        ...current,
        fixedImage: {
          url: URL.createObjectURL(fixedBlob),
          fileName: buildFixedFileName(state.loadedImage?.file.name ?? "dtf-art"),
          width: fixedImageData.width,
          height: fixedImageData.height,
          report: fixedReport,
        },
        error: null,
        isFixing: false,
      }));
    } catch (error) {
      setState((current) => ({
        ...current,
        fixedImage: null,
        error: error instanceof Error ? error.message : "No se pudo corregir la transparencia.",
        isFixing: false,
      }));
    }
  }, [clearFixedImage, state.loadedImage]);

  useEffect(() => {
    return () => {
      clearLoadedImage(state.loadedImage);
    };
  }, [clearLoadedImage, state.loadedImage]);

  useEffect(() => {
    return () => {
      clearFixedImage(state.fixedImage);
    };
  }, [clearFixedImage, state.fixedImage]);

  const report = state.loadedImage?.report;
  const canFix = Boolean(report && report.partialAlphaPixels > 0);
  const isPrintReady = Boolean(
    state.loadedImage &&
      state.loadedImage.file.type === "image/png" &&
      state.loadedImage.width > 0 &&
      state.loadedImage.height > 0 &&
      report &&
      report.partialAlphaPixels === 0,
  );
  const downloadUrl = state.fixedImage?.url ?? (isPrintReady ? state.loadedImage?.sourceUrl : undefined);
  const downloadFileName =
    state.fixedImage?.fileName ?? (isPrintReady ? buildReadyFileName(state.loadedImage?.file.name ?? "dtf-art") : undefined);

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(360px,0.82fr)_minmax(0,1.3fr)]">
      <section className="rounded-lg border border-white/10 bg-zinc-950/80 p-5 shadow-2xl shadow-black/30">
        <div
          className={`flex min-h-[280px] cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed p-8 text-center transition ${
            isDragging
              ? "border-amber-300 bg-amber-400/10"
              : "border-white/15 bg-white/[0.03] hover:border-amber-300/70 hover:bg-white/[0.05]"
          }`}
          role="button"
          tabIndex={0}
          onClick={() => inputRef.current?.click()}
          onDragEnter={(event) => {
            event.preventDefault();
            setIsDragging(true);
          }}
          onDragOver={(event) => {
            event.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={(event) => {
            event.preventDefault();
            setIsDragging(false);
          }}
          onDrop={(event) => {
            event.preventDefault();
            setIsDragging(false);
            void handleFile(event.dataTransfer.files[0]);
          }}
          onKeyDown={(event) => {
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              inputRef.current?.click();
            }
          }}
        >
          <input
            ref={inputRef}
            className="sr-only"
            type="file"
            accept={acceptedExtensions}
            onChange={(event) => {
              void handleFile(event.target.files?.[0]);
              event.currentTarget.value = "";
            }}
          />
          <div className="flex h-14 w-14 items-center justify-center rounded-lg border border-amber-300/30 bg-amber-300/10 text-2xl font-semibold text-amber-200">
            +
          </div>
          <h2 className="mt-6 text-xl font-semibold text-zinc-50">Sube un PNG o WEBP</h2>
          <p className="mt-3 max-w-sm text-sm leading-6 text-zinc-400">
            Detecta pixeles con alpha parcial y genera una version con transparencia binaria para
            flujos DTF.
          </p>
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          <MetricCard
            label="Pixeles alpha parcial"
            value={report ? report.partialAlphaPixels.toLocaleString("es-CO") : "--"}
            detail="Alpha entre 1 y 254"
          />
          <MetricCard
            label="Porcentaje"
            value={report ? formatTransparencyPercentage(report.percentage) : "--"}
            detail={report ? `${report.totalPixels.toLocaleString("es-CO")} pixeles totales` : "Pendiente"}
          />
        </div>

        {isPrintReady ? <PrintReadyCard /> : null}

        <button
          type="button"
          onClick={() => void repairTransparency()}
          disabled={!canFix || state.isReading || state.isFixing}
          className="mt-6 flex h-12 w-full items-center justify-center rounded-lg bg-amber-300 px-4 text-sm font-semibold text-zinc-950 transition hover:bg-amber-200 disabled:cursor-not-allowed disabled:bg-zinc-800 disabled:text-zinc-500"
        >
          {state.isFixing ? "Corrigiendo..." : "Corregir transparencia"}
        </button>

        {state.isReading ? <p className="mt-4 text-sm text-amber-200">Leyendo canales alpha...</p> : null}
        {state.error ? <p className="mt-4 text-sm font-medium text-red-300">{state.error}</p> : null}
      </section>

      <section className="space-y-4">
        <div className="grid gap-4 lg:grid-cols-2">
          <PreviewPanel
            title="Antes"
            imageUrl={state.loadedImage?.sourceUrl ?? null}
            width={state.loadedImage?.width}
            height={state.loadedImage?.height}
            metric={report ? `${report.partialAlphaPixels.toLocaleString("es-CO")} parciales` : undefined}
            alt="Imagen original con transparencia"
          />
          <PreviewPanel
            title="Despues"
            imageUrl={state.fixedImage?.url ?? null}
            width={state.fixedImage?.width ?? state.loadedImage?.width}
            height={state.fixedImage?.height ?? state.loadedImage?.height}
            metric={
              state.fixedImage
                ? `${state.fixedImage.report.partialAlphaPixels.toLocaleString("es-CO")} parciales`
                : undefined
            }
            alt="Imagen con alpha corregido"
            isLoading={state.isFixing}
          />
        </div>

        <div className="flex flex-col gap-3 rounded-lg border border-white/10 bg-zinc-950/80 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-sm font-semibold text-zinc-200">Salida PNG</p>
              {isPrintReady ? (
                <span className="rounded-md border border-emerald-300/25 bg-emerald-300/10 px-2 py-1 text-xs font-semibold text-emerald-200">
                  Listo para imprimir
                </span>
              ) : null}
            </div>
            <p className="mt-1 text-sm text-zinc-500">
              {isPrintReady
                ? "Archivo listo para impresion DTF."
                : state.fixedImage
                ? "Alpha parcial convertido a 0 o 255."
                : "Corrige la imagen para habilitar la descarga."}
            </p>
          </div>
          <DownloadButton href={downloadUrl} fileName={downloadFileName} accent="sky" />
        </div>
      </section>
    </div>
  );
}

type MetricCardProps = {
  label: string;
  value: string;
  detail: string;
};

function MetricCard({ label, value, detail }: MetricCardProps) {
  return (
    <section className="rounded-lg border border-white/10 bg-white/[0.04] p-4">
      <p className="text-xs font-medium uppercase tracking-[0.18em] text-zinc-500">{label}</p>
      <p className="mt-2 text-2xl font-semibold text-zinc-50">{value}</p>
      <p className="mt-1 text-sm text-zinc-400">{detail}</p>
    </section>
  );
}

function PrintReadyCard() {
  return (
    <section className="mt-6 rounded-lg border border-emerald-300/25 bg-emerald-300/10 p-4">
      <p className="text-sm font-semibold text-emerald-100">✓ Archivo listo para impresion DTF</p>
      <ul className="mt-3 grid gap-2 text-sm text-emerald-50/85 sm:grid-cols-2">
        <li>Sin semitransparencias</li>
        <li>Resolucion correcta</li>
        <li>PNG valido</li>
        <li>Sin correcciones necesarias</li>
      </ul>
    </section>
  );
}

type PreviewPanelProps = {
  title: string;
  imageUrl: string | null;
  width?: number;
  height?: number;
  metric?: string;
  alt: string;
  isLoading?: boolean;
};

function PreviewPanel({ title, imageUrl, width, height, metric, alt, isLoading }: PreviewPanelProps) {
  return (
    <figure className="overflow-hidden rounded-lg border border-white/10 bg-zinc-950 shadow-2xl shadow-black/30">
      <figcaption className="flex items-center justify-between border-b border-white/10 bg-white/[0.03] px-4 py-3">
        <div>
          <h2 className="text-sm font-semibold uppercase tracking-[0.18em] text-zinc-400">{title}</h2>
          <p className="mt-1 text-sm text-zinc-500">
            {width && height ? `${width} x ${height}px` : "Pendiente"}
          </p>
        </div>
        {metric ? (
          <span className="rounded-md border border-amber-300/25 bg-amber-300/10 px-2.5 py-1 text-sm font-semibold text-amber-200">
            {metric}
          </span>
        ) : null}
      </figcaption>
      <div className="relative flex min-h-[360px] items-center justify-center bg-[linear-gradient(45deg,rgba(255,255,255,0.05)_25%,transparent_25%),linear-gradient(-45deg,rgba(255,255,255,0.05)_25%,transparent_25%),linear-gradient(45deg,transparent_75%,rgba(255,255,255,0.05)_75%),linear-gradient(-45deg,transparent_75%,rgba(255,255,255,0.05)_75%)] bg-[length:28px_28px] bg-[position:0_0,0_14px,14px_-14px,-14px_0] p-4">
        {isLoading ? (
          <div className="absolute inset-0 z-10 flex items-center justify-center bg-black/60 backdrop-blur-sm">
            <div className="h-10 w-10 animate-spin rounded-full border-2 border-amber-200/25 border-t-amber-200" />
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
            <p className="mt-2 text-sm text-zinc-500">La imagen aparecera aqui al cargar el archivo.</p>
          </div>
        )}
      </div>
    </figure>
  );
}

async function loadImageData(file: File): Promise<LoadedImage> {
  if (file.type !== "image/png" && file.type !== "image/webp") {
    throw new Error("Formato no compatible. Usa PNG o WEBP con canal alpha.");
  }

  const bitmap = await createImageBitmap(file);
  const canvas = document.createElement("canvas");
  canvas.width = bitmap.width;
  canvas.height = bitmap.height;

  const context = canvas.getContext("2d", { willReadFrequently: true });

  if (!context) {
    bitmap.close();
    throw new Error("No se pudo preparar el canvas.");
  }

  context.clearRect(0, 0, canvas.width, canvas.height);
  context.drawImage(bitmap, 0, 0);
  bitmap.close();

  const imageData = context.getImageData(0, 0, canvas.width, canvas.height);

  return {
    file,
    width: canvas.width,
    height: canvas.height,
    sourceUrl: URL.createObjectURL(file),
    imageData,
    report: detectPartialTransparency(imageData),
  };
}

async function imageDataToPngBlob(imageData: ImageData): Promise<Blob> {
  const canvas = document.createElement("canvas");
  canvas.width = imageData.width;
  canvas.height = imageData.height;

  const context = canvas.getContext("2d");

  if (!context) {
    throw new Error("No se pudo generar la salida PNG.");
  }

  context.putImageData(imageData, 0, 0);

  const blob = await new Promise<Blob | null>((resolve) => {
    canvas.toBlob(resolve, "image/png", 1);
  });

  if (!blob) {
    throw new Error("No se pudo exportar el PNG corregido.");
  }

  return blob;
}

function buildFixedFileName(fileName: string): string {
  const cleanName = fileName.replace(/\.[^/.]+$/, "").replace(/[^a-zA-Z0-9-_]+/g, "-");
  return `${cleanName || "dtf-art"}-alpha-fixed.png`;
}

function buildReadyFileName(fileName: string): string {
  const cleanName = fileName.replace(/\.[^/.]+$/, "").replace(/[^a-zA-Z0-9-_]+/g, "-");
  return `${cleanName || "dtf-art"}-ready-dtf.png`;
}
