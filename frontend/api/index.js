import mysql from 'mysql2/promise';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import PDFDocument from 'pdfkit';

const MONTHS_ID = [
  '',
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];
const MONTHS_SHORT = ['', 'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const DEFAULT_UNIT_PRICE = 300000;

let pool;
let schemaReady = false;

function getJwtSecret() {
  return process.env.JWT_SECRET || process.env.APP_KEY || 'tps3r-jembarmanah-secret-key-2026';
}

function getPool() {
  if (!pool) {
    const port = Number(process.env.DB_PORT || 4000);
    const useSsl = process.env.DB_SSL !== 'false';
    pool = mysql.createPool({
      host: process.env.DB_HOST,
      port,
      user: process.env.DB_USERNAME,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_DATABASE || 'test',
      waitForConnections: true,
      connectionLimit: 5,
      ssl: useSsl ? { minVersion: 'TLSv1.2', rejectUnauthorized: true } : undefined,
    });
  }
  return pool;
}

async function ensureSchema() {
  if (schemaReady) return;
  const db = getPool();

  await db.query(`
    CREATE TABLE IF NOT EXISTS users (
      id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      email VARCHAR(255) NOT NULL UNIQUE,
      phone VARCHAR(50) NULL UNIQUE,
      password VARCHAR(255) NOT NULL,
      created_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )
  `);

  await db.query(`
    CREATE TABLE IF NOT EXISTS transactions (
      id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
      invoice_number VARCHAR(255) NOT NULL UNIQUE,
      transport_date DATE NOT NULL,
      waste_name VARCHAR(255) NOT NULL DEFAULT 'Limbah Sampah Domestik',
      cator_count TINYINT UNSIGNED NOT NULL,
      unit_price BIGINT UNSIGNED NOT NULL DEFAULT 300000,
      total_cost BIGINT UNSIGNED NOT NULL,
      officer_name VARCHAR(255) NOT NULL DEFAULT 'Tim TPS 3R Jembarmanah',
      notes TEXT NULL,
      created_by BIGINT UNSIGNED NULL,
      created_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      INDEX idx_transport_date (transport_date)
    )
  `);

  await db.query(`
    CREATE TABLE IF NOT EXISTS settings (
      id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
      \`key\` VARCHAR(255) NOT NULL UNIQUE,
      value TEXT NULL,
      created_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )
  `);

  const admins = [
    ['Ridwan Nur Rohman', 'ridwan@tps3r.jembarmanah.id', '082319000239', 'Ridwan3R#2026'],
    ['Asep Hendra Pamungkas', 'asep@tps3r.jembarmanah.id', '089346245897', 'Asep3R#2026'],
    ['M Yakub', 'yakub@tps3r.jembarmanah.id', '088971458865', 'Yakub3R#2026'],
    ['Taufik', 'taufik@tps3r.jembarmanah.id', '082214139962', 'Taufik3R#2026'],
    ['Admin TPS 3R Jembarmanah', process.env.ADMIN_EMAIL || 'admin@tps3r.jembarmanah.id', null, process.env.ADMIN_PASSWORD || 'Admin123!'],
  ];

  for (const [name, email, phone, plainPass] of admins) {
    const [existing] = await db.query('SELECT id FROM users WHERE email = ? LIMIT 1', [email]);
    if (existing.length === 0) {
      const hash = await bcrypt.hash(plainPass, 10);
      await db.query(
        'INSERT INTO users (name, email, phone, password) VALUES (?, ?, ?, ?)',
        [name, email, phone, hash]
      );
    }
  }

  const defaultSettings = {
    tps_name: 'TPS 3R JEMBARMANAH',
    tps_tagline: 'Bersih Desa, Sehat Lingkungan',
    tps_address: 'Kp. Jembarmanah, Kec. Cikancung, Kab. Bandung',
    default_waste_name: 'Limbah Sampah Domestik',
    default_officer: 'Tim TPS 3R Jembarmanah',
    unit_price: '300000',
  };

  for (const [k, v] of Object.entries(defaultSettings)) {
    await db.query('INSERT IGNORE INTO settings (`key`, value) VALUES (?, ?)', [k, v]);
  }

  schemaReady = true;
}

function sendJson(res, status, data) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(data));
}

function formatRupiah(amount) {
  return 'Rp' + Number(amount || 0).toLocaleString('id-ID');
}

function formatDateYmd(val) {
  if (!val) return '';
  if (val instanceof Date) return val.toISOString().slice(0, 10);
  return String(val).slice(0, 10);
}

function formatDateLongId(dateStr) {
  const [y, m, d] = formatDateYmd(dateStr).split('-').map(Number);
  return `${d} ${MONTHS_ID[m] || ''} ${y}`;
}

function formatDateShortId(dateStr) {
  const [y, m, d] = formatDateYmd(dateStr).split('-').map(Number);
  return `${String(d).padStart(2, '0')} ${MONTHS_SHORT[m] || ''} ${y}`;
}

async function readBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  const raw = Buffer.concat(chunks).toString('utf8');
  if (!raw) return {};
  try {
    return JSON.parse(raw);
  } catch {
    return {};
  }
}

function authenticate(req) {
  const auth = req.headers.authorization || '';
  if (!auth.startsWith('Bearer ')) return null;
  const token = auth.slice(7).trim();
  try {
    return jwt.verify(token, getJwtSecret());
  } catch {
    return null;
  }
}

async function getSettingsMap(db) {
  const [rows] = await db.query('SELECT `key`, value FROM settings');
  const map = {
    tps_name: 'TPS 3R JEMBARMANAH',
    tps_tagline: 'Bersih Desa, Sehat Lingkungan',
    tps_address: 'Kp. Jembarmanah, Kec. Cikancung, Kab. Bandung',
    default_waste_name: 'Limbah Sampah Domestik',
    default_officer: 'Tim TPS 3R Jembarmanah',
    unit_price: '300000',
  };
  for (const r of rows) map[r.key] = r.value;
  return map;
}

async function getMonthlyReportData(db, month, year) {
  const [aggRows] = await db.query(
    `SELECT COUNT(*) as total_penarikan,
            COALESCE(SUM(cator_count), 0) as total_cator,
            COALESCE(SUM(total_cost), 0) as total_biaya
     FROM transactions
     WHERE YEAR(transport_date) = ? AND MONTH(transport_date) = ?`,
    [year, month]
  );

  const [trxRows] = await db.query(
    `SELECT id, invoice_number, DATE_FORMAT(transport_date, '%Y-%m-%d') as transport_date,
            waste_name, cator_count, unit_price, total_cost, officer_name, notes, created_by
     FROM transactions
     WHERE YEAR(transport_date) = ? AND MONTH(transport_date) = ?
     ORDER BY transport_date ASC, id ASC`,
    [year, month]
  );

  const lastDay = new Date(year, month, 0).getDate();
  const weeks = [
    { week: 1, label: 'Minggu 1', range: 'Tgl 1–7', total_penarikan: 0, total_cator: 0, total_biaya: 0 },
    { week: 2, label: 'Minggu 2', range: 'Tgl 8–14', total_penarikan: 0, total_cator: 0, total_biaya: 0 },
    { week: 3, label: 'Minggu 3', range: 'Tgl 15–21', total_penarikan: 0, total_cator: 0, total_biaya: 0 },
    { week: 4, label: 'Minggu 4', range: `Tgl 22–${lastDay}`, total_penarikan: 0, total_cator: 0, total_biaya: 0 },
  ];

  for (const trx of trxRows) {
    const day = Number(trx.transport_date.split('-')[2]);
    const idx = Math.min(3, Math.floor((day - 1) / 7));
    weeks[idx].total_penarikan += 1;
    weeks[idx].total_cator += Number(trx.cator_count);
    weeks[idx].total_biaya += Number(trx.total_cost);
  }

  const agg = aggRows[0] || {};
  return {
    month,
    year,
    month_name: MONTHS_ID[month] || '',
    period_label: `${MONTHS_ID[month] || ''} ${year}`,
    total_penarikan: Number(agg.total_penarikan || 0),
    total_cator: Number(agg.total_cator || 0),
    total_biaya: Number(agg.total_biaya || 0),
    weekly_breakdown: weeks,
    transactions: trxRows.map((t) => ({
      ...t,
      cator_count: Number(t.cator_count),
      unit_price: Number(t.unit_price),
      total_cost: Number(t.total_cost),
    })),
  };
}

function buildInvoicePdfBuffer(trx, settings) {
  return new Promise((resolve) => {
    const doc = new PDFDocument({ size: 'A4', margin: 45 });
    const chunks = [];
    doc.on('data', (c) => chunks.push(c));
    doc.on('end', () => resolve(Buffer.concat(chunks)));

    doc.fontSize(18).fillColor('#0d3b7a').font('Helvetica-Bold').text(settings.tps_name || 'TPS 3R JEMBARMANAH');
    doc.fontSize(10).fillColor('#15803d').font('Helvetica-Oblique').text(settings.tps_tagline || 'Bersih Desa, Sehat Lingkungan');
    doc.fontSize(9).fillColor('#475569').font('Helvetica').text(settings.tps_address || 'Kp. Jembarmanah, Kec. Cikancung, Kab. Bandung');
    doc.moveDown(0.7);

    doc.rect(45, doc.y, 505, 42).fill('#0d3b7a');
    const bannerY = doc.y;
    doc.fillColor('#ffffff').font('Helvetica-Bold').fontSize(14).text('INVOICE', 45, bannerY + 7, { width: 505, align: 'center' });
    doc.font('Helvetica').fontSize(9.5).text(`Surat Jalan Pengangkutan ${trx.waste_name}`, 45, bannerY + 25, { width: 505, align: 'center' });
    doc.y = bannerY + 56;

    doc.fillColor('#1e293b').font('Helvetica').fontSize(10.5);
    doc.text(`No. Invoice : ${trx.invoice_number}`);
    doc.text(`Tanggal     : ${formatDateLongId(trx.transport_date)}`);
    doc.text(`Petugas     : ${trx.officer_name}`);
    doc.moveDown(1);

    const tableTop = doc.y;
    doc.rect(45, tableTop, 505, 24).fill('#0d3b7a');
    doc.fillColor('#ffffff').font('Helvetica-Bold').fontSize(10);
    doc.text('No', 52, tableTop + 7, { width: 30 });
    doc.text('Nama Limbah', 85, tableTop + 7, { width: 190 });
    doc.text('Jumlah', 280, tableTop + 7, { width: 70, align: 'center' });
    doc.text('Harga Satuan', 355, tableTop + 7, { width: 90, align: 'right' });
    doc.text('Total', 450, tableTop + 7, { width: 92, align: 'right' });

    const rowY = tableTop + 24;
    doc.rect(45, rowY, 505, 28).stroke('#cbd5e1');
    doc.fillColor('#1e293b').font('Helvetica').fontSize(10);
    doc.text('1', 52, rowY + 9, { width: 30 });
    doc.text(trx.waste_name, 85, rowY + 9, { width: 190 });
    doc.text(`${trx.cator_count} x Cator`, 280, rowY + 9, { width: 70, align: 'center' });
    doc.text(formatRupiah(trx.unit_price), 355, rowY + 9, { width: 90, align: 'right' });
    doc.font('Helvetica-Bold').text(formatRupiah(trx.total_cost), 450, rowY + 9, { width: 92, align: 'right' });

    doc.y = rowY + 42;
    doc.rect(310, doc.y, 240, 28).fill('#dbeafe');
    doc.fillColor('#0d3b7a').font('Helvetica-Bold').fontSize(11).text(
      `Total Pembayaran : ${formatRupiah(trx.total_cost)}`,
      318,
      doc.y + 8,
      { width: 224, align: 'right' }
    );

    doc.moveDown(4);
    doc.fillColor('#334155').font('Helvetica').fontSize(10).text('Terima kasih atas kerja samanya.', { align: 'center' });
    doc.fillColor('#0d3b7a').font('Helvetica-Bold').text(settings.tps_name || 'TPS 3R JEMBARMANAH', { align: 'center' });
    doc.end();
  });
}

function buildMonthlyPdfBuffer(report, settings) {
  return new Promise((resolve) => {
    const doc = new PDFDocument({ size: 'A4', margin: 40 });
    const chunks = [];
    doc.on('data', (c) => chunks.push(c));
    doc.on('end', () => resolve(Buffer.concat(chunks)));

    doc.fontSize(16).fillColor('#0d3b7a').font('Helvetica-Bold').text(settings.tps_name || 'TPS 3R JEMBARMANAH');
    doc.fontSize(9.5).fillColor('#15803d').font('Helvetica-Oblique').text(settings.tps_tagline || 'Bersih Desa, Sehat Lingkungan');
    doc.fontSize(9).fillColor('#475569').font('Helvetica').text(settings.tps_address || 'Kp. Jembarmanah, Kec. Cikancung, Kab. Bandung');
    doc.moveDown(0.6);

    doc.rect(40, doc.y, 515, 36).fill('#0d3b7a');
    const bY = doc.y;
    doc.fillColor('#ffffff').font('Helvetica-Bold').fontSize(12).text(`Laporan Bulanan — ${report.period_label}`, 50, bY + 7);
    doc.font('Helvetica').fontSize(8.5).text('Perhitungan otomatis langsung dari database MySQL berdasarkan tanggal pengangkutan', 50, bY + 22);
    doc.y = bY + 48;

    doc.fillColor('#0d3b7a').font('Helvetica-Bold').fontSize(10.5);
    doc.text(`Total Penarikan: ${report.total_penarikan} Kali   |   Total Cator: ${report.total_cator}x   |   Total Biaya: ${formatRupiah(report.total_biaya)}`);
    doc.moveDown(0.8);

    doc.font('Helvetica-Bold').fontSize(10).fillColor('#0d3b7a').text('Ringkasan Penarikan Per Minggu');
    doc.moveDown(0.3);
    doc.font('Helvetica').fontSize(9.5).fillColor('#1e293b');
    for (const w of report.weekly_breakdown) {
      doc.text(`${w.label} (${w.range}): ${w.total_penarikan} Kali Penarikan, ${w.total_cator}x Cator — ${formatRupiah(w.total_biaya)}`);
    }

    doc.moveDown(0.8);
    doc.font('Helvetica-Bold').fontSize(10).fillColor('#0d3b7a').text('Rincian Setiap Tanggal Penarikan');
    doc.moveDown(0.3);

    let y = doc.y;
    doc.rect(40, y, 515, 20).fill('#0d3b7a');
    doc.fillColor('#ffffff').font('Helvetica-Bold').fontSize(8.5);
    doc.text('No', 45, y + 6, { width: 22 });
    doc.text('Tanggal', 70, y + 6, { width: 70 });
    doc.text('No. Invoice', 142, y + 6, { width: 105 });
    doc.text('Limbah', 250, y + 6, { width: 120 });
    doc.text('Jumlah', 372, y + 6, { width: 55, align: 'center' });
    doc.text('Total', 430, y + 6, { width: 118, align: 'right' });
    y += 20;

    doc.font('Helvetica').fontSize(8.5).fillColor('#1e293b');
    for (let i = 0; i < report.transactions.length; i++) {
      if (y > 760) {
        doc.addPage();
        y = 45;
      }
      const trx = report.transactions[i];
      doc.rect(40, y, 515, 20).stroke('#e2e8f0');
      doc.text(String(i + 1), 45, y + 6, { width: 22 });
      doc.text(formatDateShortId(trx.transport_date), 70, y + 6, { width: 70 });
      doc.text(trx.invoice_number, 142, y + 6, { width: 105 });
      doc.text(trx.waste_name, 250, y + 6, { width: 120 });
      doc.text(`${trx.cator_count}x Cator`, 372, y + 6, { width: 55, align: 'center' });
      doc.text(formatRupiah(trx.total_cost), 430, y + 6, { width: 118, align: 'right' });
      y += 20;
    }

    doc.y = y + 14;
    doc.fillColor('#15803d').font('Helvetica-Bold').fontSize(11).text(
      `Total Keseluruhan Bulan ${report.period_label}: ${formatRupiah(report.total_biaya)} (${report.total_penarikan} Kali / ${report.total_cator}x Cator)`
    );
    doc.end();
  });
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,DELETE,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, Accept');
  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    return res.end();
  }

  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const path = url.pathname.replace(/^\/api/, '') || '/';

  try {
    if (path === '/health' && req.method === 'GET') {
      await ensureSchema();
      await getPool().query('SELECT 1');
      return sendJson(res, 200, {
        status: 'ok',
        app: 'TPS 3R Jembarmanah API (Vercel + TiDB Cloud)',
        database: 'connected',
      });
    }

    await ensureSchema();
    const db = getPool();

    if (path === '/login' && req.method === 'POST') {
      const body = await readBody(req);
      const identifier = String(body.login || body.email || '').trim();
      const password = String(body.password || '');
      if (!identifier || !password) {
        return sendJson(res, 422, { message: 'No. HP / Email dan kata sandi wajib diisi.' });
      }
      const [rows] = await db.query(
        'SELECT id, name, email, phone, password FROM users WHERE phone = ? OR email = ? LIMIT 1',
        [identifier, identifier]
      );
      const user = rows[0];
      if (!user || !(await bcrypt.compare(password, user.password))) {
        return sendJson(res, 401, { message: 'No. HP / Email atau kata sandi tidak valid.' });
      }
      const token = jwt.sign(
        { id: user.id, name: user.name, email: user.email, phone: user.phone },
        getJwtSecret(),
        { expiresIn: '7d' }
      );
      return sendJson(res, 200, {
        token,
        user: { id: user.id, name: user.name, email: user.email, phone: user.phone },
      });
    }

    const authUser = authenticate(req);
    if (!authUser) {
      return sendJson(res, 401, { message: 'Unauthenticated.' });
    }

    if (path === '/logout' && req.method === 'POST') {
      return sendJson(res, 200, { message: 'Berhasil keluar.' });
    }

    if (path === '/me' && req.method === 'GET') {
      return sendJson(res, 200, { user: authUser });
    }

    if (path === '/dashboard' && req.method === 'GET') {
      const now = new Date();
      const month = Number(url.searchParams.get('month') || now.getMonth() + 1);
      const year = Number(url.searchParams.get('year') || now.getFullYear());
      const report = await getMonthlyReportData(db, month, year);
      const [recent] = await db.query(
        `SELECT id, invoice_number, DATE_FORMAT(transport_date, '%Y-%m-%d') as transport_date,
                waste_name, cator_count, unit_price, total_cost, officer_name
         FROM transactions ORDER BY transport_date DESC, id DESC LIMIT 5`
      );
      return sendJson(res, 200, {
        ...report,
        recent_transactions: recent,
      });
    }

    if (path === '/reports/monthly' && req.method === 'GET') {
      const now = new Date();
      const month = Number(url.searchParams.get('month') || now.getMonth() + 1);
      const year = Number(url.searchParams.get('year') || now.getFullYear());
      const report = await getMonthlyReportData(db, month, year);
      return sendJson(res, 200, report);
    }

    if (path === '/reports/monthly/pdf' && req.method === 'GET') {
      const now = new Date();
      const month = Number(url.searchParams.get('month') || now.getMonth() + 1);
      const year = Number(url.searchParams.get('year') || now.getFullYear());
      const report = await getMonthlyReportData(db, month, year);
      const settings = await getSettingsMap(db);
      const pdfBuf = await buildMonthlyPdfBuffer(report, settings);
      res.statusCode = 200;
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="Laporan_Bulanan_${report.month_name}_${year}.pdf"`);
      return res.end(pdfBuf);
    }

    if (path === '/reports/monthly/excel' && req.method === 'GET') {
      const now = new Date();
      const month = Number(url.searchParams.get('month') || now.getMonth() + 1);
      const year = Number(url.searchParams.get('year') || now.getFullYear());
      const report = await getMonthlyReportData(db, month, year);
      const settings = await getSettingsMap(db);

      const rowsHtml = report.transactions
        .map(
          (t, i) =>
            `<tr><td>${i + 1}</td><td>${formatDateShortId(t.transport_date)}</td><td>${t.invoice_number}</td><td>${t.waste_name}</td><td>${t.cator_count}x Cator</td><td>${t.unit_price}</td><td>${t.total_cost}</td></tr>`
        )
        .join('');

      const html = `\uFEFF<html><head><meta charset="UTF-8"><style>table{border-collapse:collapse;font-family:Arial}th,td{border:1px solid #cbd5e1;padding:6px 10px}th{background:#0d3b7a;color:#fff}</style></head><body><table><tr><td colspan="7"><b>${settings.tps_name} — Laporan Bulanan ${report.period_label}</b></td></tr><tr><th>Total Penarikan</th><td>${report.total_penarikan} kali</td><th>Total Cator</th><td>${report.total_cator}x</td><th>Total Biaya</th><td colspan="2">${formatRupiah(report.total_biaya)}</td></tr><tr><th>No</th><th>Tanggal</th><th>No. Invoice</th><th>Nama Limbah</th><th>Jumlah Cator</th><th>Harga Satuan</th><th>Total Biaya</th></tr>${rowsHtml}</table></body></html>`;

      res.statusCode = 200;
      res.setHeader('Content-Type', 'application/vnd.ms-excel; charset=UTF-8');
      res.setHeader('Content-Disposition', `attachment; filename="Laporan_Bulanan_${report.month_name}_${year}.xls"`);
      return res.end(html);
    }

    if (path === '/transactions' && req.method === 'GET') {
      const now = new Date();
      const month = Number(url.searchParams.get('month') || now.getMonth() + 1);
      const year = Number(url.searchParams.get('year') || now.getFullYear());
      const search = (url.searchParams.get('search') || '').trim();

      let where = 'WHERE YEAR(transport_date) = ? AND MONTH(transport_date) = ?';
      const params = [year, month];
      if (search) {
        where += ' AND (invoice_number LIKE ? OR waste_name LIKE ? OR officer_name LIKE ?)';
        params.push(`%${search}%`, `%${search}%`, `%${search}%`);
      }

      const [sumRows] = await db.query(
        `SELECT COUNT(*) as total_penarikan, COALESCE(SUM(cator_count),0) as total_cator, COALESCE(SUM(total_cost),0) as total_biaya FROM transactions ${where}`,
        params
      );
      const [rows] = await db.query(
        `SELECT id, invoice_number, DATE_FORMAT(transport_date, '%Y-%m-%d') as transport_date,
                waste_name, cator_count, unit_price, total_cost, officer_name, notes
         FROM transactions ${where} ORDER BY transport_date DESC, id DESC`,
        params
      );

      const s = sumRows[0] || {};
      return sendJson(res, 200, {
        month,
        year,
        summary: {
          total_penarikan: Number(s.total_penarikan || 0),
          total_cator: Number(s.total_cator || 0),
          total_biaya: Number(s.total_biaya || 0),
        },
        data: rows.map((r) => ({
          ...r,
          cator_count: Number(r.cator_count),
          unit_price: Number(r.unit_price),
          total_cost: Number(r.total_cost),
        })),
      });
    }

    if (path === '/transactions' && req.method === 'POST') {
      const body = await readBody(req);
      const transportDate = formatDateYmd(body.transport_date);
      const wasteName = String(body.waste_name || 'Limbah Sampah Domestik').trim();
      const catorCount = Number(body.cator_count);
      if (!transportDate || ![1, 2, 3].includes(catorCount)) {
        return sendJson(res, 422, { message: 'Tanggal pengangkutan dan jumlah Cator (1–3) wajib diisi.' });
      }

      const settings = await getSettingsMap(db);
      const unitPrice = Number(settings.unit_price) > 0 ? Number(settings.unit_price) : DEFAULT_UNIT_PRICE;
      const totalCost = catorCount * unitPrice;
      const officerName = String(body.officer_name || '').trim() || settings.default_officer || 'Tim TPS 3R Jembarmanah';

      const prefix = `INV-${transportDate.replaceAll('-', '')}-`;
      const [latest] = await db.query(
        'SELECT invoice_number FROM transactions WHERE invoice_number LIKE ? ORDER BY invoice_number DESC LIMIT 1',
        [`${prefix}%`]
      );
      let nextSeq = 1;
      if (latest.length > 0) {
        const lastSeq = Number(latest[0].invoice_number.split('-').pop());
        if (!Number.isNaN(lastSeq)) nextSeq = lastSeq + 1;
      }
      const invoiceNumber = `${prefix}${String(nextSeq).padStart(3, '0')}`;

      const [result] = await db.query(
        `INSERT INTO transactions (invoice_number, transport_date, waste_name, cator_count, unit_price, total_cost, officer_name, notes, created_by)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [invoiceNumber, transportDate, wasteName, catorCount, unitPrice, totalCost, officerName, body.notes || null, authUser.id]
      );

      return sendJson(res, 201, {
        message: 'Transaksi berhasil disimpan.',
        data: {
          id: result.insertId,
          invoice_number: invoiceNumber,
          transport_date: transportDate,
          waste_name: wasteName,
          cator_count: catorCount,
          unit_price: unitPrice,
          total_cost: totalCost,
          officer_name: officerName,
        },
      });
    }

    const trxInvoiceMatch = path.match(/^\/transactions\/(\d+)\/invoice$/);
    if (trxInvoiceMatch && req.method === 'GET') {
      const id = Number(trxInvoiceMatch[1]);
      const [rows] = await db.query(
        `SELECT id, invoice_number, DATE_FORMAT(transport_date, '%Y-%m-%d') as transport_date,
                waste_name, cator_count, unit_price, total_cost, officer_name, notes
         FROM transactions WHERE id = ? LIMIT 1`,
        [id]
      );
      if (!rows.length) return sendJson(res, 404, { message: 'Transaksi tidak ditemukan.' });
      const settings = await getSettingsMap(db);
      const pdfBuf = await buildInvoicePdfBuffer(rows[0], settings);
      res.statusCode = 200;
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="Invoice_${rows[0].invoice_number}.pdf"`);
      return res.end(pdfBuf);
    }

    const trxIdMatch = path.match(/^\/transactions\/(\d+)$/);
    if (trxIdMatch) {
      const id = Number(trxIdMatch[1]);
      if (req.method === 'PUT') {
        const body = await readBody(req);
        const [rows] = await db.query('SELECT * FROM transactions WHERE id = ? LIMIT 1', [id]);
        if (!rows.length) return sendJson(res, 404, { message: 'Transaksi tidak ditemukan.' });
        const existing = rows[0];
        const catorCount = Number(body.cator_count);
        const unitPrice = Number(existing.unit_price) || DEFAULT_UNIT_PRICE;
        const transportDate = formatDateYmd(body.transport_date);
        const wasteName = String(body.waste_name || existing.waste_name).trim();
        const officerName = String(body.officer_name || existing.officer_name).trim();
        const totalCost = catorCount * unitPrice;

        await db.query(
          'UPDATE transactions SET transport_date = ?, waste_name = ?, cator_count = ?, total_cost = ?, officer_name = ? WHERE id = ?',
          [transportDate, wasteName, catorCount, totalCost, officerName, id]
        );
        return sendJson(res, 200, { message: 'Transaksi berhasil diperbarui.' });
      }
      if (req.method === 'DELETE') {
        await db.query('DELETE FROM transactions WHERE id = ?', [id]);
        return sendJson(res, 200, { message: 'Transaksi berhasil dihapus.' });
      }
    }

    if (path === '/settings' && req.method === 'GET') {
      return sendJson(res, 200, { data: await getSettingsMap(db) });
    }

    if (path === '/settings' && req.method === 'PUT') {
      const body = await readBody(req);
      const allowed = ['tps_name', 'tps_tagline', 'tps_address', 'default_waste_name', 'default_officer', 'unit_price'];
      for (const k of allowed) {
        if (body[k] !== undefined) {
          await db.query(
            'INSERT INTO settings (`key`, value) VALUES (?, ?) ON DUPLICATE KEY UPDATE value = VALUES(value)',
            [k, String(body[k])]
          );
        }
      }
      return sendJson(res, 200, { message: 'Pengaturan berhasil disimpan.', data: await getSettingsMap(db) });
    }

    return sendJson(res, 404, { message: 'Endpoint tidak ditemukan.' });
  } catch (err) {
    return sendJson(res, 500, {
      message: 'Terjadi kesalahan server.',
      error: err.message,
    });
  }
}

