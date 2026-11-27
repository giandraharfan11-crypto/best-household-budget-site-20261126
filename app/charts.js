// charts.js — one job: draw the site's charts on <canvas> with plain 2D drawing.
// No library, no network: every pixel comes from the numbers passed in.

import { CATEGORY_COLORS } from './data.js';
import { rupiahShort } from './format.js';

function setupCanvas(canvas, height) {
  const ratio = window.devicePixelRatio || 1;
  const width = canvas.clientWidth || canvas.parentElement.clientWidth || 600;
  canvas.width = Math.round(width * ratio);
  canvas.height = Math.round(height * ratio);
  canvas.style.height = height + 'px';
  const ctx = canvas.getContext('2d');
  ctx.scale(ratio, ratio);
  ctx.clearRect(0, 0, width, height);
  return { ctx, width, height };
}

function text(ctx, str, x, y, size, color, weight, align) {
  ctx.fillStyle = color;
  ctx.font = (weight || 400) + ' ' + size + 'px system-ui, -apple-system, "Segoe UI", sans-serif';
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

// Donut: share of each spending category. Savings categories are drawn too,
// so the ring adds up to everything the household spent.
export function drawDonut(canvas, entries) {
  const total = entries.reduce((sum, entry) => sum + entry.value, 0);
  if (!total) return;
  const { ctx, width, height } = setupCanvas(canvas, 260);
  const cx = width / 2;
  const cy = height / 2;
  const outer = Math.min(width, height) / 2 - 14;
  const inner = outer * 0.62;
  let angle = -Math.PI / 2;
  for (const entry of entries) {
    const slice = (entry.value / total) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, outer, angle, angle + slice);
    ctx.closePath();
    ctx.fillStyle = entry.color || '#888888';
    ctx.fill();
    angle += slice;
  }
  ctx.globalCompositeOperation = 'destination-out';
  ctx.beginPath();
  ctx.arc(cx, cy, inner, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalCompositeOperation = 'source-over';
  text(ctx, 'Terpakai', cx, cy - 16, 13, '#6b7280', 400, 'center');
  text(ctx, rupiahShort(total), cx, cy + 8, 17, '#22302a', 700, 'center');
  text(ctx, 'dari ' + entries.length + ' kategori', cx, cy + 30, 11, '#6b7280', 400, 'center');
}

// Grouped bars: income vs spending for the last six months.
export function drawTrend(canvas, rows) {
  const { ctx, width, height } = setupCanvas(canvas, 240);
  const padLeft = 76;
  const padRight = 12;
  const padTop = 28;
  const padBottom = 30;
  const plotWidth = width - padLeft - padRight;
  const plotHeight = height - padTop - padBottom;
  const max = Math.max(...rows.map((row) => Math.max(row.income, row.spent))) * 1.08;
  const groupWidth = plotWidth / rows.length;
  const barWidth = Math.min(26, (groupWidth - 18) / 2);
  ctx.strokeStyle = '#e5ddd0';
  ctx.lineWidth = 1;
  for (let i = 0; i <= 4; i++) {
    const y = padTop + (plotHeight * i) / 4;
    ctx.beginPath();
    ctx.moveTo(padLeft, y);
    ctx.lineTo(width - padRight, y);
    ctx.stroke();
    const value = max * (1 - i / 4);
    text(ctx, rupiahShort(value), padLeft - 8, y, 11, '#6b7280', 400, 'right');
  }
  rows.forEach((row, i) => {
    const gx = padLeft + groupWidth * i + groupWidth / 2;
    const incomeH = (row.income / max) * plotHeight;
    const spentH = (row.spent / max) * plotHeight;
    ctx.fillStyle = '#1d5c43';
    ctx.fillRect(gx - barWidth - 2, padTop + plotHeight - incomeH, barWidth, incomeH);
    ctx.fillStyle = '#c96f3b';
    ctx.fillRect(gx + 2, padTop + plotHeight - spentH, barWidth, spentH);
    text(ctx, row.month, gx, height - 12, 11, '#4b5563', 400, 'center');
  });
  text(ctx, 'Pemasukan', padLeft, 8, 11, '#1d5c43', 700, 'left');
  text(ctx, 'Pengeluaran', padLeft + 92, 8, 11, '#c96f3b', 700, 'left');
}

// Horizontal bars: planned vs spent per category, for the report page.
export function drawCategoryBars(canvas, rows) {
  const rowHeight = 34;
  const height = rows.length * rowHeight + 46;
  const { ctx, width } = setupCanvas(canvas, height);
  const padLeft = 150;
  const padRight = 86;
  const plotWidth = width - padLeft - padRight;
  const max = Math.max(...rows.map((row) => Math.max(row.planned, row.spent))) * 1.05;
  text(ctx, 'Rencana', padLeft, 10, 11, '#1d5c43', 700, 'left');
  text(ctx, 'Terpakai', padLeft + 74, 10, 11, '#c96f3b', 700, 'left');
  rows.forEach((row, i) => {
    const y = 28 + i * rowHeight;
    text(ctx, row.name, padLeft - 10, y + 8, 12, '#22302a', 600, 'right');
    ctx.fillStyle = '#d7e8dd';
    ctx.fillRect(padLeft, y, (row.planned / max) * plotWidth, 9);
    ctx.fillStyle = '#f3d9c8';
    ctx.fillRect(padLeft, y + 11, (row.spent / max) * plotWidth, 9);
    text(ctx, rupiahShort(row.spent), padLeft + plotWidth + 8, y + 10, 11, '#22302a', 600, 'left');
  });
}

export { CATEGORY_COLORS };
