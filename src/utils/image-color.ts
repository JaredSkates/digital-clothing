import { toByteArray } from "base64-js";
import { decode } from "jpeg-js";

export type SampleableImage = {
  width: number;
  height: number;
  data: Uint8Array;
};

// ============================ IMAGE DECODING ============================

export function decodeJpegBase64(base64: string): SampleableImage {
  const image = decode(toByteArray(base64), { useTArray: true });

  return {
    width: image.width,
    height: image.height,
    data: image.data,
  };
}

// ============================ IMAGE COLOR SAMPLING ============================

export function sampleImageColor(
  image: SampleableImage,
  x: number,
  y: number,
): string {
  if (
    !Number.isInteger(x) ||
    !Number.isInteger(y) ||
    x < 0 ||
    y < 0 ||
    x >= image.width ||
    y >= image.height
  ) {
    throw new RangeError("Sample coordinates are outside the image.");
  }

  const offset = (y * image.width + x) * 4;
  const channels = image.data.slice(offset, offset + 3);

  return `#${Array.from(channels, (channel) =>
    channel.toString(16).padStart(2, "0"),
  ).join("")}`.toUpperCase();
}

export function sampleImageColorAtPosition(
  image: SampleableImage,
  positionX: number,
  positionY: number,
  frameWidth: number,
  frameHeight: number,
): string | null {
  if (frameWidth <= 0 || frameHeight <= 0) return null;

  const scale = Math.min(frameWidth / image.width, frameHeight / image.height);
  const renderedWidth = image.width * scale;
  const renderedHeight = image.height * scale;
  const left = (frameWidth - renderedWidth) / 2;
  const top = (frameHeight - renderedHeight) / 2;

  if (
    positionX < left ||
    positionX >= left + renderedWidth ||
    positionY < top ||
    positionY >= top + renderedHeight
  ) {
    return null;
  }

  const x = Math.min(
    image.width - 1,
    Math.floor(((positionX - left) / renderedWidth) * image.width),
  );
  const y = Math.min(
    image.height - 1,
    Math.floor(((positionY - top) / renderedHeight) * image.height),
  );

  return sampleImageColor(image, x, y);
}
