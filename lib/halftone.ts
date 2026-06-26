export type HalftoneOptions = {
  pointSize: number;
  angle: number;
};

export function renderHalftone(
  source: ImageBitmap,
  target: HTMLCanvasElement,
  { pointSize, angle }: HalftoneOptions,
) {
  const width = source.width;
  const height = source.height;
  target.width = width;
  target.height = height;

  const sampleCanvas = document.createElement("canvas");
  sampleCanvas.width = width;
  sampleCanvas.height = height;

  const sampleContext = sampleCanvas.getContext("2d", { willReadFrequently: true });
  const targetContext = target.getContext("2d");

  if (!sampleContext || !targetContext) {
    throw new Error("No se pudo preparar el canvas de semitono.");
  }

  sampleContext.clearRect(0, 0, width, height);
  sampleContext.drawImage(source, 0, 0);

  const sourceData = sampleContext.getImageData(0, 0, width, height).data;
  const radians = (angle * Math.PI) / 180;
  const cos = Math.cos(radians);
  const sin = Math.sin(radians);
  const centerX = width / 2;
  const centerY = height / 2;
  const step = Math.max(2, pointSize);
  const maxRadius = step * 0.55;
  const diagonal = Math.ceil(Math.hypot(width, height));

  targetContext.clearRect(0, 0, width, height);
  targetContext.fillStyle = "#000000";

  for (let gridY = -diagonal; gridY <= diagonal; gridY += step) {
    for (let gridX = -diagonal; gridX <= diagonal; gridX += step) {
      const x = centerX + gridX * cos - gridY * sin;
      const y = centerY + gridX * sin + gridY * cos;
      const sampleX = Math.round(x);
      const sampleY = Math.round(y);

      if (sampleX < 0 || sampleX >= width || sampleY < 0 || sampleY >= height) {
        continue;
      }

      const index = (sampleY * width + sampleX) * 4;
      const red = sourceData[index];
      const green = sourceData[index + 1];
      const blue = sourceData[index + 2];
      const alpha = sourceData[index + 3] / 255;
      const luminance = (0.2126 * red + 0.7152 * green + 0.0722 * blue) / 255;
      const radius = (1 - luminance) * maxRadius * alpha;

      if (radius < 0.25) {
        continue;
      }

      targetContext.beginPath();
      targetContext.arc(x, y, radius, 0, Math.PI * 2);
      targetContext.fill();
    }
  }
}

export async function canvasToPngBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  const blob = await new Promise<Blob | null>((resolve) => {
    canvas.toBlob(resolve, "image/png", 1);
  });

  if (!blob) {
    throw new Error("No se pudo exportar el PNG de semitono.");
  }

  return blob;
}
