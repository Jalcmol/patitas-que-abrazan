const clamp = (value) => Math.max(0, Math.min(255, value));

function luminance(pixels, offset) {
  return pixels[offset] * .299 + pixels[offset + 1] * .587 + pixels[offset + 2] * .114;
}

function posterize(value, levels) {
  return Math.round(value / 255 * (levels - 1)) * (255 / (levels - 1));
}

function texture(x, y) {
  let value = Math.imul((x >> 2) + 1, 0x45d9f3b) ^ Math.imul((y >> 2) + 1, 0x119de1f3);
  value = Math.imul(value ^ (value >>> 16), 0x45d9f3b);
  return ((value ^ (value >>> 16)) >>> 0) % 9 - 4;
}

/** Local, deliberately lightweight photo treatments for Canvas ImageData. */
export function stylizePhotoPixels(pixels, width, height, style) {
  if (!Number.isInteger(width) || !Number.isInteger(height) || width < 1 || height < 1 || pixels.length !== width * height * 4) {
    throw new RangeError('La imagen no tiene unas dimensiones válidas.');
  }
  if (style === 'original') return pixels.slice();
  if (style !== 'acuarela' && style !== 'cartoon') throw new RangeError('El estilo de foto no es válido.');

  const result = new Uint8ClampedArray(pixels.length);
  const levels = style === 'acuarela' ? 8 : 6;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const offset = (y * width + x) * 4;
      let edge = 0;
      if (style === 'cartoon' && x > 0 && x < width - 1 && y > 0 && y < height - 1) {
        const left = luminance(pixels, offset - 4), right = luminance(pixels, offset + 4);
        const above = luminance(pixels, offset - width * 4), below = luminance(pixels, offset + width * 4);
        edge = Math.abs(right - left) + Math.abs(below - above);
      }
      const grain = style === 'acuarela' ? texture(x, y) : 0;
      const darken = style === 'cartoon' && edge > 78 ? .18 : 1;
      result[offset] = clamp(posterize(pixels[offset], levels) * darken + grain);
      result[offset + 1] = clamp(posterize(pixels[offset + 1], levels) * darken + grain);
      result[offset + 2] = clamp(posterize(pixels[offset + 2], levels) * darken + grain);
      result[offset + 3] = pixels[offset + 3];
    }
  }
  return result;
}
