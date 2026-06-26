export type TransparencyReport = {
  partialAlphaPixels: number;
  totalPixels: number;
  percentage: number;
};

export function detectPartialTransparency(imageData: ImageData): TransparencyReport {
  const { data, width, height } = imageData;
  let partialAlphaPixels = 0;

  for (let index = 3; index < data.length; index += 4) {
    const alpha = data[index];

    if (alpha > 0 && alpha < 255) {
      partialAlphaPixels += 1;
    }
  }

  const totalPixels = width * height;

  return {
    partialAlphaPixels,
    totalPixels,
    percentage: totalPixels > 0 ? (partialAlphaPixels / totalPixels) * 100 : 0,
  };
}

export function formatTransparencyPercentage(percentage: number): string {
  return `${percentage.toLocaleString("es-CO", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}%`;
}
