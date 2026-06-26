"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnalysisCard } from "@/components/AnalysisCard";
import { ImagePreview } from "@/components/ImagePreview";
import {
  ACCEPTED_IMAGE_TYPES,
  formatBytes,
  formatMegapixels,
  getImageInfo,
  type ImageInfo,
} from "@/lib/image-info";

const acceptedExtensions = ".png,.jpg,.jpeg,.webp";

type UploadState = {
  imageInfo: ImageInfo | null;
  previewUrl: string | null;
  error: string | null;
  isReading: boolean;
};

export function UploadZone() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [state, setState] = useState<UploadState>({
    imageInfo: null,
    previewUrl: null,
    error: null,
    isReading: false,
  });

  const analysisItems = useMemo(() => {
    if (!state.imageInfo) {
      return [];
    }

    return [
      { label: "Ancho", value: `${state.imageInfo.width}px`, detail: "Resolucion horizontal" },
      { label: "Alto", value: `${state.imageInfo.height}px`, detail: "Resolucion vertical" },
      { label: "Peso", value: formatBytes(state.imageInfo.size), detail: "Tamano del archivo" },
      { label: "Formato", value: state.imageInfo.format, detail: "Tipo de imagen" },
      { label: "Megapixeles", value: formatMegapixels(state.imageInfo.megapixels), detail: "Area total" },
    ];
  }, [state.imageInfo]);

  const handleFile = useCallback(async (file: File | undefined) => {
    if (!file) {
      return;
    }

    setState((current) => {
      if (current.previewUrl) {
        URL.revokeObjectURL(current.previewUrl);
      }

      return {
        imageInfo: null,
        previewUrl: null,
        error: null,
        isReading: true,
      };
    });

    try {
      const imageInfo = await getImageInfo(file);
      const previewUrl = URL.createObjectURL(file);

      setState({
        imageInfo,
        previewUrl,
        error: null,
        isReading: false,
      });
    } catch (error) {
      setState({
        imageInfo: null,
        previewUrl: null,
        error: error instanceof Error ? error.message : "No se pudo analizar la imagen.",
        isReading: false,
      });
    }
  }, []);

  useEffect(() => {
    return () => {
      if (state.previewUrl) {
        URL.revokeObjectURL(state.previewUrl);
      }
    };
  }, [state.previewUrl]);

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(360px,0.9fr)_minmax(0,1.25fr)]">
      <section className="rounded-lg border border-white/10 bg-zinc-950/80 p-5 shadow-2xl shadow-black/30">
        <div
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
          className={`flex min-h-[300px] cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed p-8 text-center transition ${
            isDragging
              ? "border-emerald-300 bg-emerald-400/10"
              : "border-white/15 bg-white/[0.03] hover:border-emerald-300/70 hover:bg-white/[0.05]"
          }`}
          role="button"
          tabIndex={0}
          onClick={() => inputRef.current?.click()}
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
          <div className="flex h-14 w-14 items-center justify-center rounded-lg border border-emerald-300/30 bg-emerald-300/10 text-2xl text-emerald-200">
            +
          </div>
          <h2 className="mt-6 text-xl font-semibold text-zinc-50">Sube una imagen DTF</h2>
          <p className="mt-3 max-w-sm text-sm leading-6 text-zinc-400">
            Arrastra un archivo o haz clic para seleccionar una imagen PNG, JPG o WEBP procesada
            localmente en tu navegador.
          </p>
          <p className="mt-5 rounded-md border border-white/10 bg-black/30 px-3 py-2 text-xs font-medium uppercase tracking-[0.16em] text-zinc-500">
            {ACCEPTED_IMAGE_TYPES.map((type) => type.replace("image/", "")).join(" / ")}
          </p>
        </div>

        {state.isReading ? <p className="mt-4 text-sm text-emerald-200">Analizando imagen...</p> : null}
        {state.error ? <p className="mt-4 text-sm font-medium text-red-300">{state.error}</p> : null}

        <div className="mt-6 rounded-lg border border-white/10 bg-white/[0.03] p-4">
          <p className="text-sm font-semibold text-zinc-200">Estado del preflight</p>
          <p className="mt-2 text-sm leading-6 text-zinc-500">
            {state.imageInfo
              ? "Imagen lista para incorporar reglas de produccion DTF."
              : "Carga una imagen para iniciar la inspeccion local."}
          </p>
        </div>
      </section>

      <section className="space-y-6">
        <ImagePreview imageUrl={state.previewUrl} imageInfo={state.imageInfo} />

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {analysisItems.length > 0 ? (
            analysisItems.map((item) => (
              <AnalysisCard key={item.label} label={item.label} value={item.value} detail={item.detail} />
            ))
          ) : (
            <>
              <AnalysisCard label="Ancho" value="--" detail="Pendiente" />
              <AnalysisCard label="Alto" value="--" detail="Pendiente" />
              <AnalysisCard label="Peso" value="--" detail="Pendiente" />
              <AnalysisCard label="Formato" value="--" detail="Pendiente" />
              <AnalysisCard label="Megapixeles" value="--" detail="Pendiente" />
            </>
          )}
        </div>
      </section>
    </div>
  );
}
