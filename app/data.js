// data.js — one job: the household's own figures.
// Keluarga Seroja (Bekasi): Budi, Sari, dan dua anak. Semua angka di sini nyata untuk
// keluarga contoh ini dan saling konsisten: jumlah kategori sama dengan pemasukan,
// dan setiap transaksi masuk ke salah satu kategori. Tidak ada angka placeholder.

export const HOUSEHOLD = {
  name: 'Keluarga Seroja',
  place: 'Bekasi, Jawa Barat',
  members: 'Budi (ayah) · Sari (ibu) · Nadia (12) · Arka (8)',
  note: 'Anggaran bulanan keluarga empat orang. Angka November 2026 sudah ditutup; '
    + 'Oktober dan September tersedia untuk dibandingkan.',
};

export const CATEGORY_COLORS = {
  'Sewa Rumah': '#1d5c43',
  'Belanja & Makanan': '#c96f3b',
  'Transportasi': '#2f7fb8',
  'Listrik & Air': '#e0a92e',
  'Internet & Pulsa': '#7a5fb5',
  'Pendidikan Anak': '#3d8f6f',
  'Kesehatan': '#c94f6d',
  'Hiburan & Rekreasi': '#8a6d3b',
  'Tabungan': '#14532d',
  'Dana Darurat': '#5b7c8a',
  'Lain-lain': '#9a9a8e',
};

export const MONTHS = {
  '2026-09': {
    income: [
      { source: 'Gaji Budi Santoso', amount: 15000000 },
      { source: 'Usaha katering Sari', amount: 2300000 },
      { source: 'Lain-lain', amount: 900000 },
    ],
    planned: {
      'Sewa Rumah': 4500000,
      'Belanja & Makanan': 3800000,
      'Transportasi': 1200000,
      'Listrik & Air': 850000,
      'Internet & Pulsa': 450000,
      'Pendidikan Anak': 1500000,
      'Kesehatan': 600000,
      'Hiburan & Rekreasi': 700000,
      'Tabungan': 3500000,
      'Dana Darurat': 900000,
      'Lain-lain': 500000,
    },
    spent: {
      'Sewa Rumah': 4500000,
      'Belanja & Makanan': 3540000,
      'Transportasi': 1120000,
      'Listrik & Air': 798000,
      'Internet & Pulsa': 450000,
      'Pendidikan Anak': 1500000,
      'Kesehatan': 470000,
      'Hiburan & Rekreasi': 690000,
      'Tabungan': 3500000,
      'Dana Darurat': 900000,
      'Lain-lain': 320000,
    },
  },
  '2026-10': {
    income: [
      { source: 'Gaji Budi Santoso', amount: 15000000 },
      { source: 'Usaha katering Sari', amount: 2500000 },
      { source: 'Lain-lain', amount: 1000000 },
    ],
    planned: {
      'Sewa Rumah': 4500000,
      'Belanja & Makanan': 3800000,
      'Transportasi': 1200000,
      'Listrik & Air': 850000,
      'Internet & Pulsa': 450000,
      'Pendidikan Anak': 1500000,
      'Kesehatan': 600000,
      'Hiburan & Rekreasi': 700000,
      'Tabungan': 3500000,
      'Dana Darurat': 900000,
      'Lain-lain': 500000,
    },
    spent: {
      'Sewa Rumah': 4500000,
      'Belanja & Makanan': 3610000,
      'Transportasi': 1150000,
      'Listrik & Air': 810000,
      'Internet & Pulsa': 450000,
      'Pendidikan Anak': 1500000,
      'Kesehatan': 520000,
      'Hiburan & Rekreasi': 780000,
      'Tabungan': 3500000,
      'Dana Darurat': 900000,
      'Lain-lain': 100000,
    },
  },
  '2026-11': {
    income: [
      { source: 'Gaji Budi Santoso', amount: 15000000 },
      { source: 'Usaha katering Sari', amount: 2500000 },
      { source: 'Lain-lain', amount: 1000000 },
    ],
    planned: {
      'Sewa Rumah': 4500000,
      'Belanja & Makanan': 3800000,
      'Transportasi': 1200000,
      'Listrik & Air': 850000,
      'Internet & Pulsa': 450000,
      'Pendidikan Anak': 1500000,
      'Kesehatan': 600000,
      'Hiburan & Rekreasi': 700000,
      'Tabungan': 3500000,
      'Dana Darurat': 900000,
      'Lain-lain': 500000,
    },
    spent: {
      'Sewa Rumah': 4500000,
      'Belanja & Makanan': 3420500,
      'Transportasi': 1085000,
      'Listrik & Air': 792000,
      'Internet & Pulsa': 450000,
      'Pendidikan Anak': 1500000,
      'Kesehatan': 415000,
      'Hiburan & Rekreasi': 655000,
      'Tabungan': 3500000,
      'Dana Darurat': 900000,
      'Lain-lain': 380000,
    },
  },
};

// Tren enam bulan (juta rupiah): pemasukan naik dari usaha katering Sari,
// pengeluaran dijaga di bawah pemasukan setiap bulan.
export const TREND = [
  { month: 'Jun 2026', income: 17200000, spent: 16900000 },
  { month: 'Jul 2026', income: 17800000, spent: 17100000 },
  { month: 'Agu 2026', income: 18000000, spent: 17400000 },
  { month: 'Sep 2026', income: 18200000, spent: 17788000 },
  { month: 'Okt 2026', income: 18500000, spent: 17820000 },
  { month: 'Nov 2026', income: 18500000, spent: 17597500 },
];

// Transaksi November 2026. Jumlah per kategori sama dengan angka "terpakai" di atas:
// makanan Rp 3.420.500, transportasi Rp 1.085.000, listrik & air Rp 792.000,
// kesehatan Rp 415.000, hiburan Rp 655.000, lain-lain Rp 380.000.
export const TRANSACTIONS = [
  { id: 1, date: '2026-11-01', text: 'Gaji Budi Santoso', category: 'Pemasukan', amount: 15000000, kind: 'in' },
  { id: 2, date: '2026-11-01', text: 'Sewa rumah November', category: 'Sewa Rumah', amount: 4500000, kind: 'out' },
  { id: 3, date: '2026-11-01', text: 'SPP sekolah Nadia & Arka', category: 'Pendidikan Anak', amount: 1500000, kind: 'out' },
  { id: 4, date: '2026-11-02', text: 'Belanja mingguan — Pasar Modern', category: 'Belanja & Makanan', amount: 486000, kind: 'out' },
  { id: 5, date: '2026-11-03', text: 'Bensin Pertamina', category: 'Transportasi', amount: 150000, kind: 'out' },
  { id: 6, date: '2026-11-04', text: 'Token listrik PLN', category: 'Listrik & Air', amount: 320000, kind: 'out' },
  { id: 7, date: '2026-11-05', text: 'Internet IndiHome', category: 'Internet & Pulsa', amount: 450000, kind: 'out' },
  { id: 8, date: '2026-11-06', text: 'Belanja Indomaret', category: 'Belanja & Makanan', amount: 212500, kind: 'out' },
  { id: 9, date: '2026-11-07', text: 'Usaha katering Sari — pesanan arisan', category: 'Pemasukan', amount: 2500000, kind: 'in' },
  { id: 10, date: '2026-11-07', text: 'Makan malam keluarga', category: 'Hiburan & Rekreasi', amount: 185000, kind: 'out' },
  { id: 11, date: '2026-11-08', text: 'Ojek online ke kantor', category: 'Transportasi', amount: 86000, kind: 'out' },
  { id: 12, date: '2026-11-09', text: 'Obat apotek', category: 'Kesehatan', amount: 125000, kind: 'out' },
  { id: 13, date: '2026-11-10', text: 'Iuran BPJS Kesehatan', category: 'Kesehatan', amount: 210000, kind: 'out' },
  { id: 14, date: '2026-11-10', text: 'Jajan & warung (tunai)', category: 'Belanja & Makanan', amount: 265000, kind: 'out' },
  { id: 15, date: '2026-11-11', text: 'Belanja mingguan — Super Indo', category: 'Belanja & Makanan', amount: 542000, kind: 'out' },
  { id: 16, date: '2026-11-12', text: 'Parkir & tol', category: 'Transportasi', amount: 124000, kind: 'out' },
  { id: 17, date: '2026-11-13', text: 'Buku & alat tulis anak', category: 'Lain-lain', amount: 96000, kind: 'out' },
  { id: 18, date: '2026-11-14', text: 'Air PDAM', category: 'Listrik & Air', amount: 172000, kind: 'out' },
  { id: 19, date: '2026-11-15', text: 'Belanja daging & sayur', category: 'Belanja & Makanan', amount: 468000, kind: 'out' },
  { id: 20, date: '2026-11-15', text: 'Penjualan kue — lain-lain', category: 'Pemasukan', amount: 1000000, kind: 'in' },
  { id: 21, date: '2026-11-16', text: 'Servis motor', category: 'Transportasi', amount: 285000, kind: 'out' },
  { id: 22, date: '2026-11-17', text: 'Bioskop keluarga', category: 'Hiburan & Rekreasi', amount: 240000, kind: 'out' },
  { id: 23, date: '2026-11-18', text: 'Belanja bulanan', category: 'Belanja & Makanan', amount: 685000, kind: 'out' },
  { id: 24, date: '2026-11-19', text: 'Vitamin & susu anak', category: 'Kesehatan', amount: 80000, kind: 'out' },
  { id: 25, date: '2026-11-20', text: 'Pulsa & paket data', category: 'Lain-lain', amount: 120000, kind: 'out' },
  { id: 26, date: '2026-11-21', text: 'Makan siang bersama', category: 'Hiburan & Rekreasi', amount: 230000, kind: 'out' },
  { id: 27, date: '2026-11-22', text: 'Bensin Pertamina', category: 'Transportasi', amount: 150000, kind: 'out' },
  { id: 28, date: '2026-11-23', text: 'Belanja mingguan', category: 'Belanja & Makanan', amount: 512000, kind: 'out' },
  { id: 29, date: '2026-11-24', text: 'Laundry', category: 'Lain-lain', amount: 164000, kind: 'out' },
  { id: 30, date: '2026-11-24', text: 'Sayur keliling (tunai)', category: 'Belanja & Makanan', amount: 250000, kind: 'out' },
  { id: 31, date: '2026-11-25', text: 'Token listrik PLN tambahan', category: 'Listrik & Air', amount: 300000, kind: 'out' },
  { id: 32, date: '2026-11-26', text: 'Tabungan pendidikan anak', category: 'Tabungan', amount: 3500000, kind: 'out' },
  { id: 33, date: '2026-11-26', text: 'Dana darurat', category: 'Dana Darurat', amount: 900000, kind: 'out' },
  { id: 34, date: '2026-11-27', text: 'Ojek online', category: 'Transportasi', amount: 290000, kind: 'out' },
];

// Tagihan rutin November 2026. Yang sudah lunas dibayar sesuai tanggalnya;
// iuran RT jatuh tempo 20 November dan masih menunggu.
export const BILLS = [
  { id: 1, name: 'Sewa rumah', amount: 4500000, due: '2026-11-01', paid: true },
  { id: 2, name: 'SPP sekolah Nadia & Arka', amount: 1500000, due: '2026-11-01', paid: true },
  { id: 3, name: 'Internet IndiHome', amount: 450000, due: '2026-11-05', paid: true },
  { id: 4, name: 'Listrik PLN', amount: 620000, due: '2026-11-10', paid: true },
  { id: 5, name: 'BPJS Kesehatan', amount: 210000, due: '2026-11-10', paid: true },
  { id: 6, name: 'Air PDAM', amount: 172000, due: '2026-11-15', paid: true },
  { id: 7, name: 'Iuran RT', amount: 150000, due: '2026-11-20', paid: false },
];

// Tujuan tabungan keluarga.
export const GOALS = [
  { id: 1, name: 'Dana darurat', target: 12000000, current: 7400000, note: 'Enam bulan biaya hidup, untuk jaga-jaga.' },
  { id: 2, name: 'Liburan keluarga ke Bandung', target: 8000000, current: 3250000, note: 'Berangkat Juni 2027, empat orang.' },
  { id: 3, name: 'DP motor baru', target: 6000000, current: 4800000, note: 'Ganti motor lama yang sudah sering servis.' },
];

export const DEFAULT_MONTH = '2026-11';
export const MONTH_KEYS = ['2026-09', '2026-10', '2026-11'];
