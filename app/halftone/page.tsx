"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { DownloadButton } from "@/components/DownloadButton";
import { canvasToPngBlob, renderHalftone } from "@/lib/halftone";

const acceptedExtensions = ".png,.jpg,.jpeg,.webp";

type LoadedImage = {
  file: File;
  bitmap: ImageBitmap;
  previewUrl: string;
  width: number;
  height: number;
};

type HalftoneOutput = {
  url: string;
  fileName: string;
  width: number;
  height: number;
};

export default function HalftonePage() {
  const inputRef = useRef<HTMLInputElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [pointSize, setPointSize] = useState(10);
  const [angle, setAngle] = useState(45);
  const [loadedImage, setLoadedImage] = useState<LoadedImage | null>(null);
  const [output, setOutput] = useState<HalftoneOutput | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isReading, setIsReading] = useState(false);

  const clearOutput = useCallback((currentOutput: HalftoneOutput | null) => {
    if (currentOutput?.url) {
      URL.revokeObjectURL(currentOutput.url);
    }
  }, []);

  const clearLoadedImage = useCallback((currentImage: LoadedImage | null) => {
    if (currentImage?.previewUrl) {
      URL.revokeObjectURL(currentImage.previewUrl);
    }
    currentImage?.bitmap.close();
  }, []);

  const handleFile = useCallback(
    async (file: File | undefined) => {
      if (!file) {
        return;
      }

      setError(null);
      setIsReading(true);
      setLoadedImage((current) => {
        clearLoadedImage(current);
        return null;
      });
      setOutput((current) => {
        clearOutput(current);
        return null;
      });

      try {
        if (!file.type.startsWith("image/")) {
          throw new Error("Formato no compatible. Usa PNG, JPG o WEBP.");
        }

        const bitmap = await createImageBitmap(file);

        setLoadedImage({
          file,
          bitmap,
          previewUrl: URL.createObjectURL(file),
          width: bitmap.width,
          height: bitmap.height,
        });
      } catch (loadError) {
        setError(loadError instanceof Error ? loadError.message : "No se pudo cargar la imagen.");
      } finally {
        setIsReading(false);
      }
    },
    [clearLoadedImage, clearOutput],
  );

  useEffect(() => {
    if (!loadedImage || !canvasRef.current) {
      return;
    }

    let cancelled = false;

    async function generatePreview() {
      try {
        if (!loadedImage || !canvasRef.current) {
          return;
        }

        renderHalftone(loadedImage.bitmap, canvasRef.current, { pointSize, angle });
        const blob = await canvasToPngBlob(canvasRef.current);

        if (cancelled) {
          return;
        }

        setOutput((current) => {
          clearOutput(current);
          return {
            url: URL.createObjectURL(blob),
            fileName: buildHalftoneFileName(loadedImage.file.name, pointSize, angle),
            width: canvasRef.current?.width ?? loadedImage.width,
            height: canvasRef.current?.height ?? loadedImage.height,
          };
        });
        setError(null);
      } catch (generationError) {
        if (!cancelled) {
          setError(generationError instanceof Error ? generationError.message : "No se pudo generar el semitono.");
        }
      }
    }

    void generatePreview();

    return () => {
      cancelled = true;
    };
  }, [angle, clearOutput, loadedImage, pointSize]);

  useEffect(() => {
    return () => {
      clearLoadedImage(loadedImage);
    };
  }, [clearLoadedImage, loadedImage]);

  useEffect(() => {
    return () => {
      clearOutput(output);
    };
  }, [clearOutput, output]);

  return (
    <main className="min-h-screen bg-[#08090c] text-zinc-100">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-5 py-8 sm:px-8 lg:px-10">
        <header className="flex flex-col gap-5 border-b border-white/10 pb-8 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.22em] text-cyan-300">
              DTF AI Studio
            </p>
            <h1 className="mt-4 max-w-3xl text-4xl font-semibold tracking-tight text-white sm:text-5xl">
              Halftone
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-7 text-zinc-400">
              Genera semitonos locales con canvas, ajustando punto y angulo en tiempo real.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2 rounded-lg border border-white/10 bg-white/[0.03] p-2 text-center">
            <div className="px-3 py-2">
              <p className="text-lg font-semibold text-white">PNG</p>
              <p className="text-xs text-zinc-500">Salida</p>
            </div>
            <div className="px-3 py-2">
              <p className="text-lg font-semibold text-white">{pointSize}px</p>
              <p className="text-xs text-zinc-500">Punto</p>
            </div>
            <div className="px-3 py-2">
                  <p className="text-lg font-semibold text-white">{angle} deg</p>
                  <p className="text-xs text-zinc-500">Angulo</p>
            </div>
          </div>
        </header>

        <div className="grid gap-6 xl:grid-cols-[minmax(360px,0.82fr)_minmax(0,1.3fr)]">
          <section className="rounded-lg border border-white/10 bg-zinc-950/80 p-5 shadow-2xl shadow-black/30">
            <div
              className={`flex min-h-[280px] cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed p-8 text-center transition ${
                isDragging
                  ? "border-cyan-300 bg-cyan-400/10"
                  : "border-white/15 bg-white/[0.03] hover:border-cyan-300/70 hover:bg-white/[0.05]"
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
              <div className="flex h-14 w-14 items-center justify-center rounded-lg border border-cyan-300/30 bg-cyan-300/10 text-2xl font-semibold text-cyan-200">
                +
              </div>
              <h2 className="mt-6 text-xl font-semibold text-zinc-50">Carga una imagen</h2>
              <p className="mt-3 max-w-sm text-sm leading-6 text-zinc-400">
                Arrastra o selecciona PNG, JPG o WEBP para generar una trama de semitono.
              </p>
            </div>

            <div className="mt-6 space-y-5">
              <label className="block">
                <span className="flex items-center justify-between text-sm font-semibold text-zinc-200">
                  Tamaño del punto
                  <span className="text-zinc-500">{pointSize}px</span>
                </span>
                <input
                  type="range"
                  min="4"
                  max="32"
                  step="1"
                  value={pointSize}
                  onChange={(event) => setPointSize(Number(event.target.value))}
                  className="mt-3 w-full accent-cyan-300"
                />
              </label>

              <label className="block">
                <span className="flex items-center justify-between text-sm font-semibold text-zinc-200">
                  Angulo
                  <span className="text-zinc-500">{angle} deg</span>
                </span>
                <input
                  type="range"
                  min="0"
                  max="90"
                  step="1"
                  value={angle}
                  onChange={(event) => setAngle(Number(event.target.value))}
                  className="mt-3 w-full accent-cyan-300"
                />
              </label>
            </div>

            {isReading ? <p className="mt-4 text-sm text-cyan-200">Leyendo imagen...</p> : null}
            {error ? <p className="mt-4 text-sm font-medium text-red-300">{error}</p> : null}
          </section>

          <section className="space-y-4">
            <div className="grid gap-4 lg:grid-cols-2">
              <figure className="overflow-hidden rounded-lg border border-white/10 bg-zinc-950 shadow-2xl shadow-black/30">
                <figcaption className="border-b border-white/10 bg-white/[0.03] px-4 py-3">
                  <h2 className="text-sm font-semibold uppercase tracking-[0.18em] text-zinc-400">Original</h2>
                  <p className="mt-1 text-sm text-zinc-500">
                    {loadedImage ? `${loadedImage.width} x ${loadedImage.height}px` : "Pendiente"}
                  </p>
                </figcaption>
                <div className="flex min-h-[360px] items-center justify-center bg-[linear-gradient(45deg,rgba(255,255,255,0.05)_25%,transparent_25%),linear-gradient(-45deg,rgba(255,255,255,0.05)_25%,transparent_25%),linear-gradient(45deg,transparent_75%,rgba(255,255,255,0.05)_75%),linear-gradient(-45deg,transparent_75%,rgba(255,255,255,0.05)_75%)] bg-[length:28px_28px] bg-[position:0_0,0_14px,14px_-14px,-14px_0] p-4">
                  {loadedImage ? (
                    <Image
                      src={loadedImage.previewUrl}
                      alt="Imagen original"
                      width={loadedImage.width}
                      height={loadedImage.height}
                      unoptimized
                      className="max-h-[560px] w-auto max-w-full object-contain"
                    />
                  ) : (
                    <div className="px-8 text-center">
                      <p className="text-sm font-medium text-zinc-300">Sin vista previa</p>
                      <p className="mt-2 text-sm text-zinc-500">La imagen aparecera aqui al cargar.</p>
                    </div>
                  )}
                </div>
              </figure>

              <figure className="overflow-hidden rounded-lg border border-white/10 bg-zinc-950 shadow-2xl shadow-black/30">
                <figcaption className="border-b border-white/10 bg-white/[0.03] px-4 py-3">
                  <h2 className="text-sm font-semibold uppercase tracking-[0.18em] text-zinc-400">Semitono</h2>
                  <p className="mt-1 text-sm text-zinc-500">
                    {output ? `${output.width} x ${output.height}px` : "Pendiente"}
                  </p>
                </figcaption>
                <div className="flex min-h-[360px] items-center justify-center bg-[linear-gradient(45deg,rgba(255,255,255,0.05)_25%,transparent_25%),linear-gradient(-45deg,rgba(255,255,255,0.05)_25%,transparent_25%),linear-gradient(45deg,transparent_75%,rgba(255,255,255,0.05)_75%),linear-gradient(-45deg,transparent_75%,rgba(255,255,255,0.05)_75%)] bg-[length:28px_28px] bg-[position:0_0,0_14px,14px_-14px,-14px_0] p-4">
                  <canvas ref={canvasRef} className="hidden" />
                  {output ? (
                    <Image
                      src={output.url}
                      alt="Imagen con semitono"
                      width={output.width}
                      height={output.height}
                      unoptimized
                      className="max-h-[560px] w-auto max-w-full object-contain"
                    />
                  ) : (
                    <div className="px-8 text-center">
                      <p className="text-sm font-medium text-zinc-300">Sin vista previa</p>
                      <p className="mt-2 text-sm text-zinc-500">El semitono aparecera aqui.</p>
                    </div>
                  )}
                </div>
              </figure>
            </div>

            <div className="flex flex-col gap-3 rounded-lg border border-white/10 bg-zinc-950/80 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-semibold text-zinc-200">Salida PNG</p>
                <p className="mt-1 text-sm text-zinc-500">
                  {output ? "Semitono listo para descargar." : "Carga una imagen para generar el PNG."}
                </p>
              </div>
              <DownloadButton href={output?.url} fileName={output?.fileName} accent="sky" />
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}

function buildHalftoneFileName(fileName: string, pointSize: number, angle: number): string {
  const cleanName = fileName.replace(/\.[^/.]+$/, "").replace(/[^a-zA-Z0-9-_]+/g, "-");
  return `${cleanName || "dtf-art"}-halftone-${pointSize}px-${angle}deg.png`;
}
