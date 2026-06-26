export type TransparencyFixOptions = {
  threshold?: number;
};

export function fixPartialTransparency(
  imageData: ImageData,
  { threshold = 128 }: TransparencyFixOptions = {},
): ImageData {
  const fixedImageData = new ImageData(
    new Uint8ClampedArray(imageData.data),
    imageData.width,
    imageData.height,
    { colorSpace: imageData.colorSpace },
  );
  const { data } = fixedImageData;

  for (let index = 3; index < data.length; index += 4) {
    const alpha = data[index];

    if (alpha > 0 && alpha < 255) {
      data[index] = alpha < threshold ? 0 : 255;
    }
  }

  return fixedImageData;
}
