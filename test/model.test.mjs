import test from 'node:test';
import assert from 'node:assert/strict';
import { CARD_FORMATS, MAX_IMAGE_BYTES, cropRect, formatDimensions, makeFilename, sanitizeText, validatePhotoMeta } from '../src/lib/carnet/model.mjs';
import { encodeGif } from '../src/lib/carnet/gif.mjs';

test('accepts supported browser image types and an extension fallback', () => {
  for (const type of ['image/jpeg', 'image/png', 'image/webp']) {
    assert.equal(validatePhotoMeta({ type, name: 'photo.bin', size: 100 }).ok, true);
  }
  assert.equal(validatePhotoMeta({ type: '', name: 'gato.webp', size: 2 }).ok, true);
});

test('rejects empty, large, unsupported and HEIC images with a clear reason', () => {
  assert.equal(validatePhotoMeta({ type: 'image/png', name: 'x.png', size: 0 }).reason, 'empty');
  assert.equal(validatePhotoMeta({ type: 'image/jpeg', name: 'x.jpg', size: MAX_IMAGE_BYTES + 1 }).reason, 'too-large');
  assert.equal(validatePhotoMeta({ type: 'image/gif', name: 'x.gif', size: 50 }).reason, 'unsupported-format');
  assert.equal(validatePhotoMeta({ type: 'image/heic', name: 'x.heic', size: 50 }).reason, 'unsupported-format');
});

test('keeps the approved card dimensions and defaults safely', () => {
  assert.deepEqual(formatDimensions('portrait'), { width: 1080, height: 1350 });
  assert.deepEqual(formatDimensions('square'), { width: 1080, height: 1080 });
  assert.equal(formatDimensions('unexpected'), CARD_FORMATS.portrait);
});

test('normalizes user text and generates a short safe filename', () => {
  assert.equal(sanitizeText('  Mía\nla   gata  ', 30), 'Mía la gata');
  assert.equal(makeFilename('Mía / La Gata!'), 'carnet-mia-la-gata-patitas.png');
  assert.equal(makeFilename(''), 'carnet-mascota-patitas.png');
});

test('calculates a centered, proportional crop and rejects invalid dimensions', () => {
  const rect = cropRect(1000, 500, 300, 300, 1);
  assert.deepEqual(rect, { x: -150, y: 0, width: 600, height: 300 });
  assert.equal(cropRect(0, 50, 20, 20), null);
});

test('encodes a looping GIF with multiple frames and rejects malformed frames', () => {
  const width = 64, height = 80;
  const makeFrame = (phase) => {
    const rgba = new Uint8ClampedArray(width * height * 4);
    for (let i = 0; i < width * height; i++) {
      rgba[i * 4] = (i * 97 + phase) % 256; rgba[i * 4 + 1] = (i * 17) % 256;
      rgba[i * 4 + 2] = (i * 53) % 256; rgba[i * 4 + 3] = 255;
    }
    return rgba;
  };
  const first = makeFrame(0); const second = makeFrame(20);
  const gif = encodeGif(width, height, [first, second]);
  assert.equal(new TextDecoder().decode(gif.slice(0, 6)), 'GIF89a');
  assert.equal(gif[gif.length - 1], 0x3b);
  assert.equal((new TextDecoder().decode(gif)).split('NETSCAPE2.0').length - 1, 1);
  assert.throws(() => encodeGif(width, height, [first, new Uint8Array(4)]), /mismo tamaño/);
});
