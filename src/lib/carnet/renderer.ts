import { cropRect, sanitizeText } from './model.mjs';

export type CardStyle = 'pastel' | 'elegante' | 'divertido' | 'navidad';
export interface CarnetData {
  name: string; kind: string; age: string; birthday: string; personality: string;
  food: string; superpower: string; human: string; greeting: string; style: CardStyle;
  zoom: number; panX: number; panY: number; isSample: boolean;
}

const palettes = {
  pastel: { ink: '#59443a', accent: '#a75d64', paper: '#fffaf5', tint: '#f5e1e1', secondary: '#fff0e8' },
  elegante: { ink: '#435b4c', accent: '#596c5c', paper: '#fffdf8', tint: '#e9eee5', secondary: '#f4f1e8' },
  divertido: { ink: '#59443a', accent: '#8f4e3b', paper: '#fffaf2', tint: '#f7d8cb', secondary: '#faedc8' },
  navidad: { ink: '#244438', accent: '#a63e36', paper: '#fffaf0', tint: '#e9eee5', secondary: '#f7e8d0' },
};

export function drawCarnet(
  ctx: CanvasRenderingContext2D,
  data: CarnetData,
  image: CanvasImageSource | null,
  width: number,
  height: number,
) {
  const scale = width / 1080;
  const h = height / scale;
  const p = palettes[data.style] ?? palettes.pastel;
  ctx.save();
  ctx.scale(scale, scale);
  ctx.clearRect(0, 0, 1080, h);
  if (data.style === 'pastel') drawPastel(ctx, data, image, h, p);
  else if (data.style === 'elegante') drawElegant(ctx, data, image, h, p);
  else if (data.style === 'navidad') drawChristmas(ctx, data, image, h, p);
  else drawPlayful(ctx, data, image, h, p);
  ctx.restore();
}

function drawPastel(ctx: CanvasRenderingContext2D, d: CarnetData, image: CanvasImageSource | null, h: number, p: typeof palettes.pastel) {
  ctx.fillStyle = '#f2d9d8'; ctx.fillRect(0, 0, 1080, h);
  ctx.fillStyle = '#fff4ec'; ctx.beginPath(); ctx.arc(72, 70, 260, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8b4b8'; ctx.beginPath(); ctx.arc(1040, h - 90, 300, 0, Math.PI * 2); ctx.fill();
  roundRect(ctx, 48, 48, 984, h - 96, 42, p.paper); roundRect(ctx, 66, 66, 948, h - 132, 34, 'transparent', '#e8b4b8', 3);
  drawPaw(ctx, 150, 162, 34, p.accent, .5); drawHeart(ctx, 915, 155, 28, p.accent, .7);
  title(ctx, 'MI COMPAÑERO DE VIDA', 540, 155, 23, p.accent, 700, 'center', 4);
  photo(ctx, image, 300, 205, 480, 430, 'circle', d, p.tint);
  drawPaw(ctx, 218, 430, 26, p.accent, .35); drawPaw(ctx, 855, 495, 22, p.accent, .35);
  drawName(ctx, d.name, 540, 720, 68, p.ink, 780);
  drawPersonality(ctx, d.personality, 540, 780, p.accent, 25);
  drawDetails(ctx, d, 540, 855, h, p, 'two');
  signature(ctx, 540, h - 115, p.ink);
}

function drawElegant(ctx: CanvasRenderingContext2D, d: CarnetData, image: CanvasImageSource | null, h: number, p: typeof palettes.elegante) {
  ctx.fillStyle = '#e9eee5'; ctx.fillRect(0, 0, 1080, h);
  roundRect(ctx, 55, 55, 970, h - 110, 22, p.paper);
  roundRect(ctx, 77, 77, 926, h - 154, 14, 'transparent', '#94a592', 2);
  ctx.fillStyle = '#435b4c'; ctx.fillRect(78, 78, 924, 12);
  title(ctx, 'RETRATO DE FAMILIA', 540, 158, 22, p.accent, 700, 'center', 5);
  photo(ctx, image, 294, 200, 492, 440, 'rect', d, p.tint);
  drawName(ctx, d.name, 540, 720, 66, p.ink, 650);
  drawPersonality(ctx, d.personality, 540, 770, p.accent, 24);
  ctx.strokeStyle = '#b7c1b2'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(222, 812); ctx.lineTo(858, 812); ctx.stroke();
  drawDetails(ctx, d, 540, 875, h, p, 'one');
  signature(ctx, 540, h - 116, p.ink);
}

function drawPlayful(ctx: CanvasRenderingContext2D, d: CarnetData, image: CanvasImageSource | null, h: number, p: typeof palettes.divertido) {
  ctx.fillStyle = '#f4d0c3'; ctx.fillRect(0, 0, 1080, h);
  ctx.fillStyle = '#f9e8ae'; ctx.beginPath(); ctx.arc(100, 145, 90, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#d7e1d1'; ctx.beginPath(); ctx.arc(1000, h - 110, 135, 0, Math.PI * 2); ctx.fill();
  roundRect(ctx, 55, 55, 970, h - 110, 46, p.paper);
  title(ctx, 'FICHA DEL JEFE', 540, 145, 28, p.accent, 900, 'center', 3);
  photo(ctx, image, 107, 235, 380, 420, 'round', d, p.tint);
  drawPaw(ctx, 910, 230, 34, p.accent, .7); drawHeart(ctx, 858, 665, 26, p.accent, .75);
  drawName(ctx, d.name, 690, 380, 60, p.ink, 850);
  drawPersonality(ctx, d.personality, 690, 444, p.accent, 24);
  roundRect(ctx, 535, 500, 370, 125, 26, '#faedc8');
  text(ctx, d.superpower ? `PODER: ${d.superpower}` : 'PODER: conquistar corazones', 720, 550, 20, p.ink, 750, 'center', 7);
  text(ctx, 'Nivel de ternura: fuera de escala', 720, 590, 18, p.ink, 600, 'center', 4);
  drawDetails(ctx, d, 540, 760, h, p, 'two');
  signature(ctx, 540, h - 115, p.ink);
}

function drawChristmas(ctx: CanvasRenderingContext2D, d: CarnetData, image: CanvasImageSource | null, h: number, p: typeof palettes.navidad) {
  ctx.fillStyle = '#e7eee4'; ctx.fillRect(0, 0, 1080, h);
  roundRect(ctx, 42, 42, 996, h - 84, 36, p.paper);
  roundRect(ctx, 60, 60, 960, h - 120, 26, 'transparent', '#b94f45', 3);
  title(ctx, 'UNA POSTAL PARA COMPARTIR', 540, 133, 20, p.accent, 750, 'center', 4);
  drawEvergreen(ctx, 125, 147, 1, p.ink); drawEvergreen(ctx, 955, 147, -1, p.ink);
  const photoHeight = Math.min(470, h * .36);
  const photoY = 195;
  photo(ctx, image, 275, photoY, 530, photoHeight, 'round', d, p.tint);
  drawSnow(ctx, h);
  const nameY = photoY + photoHeight + 78;
  drawName(ctx, d.name, 540, nameY, 66, p.ink, 780);
  text(ctx, '¡FELICES FIESTAS!', 540, nameY + 68, 28, p.accent, 850, 'center', 5);
  const greeting = sanitizeText(d.greeting || 'Que estas fiestas estén llenas de cariño y buenos momentos.', 60);
  text(ctx, greeting, 540, nameY + 126, 23, p.ink, 550, 'center', 14);
  if (d.human) text(ctx, `Con cariño, ${sanitizeText(d.human, 28)}`, 540, nameY + 181, 21, p.accent, 650, 'center', 8);
  drawHeart(ctx, 540, h - 151, 22, p.accent, .85);
  signature(ctx, 540, h - 110, p.ink);
}

function drawEvergreen(ctx: CanvasRenderingContext2D, x: number, y: number, direction: number, color: string) {
  ctx.save(); ctx.translate(x, y); ctx.scale(direction, 1); ctx.strokeStyle = color; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 56); ctx.stroke();
  for (let i = 0; i < 4; i++) {
    const branchY = 8 + i * 12;
    ctx.beginPath(); ctx.moveTo(0, branchY + 7); ctx.lineTo(-18, branchY - 5); ctx.moveTo(0, branchY + 7); ctx.lineTo(18, branchY - 5); ctx.stroke();
  }
  ctx.restore();
}

function drawSnow(ctx: CanvasRenderingContext2D, h: number) {
  ctx.save(); ctx.fillStyle = '#d5e0d4';
  for (const [x, y, radius] of [[145, 245, 5], [920, 260, 4], [150, 490, 4], [930, 520, 6], [198, h - 235, 4], [885, h - 235, 4]]) {
    ctx.beginPath(); ctx.arc(x, y, radius, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function photo(ctx: CanvasRenderingContext2D, image: CanvasImageSource | null, x: number, y: number, w: number, h: number, shape: 'circle' | 'rect' | 'round', d: CarnetData, fill: string) {
  ctx.save(); ctx.beginPath();
  if (shape === 'circle') { ctx.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, Math.PI * 2); }
  else roundPath(ctx, x, y, w, h, shape === 'round' ? 45 : 12);
  ctx.clip(); ctx.fillStyle = fill; ctx.fillRect(x, y, w, h);
  if (image) {
    const dims = image as CanvasImageSource & { width?: number; height?: number; naturalWidth?: number; naturalHeight?: number };
    const iw = dims.naturalWidth || dims.width || 0; const ih = dims.naturalHeight || dims.height || 0;
    const base = cropRect(iw, ih, w, h, d.zoom);
    if (base) {
      const maxX = Math.max(0, base.width - w) / 2; const maxY = Math.max(0, base.height - h) / 2;
      ctx.drawImage(image, x + base.x - (d.panX / 100) * maxX, y + base.y - (d.panY / 100) * maxY, base.width, base.height);
    }
  } else {
    drawPaw(ctx, x + w / 2, y + h / 2 - 15, 54, '#8a9c87', .65);
    text(ctx, 'Tu foto aparecerá aquí', x + w / 2, y + h / 2 + 95, 22, '#59443a', 600, 'center', 5);
  }
  ctx.restore(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 10; ctx.beginPath();
  if (shape === 'circle') ctx.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, Math.PI * 2); else roundPath(ctx, x, y, w, h, shape === 'round' ? 45 : 12);
  ctx.stroke();
  if (d.isSample) { roundRect(ctx, x + w - 164, y + h - 58, 145, 38, 16, '#fffdf9'); text(ctx, 'MUESTRA', x + w - 91, y + h - 39, 15, '#59443a', 750, 'center', 4); }
}

function drawDetails(ctx: CanvasRenderingContext2D, d: CarnetData, centerX: number, y: number, h: number, p: typeof palettes.pastel, arrangement: 'one' | 'two') {
  const rows = [
    ['Soy', d.kind], ['Edad', d.age], ['Cumpleaños', d.birthday], ['Me encanta', d.food], ['Mi superpoder', d.superpower], ['Mi humano', d.human],
  ].filter((item) => item[1]);
  if (!rows.length) return;
  const maxRows = Math.min(rows.length, Math.max(1, Math.floor((h - y - 150) / (arrangement === 'one' ? 66 : 78))));
  const shown = rows.slice(0, Math.min(6, maxRows));
  if (arrangement === 'two') {
    const rowHeight = 68; const start = centerX - 400;
    shown.forEach(([label, value], i) => {
      const col = i % 2; const row = Math.floor(i / 2); const cx = start + col * 410;
      roundRect(ctx, cx, y + row * rowHeight, 390, 52, 18, p.secondary);
      text(ctx, String(label).toUpperCase(), cx + 18, y + row * rowHeight + 20, 14, p.accent, 750, 'left', 2);
      text(ctx, String(value), cx + 18, y + row * rowHeight + 42, 18, p.ink, 650, 'left', 4);
    });
  } else {
    shown.forEach(([label, value], i) => {
      text(ctx, `${String(label)}: ${String(value)}`, centerX, y + i * 58, 22, p.ink, 500, 'center', 7);
    });
  }
}

function drawName(ctx: CanvasRenderingContext2D, raw: string, x: number, y: number, size: number, color: string, weight: number) {
  const name = sanitizeText(raw || 'Tu mascota', 28);
  text(ctx, name, x, y, size, color, weight, 'center', 9, 'Georgia, serif');
}
function drawPersonality(ctx: CanvasRenderingContext2D, raw: string, x: number, y: number, color: string, size: number) {
  if (!raw) return;
  const value = sanitizeText(raw, 45);
  roundRect(ctx, x - Math.min(340, value.length * size * .32) - 18, y - 29, Math.min(680, value.length * size * .64 + 36), 46, 23, '#ffffffcc');
  text(ctx, value, x, y, size, color, 650, 'center', 8);
}
function signature(ctx: CanvasRenderingContext2D, x: number, y: number, color: string) {
  text(ctx, 'Patitas que Abrazan', x, y, 22, color, 650, 'center', 4);
  text(ctx, 'RECUERDO DECORATIVO · NO OFICIAL', x, y + 34, 13, color, 600, 'center', 4);
}
function title(ctx: CanvasRenderingContext2D, value: string, x: number, y: number, size: number, color: string, weight: number, align: CanvasTextAlign, spacing: number) {
  text(ctx, value, x, y, size, color, weight, align, spacing);
}
function text(ctx: CanvasRenderingContext2D, value: string, x: number, y: number, size: number, color: string, weight: number, align: CanvasTextAlign, maxWidth: number, family = 'system-ui, sans-serif') {
  ctx.fillStyle = color; ctx.font = `${weight} ${size}px ${family}`; ctx.textAlign = align; ctx.textBaseline = 'middle';
  const clean = sanitizeText(value, 80); ctx.fillText(clean, x, y, 1080 - maxWidth * 2);
}
function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number, fill: string, stroke?: string, lineWidth = 1) {
  roundPath(ctx, x, y, w, h, r); if (fill !== 'transparent') { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lineWidth; ctx.stroke(); }
}
function roundPath(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, Math.min(r, w / 2, h / 2));
}
function drawPaw(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, color: string, alpha = 1) {
  ctx.save(); ctx.globalAlpha = alpha; ctx.fillStyle = color;
  ctx.beginPath(); ctx.ellipse(x, y + size * .22, size * .35, size * .28, 0, 0, Math.PI * 2); ctx.fill();
  for (const [dx, dy, rx] of [[-.43, -.25, .16], [-.15, -.5, .15], [.18, -.5, .15], [.45, -.25, .16]]) {
    ctx.beginPath(); ctx.ellipse(x + dx * size, y + dy * size, rx * size, rx * 1.15 * size, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}
function drawHeart(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, color: string, alpha = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(size / 32, size / 32); ctx.globalAlpha = alpha; ctx.fillStyle = color;
  ctx.beginPath(); ctx.moveTo(0, 27); ctx.bezierCurveTo(-34, 4, -15, -12, 0, 2); ctx.bezierCurveTo(15, -12, 34, 4, 0, 27); ctx.fill(); ctx.restore();
}
