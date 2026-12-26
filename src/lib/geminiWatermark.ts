/**
 * Removes the visible Gemini sparkle from the bottom-right corner of a photo.
 *
 * The mark is white blended over the picture with a fixed transparency, so the
 * original pixels can be calculated back rather than painted over. It does not
 * touch Google's invisible SynthID watermark.
 */

const SIZE = 48;
// The two marks Gemini uses: distance from the right and bottom edges, and how
// strong the sparkle is compared with the shape stored below.
const VARIANTS = [
  { margin: 32, strength: 1 },
  { margin: 96, strength: 0.6 },
];
// How closely the corner's edges match the sparkle (1 is exact). Photos without
// it score under 0.2. A weaker match, as on a busy background, only counts if
// taking the sparkle out leaves almost no trace of its shape.
const SURE_MATCH = 0.35;
const WEAK_MATCH = 0.12;
const CLEAN_RESULT = 0.04;
// A resized copy keeps the sparkle in the same place relative to its new size.
// Sizes searched, and the stricter match needed since there are more guesses.
const SCALED_SIZES = { from: 20, to: 72 };
const SCALED_MATCH = 0.6;
// Transparency of every pixel of the 48px sparkle, one byte each.
const ALPHA_BASE64 =
  "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAABwcAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACCAgCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEiAgEgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAHCAgHgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIICAgIAgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAUICAgIBgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQgICAgICAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABQgICAgICAUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABCAgICAgICAgCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAHCAgICAgICAgGAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQICAgICAgICAgIA4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQgICAgICAgICAgIB4GAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABBwgICAgICAgICAgICAcAgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAGiAgICAgICAgICAgICAgGAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAUICAgICAgICAgICAgICAgIBQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABQgICAgICAgICAgICAgICAgICAUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACGCAgICAgICAgICAgICAgICAgICAgGgQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAYcICAgICAgICAgICAgICAgICAgICAgIBwEAAAAAAAAAAAAAAAAAAAAAAAAAAAADh4gICAgICAgICAgICAgICAgICAgICAgICAgEAAAAAAAAAAAAAAAAAAAAAAAAAgYICAgICAgICAgICAgICAgICAgICAgICAgICAgIBwEAAAAAAAAAAAAAAAAAAAEFCAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgFAQAAAAAAAAAAAAACBggICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAUCAAAAAAACBIeICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIBwSCAAcICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIBwcICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIBwACBIcICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIB4SCAAAAAAACBQgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAYCAAAAAAAAAAAAAAEFCAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgFAQAAAAAAAAAAAAAAAAAAAQcICAgICAgICAgICAgICAgICAgICAgICAgICAgIBgIAAAAAAAAAAAAAAAAAAAAAAAAECAgICAgICAgICAgICAgICAgICAgICAgICAeDgAAAAAAAAAAAAAAAAAAAAAAAAAAAAQcICAgICAgICAgICAgICAgICAgICAgIBwGAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEGiAgICAgICAgICAgICAgICAgICAgGAIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABQgICAgICAgICAgICAgICAgICAUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAUICAgICAgICAgICAgICAgIBQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAGCAgICAgICAgICAgICAgGgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAhwgICAgICAgICAgICAcBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAYeICAgICAgICAgICAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAOICAgICAgICAgIBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAGCAgICAgICAgHAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACCAgICAgICAgBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABQgICAgICAUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQgICAgICAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAYICAgIBQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIICAgIAgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAHiAgHAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEiAgEgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACCAgCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABwcAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA";

const ALPHA = Uint8Array.from(atob(ALPHA_BASE64), (c) => c.charCodeAt(0));

/** Differences between neighbouring pixels, with their average taken away. */
function edges(value: (x: number, y: number) => number, size = SIZE): number[] {
  const out: number[] = [];
  for (let y = 0; y < size - 1; y++) {
    for (let x = 0; x < size - 1; x++) {
      out.push(value(x + 1, y) - value(x, y), value(x, y + 1) - value(x, y));
    }
  }
  const mean = out.reduce((sum, v) => sum + v, 0) / out.length;
  return out.map((v) => v - mean);
}

const length = (v: number[]) => Math.sqrt(v.reduce((sum, x) => sum + x * x, 0));

/** Cleans the RGBA pixels in place. Returns false if no sparkle was found. */
export function removeGeminiMark(data: Uint8ClampedArray, width: number, height: number): boolean {
  const mark = edges((x, y) => ALPHA[y * SIZE + x]);
  const markLength = length(mark);
  const match = (value: (x: number, y: number) => number) => {
    const corner = edges(value);
    return corner.reduce((sum, v, i) => sum + v * mark[i], 0) / (length(corner) * markLength || 1);
  };
  let best = { score: 0, left: 0, top: 0, strength: 0 };

  for (const { margin, strength } of VARIANTS) {
    // Allow a couple of pixels of drift around the expected position.
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        const left = width - margin - SIZE + dx;
        const top = height - margin - SIZE + dy;
        if (left < 0 || top < 0 || left + SIZE > width || top + SIZE > height) continue;
        const score = match((x, y) => {
          const i = ((top + y) * width + left + x) * 4;
          return data[i] + data[i + 1] + data[i + 2];
        });
        if (score > best.score) best = { score, left, top, strength };
      }
    }
  }
  if (best.score < WEAK_MATCH) return false;

  const alphaAt = (x: number, y: number) => (ALPHA[y * SIZE + x] / 255) * best.strength;
  const original = (x: number, y: number, c: number) => {
    const alpha = alphaAt(x, y);
    return (data[((best.top + y) * width + best.left + x) * 4 + c] - alpha * 255) / (1 - alpha);
  };
  const trace = match((x, y) => original(x, y, 0) + original(x, y, 1) + original(x, y, 2));
  if (best.score < SURE_MATCH && Math.abs(trace) > CLEAN_RESULT) return false;

  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      const i = ((best.top + y) * width + best.left + x) * 4;
      for (let c = 0; c < 3; c++) data[i + c] = original(x, y, c);
    }
  }
  return true;
}

/** The sparkle redrawn at another size, starting part of a pixel in from the corner. */
function resized(size: number, offsetX: number, offsetY: number) {
  const side = Math.ceil(size) + 2;
  const alpha = new Float32Array(side * side);
  const at = (x: number, y: number) => (x < 0 || y < 0 || x >= SIZE || y >= SIZE ? 0 : ALPHA[y * SIZE + x] / 255);
  const samples = 4;
  for (let y = 0; y < side; y++) {
    for (let x = 0; x < side; x++) {
      let sum = 0;
      for (let j = 0; j < samples; j++) {
        for (let i = 0; i < samples; i++) {
          const u = ((x + (i + 0.5) / samples - offsetX) * SIZE) / size - 0.5;
          const v = ((y + (j + 0.5) / samples - offsetY) * SIZE) / size - 0.5;
          const x0 = Math.floor(u);
          const y0 = Math.floor(v);
          const fx = u - x0;
          const fy = v - y0;
          sum +=
            (at(x0, y0) * (1 - fx) + at(x0 + 1, y0) * fx) * (1 - fy) +
            (at(x0, y0 + 1) * (1 - fx) + at(x0 + 1, y0 + 1) * fx) * fy;
        }
      }
      alpha[y * side + x] = sum / (samples * samples);
    }
  }
  return { side, alpha };
}

/** Looks for a smaller or larger sparkle in the bottom-right corner and removes it. */
export function removeResizedMark(data: Uint8ClampedArray, width: number, height: number): boolean {
  const brightness = (x: number, y: number) => {
    const i = (y * width + x) * 4;
    return data[i] + data[i + 1] + data[i + 2];
  };
  // Drawing the sparkle is the slow part, so each size and offset is drawn once.
  const drawn = new Map<string, ReturnType<typeof resized> & { mark: number[]; markLength: number }>();
  const draw = (size: number, offsetX: number, offsetY: number) => {
    const key = `${size} ${offsetX} ${offsetY}`;
    let shape = drawn.get(key);
    if (!shape) {
      const { side, alpha } = resized(size, offsetX, offsetY);
      const mark = edges((i, j) => alpha[j * side + i], side);
      drawn.set(key, (shape = { side, alpha, mark, markLength: length(mark) }));
    }
    return shape;
  };
  const quarter = (v: number) => Math.round(v * 4) / 4;
  const tryAt = (margin: number, size: number, dx: number, dy: number) => {
    const scale = size / SIZE;
    const x = quarter(width - (margin + SIZE) * scale + dx);
    const y = quarter(height - (margin + SIZE) * scale + dy);
    const left = Math.floor(x);
    const top = Math.floor(y);
    const { side, alpha, mark, markLength } = draw(size, x - left, y - top);
    if (left < 0 || top < 0 || left + side > width || top + side > height) return null;
    const corner = edges((i, j) => brightness(left + i, top + j), side);
    const score = corner.reduce((sum, v, i) => sum + v * mark[i], 0) / (length(corner) * markLength || 1);
    return { score, margin, size, dx, dy, left, top, side, alpha, mark };
  };
  type Guess = NonNullable<ReturnType<typeof tryAt>>;
  let best: Guess | null = null;
  const keep = (guess: Guess | null) => {
    if (guess && (!best || guess.score > best.score)) best = guess;
  };

  // A rough pass over every size, then a fine one around the best.
  for (const { margin } of VARIANTS) {
    for (let size = SCALED_SIZES.from; size <= SCALED_SIZES.to; size++) {
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) keep(tryAt(margin, size, dx, dy));
      }
    }
  }
  const rough = best as Guess | null;
  if (!rough) return false;
  for (let size = rough.size - 0.75; size <= rough.size + 0.75; size += 0.25) {
    for (let dy = rough.dy - 0.75; dy <= rough.dy + 0.75; dy += 0.25) {
      for (let dx = rough.dx - 0.75; dx <= rough.dx + 0.75; dx += 0.25) keep(tryAt(rough.margin, size, dx, dy));
    }
  }
  const found = best as unknown as Guess;
  if (found.score < SCALED_MATCH) return false;

  // Resizing changes how strong the edges look, so measure the strength: the one
  // that leaves the least of the shape behind.
  const { left, top, side, alpha, mark } = found;
  const original = (x: number, y: number, c: number, strength: number) => {
    const a = alpha[y * side + x] * strength;
    return (data[((top + y) * width + left + x) * 4 + c] - a * 255) / (1 - a);
  };
  // How much of the sparkle's shape is in the corner after removing it at strength k.
  const remaining = (k: number) =>
    edges((x, y) => original(x, y, 0, k) + original(x, y, 1, k) + original(x, y, 2, k), side).reduce(
      (sum, v, i) => sum + v * mark[i],
      0
    );
  const before = Math.abs(remaining(0));
  let strength = 0;
  let after = before;
  for (let k = 0.3; k <= 1.001; k += 0.01) {
    const value = Math.abs(remaining(k));
    if (value < after) [strength, after] = [k, value];
  }
  // A real sparkle can be taken out almost completely.
  if (after > before * 0.15) return false;

  for (let y = 0; y < side; y++) {
    for (let x = 0; x < side; x++) {
      const i = ((top + y) * width + left + x) * 4;
      for (let c = 0; c < 3; c++) data[i + c] = original(x, y, c, strength);
    }
  }
  return true;
}

/** The same file if it has no sparkle (or can't be read), otherwise a cleaned copy. */
export async function withoutGeminiMark(file: File): Promise<File> {
  try {
    const bitmap = await createImageBitmap(file);
    const canvas = document.createElement("canvas");
    canvas.width = bitmap.width;
    canvas.height = bitmap.height;
    const context = canvas.getContext("2d", { willReadFrequently: true })!;
    context.drawImage(bitmap, 0, 0);
    bitmap.close();
    const pixels = context.getImageData(0, 0, canvas.width, canvas.height);
    const { width, height } = canvas;
    // An original download first; failing that, a resized copy.
    if (!removeGeminiMark(pixels.data, width, height) && !removeResizedMark(pixels.data, width, height)) return file;
    context.putImageData(pixels, 0, 0);
    const type = file.type === "image/png" ? "image/png" : "image/jpeg";
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, 0.95));
    return blob ? new File([blob], file.name, { type }) : file;
  } catch {
    return file;
  }
}
