import Image from "next/image";
import type { ImageInfo } from "@/lib/image-info";

type ImagePreviewProps = {
  imageUrl: string | null;
  imageInfo: ImageInfo | null;
};

export function ImagePreview({ imageUrl, imageInfo }: ImagePreviewProps) {
  if (!imageUrl || !imageInfo) {
    return (
      <div className="flex min-h-[360px] items-center justify-center rounded-lg border border-dashed border-white/10 bg-zinc-950/70 p-8 text-center">
        <div>
          <p className="text-sm font-medium text-zinc-300">Sin imagen cargada</p>
          <p className="mt-2 text-sm text-zinc-500">La vista previa aparecerá aquí al seleccionar un archivo.</p>
        </div>
      </div>
    );
  }

  return (
    <figure className="overflow-hidden rounded-lg border border-white/10 bg-zinc-950 shadow-2xl shadow-black/30">
      <div className="flex min-h-[360px] items-center justify-center bg-[linear-gradient(45deg,rgba(255,255,255,0.04)_25%,transparent_25%),linear-gradient(-45deg,rgba(255,255,255,0.04)_25%,transparent_25%),linear-gradient(45deg,transparent_75%,rgba(255,255,255,0.04)_75%),linear-gradient(-45deg,transparent_75%,rgba(255,255,255,0.04)_75%)] bg-[length:28px_28px] bg-[position:0_0,0_14px,14px_-14px,-14px_0] p-4">
        <Image
          src={imageUrl}
          alt={`Vista previa de ${imageInfo.name}`}
          width={imageInfo.width}
          height={imageInfo.height}
          unoptimized
          className="max-h-[560px] w-auto max-w-full object-contain"
        />
      </div>
      <figcaption className="flex flex-col gap-1 border-t border-white/10 bg-white/[0.03] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <span className="truncate text-sm font-medium text-zinc-200">{imageInfo.name}</span>
        <span className="text-sm text-zinc-500">
          {imageInfo.width} x {imageInfo.height}px
        </span>
      </figcaption>
    </figure>
  );
}
