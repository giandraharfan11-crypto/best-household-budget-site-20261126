// format.js — one job: turn numbers and dates into readable Indonesian text.
// Everything here is pure: no DOM, no network, no storage.

export function rupiah(amount) {
  const value = Math.round(Number(amount) || 0);
  return 'Rp ' + value.toLocaleString('id-ID');
}

export function rupiahShort(amount) {
  const value = Number(amount) || 0;
  const abs = Math.abs(value);
  if (abs >= 1_000_000_000) return 'Rp ' + trimNumber(value / 1_000_000_000) + ' M';
  if (abs >= 1_000_000) return 'Rp ' + trimNumber(value / 1_000_000) + ' jt';
  if (abs >= 1_000) return 'Rp ' + trimNumber(value / 1_000) + ' rb';
  return rupiah(value);
}

function trimNumber(n) {
  return (Math.round(n * 100) / 100).toLocaleString('id-ID');
}

export function percent(part, whole) {
  if (!whole) return '0%';
  return ((part / whole) * 100).toLocaleString('id-ID', { maximumFractionDigits: 1 }) + '%';
}

const MONTH_NAMES = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];

export function monthLabel(yearMonth) {
  const [year, month] = yearMonth.split('-').map(Number);
  return MONTH_NAMES[month - 1] + ' ' + year;
}

export function dateLabel(isoDate) {
  const [year, month, day] = isoDate.split('-').map(Number);
  return day + ' ' + MONTH_NAMES[month - 1] + ' ' + year;
}

export function escapeHtml(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
