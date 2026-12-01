export const MAX_IMAGE_BYTES = 15 * 1024 * 1024;
export const CARD_FORMATS = Object.freeze({
  portrait: Object.freeze({ width: 1080, height: 1350 }),
  square: Object.freeze({ width: 1080, height: 1080 }),
});

const validTypes = new Set(['image/jpeg', 'image/png', 'image/webp']);
const validExtensions = /\.(jpe?g|png|webp)$/i;

export function validatePhotoMeta({ type = '', name = '', size = 0 }) {
  if (!Number.isFinite(size) || size <= 0) return { ok: false, reason: 'empty' };
  if (size > MAX_IMAGE_BYTES) return { ok: false, reason: 'too-large' };
  const mime = type.toLowerCase();
  if (mime === 'image/heic' || mime === 'image/heif' || /\.hei[cf]$/i.test(name)) {
    return { ok: false, reason: 'unsupported-format' };
  }
  if (!validTypes.has(mime) && !(mime === '' && validExtensions.test(name))) {
    return { ok: false, reason: 'unsupported-format' };
  }
  return { ok: true, reason: null };
}

export function sanitizeText(value, maxLength = 80) {
  return String(value ?? '')
    .replace(/[\u0000-\u001f\u007f]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLength);
}

export function makeFilename(name) {
  const slug = sanitizeText(name, 60)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40)
    .replace(/-+$/g, '');
  return `carnet-${slug || 'mascota'}-patitas.png`;
}

export function formatDimensions(format) {
  return CARD_FORMATS[format] ?? CARD_FORMATS.portrait;
}

export function cropRect(imageWidth, imageHeight, boxWidth, boxHeight, zoom = 1) {
  if (![imageWidth, imageHeight, boxWidth, boxHeight].every(Number.isFinite) ||
      imageWidth <= 0 || imageHeight <= 0 || boxWidth <= 0 || boxHeight <= 0) return null;
  const scale = Math.max(boxWidth / imageWidth, boxHeight / imageHeight) * Math.max(1, zoom);
  const width = imageWidth * scale;
  const height = imageHeight * scale;
  return { x: (boxWidth - width) / 2, y: (boxHeight - height) / 2, width, height };
}
