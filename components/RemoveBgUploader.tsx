"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { removeBackground } from "@imgly/background-removal";
import {
  RemoveBgResult,
  type RemoveBgEngine,
  type RemoveBgOutput,
} from "@/components/RemoveBgResult";
import { ACCEPTED_IMAGE_TYPES, getImageInfo, type ImageInfo } from "@/lib/image-info";

const acceptedExtensions = ".png,.jpg,.jpeg,.webp";
const removeBgAssetPath = "/remove-bg-assets/package/dist/";

type RemoveBgState = {
  sourceInfo: ImageInfo | null;
  sourceUrl: string | null;
  output: RemoveBgOutput | null;
  error: string | null;
  status: "idle" | "processing" | "success" | "error";
  isReading: boolean;
  isRemoving: boolean;
};

export function RemoveBgUploader() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [state, setState] = useState<RemoveBgState>({
    sourceInfo: null,
    sourceUrl: null,
    output: null,
    error: null,
    status: "idle",
    isReading: false,
    isRemoving: false,
  });

  const clearOutputUrl = useCallback((output: RemoveBgOutput | null) => {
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
          status: "idle",
          isReading: true,
          isRemoving: false,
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
          status: "idle",
          isReading: false,
          isRemoving: false,
        });
      } catch (error) {
        setFile(null);
        setState({
          sourceInfo: null,
          sourceUrl: null,
          output: null,
          error: error instanceof Error ? error.message : "No se pudo leer la imagen.",
          status: "error",
          isReading: false,
          isRemoving: false,
        });
      }
    },
    [clearOutputUrl],
  );

  const runRemoveBackground = useCallback(async () => {
    if (!file) {
      setState((current) => ({ ...current, error: "Carga una imagen antes de eliminar el fondo." }));
      return;
    }

    setState((current) => {
      clearOutputUrl(current.output);
      return { ...current, output: null, error: null, status: "processing", isRemoving: true };
    });

    try {
      const output = await requestRemoveBackground(file, state.sourceInfo);

      setState((current) => ({
        ...current,
        output,
        error: null,
        status: "success",
        isRemoving: false,
      }));
    } catch (error) {
      setState((current) => ({
        ...current,
        output: null,
        error: error instanceof Error ? error.message : "No se pudo eliminar el fondo.",
        status: "error",
        isRemoving: false,
      }));
    }
  }, [clearOutputUrl, file, state.sourceInfo]);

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
              ? "border-fuchsia-300 bg-fuchsia-400/10"
              : "border-white/15 bg-white/[0.03] hover:border-fuchsia-300/70 hover:bg-white/[0.05]"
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
          <div className="flex h-14 w-14 items-center justify-center rounded-lg border border-fuchsia-300/30 bg-fuchsia-300/10 text-2xl font-semibold text-fuchsia-200">
            +
          </div>
          <h2 className="mt-6 text-xl font-semibold text-zinc-50">Sube una imagen</h2>
          <p className="mt-3 max-w-sm text-sm leading-6 text-zinc-400">
            Arrastra o selecciona un PNG, JPG o WEBP. El recorte se procesa localmente en tu
            navegador con un modelo ONNX y se devuelve como PNG transparente.
          </p>
          <p className="mt-5 rounded-md border border-white/10 bg-black/30 px-3 py-2 text-xs font-medium uppercase tracking-[0.16em] text-zinc-500">
            {ACCEPTED_IMAGE_TYPES.map((type) => type.replace("image/", "")).join(" / ")}
          </p>
        </div>

        <button
          type="button"
          onClick={() => void runRemoveBackground()}
          disabled={!file || state.isReading || state.isRemoving}
          className="mt-6 flex h-12 w-full items-center justify-center rounded-lg bg-fuchsia-300 px-4 text-sm font-semibold text-zinc-950 transition hover:bg-fuchsia-200 disabled:cursor-not-allowed disabled:bg-zinc-800 disabled:text-zinc-500"
        >
          {state.isRemoving ? "Eliminando fondo..." : "Eliminar fondo"}
        </button>

        {state.isReading ? <p className="mt-4 text-sm text-fuchsia-200">Leyendo imagen...</p> : null}
        {state.error ? <p className="mt-4 text-sm font-medium text-red-300">{state.error}</p> : null}

        <div className="mt-6 rounded-lg border border-white/10 bg-white/[0.03] p-4">
          <p className="text-sm font-semibold text-zinc-200">Motor local</p>
          <p className="mt-2 text-sm leading-6 text-zinc-500">
            La segmentacion usa assets locales servidos desde `public/remove-bg-assets`. No requiere
            claves API ni servicios pagos.
          </p>
        </div>
      </section>

      <RemoveBgResult
        sourceUrl={state.sourceUrl}
        sourceInfo={state.sourceInfo}
        output={state.output}
        isLoading={state.isRemoving}
        status={state.status}
      />
    </div>
  );
}

async function requestRemoveBackground(
  file: File,
  sourceInfo: ImageInfo | null,
): Promise<RemoveBgOutput> {
  const blob = await removeBackground(file, {
    publicPath: removeBgAssetPath,
    model: "isnet_fp16",
    device: "cpu",
    rescale: true,
    output: {
      format: "image/png",
      quality: 1,
    },
  });
  const engine: RemoveBgEngine = "local-onnx";

  return {
    url: URL.createObjectURL(blob),
    width: sourceInfo?.width ?? 1,
    height: sourceInfo?.height ?? 1,
    size: blob.size,
    engine,
    fileName: buildOutputFileName(file.name),
  };
}

function buildOutputFileName(fileName: string): string {
  const cleanName = fileName.replace(/\.[^/.]+$/, "").replace(/[^a-zA-Z0-9-_]+/g, "-");
  return `${cleanName || "dtf-art"}-transparent.png`;
}
