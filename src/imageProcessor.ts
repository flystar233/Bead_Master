import { getNearestBeadColor } from './beadColors';
import type { BeadColor } from './beadColors';

export interface ProcessedImage {
  pixels: BeadColor[][];
  width: number;
  height: number;
  stats: Map<string, number>;
}

export const processImage = (
  imageUrl: string,
  targetWidth: number,
  targetHeight: number,
  ditherStrength: number = 0.5,
  colorCount: number = 291 // Added colorCount parameter
): Promise<ProcessedImage> => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");
      if (!ctx) return reject("Could not get canvas context");

      canvas.width = targetWidth;
      canvas.height = targetHeight;

      ctx.drawImage(img, 0, 0, targetWidth, targetHeight);
      const imageData = ctx.getImageData(0, 0, targetWidth, targetHeight);
      const data = imageData.data;

      const pixels: BeadColor[][] = [];
      const stats = new Map<string, number>();

      const errorBuffer = new Float32Array(targetWidth * targetHeight * 3);
      for (let i = 0; i < targetWidth * targetHeight; i++) {
        errorBuffer[i * 3] = data[i * 4];
        errorBuffer[i * 3 + 1] = data[i * 4 + 1];
        errorBuffer[i * 3 + 2] = data[i * 4 + 2];
      }

      for (let y = 0; y < targetHeight; y++) {
        const row: BeadColor[] = [];
        for (let x = 0; x < targetWidth; x++) {
          const idx = (y * targetWidth + x) * 3;
          
          const r = Math.max(0, Math.min(255, errorBuffer[idx]));
          const g = Math.max(0, Math.min(255, errorBuffer[idx + 1]));
          const b = Math.max(0, Math.min(255, errorBuffer[idx + 2]));

          const nearest = getNearestBeadColor(r, g, b, colorCount); // Pass colorCount
          row.push(nearest);

          stats.set(nearest.code, (stats.get(nearest.code) || 0) + 1);

          if (ditherStrength > 0) {
            const errR = (r - nearest.rgb[0]) * ditherStrength;
            const errG = (g - nearest.rgb[1]) * ditherStrength;
            const errB = (b - nearest.rgb[2]) * ditherStrength;

            distributeError(errorBuffer, x + 1, y, targetWidth, targetHeight, errR, errG, errB, 7 / 16);
            distributeError(errorBuffer, x - 1, y + 1, targetWidth, targetHeight, errR, errG, errB, 3 / 16);
            distributeError(errorBuffer, x, y + 1, targetWidth, targetHeight, errR, errG, errB, 5 / 16);
            distributeError(errorBuffer, x + 1, y + 1, targetWidth, targetHeight, errR, errG, errB, 1 / 16);
          }
        }
        pixels.push(row);
      }

      resolve({ pixels, width: targetWidth, height: targetHeight, stats });
    };
    img.onerror = (err) => {
      console.error("Image loading error:", err);
      reject("Image loading failed");
    };
    img.src = imageUrl;
  });
};

const distributeError = (
  buffer: Float32Array,
  x: number,
  y: number,
  width: number,
  height: number,
  errR: number,
  errG: number,
  errB: number,
  factor: number
) => {
  if (x >= 0 && x < width && y >= 0 && y < height) {
    const idx = (y * width + x) * 3;
    buffer[idx] += errR * factor;
    buffer[idx + 1] += errG * factor;
    buffer[idx + 2] += errB * factor;
  }
};
