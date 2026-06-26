export const ACCEPTED_IMAGE_TYPES = ["image/png", "image/jpeg", "image/webp"] as const;

export type AcceptedImageType = (typeof ACCEPTED_IMAGE_TYPES)[number];

export type ImageInfo = {
  name: string;
  width: number;
  height: number;
  size: number;
  format: "PNG" | "JPG" | "WEBP";
  megapixels: number;
};

const formatByMimeType: Record<AcceptedImageType, ImageInfo["format"]> = {
  "image/png": "PNG",
  "image/jpeg": "JPG",
  "image/webp": "WEBP",
};

export function isAcceptedImage(file: File): file is File & { type: AcceptedImageType } {
  return ACCEPTED_IMAGE_TYPES.includes(file.type as AcceptedImageType);
}

export function formatBytes(bytes: number): string {
  if (bytes === 0) {
    return "0 B";
  }

  const units = ["B", "KB", "MB", "GB"];
  const sizeIndex = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  const value = bytes / 1024 ** sizeIndex;

  return `${value.toLocaleString("es-CO", {
    maximumFractionDigits: value >= 10 || sizeIndex === 0 ? 0 : 1,
  })} ${units[sizeIndex]}`;
}

export function formatMegapixels(megapixels: number): string {
  return `${megapixels.toLocaleString("es-CO", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })} MP`;
}

export async function getImageInfo(file: File): Promise<ImageInfo> {
  if (!isAcceptedImage(file)) {
    throw new Error("Formato no compatible. Usa PNG, JPG o WEBP.");
  }

  const dimensions = await readImageDimensions(file);

  return {
    name: file.name,
    width: dimensions.width,
    height: dimensions.height,
    size: file.size,
    format: formatByMimeType[file.type],
    megapixels: (dimensions.width * dimensions.height) / 1_000_000,
  };
}

async function readImageDimensions(file: File): Promise<{ width: number; height: number }> {
  if ("createImageBitmap" in window) {
    const bitmap = await createImageBitmap(file);
    const dimensions = { width: bitmap.width, height: bitmap.height };
    bitmap.close();
    return dimensions;
  }

  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const image = new Image();

    image.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve({ width: image.naturalWidth, height: image.naturalHeight });
    };

    image.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("No se pudo leer la imagen."));
    };

    image.src = objectUrl;
  });
}
