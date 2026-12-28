import { noise, pick } from './helpers.js';

const FONT = '800 160px Anybody, Impact, sans-serif';
const CANVAS_HEIGHT = 220;
const STEP = 2;
const ROW_GAP = 0.07;

/** Draws one row on an offscreen canvas and returns its filled pixels and their bounds. */
function rasterize(row, canvas, ctx) {
  ctx.font = FONT;
  const width = Math.ceil(ctx.measureText(row).width) + 10;
  canvas.width = width; // resizing also clears the canvas and resets the context
  canvas.height = CANVAS_HEIGHT;
  ctx.font = FONT;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(row, width / 2, CANVAS_HEIGHT / 2);

  const { data } = ctx.getImageData(0, 0, width, CANVAS_HEIGHT);
  const pixels = [];
  const bounds = { left: Infinity, right: 0, top: Infinity, bottom: 0 };
  for (let y = 0; y < CANVAS_HEIGHT; y += STEP) {
    for (let x = 0; x < width; x += STEP) {
      const alpha = data[(y * width + x) * 4 + 3];
      if (alpha <= 120) continue;
      pixels.push([x, y]);
      bounds.left = Math.min(bounds.left, x);
      bounds.right = Math.max(bounds.right, x);
      bounds.top = Math.min(bounds.top, y);
      bounds.bottom = Math.max(bounds.bottom, y);
    }
  }
  return { pixels, ...bounds };
}

/**
 * Fills text with particles. Every row is scaled to the same width, like a poster.
 * `maxStretch` limits how far rows may be stretched vertically to fill `halfHeight`.
 */
export function createText(rows, { centerX, centerY, halfWidth, halfHeight, maxStretch }) {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d', { willReadFrequently: true });

  const lines = rows.map((row) => {
    const line = rasterize(row, canvas, ctx);
    const naturalHeight = ((line.bottom - line.top) * 2 * halfWidth) / (line.right - line.left);
    return { ...line, naturalHeight };
  });

  const gaps = ROW_GAP * (lines.length - 1);
  const totalHeight = lines.reduce((sum, line) => sum + line.naturalHeight, 0);
  const scaleY = Math.min(maxStretch, (2 * halfHeight - gaps) / totalHeight);
  const width = 2 * halfWidth * Math.min(1, scaleY);

  let top = centerY + (totalHeight * scaleY + gaps) / 2;
  let area = 0;
  for (const line of lines) {
    const height = line.naturalHeight * scaleY;
    line.unitX = width / (line.right - line.left);
    line.unitY = height / (line.bottom - line.top);
    line.y = top;
    // Cumulative area: larger rows get more particles, so density stays even.
    area += line.pixels.length * line.unitX * line.unitY;
    line.areaEnd = area;
    top -= height + ROW_GAP;
  }

  return () => {
    const target = Math.random() * area;
    const line = lines.find((l) => l.areaEnd >= target);
    const [px, py] = pick(line.pixels);
    const jitter = () => (Math.random() - 0.5) * 2.6;
    return [
      centerX + (px - line.left + jitter()) * line.unitX - width / 2,
      line.y - (py - line.top + jitter()) * line.unitY,
      noise() * 0.05,
      0.85,
    ];
  };
}
