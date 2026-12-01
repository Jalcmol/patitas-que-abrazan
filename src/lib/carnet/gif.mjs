const palette = (() => {
  const colors = new Uint8Array(256 * 3);
  for (let i = 0; i < 256; i++) {
    colors[i * 3] = Math.round(((i >> 5) & 7) * 255 / 7);
    colors[i * 3 + 1] = Math.round(((i >> 2) & 7) * 255 / 7);
    colors[i * 3 + 2] = Math.round((i & 3) * 255 / 3);
  }
  return colors;
})();

function pushWord(bytes, value) { bytes.push(value & 255, (value >> 8) & 255); }
function pushText(bytes, value) { for (const char of value) bytes.push(char.charCodeAt(0)); }

function quantize(rgba) {
  const indexed = new Uint8Array(rgba.length / 4);
  for (let source = 0, target = 0; source < rgba.length; source += 4, target++) {
    indexed[target] = ((rgba[source] >> 5) << 5) | ((rgba[source + 1] >> 5) << 2) | (rgba[source + 2] >> 6);
  }
  return indexed;
}

function lzw(indices) {
  const clearCode = 256; const endCode = 257; let nextCode = 258; let codeSize = 9;
  const dictionary = new Map(); const compressed = []; let bitBuffer = 0; let bitCount = 0;
  const write = (code) => {
    bitBuffer |= code << bitCount; bitCount += codeSize;
    while (bitCount >= 8) { compressed.push(bitBuffer & 255); bitBuffer >>>= 8; bitCount -= 8; }
  };
  write(clearCode);
  let prefix = indices[0];
  for (let i = 1; i < indices.length; i++) {
    const pixel = indices[i]; const key = (prefix << 8) | pixel; const found = dictionary.get(key);
    if (found !== undefined) { prefix = found; continue; }
    write(prefix);
    if (nextCode < 4096) {
      dictionary.set(key, nextCode++);
      // The decoder learns each new dictionary entry one emitted code later.
      if (nextCode > (1 << codeSize) && codeSize < 12) codeSize++;
    } else {
      write(clearCode); dictionary.clear(); nextCode = 258; codeSize = 9;
    }
    prefix = pixel;
  }
  write(prefix); write(endCode);
  if (bitCount) compressed.push(bitBuffer & 255);
  return compressed;
}

function pushSubBlocks(bytes, payload) {
  for (let offset = 0; offset < payload.length; offset += 255) {
    const block = payload.slice(offset, offset + 255);
    bytes.push(block.length, ...block);
  }
  bytes.push(0);
}

/** Encode same-size RGBA Canvas frames as a looping, 256-color GIF. */
export function encodeGif(width, height, rgbaFrames, delay = 12) {
  if (!Number.isInteger(width) || !Number.isInteger(height) || width < 1 || height < 1 || width > 65535 || height > 65535) {
    throw new RangeError('Las dimensiones del GIF no son válidas.');
  }
  if (!rgbaFrames.length || rgbaFrames.some((frame) => frame.length !== width * height * 4)) {
    throw new RangeError('Los fotogramas del GIF no tienen el mismo tamaño.');
  }
  const bytes = []; pushText(bytes, 'GIF89a'); pushWord(bytes, width); pushWord(bytes, height);
  bytes.push(0xf7, 0, 0, ...palette);
  bytes.push(0x21, 0xff, 0x0b); pushText(bytes, 'NETSCAPE2.0'); bytes.push(3, 1, 0, 0, 0);
  for (const rgba of rgbaFrames) {
    bytes.push(0x21, 0xf9, 4, 0); pushWord(bytes, delay); bytes.push(0, 0);
    bytes.push(0x2c); pushWord(bytes, 0); pushWord(bytes, 0); pushWord(bytes, width); pushWord(bytes, height); bytes.push(0);
    bytes.push(8); pushSubBlocks(bytes, lzw(quantize(rgba)));
  }
  bytes.push(0x3b);
  return new Uint8Array(bytes);
}
