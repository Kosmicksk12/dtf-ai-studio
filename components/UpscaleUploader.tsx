"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { UpscaleResult, type UpscaleOutput, type UpscaleScale } from "@/components/UpscaleResult";
import { ACCEPTED_IMAGE_TYPES, getImageInfo, type ImageInfo } from "@/lib/image-info";

const acceptedExtensions = ".png,.jpg,.jpeg,.webp";

type UpscaleProvider = "browser-canvas" | "real-esrgan" | "replicate";

type UpscaleJob = {
  file: File;
  scale: UpscaleScale;
  provider: UpscaleProvider;
};

type UpscaleState = {
  sourceInfo: ImageInfo | null;
  sourceUrl: string | null;
  output: UpscaleOutput | null;
  error: string | null;
  isReading: boolean;
  isUpscaling: boolean;
};

export function UpscaleUploader() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [scale, setScale] = useState<UpscaleScale>(2);
  const [isDragging, setIsDragging] = useState(false);
  const [state, setState] = useState<UpscaleState>({
    sourceInfo: null,
    sourceUrl: null,
    output: null,
    error: null,
    isReading: false,
    isUpscaling: false,
  });

  const clearOutputUrl = useCallback((output: UpscaleOutput | null) => {
    if (output?.url) {
      URL.revokeObjectURL(output.url);
    }
  }, []);

  const handleFile = useCallback(
    async (nextFile: File | undefined) => {
      if (!nextFile) {
        return;
      }

      setState((current) => {
        if (current.sourceUrl) {
          URL.revokeObjectURL(current.sourceUrl);
        }
        clearOutputUrl(current.output);

        return {
          sourceInfo: null,
          sourceUrl: null,
          output: null,
          error: null,
          isReading: true,
          isUpscaling: false,
        };
      });

      try {
        const sourceInfo = await getImageInfo(nextFile);
        setFile(nextFile);
        setState({
          sourceInfo,
          sourceUrl: URL.createObjectURL(nextFile),
          output: null,
          error: null,
          isReading: false,
          isUpscaling: false,
        });
      } catch (error) {
        setFile(null);
        setState({
          sourceInfo: null,
          sourceUrl: null,
          output: null,
          error: error instanceof Error ? error.message : "No se pudo leer la imagen.",
          isReading: false,
          isUpscaling: false,
        });
      }
    },
    [clearOutputUrl],
  );

  const runUpscale = useCallback(async () => {
    if (!file) {
      setState((current) => ({ ...current, error: "Carga una imagen antes de procesar." }));
      return;
    }

    setState((current) => {
      clearOutputUrl(current.output);
      return { ...current, output: null, error: null, isUpscaling: true };
    });

    try {
      const output = await upscaleImage({
        file,
        scale,
        provider: "browser-canvas",
      });

      setState((current) => ({
        ...current,
        output,
        error: null,
        isUpscaling: false,
      }));
    } catch (error) {
      setState((current) => ({
        ...current,
        output: null,
        error: error instanceof Error ? error.message : "No se pudo escalar la imagen.",
        isUpscaling: false,
      }));
    }
  }, [clearOutputUrl, file, scale]);

  useEffect(() => {
    return () => {
      if (state.sourceUrl) {
        URL.revokeObjectURL(state.sourceUrl);
      }
    };
  }, [state.sourceUrl]);

  useEffect(() => {
    return () => {
      clearOutputUrl(state.output);
    };
  }, [clearOutputUrl, state.output]);

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(360px,0.82fr)_minmax(0,1.3fr)]">
      <section className="rounded-lg border border-white/10 bg-zinc-950/80 p-5 shadow-2xl shadow-black/30">
        <div
          className={`flex min-h-[280px] cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed p-8 text-center transition ${
            isDragging
              ? "border-sky-300 bg-sky-400/10"
              : "border-white/15 bg-white/[0.03] hover:border-sky-300/70 hover:bg-white/[0.05]"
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
          <div className="flex h-14 w-14 items-center justify-center rounded-lg border border-sky-300/30 bg-sky-300/10 text-2xl font-semibold text-sky-200">
            +
          </div>
          <h2 className="mt-6 text-xl font-semibold text-zinc-50">Sube una imagen</h2>
          <p className="mt-3 max-w-sm text-sm leading-6 text-zinc-400">
            Arrastra o selecciona un PNG, JPG o WEBP para preparar una version de mayor resolucion
            orientada a impresion DTF.
          </p>
          <p className="mt-5 rounded-md border border-white/10 bg-black/30 px-3 py-2 text-xs font-medium uppercase tracking-[0.16em] text-zinc-500">
            {ACCEPTED_IMAGE_TYPES.map((type) => type.replace("image/", "")).join(" / ")}
          </p>
        </div>

        <div className="mt-6">
          <p className="text-sm font-semibold text-zinc-200">Escala</p>
          <div className="mt-3 grid grid-cols-2 gap-2 rounded-lg border border-white/10 bg-white/[0.03] p-1">
            {[2, 4].map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => setScale(value as UpscaleScale)}
                className={`h-11 rounded-md text-sm font-semibold transition ${
                  scale === value
                    ? "bg-sky-300 text-zinc-950"
                    : "text-zinc-400 hover:bg-white/[0.06] hover:text-zinc-100"
                }`}
              >
                {value}X
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={() => void runUpscale()}
          disabled={!file || state.isReading || state.isUpscaling}
          className="mt-6 flex h-12 w-full items-center justify-center rounded-lg bg-sky-300 px-4 text-sm font-semibold text-zinc-950 transition hover:bg-sky-200 disabled:cursor-not-allowed disabled:bg-zinc-800 disabled:text-zinc-500"
        >
          {state.isUpscaling ? "Procesando..." : `Mejorar imagen ${scale}X`}
        </button>

        {state.isReading ? <p className="mt-4 text-sm text-sky-200">Leyendo imagen...</p> : null}
        {state.error ? <p className="mt-4 text-sm font-medium text-red-300">{state.error}</p> : null}

        <div className="mt-6 rounded-lg border border-white/10 bg-white/[0.03] p-4">
          <p className="text-sm font-semibold text-zinc-200">Motor preparado</p>
          <p className="mt-2 text-sm leading-6 text-zinc-500">
            El flujo usa un proveedor local por canvas. La interfaz `UpscaleJob` deja listo el cambio a
            Real-ESRGAN o Replicate sin rearmar la UI.
          </p>
        </div>
      </section>

      <UpscaleResult
        sourceUrl={state.sourceUrl}
        sourceInfo={state.sourceInfo}
        output={state.output}
        isLoading={state.isUpscaling}
      />
    </div>
  );
}

async function upscaleImage(job: UpscaleJob): Promise<UpscaleOutput> {
  if (job.provider !== "browser-canvas") {
    throw new Error("Proveedor de upscaling pendiente de integrar.");
  }

  const bitmap = await createImageBitmap(job.file);
  const canvas = document.createElement("canvas");
  canvas.width = bitmap.width * job.scale;
  canvas.height = bitmap.height * job.scale;

  const context = canvas.getContext("2d");

  if (!context) {
    bitmap.close();
    throw new Error("No se pudo preparar el canvas de escalado.");
  }

  context.imageSmoothingEnabled = true;
  context.imageSmoothingQuality = "high";
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();

  const blob = await new Promise<Blob | null>((resolve) => {
    canvas.toBlob(resolve, "image/png", 1);
  });

  if (!blob) {
    throw new Error("No se pudo generar la imagen escalada.");
  }

  return {
    url: URL.createObjectURL(blob),
    width: canvas.width,
    height: canvas.height,
    size: blob.size,
    scale: job.scale,
    fileName: buildUpscaleFileName(job.file.name, job.scale),
  };
}

function buildUpscaleFileName(fileName: string, scale: UpscaleScale): string {
  const cleanName = fileName.replace(/\.[^/.]+$/, "").replace(/[^a-zA-Z0-9-_]+/g, "-");
  return `${cleanName || "dtf-art"}-${scale}x.png`;
}
