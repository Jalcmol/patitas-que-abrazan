import { drawCarnet, type CarnetData } from './renderer';
import { formatDimensions, makeFilename, validatePhotoMeta } from './model.mjs';
import { encodeGif } from './gif.mjs';
import { stylizePhotoPixels } from './photo-filters.mjs';

const form = document.querySelector<HTMLFormElement>('#carnet-form')!;
const canvas = document.querySelector<HTMLCanvasElement>('#carnet')!;
const context = canvas.getContext('2d');
const fileInput = document.querySelector<HTMLInputElement>('#photo-input')!;
const error = document.querySelector<HTMLElement>('#photo-error')!;
const status = document.querySelector<HTMLElement>('#status')!;
const formatSelect = document.querySelector<HTMLSelectElement>('#format')!;
const zoom = document.querySelector<HTMLInputElement>('#zoom')!;
const zoomValue = document.querySelector<HTMLElement>('#zoom-value')!;
const downloadButton = document.querySelector<HTMLButtonElement>('#download')!;
const shareButton = document.querySelector<HTMLButtonElement>('#share')!;
const customSelect = document.querySelector<HTMLSelectElement>('#personality')!;
const customWrap = document.querySelector<HTMLElement>('#custom-wrap')!;
const customInput = document.querySelector<HTMLInputElement>('#custom-personality')!;
const holidayWrap = document.querySelector<HTMLElement>('#holiday-wrap')!;
const caption = document.querySelector<HTMLElement>('.caption')!;
const photoTreatment = document.querySelector<HTMLSelectElement>('#photo-treatment')!;
const holidayAudio = document.querySelector<HTMLElement>('#holiday-audio')!;
const holidaySoundButton = document.querySelector<HTMLButtonElement>('#holiday-sound')!;
const holidayVideoButton = document.querySelector<HTMLButtonElement>('#holiday-video')!;
const styledPhotoCache = new Map<string, HTMLCanvasElement>();
let originalPhoto: CanvasImageSource | null = null;
let photo: CanvasImageSource | null = null;
let isSample = false;
let frame = 0;
let animationFrameNumber = 0;
let lastAnimationAt = 0;
let ambientContext: AudioContext | null = null;
let ambientTimer: number | null = null;
let ambientSoundOn = false;
let chimeIndex = 0;
const GIF_FRAME_COUNT = 24;

function value(name: string) {
  return (form.elements.namedItem(name) as HTMLInputElement | HTMLSelectElement | RadioNodeList | null)?.value ?? '';
}
function data(): CarnetData {
  const picked = form.querySelector<HTMLInputElement>('input[name="style"]:checked')?.value ?? 'pastel';
  const birthday = value('birthday');
  const shownBirthday = /^\d{4}-\d{2}-\d{2}$/.test(birthday)
    ? new Date(`${birthday}T12:00:00`).toLocaleDateString('es-ES', { day: 'numeric', month: 'long' }) : birthday;
  return {
    name: value('name'), kind: value('kind'), age: value('age'), birthday: shownBirthday,
    personality: value('personality') === 'custom' ? customInput.value : value('personality'),
    food: value('food'), superpower: value('superpower'), human: value('human'), greeting: value('greeting'),
    style: picked as CarnetData['style'], zoom: Number(zoom.value), panX: Number(value('panX')),
    panY: Number(value('panY')), isSample,
  };
}
function updateButtons() {
  const customReady = customSelect.value !== 'custom' || Boolean(customInput.value.trim());
  const ready = Boolean(photo && value('name').trim() && customReady);
  downloadButton.disabled = !ready;
  shareButton.disabled = !ready;
  if (photo && value('name').trim() && !customReady) status.textContent = 'Escribe la personalidad para continuar.';
  else if (status.textContent === 'Escribe la personalidad para continuar.') status.textContent = '';
}
function filename() {
  const base = makeFilename(value('name'));
  return data().style === 'navidad' ? base.replace(/^carnet-/, 'postal-').replace(/\.png$/, '.gif') : base;
}
function videoMimeType() {
  if (typeof MediaRecorder === 'undefined') return '';
  return ['video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm', 'video/mp4']
    .find((type) => MediaRecorder.isTypeSupported(type)) ?? '';
}
function canExportVideo() {
  return Boolean(videoMimeType() && typeof HTMLCanvasElement.prototype.captureStream === 'function' && window.AudioContext);
}
function stopAmbientSound() {
  ambientSoundOn = false;
  if (ambientTimer !== null) { window.clearTimeout(ambientTimer); ambientTimer = null; }
  if (ambientContext) {
    const closing = ambientContext; ambientContext = null;
    if (closing.state !== 'closed') void closing.close();
  }
  holidaySoundButton.textContent = '♫ Activar campanillas suaves'; holidaySoundButton.setAttribute('aria-pressed', 'false');
}
function playChime() {
  if (!ambientContext || !ambientSoundOn) return;
  const context = ambientContext; const now = context.currentTime;
  const notes = [659.25, 783.99, 987.77, 783.99, 587.33, 659.25];
  const envelope = context.createGain(); envelope.gain.setValueAtTime(.0001, now);
  envelope.gain.exponentialRampToValueAtTime(.045, now + .045); envelope.gain.exponentialRampToValueAtTime(.0001, now + 1.65);
  envelope.connect(context.destination);
  const fundamental = context.createOscillator(); fundamental.type = 'sine'; fundamental.frequency.value = notes[chimeIndex++ % notes.length];
  fundamental.connect(envelope); fundamental.start(now); fundamental.stop(now + 1.7);
  const overtoneGain = context.createGain(); overtoneGain.gain.value = .18; overtoneGain.connect(envelope);
  const overtone = context.createOscillator(); overtone.type = 'sine'; overtone.frequency.value = fundamental.frequency.value * 2.01;
  overtone.connect(overtoneGain); overtone.start(now); overtone.stop(now + .75);
}
function scheduleChime() {
  if (!ambientSoundOn) return;
  playChime(); ambientTimer = window.setTimeout(scheduleChime, 4800);
}
async function startAmbientSound() {
  if (!window.AudioContext) { status.textContent = 'Este navegador no permite activar campanillas.'; return; }
  try {
    const context = new window.AudioContext(); ambientContext = context; await context.resume();
    if (ambientContext !== context || data().style !== 'navidad') { if (ambientContext === context) stopAmbientSound(); return; }
    ambientSoundOn = true; holidaySoundButton.textContent = '♫ Desactivar campanillas'; holidaySoundButton.setAttribute('aria-pressed', 'true');
    scheduleChime(); status.textContent = 'Campanillas suaves activadas. Puedes apagarlas cuando quieras.';
  } catch {
    stopAmbientSound(); status.textContent = 'No se pudo iniciar el sonido en este navegador.';
  }
}
function draw() {
  cancelAnimationFrame(frame);
  frame = requestAnimationFrame((time) => {
    if (!context) return;
    const size = formatDimensions(formatSelect.value);
    const width = 540; const height = Math.round(width * size.height / size.width);
    if (canvas.width !== width || canvas.height !== height) { canvas.width = width; canvas.height = height; }
    const current = data();
    const isChristmas = current.style === 'navidad';
    holidayAudio.hidden = !isChristmas;
    holidayVideoButton.hidden = !isChristmas || !canExportVideo();
    if (!isChristmas) stopAmbientSound();
    canvas.setAttribute('aria-label', `${isChristmas ? 'Postal navideña animada' : 'Carnet decorativo'} para ${current.name || 'tu mascota'}${current.isSample ? ', con foto ficticia de muestra' : ''}`);
    drawCarnet(context, current, photo, width, height, animationFrameNumber);
    downloadButton.textContent = isChristmas ? 'Descargar GIF' : 'Descargar PNG';
    shareButton.textContent = isChristmas ? 'Compartir GIF' : 'Compartir';
    caption.textContent = isChristmas ? 'Postal GIF · nieve y luces en movimiento · 400 px' : 'PNG de alta resolución · 1080 px de ancho';
    if (isChristmas && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      if (time - lastAnimationAt >= 80) { animationFrameNumber = (animationFrameNumber + 1) % GIF_FRAME_COUNT; lastAnimationAt = time; }
      frame = requestAnimationFrame(drawPreviewFrame);
    }
  });
  updateButtons();
}
function drawPreviewFrame(time: number) {
  if (!context) return;
  const size = formatDimensions(formatSelect.value); const width = 540; const height = Math.round(width * size.height / size.width);
  const current = data();
  if (current.style !== 'navidad' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  drawCarnet(context, current, photo, width, height, animationFrameNumber);
  if (time - lastAnimationAt >= 80) { animationFrameNumber = (animationFrameNumber + 1) % GIF_FRAME_COUNT; lastAnimationAt = time; }
  frame = requestAnimationFrame(drawPreviewFrame);
}
function replacePhoto(next: CanvasImageSource | null, sample = false) {
  originalPhoto = next; photo = next; styledPhotoCache.clear(); isSample = sample; error.hidden = true; fileInput.value = '';
  applyPhotoTreatment();
  status.textContent = sample ? 'Foto ficticia de muestra generada digitalmente; el carnet quedará identificado como muestra.' : next ? 'Fotografía cargada en este dispositivo.' : '';
  draw();
}
function makeStyledPhoto(style: string): CanvasImageSource | null {
  if (!originalPhoto) return null;
  if (style === 'original') return originalPhoto;
  const cached = styledPhotoCache.get(style);
  if (cached) return cached;
  const sourceSize = originalPhoto as CanvasImageSource & { width?: number; height?: number; naturalWidth?: number; naturalHeight?: number };
  const sourceWidth = sourceSize.naturalWidth || sourceSize.width || 0;
  const sourceHeight = sourceSize.naturalHeight || sourceSize.height || 0;
  if (!sourceWidth || !sourceHeight) throw new Error('No se pudo leer la fotografía.');
  const ratio = Math.min(1, 900 / Math.max(sourceWidth, sourceHeight));
  const width = Math.max(1, Math.round(sourceWidth * ratio)); const height = Math.max(1, Math.round(sourceHeight * ratio));
  const output = document.createElement('canvas'); output.width = width; output.height = height;
  const ctx = output.getContext('2d'); if (!ctx) throw new Error('No se pudo preparar el efecto.');
  ctx.filter = style === 'acuarela' ? 'blur(1.15px) saturate(1.12)' : 'blur(.5px) saturate(1.25)';
  ctx.drawImage(originalPhoto, 0, 0, width, height); ctx.filter = 'none';
  const pixels = ctx.getImageData(0, 0, width, height);
  pixels.data.set(stylizePhotoPixels(pixels.data, width, height, style)); ctx.putImageData(pixels, 0, 0);
  styledPhotoCache.set(style, output);
  return output;
}
function applyPhotoTreatment() {
  try { photo = makeStyledPhoto(photoTreatment.value); }
  catch { photo = originalPhoto; photoTreatment.value = 'original'; status.textContent = 'No se pudo aplicar el acabado; se conserva la foto original.'; }
}
function showError(message: string) { error.textContent = message; error.hidden = false; status.textContent = photo ? 'El diseño anterior no se ha cambiado.' : ''; }

async function loadLocalPhoto(file: File): Promise<HTMLImageElement | HTMLCanvasElement> {
  const url = URL.createObjectURL(file);
  try {
    const image = new Image(); image.decoding = 'async'; image.src = url;
    await image.decode();
    const largestSide = Math.max(image.naturalWidth, image.naturalHeight);
    if (!largestSide) throw new Error('Imagen vacía');
    if (largestSide <= 2400) return image;
    const ratio = 2400 / largestSide;
    const reduced = document.createElement('canvas');
    reduced.width = Math.max(1, Math.round(image.naturalWidth * ratio));
    reduced.height = Math.max(1, Math.round(image.naturalHeight * ratio));
    const ctx = reduced.getContext('2d');
    if (!ctx) throw new Error('No se pudo reducir la imagen');
    ctx.drawImage(image, 0, 0, reduced.width, reduced.height);
    return reduced;
  } finally { URL.revokeObjectURL(url); }
}

fileInput.addEventListener('change', async () => {
  const file = fileInput.files?.[0]; if (!file) return;
  const result = validatePhotoMeta({ type: file.type, name: file.name, size: file.size });
  if (!result.ok) {
    showError(result.reason === 'too-large' ? 'El archivo supera el límite de 15 MB. Elige una foto más pequeña.' : result.reason === 'empty' ? 'El archivo está vacío.' : 'Formato no compatible. Usa JPG, PNG o WebP; convierte las fotos HEIC antes de subirlas.');
    fileInput.value = ''; return;
  }
  try { replacePhoto(await loadLocalPhoto(file)); }
  catch { fileInput.value = ''; showError('No pudimos abrir esa imagen. Prueba otra foto JPG, PNG o WebP de menor tamaño.'); }
});

document.querySelector<HTMLButtonElement>('#sample-button')?.addEventListener('click', async () => {
  try { const image = new Image(); image.src = '/images/cat-photo.webp'; await image.decode(); replacePhoto(image, true); }
  catch { showError('No se pudo cargar la foto de muestra. Prueba a subir una fotografía.'); }
});
photoTreatment.addEventListener('change', () => {
  if (!originalPhoto) { status.textContent = 'Sube una foto para probar el acabado.'; draw(); return; }
  applyPhotoTreatment();
  const treatment = photoTreatment.value;
  status.textContent = treatment === 'original' ? 'Se muestra la fotografía original.' : `Acabado ${treatment === 'acuarela' ? 'acuarela' : 'cartoon'} aplicado en este dispositivo.`;
  draw();
});
holidaySoundButton.addEventListener('click', () => {
  if (ambientSoundOn) { stopAmbientSound(); status.textContent = 'Campanillas apagadas.'; }
  else void startAmbientSound();
});
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') stopAmbientSound(); });
customSelect.addEventListener('change', () => { const show = customSelect.value === 'custom'; customWrap.hidden = !show; customInput.required = show; draw(); });
form.addEventListener('input', draw);
form.addEventListener('change', () => { holidayWrap.hidden = value('style') !== 'navidad'; draw(); });
formatSelect.addEventListener('change', draw);
zoom.addEventListener('input', () => { zoomValue.textContent = `${Number(zoom.value).toFixed(1).replace(/\.0$/, '')}×`; draw(); });

function exportPng(): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const size = formatDimensions(formatSelect.value); const output = document.createElement('canvas');
    output.width = size.width; output.height = size.height;
    const ctx = output.getContext('2d'); if (!ctx) { reject(new Error('No se pudo preparar la imagen.')); return; }
    drawCarnet(ctx, data(), photo, size.width, size.height);
    output.toBlob((blob) => blob ? resolve(blob) : reject(new Error('El navegador no pudo generar el PNG.')), 'image/png');
  });
}
function exportGif(): Blob {
  const size = formatDimensions(formatSelect.value); const width = 400; const height = Math.round(width * size.height / size.width);
  const output = document.createElement('canvas'); output.width = width; output.height = height;
  const ctx = output.getContext('2d'); if (!ctx) throw new Error('No se pudo preparar la postal animada.');
  const current = data(); const frames: Uint8ClampedArray[] = [];
  for (let i = 0; i < GIF_FRAME_COUNT; i++) {
    drawCarnet(ctx, current, photo, width, height, i);
    frames.push(ctx.getImageData(0, 0, width, height).data.slice());
  }
  const bytes = encodeGif(width, height, frames, 8);
  return new Blob([bytes.buffer as ArrayBuffer], { type: 'image/gif' });
}
async function exportVideoWithSound(): Promise<Blob> {
  const mimeType = videoMimeType();
  if (!mimeType || typeof HTMLCanvasElement.prototype.captureStream !== 'function' || !window.AudioContext) {
    throw new Error('Este navegador no permite crear un vídeo con sonido.');
  }
  const size = formatDimensions(formatSelect.value); const width = 400; const height = Math.round(width * size.height / size.width);
  const output = document.createElement('canvas'); output.width = width; output.height = height;
  const ctx = output.getContext('2d'); if (!ctx) throw new Error('No se pudo preparar el vídeo.');
  const current = data(); const audioContext = new window.AudioContext();
  try { await audioContext.resume(); }
  catch { if (audioContext.state !== 'closed') void audioContext.close(); throw new Error('No se pudo activar el sonido para el vídeo.'); }
  drawCarnet(ctx, current, photo, width, height, 0);
  const canvasStream = output.captureStream(12); const audioOutput = audioContext.createMediaStreamDestination();
  const stream = new MediaStream([...canvasStream.getVideoTracks(), ...audioOutput.stream.getAudioTracks()]);
  const frequencies = [523.25, 659.25, 783.99, 659.25, 587.33];
  frequencies.forEach((frequency, index) => {
    const start = audioContext.currentTime + .25 + index * 1.05;
    const envelope = audioContext.createGain(); envelope.gain.setValueAtTime(.0001, start);
    envelope.gain.exponentialRampToValueAtTime(.04, start + .05); envelope.gain.exponentialRampToValueAtTime(.0001, start + 1.25);
    envelope.connect(audioOutput);
    const tone = audioContext.createOscillator(); tone.type = 'sine'; tone.frequency.value = frequency;
    tone.connect(envelope); tone.start(start); tone.stop(start + 1.3);
    const overtoneGain = audioContext.createGain(); overtoneGain.gain.value = .12; overtoneGain.connect(envelope);
    const overtone = audioContext.createOscillator(); overtone.type = 'sine'; overtone.frequency.value = frequency * 2.01;
    overtone.connect(overtoneGain); overtone.start(start); overtone.stop(start + .7);
  });
  return new Promise((resolve, reject) => {
    const chunks: Blob[] = []; let animation = 0; let finished = false;
    let recorder: MediaRecorder;
    try { recorder = new MediaRecorder(stream, { mimeType }); }
    catch { stream.getTracks().forEach((track) => track.stop()); void audioContext.close(); reject(new Error('Este navegador no pudo iniciar el vídeo.')); return; }
    const cleanup = () => {
      cancelAnimationFrame(animation); stream.getTracks().forEach((track) => track.stop());
      if (audioContext.state !== 'closed') void audioContext.close();
    };
    const finish = (error?: Error, blob?: Blob) => {
      if (finished) return; finished = true; cleanup();
      if (error) reject(error); else if (blob) resolve(blob); else reject(new Error('El vídeo quedó vacío.'));
    };
    recorder.ondataavailable = (event) => { if (event.data.size) chunks.push(event.data); };
    recorder.onerror = () => finish(new Error('No se pudo grabar el vídeo.'));
    recorder.onstop = () => finish(undefined, new Blob(chunks, { type: mimeType.split(';')[0] }));
    try { recorder.start(250); }
    catch { finish(new Error('No se pudo iniciar la grabación.')); return; }
    const started = performance.now();
    const renderFrame = (time: number) => {
      const elapsed = time - started;
      drawCarnet(ctx, current, photo, width, height, Math.floor(elapsed / 80) % GIF_FRAME_COUNT);
      if (elapsed >= 5000) { if (recorder.state === 'recording') recorder.stop(); return; }
      animation = requestAnimationFrame(renderFrame);
    };
    animation = requestAnimationFrame(renderFrame);
  });
}
function exportFile(): Promise<Blob> {
  return data().style === 'navidad' ? Promise.resolve(exportGif()) : exportPng();
}
async function download() {
  const blob = await exportFile(); const url = URL.createObjectURL(blob); const link = document.createElement('a');
  link.href = url; link.download = filename(); link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  status.textContent = data().style === 'navidad' ? 'GIF animado listo. Comprueba las descargas del navegador.' : 'Se solicitó la descarga. Comprueba las descargas del navegador.';
}
downloadButton.addEventListener('click', () => { if (!value('name').trim()) { form.reportValidity(); return; } void download().catch(() => { status.textContent = `No se pudo preparar el ${data().style === 'navidad' ? 'GIF' : 'PNG'}. Prueba otra vez o usa otro navegador.`; }); });
shareButton.addEventListener('click', async () => {
  if (!value('name').trim()) { form.reportValidity(); return; }
  try {
    const isChristmas = data().style === 'navidad';
    const blob = await exportFile(); const file = new File([blob], filename(), { type: isChristmas ? 'image/gif' : 'image/png' });
    if (navigator.share && navigator.canShare?.({ files: [file] })) {
      await navigator.share({ files: [file], title: isChristmas ? `Postal navideña de ${value('name')}` : `Carnet de ${value('name')}` });
      status.textContent = 'Se abrió el menú para compartir. La publicación depende de la aplicación que elijas.';
    } else await download();
  } catch (reason) {
    if (reason instanceof DOMException && reason.name === 'AbortError') status.textContent = `Compartir se canceló. Puedes descargar el ${data().style === 'navidad' ? 'GIF' : 'PNG'} y enviarlo manualmente.`;
    else status.textContent = `No se pudo compartir desde este navegador. Descarga el ${data().style === 'navidad' ? 'GIF' : 'PNG'} y compártelo manualmente.`;
  }
});
holidayVideoButton.addEventListener('click', async () => {
  holidayVideoButton.disabled = true; holidayVideoButton.textContent = 'Preparando vídeo…';
  try {
    const blob = await exportVideoWithSound(); const extension = blob.type === 'video/mp4' ? 'mp4' : 'webm';
    const url = URL.createObjectURL(blob); const link = document.createElement('a');
    link.href = url; link.download = filename().replace(/\.gif$/, `.${extension}`); link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    status.textContent = 'Vídeo con campanillas listo. Comprueba las descargas del navegador.';
  } catch (reason) {
    status.textContent = reason instanceof Error ? reason.message : 'No se pudo preparar el vídeo. Puedes descargar el GIF.';
  } finally { holidayVideoButton.disabled = false; holidayVideoButton.textContent = 'Guardar vídeo con sonido · 5 s'; }
});
document.querySelector<HTMLButtonElement>('#reset')?.addEventListener('click', () => {
  form.reset(); formatSelect.value = 'portrait'; zoom.value = '1'; zoomValue.textContent = '1×';
  stopAmbientSound(); photoTreatment.value = 'original'; styledPhotoCache.clear(); customWrap.hidden = true; customInput.required = false; holidayWrap.hidden = true; replacePhoto(null); status.textContent = 'El editor está listo para empezar de nuevo.';
});
draw();
