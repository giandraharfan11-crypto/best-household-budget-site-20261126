// app.js — one job: run the site. State, routing, every page, every control.
// The figures come from data.js, the words from format.js, the pictures from charts.js.
// State lives in memory and is saved to this browser only (localStorage, guarded);
// the site never talks to a network.

import {
  HOUSEHOLD, MONTHS, TRANSACTIONS, BILLS, GOALS, TREND,
  CATEGORY_COLORS, DEFAULT_MONTH, MONTH_KEYS,
} from './data.js';
import { rupiah, rupiahShort, percent, monthLabel, dateLabel, escapeHtml } from './format.js';
import { drawDonut, drawTrend, drawCategoryBars } from './charts.js';

const STORAGE_KEY = 'kasseroja-v1';
const NEEDS = ['Sewa Rumah', 'Belanja & Makanan', 'Transportasi', 'Listrik & Air', 'Internet & Pulsa', 'Pendidikan Anak', 'Kesehatan'];
const WANTS = ['Hiburan & Rekreasi', 'Lain-lain'];
const SAVES = ['Tabungan', 'Dana Darurat'];

function defaultState() {
  return {
    month: DEFAULT_MONTH,
    months: JSON.parse(JSON.stringify(MONTHS)),
    transactions: JSON.parse(JSON.stringify(TRANSACTIONS)),
    bills: JSON.parse(JSON.stringify(BILLS)),
    goals: JSON.parse(JSON.stringify(GOALS)),
    nextTransactionId: TRANSACTIONS.length + 1,
    nextBillId: BILLS.length + 1,
    nextGoalId: GOALS.length + 1,
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    const saved = JSON.parse(raw);
    const fresh = defaultState();
    return { ...fresh, ...saved, months: { ...fresh.months, ...(saved.months || {}) } };
  } catch {
    return defaultState();
  }
}

let state = loadState();

function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // A browser that refuses storage still runs the site; the data just does not persist.
  }
}

// ---------- figures ----------

function monthData() {
  return state.months[state.month];
}

function incomeTotal(monthKey) {
  return state.months[monthKey].income.reduce((sum, row) => sum + row.amount, 0);
}

function plannedTotal(monthKey) {
  return Object.values(state.months[monthKey].planned).reduce((sum, v) => sum + v, 0);
}

function spentTotal(monthKey) {
  return Object.values(state.months[monthKey].spent).reduce((sum, v) => sum + v, 0);
}

function savingsTotal(monthKey) {
  const spent = state.months[monthKey].spent;
  return SAVES.reduce((sum, name) => sum + (spent[name] || 0), 0);
}

function groupShare(monthKey, names) {
  const planned = state.months[monthKey].planned;
  const total = plannedTotal(monthKey);
  const group = names.reduce((sum, name) => sum + (planned[name] || 0), 0);
  return { amount: group, share: total ? group / total : 0 };
}

function categoryEntries(monthKey, which) {
  const source = state.months[monthKey][which];
  return Object.entries(source)
    .map(([name, value]) => ({ name, value, color: CATEGORY_COLORS[name] || '#9a9a8e' }))
    .sort((a, b) => b.value - a.value);
}

// ---------- shell ----------

const NAV = [
  ['#/', 'Dasbor'],
  ['#/perencana', 'Perencana'],
  ['#/transaksi', 'Transaksi'],
  ['#/tagihan', 'Tagihan'],
  ['#/tujuan', 'Tujuan'],
  ['#/laporan', 'Laporan'],
];

function route() {
  const hash = location.hash || '#/';
  const found = NAV.find(([path]) => hash === path || hash.startsWith(path + '/'));
  return found ? found[0] : '#/';
}

function shell(inner) {
  const current = route();
  const links = NAV.map(([path, label]) =>
    `<a href="${path}" class="${current === path ? 'active' : ''}">${label}</a>`).join('');
  const options = MONTH_KEYS.map((key) =>
    `<option value="${key}" ${state.month === key ? 'selected' : ''}>${monthLabel(key)}</option>`).join('');
  return `
  <header class="site-header">
    <div class="brand">
      <div class="brand-mark">Ks</div>
      <div>
        <h1>KasSeroja</h1>
        <p>Anggaran rumah tangga &middot; ${escapeHtml(HOUSEHOLD.name)} &middot; ${escapeHtml(HOUSEHOLD.place)}</p>
      </div>
    </div>
    <label class="month-picker">Bulan
      <select id="monthSelect" aria-label="Pilih bulan">${options}</select>
    </label>
  </header>
  <nav class="site-nav" aria-label="Halaman">${links}</nav>
  <main id="view">${inner}</main>
  <footer class="site-footer">
    <p>${escapeHtml(HOUSEHOLD.members)}. ${escapeHtml(HOUSEHOLD.note)}</p>
    <p>Data tersimpan di peramban ini saja. Situs ini bekerja tanpa jaringan.</p>
    <button id="resetData" class="btn btn-ghost" type="button">Kembalikan data contoh</button>
  </footer>`;
}

function pageTitle(title, subtitle) {
  return `<div class="page-head"><h2>${title}</h2><p>${subtitle}</p></div>`;
}

// ---------- pages ----------

function pageDashboard() {
  const key = state.month;
  const income = incomeTotal(key);
  const spent = spentTotal(key);
  const left = income - spent;
  const saved = savingsTotal(key);
  const entries = categoryEntries(key, 'spent');
  const unpaid = state.bills.filter((bill) => !bill.paid);
  const needs = groupShare(key, NEEDS);
  const wants = groupShare(key, WANTS);
  const saves = groupShare(key, SAVES);
  const legend = entries.map((entry) => `
    <li><span class="chip" style="background:${entry.color}"></span>
      <span class="legend-name">${escapeHtml(entry.name)}</span>
      <span class="legend-value">${rupiah(entry.value)}</span>
      <span class="legend-pct">${percent(entry.value, spent)}</span></li>`).join('');
  const billRows = state.bills.map((bill) => `
    <li class="${bill.paid ? 'paid' : 'due'}">
      <span>${escapeHtml(bill.name)}</span>
      <span>${rupiah(bill.amount)}</span>
      <span>${bill.paid ? 'Lunas' : 'Jatuh tempo ' + dateLabel(bill.due)}</span>
    </li>`).join('');
  const goalRows = state.goals.map((goal) => `
    <li>
      <div class="goal-line"><span>${escapeHtml(goal.name)}</span>
      <span>${rupiah(goal.current)} / ${rupiah(goal.target)}</span></div>
      <div class="bar"><span style="width:${Math.min(100, (goal.current / goal.target) * 100)}%"></span></div>
    </li>`).join('');
  return pageTitle('Dasbor ' + monthLabel(key), 'Ringkasan uang keluarga bulan ini: masuk, keluar, sisa, dan tabungan.') + `
  <section class="stats">
    <article class="stat"><span>Pemasukan</span><strong>${rupiah(income)}</strong><small>${state.months[key].income.length} sumber</small></article>
    <article class="stat"><span>Terpakai</span><strong>${rupiah(spent)}</strong><small>${percent(spent, income)} dari pemasukan</small></article>
    <article class="stat ${left < 0 ? 'danger' : 'good'}"><span>Sisa anggaran</span><strong>${rupiah(left)}</strong><small>${left < 0 ? 'Melewati pemasukan' : 'Masih dalam anggaran'}</small></article>
    <article class="stat"><span>Ditabung bulan ini</span><strong>${rupiah(saved)}</strong><small>${percent(saved, income)} dari pemasukan</small></article>
  </section>
  <section class="grid-2">
    <article class="card">
      <h3>Ke mana uang pergi</h3>
      <canvas id="donut" aria-label="Diagram lingkaran pengeluaran per kategori"></canvas>
      <ul class="legend">${legend}</ul>
    </article>
    <article class="card">
      <h3>Enam bulan terakhir</h3>
      <canvas id="trend" aria-label="Grafik pemasukan dan pengeluaran enam bulan"></canvas>
      <p class="muted">Setiap bulan pengeluaran dijaga di bawah pemasukan. ${monthLabel(key)} menutup dengan sisa ${rupiah(left)}.</p>
      <h3 class="subhead">Aturan 50 / 30 / 20</h3>
      <ul class="rule503020">
        <li><span>Kebutuhan</span><div class="bar"><span style="width:${Math.round(needs.share * 100)}%"></span></div><b>${percent(needs.amount, income)}</b><small>target 50%</small></li>
        <li><span>Keinginan</span><div class="bar"><span style="width:${Math.round(wants.share * 100)}%"></span></div><b>${percent(wants.amount, income)}</b><small>target 30%</small></li>
        <li><span>Tabungan</span><div class="bar"><span style="width:${Math.round(saves.share * 100)}%"></span></div><b>${percent(saves.amount, income)}</b><small>target 20%</small></li>
      </ul>
      <p class="muted">Keluarga Seroja menabung di atas target karena sewa sudah termasuk kebutuhan pokok yang besar.</p>
    </article>
  </section>
  <section class="grid-2">
    <article class="card">
      <h3>Tagihan bulan ini</h3>
      <ul class="bill-list">${billRows}</ul>
      <p class="muted">${unpaid.length ? unpaid.length + ' tagihan belum lunas: ' + unpaid.map((b) => escapeHtml(b.name)).join(', ') + '.' : 'Semua tagihan bulan ini sudah lunas.'}</p>
      <a class="btn" href="#/tagihan">Kelola tagihan</a>
    </article>
    <article class="card">
      <h3>Tujuan tabungan</h3>
      <ul class="goal-list">${goalRows}</ul>
      <a class="btn" href="#/tujuan">Lihat semua tujuan</a>
    </article>
  </section>`;
}

function pagePlanner() {
  const key = state.month;
  const data = monthData();
  const rows = categoryEntries(key, 'planned').map((entry) => {
    const spent = data.spent[entry.name] || 0;
    const left = entry.value - spent;
    const used = entry.value ? Math.min(100, (spent / entry.value) * 100) : 0;
    return `<tr>
      <td><span class="chip" style="background:${entry.color}"></span> ${escapeHtml(entry.name)}</td>
      <td><input type="number" min="0" step="5000" value="${entry.value}" data-category="${escapeHtml(entry.name)}" class="planned-input" aria-label="Rencana ${escapeHtml(entry.name)}"></td>
      <td>${rupiah(spent)}</td>
      <td class="${left < 0 ? 'over' : ''}">${rupiah(left)}</td>
      <td><div class="bar"><span style="width:${used}%"></span></div><small>${percent(spent, entry.value)} terpakai</small></td>
      <td><button type="button" class="btn btn-ghost btn-small" data-delete-category="${escapeHtml(entry.name)}">Hapus</button></td>
    </tr>`;
  }).join('');
  const needs = groupShare(key, NEEDS);
  const wants = groupShare(key, WANTS);
  const saves = groupShare(key, SAVES);
  return pageTitle('Perencana anggaran', 'Ubah angka rencana di bawah ini — total, sisa, dan panduan 50/30/20 langsung ikut berubah.') + `
  <section class="card">
    <div class="planner-total">
      <div><span>Total rencana</span><strong id="plannedTotal">${rupiah(plannedTotal(key))}</strong></div>
      <div><span>Pemasukan ${monthLabel(key)}</span><strong>${rupiah(incomeTotal(key))}</strong></div>
      <div><span>Sisa dari rencana</span><strong id="plannedLeft">${rupiah(incomeTotal(key) - plannedTotal(key))}</strong></div>
    </div>
    <table class="table">
      <thead><tr><th>Kategori</th><th>Rencana</th><th>Terpakai</th><th>Sisa</th><th>Kemajuan</th><th></th></tr></thead>
      <tbody>${rows}</tbody>
    </table>
    <form id="addCategory" class="inline-form">
      <input type="text" id="newCategoryName" placeholder="Kategori baru, contoh: Langganan gym" required maxlength="40">
      <input type="number" id="newCategoryAmount" placeholder="Rencana (Rp)" min="0" step="5000" required>
      <button class="btn" type="submit">Tambah kategori</button>
    </form>
    <p class="muted">Kategori baru masuk ke kelompok Keinginan pada panduan 50/30/20. Menghapus kategori juga menghapus angka terpakainya bulan ini.</p>
  </section>
  <section class="card">
    <h3>Panduan 50 / 30 / 20</h3>
    <ul class="rule503020">
      <li><span>Kebutuhan — 50%</span><div class="bar"><span style="width:${Math.round(needs.share * 100)}%"></span></div><b>${rupiah(needs.amount)}</b><small>${percent(needs.amount, incomeTotal(key))} dari pemasukan</small></li>
      <li><span>Keinginan — 30%</span><div class="bar"><span style="width:${Math.round(wants.share * 100)}%"></span></div><b>${rupiah(wants.amount)}</b><small>${percent(wants.amount, incomeTotal(key))} dari pemasukan</small></li>
      <li><span>Tabungan — 20%</span><div class="bar"><span style="width:${Math.round(saves.share * 100)}%"></span></div><b>${rupiah(saves.amount)}</b><small>${percent(saves.amount, incomeTotal(key))} dari pemasukan</small></li>
    </ul>
  </section>`;
}

function pageTransactions() {
  const list = [...state.transactions].sort((a, b) => (a.date < b.date ? 1 : -1));
  const income = list.filter((t) => t.kind === 'in').reduce((s, t) => s + t.amount, 0);
  const out = list.filter((t) => t.kind === 'out').reduce((s, t) => s + t.amount, 0);
  const categories = [...new Set(list.map((t) => t.category))].sort();
  const options = ['Semua kategori', ...categories].map((c) => `<option>${escapeHtml(c)}</option>`).join('');
  const rows = list.map((t) => `
    <tr data-category="${escapeHtml(t.category)}" data-kind="${t.kind}">
      <td>${dateLabel(t.date)}</td>
      <td>${escapeHtml(t.text)}</td>
      <td><span class="chip" style="background:${CATEGORY_COLORS[t.category] || '#9a9a8e'}"></span> ${escapeHtml(t.category)}</td>
      <td class="${t.kind === 'in' ? 'in' : 'out'}">${t.kind === 'in' ? '+' : '−'} ${rupiah(t.amount)}</td>
      <td><button type="button" class="btn btn-ghost btn-small" data-delete-transaction="${t.id}">Hapus</button></td>
    </tr>`).join('');
  return pageTitle('Transaksi November 2026', 'Semua uang masuk dan keluar bulan ini, per tanggal. Tambah atau hapus transaksi — angka kategori ikut berubah.') + `
  <section class="stats">
    <article class="stat"><span>Uang masuk</span><strong>${rupiah(income)}</strong><small>${list.filter((t) => t.kind === 'in').length} transaksi</small></article>
    <article class="stat"><span>Uang keluar</span><strong>${rupiah(out)}</strong><small>${list.filter((t) => t.kind === 'out').length} transaksi</small></article>
    <article class="stat"><span>Selisih</span><strong>${rupiah(income - out)}</strong><small>Sama dengan sisa anggaran November</small></article>
  </section>
  <section class="card">
    <div class="filters">
      <label>Saring kategori
        <select id="filterCategory">${options}</select>
      </label>
      <label>Saring jenis
        <select id="filterKind">
          <option value="all">Semua</option>
          <option value="in">Uang masuk</option>
          <option value="out">Uang keluar</option>
        </select>
      </label>
    </div>
    <table class="table">
      <thead><tr><th>Tanggal</th><th>Keterangan</th><th>Kategori</th><th>Jumlah</th><th></th></tr></thead>
      <tbody id="transactionRows">${rows}</tbody>
    </table>
    <p class="muted" id="transactionCount">${list.length} transaksi. Jumlah per kategori sama dengan angka terpakai pada Perencana.</p>
  </section>
  <section class="card">
    <h3>Tambah transaksi</h3>
    <form id="addTransaction" class="form-grid">
      <label>Tanggal<input type="date" id="txDate" value="2026-11-27" min="2026-11-01" max="2026-11-30" required></label>
      <label>Keterangan<input type="text" id="txText" placeholder="Contoh: Belanja sayur" required maxlength="60"></label>
      <label>Kategori
        <select id="txCategory">
          ${Object.keys(CATEGORY_COLORS).map((c) => `<option>${escapeHtml(c)}</option>`).join('')}
          <option>Pemasukan</option>
        </select>
      </label>
      <label>Jenis
        <select id="txKind"><option value="out">Uang keluar</option><option value="in">Uang masuk</option></select>
      </label>
      <label>Jumlah (Rp)<input type="number" id="txAmount" min="1000" step="500" placeholder="150000" required></label>
      <button class="btn" type="submit">Simpan transaksi</button>
    </form>
  </section>`;
}

function pageBills() {
  const total = state.bills.reduce((s, b) => s + b.amount, 0);
  const paid = state.bills.filter((b) => b.paid).reduce((s, b) => s + b.amount, 0);
  const rows = [...state.bills].sort((a, b) => (a.due < b.due ? -1 : 1)).map((bill) => `
    <tr class="${bill.paid ? 'paid' : 'due'}">
      <td>${escapeHtml(bill.name)}</td>
      <td>${rupiah(bill.amount)}</td>
      <td>${dateLabel(bill.due)}</td>
      <td>${bill.paid ? 'Lunas' : 'Belum lunas'}</td>
      <td><button type="button" class="btn btn-small" data-toggle-bill="${bill.id}">${bill.paid ? 'Batalkan lunas' : 'Tandai lunas'}</button></td>
    </tr>`).join('');
  return pageTitle('Tagihan rutin', 'Tagihan yang datang setiap bulan, lengkap dengan jatuh tempo dan statusnya.') + `
  <section class="stats">
    <article class="stat"><span>Total tagihan</span><strong>${rupiah(total)}</strong><small>${state.bills.length} tagihan</small></article>
    <article class="stat"><span>Sudah dibayar</span><strong>${rupiah(paid)}</strong><small>${state.bills.filter((b) => b.paid).length} tagihan</small></article>
    <article class="stat"><span>Belum dibayar</span><strong>${rupiah(total - paid)}</strong><small>${state.bills.filter((b) => !b.paid).length} tagihan</small></article>
  </section>
  <section class="card">
    <table class="table">
      <thead><tr><th>Tagihan</th><th>Jumlah</th><th>Jatuh tempo</th><th>Status</th><th></th></tr></thead>
      <tbody>${rows}</tbody>
    </table>
    <form id="addBill" class="inline-form">
      <input type="text" id="newBillName" placeholder="Nama tagihan, contoh: Langganan air galon" required maxlength="40">
      <input type="number" id="newBillAmount" placeholder="Jumlah (Rp)" min="1000" step="1000" required>
      <input type="date" id="newBillDue" value="2026-12-05" min="2026-11-01" max="2026-12-31" required>
      <button class="btn" type="submit">Tambah tagihan</button>
    </form>
  </section>`;
}

function pageGoals() {
  const cards = state.goals.map((goal) => {
    const pct = Math.min(100, (goal.current / goal.target) * 100);
    const done = goal.current >= goal.target;
    return `<article class="card goal-card">
      <h3>${escapeHtml(goal.name)}</h3>
      <p class="muted">${escapeHtml(goal.note)}</p>
      <div class="goal-numbers"><strong>${rupiah(goal.current)}</strong><span>dari ${rupiah(goal.target)}</span></div>
      <div class="bar bar-tall"><span style="width:${pct}%"></span></div>
      <p class="${done ? 'good' : 'muted'}">${done ? 'Tercapai — selamat!' : percent(goal.current, goal.target) + ' tercapai · kurang ' + rupiah(goal.target - goal.current)}</p>
      <form class="inline-form" data-add-funds="${goal.id}">
        <input type="number" min="1000" step="1000" placeholder="Tambah dana (Rp)" required aria-label="Tambah dana ${escapeHtml(goal.name)}">
        <button class="btn" type="submit">Tambah dana</button>
      </form>
    </article>`;
  }).join('');
  const totalCurrent = state.goals.reduce((s, g) => s + g.current, 0);
  const totalTarget = state.goals.reduce((s, g) => s + g.target, 0);
  return pageTitle('Tujuan tabungan', 'Tiga tujuan keluarga Seroja. Tambah dana kapan pun ada sisa — progresnya langsung naik.') + `
  <section class="stats">
    <article class="stat"><span>Total terkumpul</span><strong>${rupiah(totalCurrent)}</strong><small>dari ${rupiah(totalTarget)} target</small></article>
    <article class="stat"><span>Kemajuan gabungan</span><strong>${percent(totalCurrent, totalTarget)}</strong><small>${state.goals.length} tujuan aktif</small></article>
  </section>
  <section class="grid-2">${cards}</section>
  <section class="card">
    <h3>Buat tujuan baru</h3>
    <form id="addGoal" class="form-grid">
      <label>Nama tujuan<input type="text" id="newGoalName" placeholder="Contoh: Biaya masuk SMP Nadia" required maxlength="50"></label>
      <label>Target (Rp)<input type="number" id="newGoalTarget" min="100000" step="50000" placeholder="5000000" required></label>
      <label>Sudah terkumpul (Rp)<input type="number" id="newGoalCurrent" min="0" step="50000" value="0" required></label>
      <button class="btn" type="submit">Simpan tujuan</button>
    </form>
  </section>`;
}

function pageReports() {
  const key = state.month;
  const data = monthData();
  const monthRows = MONTH_KEYS.map((k) => `
    <tr>
      <td>${monthLabel(k)}</td>
      <td>${rupiah(incomeTotal(k))}</td>
      <td>${rupiah(spentTotal(k))}</td>
      <td>${rupiah(incomeTotal(k) - spentTotal(k))}</td>
      <td>${percent(savingsTotal(k), incomeTotal(k))}</td>
    </tr>`).join('');
  const catRows = categoryEntries(key, 'planned').map((entry) => {
    const spent = data.spent[entry.name] || 0;
    const diff = entry.value - spent;
    const status = diff >= 0 ? 'Hemat ' + rupiah(diff) : 'Lewat ' + rupiah(-diff);
    return `<tr>
      <td><span class="chip" style="background:${entry.color}"></span> ${escapeHtml(entry.name)}</td>
      <td>${rupiah(entry.value)}</td>
      <td>${rupiah(spent)}</td>
      <td class="${diff < 0 ? 'over' : 'good-text'}">${status}</td>
    </tr>`;
  }).join('');
  return pageTitle('Laporan ' + monthLabel(key), 'Perbandingan antar bulan dan rencana lawan kenyataan, kategori demi kategori.') + `
  <section class="card">
    <h3>Perbandingan tiga bulan</h3>
    <table class="table">
      <thead><tr><th>Bulan</th><th>Pemasukan</th><th>Terpakai</th><th>Sisa</th><th>Tabungan</th></tr></thead>
      <tbody>${monthRows}</tbody>
    </table>
    <p class="muted">November adalah bulan paling hemat: sisa ${rupiah(902500)}, lebih besar dari Oktober (${rupiah(680000)}) dan September (${rupiah(412000)}).</p>
  </section>
  <section class="card">
    <h3>Rencana lawan kenyataan — ${monthLabel(key)}</h3>
    <canvas id="categoryBars" aria-label="Grafik rencana dan terpakai per kategori"></canvas>
    <table class="table">
      <thead><tr><th>Kategori</th><th>Rencana</th><th>Terpakai</th><th>Selisih</th></tr></thead>
      <tbody>${catRows}</tbody>
    </table>
    <p class="muted">Tiga kategori paling hemat bulan ini: Kesehatan (hemat ${rupiah(185000)}), Belanja &amp; Makanan (hemat ${rupiah(379500)}), dan Lain-lain (hemat ${rupiah(120000)}).</p>
    <button id="exportCsv" class="btn" type="button">Unduh laporan (CSV)</button>
  </section>`;
}

// ---------- wiring ----------

const PAGES = {
  '#/': pageDashboard,
  '#/perencana': pagePlanner,
  '#/transaksi': pageTransactions,
  '#/tagihan': pageBills,
  '#/tujuan': pageGoals,
  '#/laporan': pageReports,
};

function drawCharts() {
  const donut = document.getElementById('donut');
  if (donut) drawDonut(donut, categoryEntries(state.month, 'spent'));
  const trend = document.getElementById('trend');
  if (trend) drawTrend(trend, TREND);
  const bars = document.getElementById('categoryBars');
  if (bars) {
    drawCategoryBars(bars, categoryEntries(state.month, 'planned').map((entry) => ({
      name: entry.name,
      planned: entry.value,
      spent: monthData().spent[entry.name] || 0,
    })));
  }
}

function bind() {
  const monthSelect = document.getElementById('monthSelect');
  if (monthSelect) monthSelect.addEventListener('change', (event) => {
    state.month = event.target.value;
    save();
    render();
  });

  const reset = document.getElementById('resetData');
  if (reset) reset.addEventListener('click', () => {
    state = defaultState();
    save();
    render();
  });

  document.querySelectorAll('.planned-input').forEach((input) => {
    input.addEventListener('change', () => {
      const name = input.dataset.category;
      const value = Math.max(0, Math.round(Number(input.value) || 0));
      state.months[state.month].planned[name] = value;
      save();
      render();
    });
  });

  document.querySelectorAll('[data-delete-category]').forEach((button) => {
    button.addEventListener('click', () => {
      const name = button.dataset.deleteCategory;
      delete state.months[state.month].planned[name];
      delete state.months[state.month].spent[name];
      save();
      render();
    });
  });

  const addCategory = document.getElementById('addCategory');
  if (addCategory) addCategory.addEventListener('submit', (event) => {
    event.preventDefault();
    const name = document.getElementById('newCategoryName').value.trim();
    const amount = Math.max(0, Math.round(Number(document.getElementById('newCategoryAmount').value) || 0));
    if (!name || state.months[state.month].planned[name] !== undefined) return;
    state.months[state.month].planned[name] = amount;
    state.months[state.month].spent[name] = 0;
    CATEGORY_COLORS[name] = '#6b7c6e';
    save();
    render();
  });

  const filterCategory = document.getElementById('filterCategory');
  const filterKind = document.getElementById('filterKind');
  const applyFilters = () => {
    const category = filterCategory ? filterCategory.value : 'Semua kategori';
    const kind = filterKind ? filterKind.value : 'all';
    let shown = 0;
    document.querySelectorAll('#transactionRows tr').forEach((row) => {
      const okCategory = category === 'Semua kategori' || row.dataset.category === category;
      const okKind = kind === 'all' || row.dataset.kind === kind;
      row.style.display = okCategory && okKind ? '' : 'none';
      if (okCategory && okKind) shown++;
    });
    const count = document.getElementById('transactionCount');
    if (count) count.textContent = shown + ' transaksi ditampilkan.';
  };
  if (filterCategory) filterCategory.addEventListener('change', applyFilters);
  if (filterKind) filterKind.addEventListener('change', applyFilters);

  document.querySelectorAll('[data-delete-transaction]').forEach((button) => {
    button.addEventListener('click', () => {
      const id = Number(button.dataset.deleteTransaction);
      const tx = state.transactions.find((row) => row.id === id);
      if (!tx) return;
      state.transactions = state.transactions.filter((row) => row.id !== id);
      if (tx.kind === 'out' && state.months['2026-11'].spent[tx.category] !== undefined) {
        state.months['2026-11'].spent[tx.category] = Math.max(0, state.months['2026-11'].spent[tx.category] - tx.amount);
      }
      if (tx.kind === 'in') {
        const source = state.months['2026-11'].income.find((row) => row.source === tx.text && row.amount === tx.amount);
        if (source) state.months['2026-11'].income = state.months['2026-11'].income.filter((row) => row !== source);
      }
      save();
      render();
    });
  });

  const addTransaction = document.getElementById('addTransaction');
  if (addTransaction) addTransaction.addEventListener('submit', (event) => {
    event.preventDefault();
    const tx = {
      id: state.nextTransactionId++,
      date: document.getElementById('txDate').value,
      text: document.getElementById('txText').value.trim(),
      category: document.getElementById('txCategory').value,
      kind: document.getElementById('txKind').value,
      amount: Math.max(0, Math.round(Number(document.getElementById('txAmount').value) || 0)),
    };
    if (!tx.text || !tx.amount) return;
    state.transactions.push(tx);
    if (tx.kind === 'out') {
      if (state.months['2026-11'].spent[tx.category] === undefined) state.months['2026-11'].spent[tx.category] = 0;
      if (state.months['2026-11'].planned[tx.category] === undefined) state.months['2026-11'].planned[tx.category] = 0;
      state.months['2026-11'].spent[tx.category] += tx.amount;
    } else {
      state.months['2026-11'].income.push({ source: tx.text, amount: tx.amount });
    }
    save();
    render();
  });

  document.querySelectorAll('[data-toggle-bill]').forEach((button) => {
    button.addEventListener('click', () => {
      const bill = state.bills.find((row) => row.id === Number(button.dataset.toggleBill));
      if (!bill) return;
      bill.paid = !bill.paid;
      save();
      render();
    });
  });

  const addBill = document.getElementById('addBill');
  if (addBill) addBill.addEventListener('submit', (event) => {
    event.preventDefault();
    const name = document.getElementById('newBillName').value.trim();
    const amount = Math.max(0, Math.round(Number(document.getElementById('newBillAmount').value) || 0));
    const due = document.getElementById('newBillDue').value;
    if (!name || !amount || !due) return;
    state.bills.push({ id: state.nextBillId++, name, amount, due, paid: false });
    save();
    render();
  });

  document.querySelectorAll('[data-add-funds]').forEach((form) => {
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const goal = state.goals.find((row) => row.id === Number(form.dataset.addFunds));
      const input = form.querySelector('input');
      const amount = Math.max(0, Math.round(Number(input.value) || 0));
      if (!goal || !amount) return;
      goal.current += amount;
      save();
      render();
    });
  });

  const addGoal = document.getElementById('addGoal');
  if (addGoal) addGoal.addEventListener('submit', (event) => {
    event.preventDefault();
    const name = document.getElementById('newGoalName').value.trim();
    const target = Math.max(0, Math.round(Number(document.getElementById('newGoalTarget').value) || 0));
    const current = Math.max(0, Math.round(Number(document.getElementById('newGoalCurrent').value) || 0));
    if (!name || !target) return;
    state.goals.push({ id: state.nextGoalId++, name, target, current, note: 'Tujuan baru keluarga Seroja.' });
    save();
    render();
  });

  const exportCsv = document.getElementById('exportCsv');
  if (exportCsv) exportCsv.addEventListener('click', () => {
    const lines = ['Tanggal,Keterangan,Kategori,Jenis,Jumlah (Rp)'];
    [...state.transactions].sort((a, b) => (a.date < b.date ? -1 : 1)).forEach((tx) => {
      lines.push([tx.date, '"' + tx.text.replace(/"/g, '""') + '"', tx.category, tx.kind === 'in' ? 'Masuk' : 'Keluar', tx.amount].join(','));
    });
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'laporan-kasseroja-november-2026.csv';
    link.click();
    URL.revokeObjectURL(link.href);
  });
}

function render() {
  const view = document.getElementById('view');
  const main = document.querySelector('main');
  if (view) {
    view.innerHTML = PAGES[route()]();
  } else if (main) {
    main.outerHTML = shell(PAGES[route()]());
  } else {
    document.body.innerHTML = shell(PAGES[route()]());
  }
  bind();
  drawCharts();
  const monthSelect = document.getElementById('monthSelect');
  if (monthSelect) monthSelect.value = state.month;
  window.scrollTo(0, 0);
}

function boot() {
  document.body.innerHTML = shell(PAGES[route()]());
  bind();
  drawCharts();
  window.addEventListener('hashchange', render);
  let resizeTimer = 0;
  window.addEventListener('resize', () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(drawCharts, 200);
  });
}

boot();
