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
  animationFrame = 0,
) {
  const scale = width / 1080;
  const h = height / scale;
  const p = palettes[data.style] ?? palettes.pastel;
  ctx.save();
  ctx.scale(scale, scale);
  ctx.clearRect(0, 0, 1080, h);
  if (data.style === 'pastel') drawPastel(ctx, data, image, h, p);
  else if (data.style === 'elegante') drawElegant(ctx, data, image, h, p);
  else if (data.style === 'navidad') drawChristmas(ctx, data, image, h, p, animationFrame);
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

function drawChristmas(ctx: CanvasRenderingContext2D, d: CarnetData, image: CanvasImageSource | null, h: number, p: typeof palettes.navidad, animationFrame: number) {
  const background = ctx.createLinearGradient(0, 0, 1080, h);
  background.addColorStop(0, '#f4dfdf'); background.addColorStop(.52, '#fff8ef'); background.addColorStop(1, '#e5ece2');
  ctx.fillStyle = background; ctx.fillRect(0, 0, 1080, h);
  ctx.fillStyle = '#ffffff55'; ctx.beginPath(); ctx.arc(104, 200, 190, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#d9e3d455'; ctx.beginPath(); ctx.arc(1000, h - 150, 260, 0, Math.PI * 2); ctx.fill();
  roundRect(ctx, 38, 38, 1004, h - 76, 44, '#d5a39a');
  roundRect(ctx, 48, 48, 984, h - 96, 38, p.paper);
  roundRect(ctx, 66, 66, 948, h - 132, 28, 'transparent', '#d2b778', 2);
  drawGarland(ctx, animationFrame);
  title(ctx, 'UNA POSTAL LLENA DE CARIÑO', 540, 158, 16, p.accent, 750, 'center', 5);
  text(ctx, 'Felices fiestas', 540, 198, 40, p.ink, 650, 'center', 8, 'Georgia, serif');
  ctx.save(); ctx.strokeStyle = '#d2b778'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(420, 226); ctx.lineTo(660, 226); ctx.stroke(); ctx.restore();
  const photoHeight = Math.min(440, h * .32);
  const photoY = 244;
  ctx.save(); ctx.shadowColor = '#59443a30'; ctx.shadowBlur = 28; ctx.shadowOffsetY = 12;
  roundRect(ctx, 246, photoY - 12, 588, photoHeight + 24, 30, '#c9a765'); ctx.restore();
  roundRect(ctx, 246, photoY - 12, 588, photoHeight + 24, 30, '#c9a765');
  photo(ctx, image, 260, photoY + 2, 560, photoHeight, 'round', d, p.tint);
  drawSnow(ctx, h, animationFrame);
  drawReindeer(ctx, 886, photoY + photoHeight * .74, animationFrame);
  drawSnowdrift(ctx, h);
  const nameY = photoY + photoHeight + 70;
  drawName(ctx, d.name, 540, nameY, 62, p.ink, 700);
  text(ctx, 'UN RECUERDO PARA TODA LA FAMILIA', 540, nameY + 56, 15, p.accent, 750, 'center', 4);
  const greeting = sanitizeText(d.greeting || 'Que estas fiestas estén llenas de cariño y buenos momentos.', 60);
  text(ctx, greeting, 540, nameY + 105, 22, p.ink, 550, 'center', 14);
  if (d.human) text(ctx, `Con cariño, ${sanitizeText(d.human, 28)}`, 540, nameY + 154, 20, p.accent, 700, 'center', 8);
  drawHeart(ctx, 540, h - 155, 22, p.accent, .85);
  signature(ctx, 540, h - 115, p.ink);
}

function drawGarland(ctx: CanvasRenderingContext2D, frame: number) {
  ctx.save(); ctx.strokeStyle = '#728d78'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(98, 99); ctx.quadraticCurveTo(540, 151, 982, 99); ctx.stroke();
  const bulbs = ['#c86d62', '#d9b866', '#7fa38a', '#d893a3', '#d9b866', '#c86d62', '#7fa38a'];
  bulbs.forEach((color, i) => {
    const x = 132 + i * 136; const y = 102 + Math.sin((i / 6) * Math.PI) * 31;
    const glow = .48 + .32 * Math.sin((frame + i * 2) * Math.PI / 4) ** 2;
    ctx.globalAlpha = .12 * glow; ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x, y, 22, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = glow; ctx.beginPath(); ctx.arc(x, y, 7, 0, Math.PI * 2); ctx.fill();
  });
  ctx.restore();
}

function drawSnow(ctx: CanvasRenderingContext2D, h: number, frame: number) {
  ctx.save();
  const fallRange = Math.max(100, h - 170);
  for (let i = 0; i < 23; i++) {
    const x = 94 + ((i * 193 + Math.round(14 * Math.sin((frame % 24) * Math.PI / 12 + i))) % 892);
    const y = 78 + ((i * 137 + (frame % 24) * fallRange * (1 + (i % 3)) / 24) % fallRange);
    const radius = 2 + (i % 4);
    ctx.globalAlpha = .45 + (i % 3) * .15; ctx.fillStyle = i % 4 === 0 ? '#fff7df' : '#f8fff8';
    ctx.beginPath(); ctx.arc(x, y, radius, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function drawSnowdrift(ctx: CanvasRenderingContext2D, h: number) {
  ctx.save(); ctx.fillStyle = '#edf3e8'; ctx.beginPath(); ctx.moveTo(55, h - 185);
  ctx.bezierCurveTo(255, h - 225, 325, h - 137, 526, h - 179);
  ctx.bezierCurveTo(735, h - 224, 840, h - 139, 1025, h - 190);
  ctx.lineTo(1025, h - 52); ctx.quadraticCurveTo(1025, h - 38, 1008, h - 38);
  ctx.lineTo(72, h - 38); ctx.quadraticCurveTo(55, h - 38, 55, h - 55); ctx.closePath(); ctx.fill();
  ctx.restore();
}

function drawReindeer(ctx: CanvasRenderingContext2D, x: number, y: number, frame: number) {
  ctx.save(); ctx.translate(x, y + Math.sin((frame % 8) * Math.PI / 4) * 7); ctx.scale(.95, .95);
  ctx.strokeStyle = '#805337'; ctx.lineWidth = 8; ctx.lineCap = 'round';
  for (const side of [-1, 1]) {
    ctx.beginPath(); ctx.moveTo(side * 20, -40); ctx.lineTo(side * 26, -68); ctx.lineTo(side * 38, -79); ctx.moveTo(side * 27, -67); ctx.lineTo(side * 18, -82); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(side * 40, -20); ctx.lineTo(side * 51, -29); ctx.lineTo(side * 59, -21); ctx.fillStyle = '#b77b57'; ctx.fill();
  }
  ctx.fillStyle = '#b77b57'; ctx.beginPath(); ctx.ellipse(0, 0, 44, 49, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f2d5b8'; ctx.beginPath(); ctx.ellipse(0, 17, 26, 25, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#4b382d';
  for (const side of [-1, 1]) { ctx.beginPath(); ctx.arc(side * 15, -7, 4, 0, Math.PI * 2); ctx.fill(); }
  ctx.fillStyle = '#ef6260'; ctx.beginPath(); ctx.arc(0, 12, 9, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#d74f47'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(-32, 30); ctx.quadraticCurveTo(0, 43, 32, 29); ctx.stroke();
  ctx.fillStyle = '#f6cc69'; ctx.beginPath(); ctx.arc(0, 42, 6, 0, Math.PI * 2); ctx.fill();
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
