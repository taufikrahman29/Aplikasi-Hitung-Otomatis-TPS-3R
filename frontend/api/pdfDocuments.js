import fs from 'node:fs';
import path from 'node:path';
import PDFDocument from 'pdfkit';

const MONTHS_ID = [
  '',
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];

function resolveLogoPath() {
  const candidates = [
    path.resolve(process.cwd(), 'public', 'logo-tps3r.png'),
    path.resolve(process.cwd(), 'frontend', 'public', 'logo-tps3r.png'),
    path.resolve(process.cwd(), 'backend', 'public', 'logo-tps3r.png'),
  ];
  for (const p of candidates) {
    if (fs.existsSync(p)) return p;
  }
  return null;
}

export function toKwitansiNumber(docNumber) {
  return String(docNumber || '').replace(/^INV\//, 'KWT/');
}

function formatRupiah(amount) {
  return 'Rp' + Number(amount || 0).toLocaleString('id-ID');
}

function formatRupiahKwitansi(amount) {
  return 'Rp. ' + Number(amount || 0).toLocaleString('id-ID') + ',-';
}

function formatDateSlash(ymd) {
  const [y, m, d] = String(ymd || '').slice(0, 10).split('-');
  if (!y || !m || !d) return '-';
  return `${d}/${m}/${y}`;
}

function formatDateLong(ymd) {
  const [y, m, d] = String(ymd || '').slice(0, 10).split('-').map(Number);
  if (!y || !m || !d) return '-';
  return `${String(d).padStart(2, '0')} ${MONTHS_ID[m] || ''} ${y}`;
}

function drawHatchedRect(doc, x, y, w, h, strokeColor = '#1d4ed8', fillColor = '#eef6ff') {
  doc.save();
  doc.rect(x, y, w, h).fillColor(fillColor).fill();
  doc.rect(x, y, w, h).clip();
  doc.strokeColor('#cfe2ff').lineWidth(0.6);
  for (let i = -h; i < w + h; i += 7) {
    doc.moveTo(x + i, y + h).lineTo(x + i + h, y).stroke();
  }
  doc.restore();
  doc.rect(x, y, w, h).strokeColor(strokeColor).lineWidth(1).stroke();
}

export function renderInvoicePage(doc, docRecord, logoPath) {
  doc.addPage({ size: 'A4', layout: 'portrait', margin: 36 });

  const items = Array.isArray(docRecord.items) ? docRecord.items : [];
  const pageW = 595.28;
  const left = 36;
  const contentW = pageW - left * 2;

  // Top dark green banner
  doc.rect(left, 28, contentW, 56).fill('#166534');
  if (logoPath) {
    try {
      doc.image(logoPath, left + 10, 34, { width: 44, height: 44 });
    } catch {
      // ignore logo error
    }
  }
  doc.fillColor('#ffffff').font('Helvetica-Bold').fontSize(15).text('TPS 3R JEMBAR MANAH', left + 64, 38);
  doc.font('Helvetica').fontSize(9.5).text(
    'Desa Hegarmanah, Kecamatan Cikancung, Kabupaten Bandung, Jawa Barat',
    left + 64,
    58
  );

  // Light green sub-banner
  doc.rect(left, 84, contentW, 34).fill('#dcfce7');
  doc.fillColor('#14532d').font('Helvetica-Bold').fontSize(11).text('INVOICE', left, 89, {
    width: contentW,
    align: 'center',
  });
  doc.fontSize(10).text('PENGANGKUTAN SAMPAH DOMESTIK', left, 103, {
    width: contentW,
    align: 'center',
  });
  doc.moveTo(left, 119).lineTo(left + contentW, 119).strokeColor('#14532d').lineWidth(2).stroke();

  // Kepada Yth & Nomor Invoice table
  let y = 128;
  doc.fillColor('#1e293b').font('Helvetica').fontSize(9.5).text('Kepada Yth.', left, y);
  doc.font('Helvetica-Bold').fontSize(10).text(docRecord.client_name || 'PT YIYI JAYA PACKAGING', left, y + 14);
  doc.font('Helvetica').fontSize(9.5).text(docRecord.client_address || 'Cicalengka – Bandung, Jawa Barat', left, y + 29, {
    width: 220,
  });

  const boxX = left + 235;
  const labelW = 110;
  const valW = contentW - 235 - labelW;
  doc.rect(boxX, y, labelW, 18).fillAndStroke('#e2e8f0', '#64748b');
  doc.rect(boxX + labelW, y, valW, 18).fillAndStroke('#ffffff', '#64748b');
  doc.fillColor('#0f172a').font('Helvetica-Bold').fontSize(9).text('Nomor Invoice', boxX + 6, y + 5);
  doc.text(docRecord.doc_number, boxX + labelW + 6, y + 5, { width: valW - 10, align: 'right' });

  doc.rect(boxX, y + 18, labelW, 18).fillAndStroke('#e2e8f0', '#64748b');
  doc.rect(boxX + labelW, y + 18, valW, 18).fillAndStroke('#ffffff', '#64748b');
  doc.fillColor('#0f172a').font('Helvetica-Bold').fontSize(9).text('Tanggal Terbit', boxX + 6, y + 23);
  doc.text(formatDateSlash(docRecord.invoice_date), boxX + labelW + 6, y + 23, { width: valW - 10, align: 'right' });

  doc.rect(boxX, y + 36, labelW, 18).fillAndStroke('#e2e8f0', '#64748b');
  doc.rect(boxX + labelW, y + 36, valW, 18).fillAndStroke('#ffffff', '#64748b');
  doc.fillColor('#0f172a').font('Helvetica-Bold').fontSize(9).text('Periode Layanan', boxX + 6, y + 41);
  doc.font('Helvetica').fontSize(8.5).text(
    `${formatDateSlash(docRecord.period_start)} - ${formatDateSlash(docRecord.period_end)}`,
    boxX + labelW + 6,
    y + 41,
    { width: valW - 10, align: 'right' }
  );

  // Section: RINCIAN PENGANGKUTAN HARIAN
  y = 198;
  doc.fillColor('#14532d').font('Helvetica-Bold').fontSize(10).text('RINCIAN PENGANGKUTAN HARIAN', left, y);
  y += 15;

  const cols1 = [90, 45, 220, 80, contentW - 435];
  const headers1 = ['TANGGAL', 'NO', 'NAMA BARANG', 'JUMLAH', 'SATUAN'];
  let cx = left;
  headers1.forEach((h, i) => {
    doc.rect(cx, y, cols1[i], 20).fillAndStroke('#14532d', '#0f172a');
    doc.fillColor('#ffffff').font('Helvetica-Bold').fontSize(9).text(h, cx + 4, y + 6, {
      width: cols1[i] - 8,
      align: 'center',
    });
    cx += cols1[i];
  });
  y += 20;

  const minRows = Math.max(items.length, 8);
  for (let i = 0; i < minRows; i++) {
    if (y > 680) {
      doc.addPage({ size: 'A4', layout: 'portrait', margin: 36 });
      y = 36;
    }
    const item = items[i];
    const bg = i % 2 === 1 ? '#f0fdf4' : '#ffffff';
    cx = left;
    cols1.forEach((w) => {
      doc.rect(cx, y, w, 17).fillAndStroke(bg, '#94a3b8');
      cx += w;
    });
    if (item) {
      doc.fillColor('#0f172a').font('Helvetica').fontSize(8.8);
      doc.text(formatDateSlash(item.date), left + 4, y + 4.5, { width: cols1[0] - 8, align: 'center' });
      doc.text(String(i + 1), left + cols1[0] + 4, y + 4.5, { width: cols1[1] - 8, align: 'center' });
      doc.text(item.waste_name || 'Sampah Domestik', left + cols1[0] + cols1[1] + 6, y + 4.5, {
        width: cols1[2] - 10,
      });
      doc.text(String(item.total_angkut), left + cols1[0] + cols1[1] + cols1[2] + 4, y + 4.5, {
        width: cols1[3] - 8,
        align: 'right',
      });
      doc.text('Cator', left + cols1[0] + cols1[1] + cols1[2] + cols1[3] + 4, y + 4.5, {
        width: cols1[4] - 8,
        align: 'center',
      });
    }
    y += 17;
  }

  // TOTAL row
  cx = left;
  cols1.forEach((w) => {
    doc.rect(cx, y, w, 20).fillAndStroke('#f0fdf4', '#0f172a');
    cx += w;
  });
  doc.fillColor('#0f172a').font('Helvetica-Bold').fontSize(9.5);
  doc.text('TOTAL', left + cols1[0] + cols1[1] + 4, y + 5.5, { width: cols1[2] - 10, align: 'right' });
  doc.text(String(docRecord.total_cator || 0), left + cols1[0] + cols1[1] + cols1[2] + 4, y + 5.5, {
    width: cols1[3] - 8,
    align: 'right',
  });
  doc.text('Cator', left + cols1[0] + cols1[1] + cols1[2] + cols1[3] + 4, y + 5.5, {
    width: cols1[4] - 8,
    align: 'center',
  });
  y += 30;

  // Section: RINCIAN BIAYA
  doc.fillColor('#14532d').font('Helvetica-Bold').fontSize(10).text('RINCIAN BIAYA', left, y);
  y += 14;

  const cols2 = [45, 220, 75, 90, contentW - 430];
  const headers2 = ['NO', 'NAMA BARANG', 'JUMLAH', 'HARGA/CATOR', 'TOTAL'];
  cx = left;
  headers2.forEach((h, i) => {
    doc.rect(cx, y, cols2[i], 20).fillAndStroke('#14532d', '#0f172a');
    doc.fillColor('#ffffff').font('Helvetica-Bold').fontSize(9).text(h, cx + 4, y + 6, {
      width: cols2[i] - 8,
      align: 'center',
    });
    cx += cols2[i];
  });
  y += 20;

  cx = left;
  cols2.forEach((w) => {
    doc.rect(cx, y, w, 20).fillAndStroke('#ffffff', '#0f172a');
    cx += w;
  });
  doc.fillColor('#0f172a').font('Helvetica-Bold').fontSize(9);
  doc.text('1', left + 4, y + 6, { width: cols2[0] - 8, align: 'center' });
  doc.text('Sampah Domestik', left + cols2[0] + 6, y + 6, { width: cols2[1] - 10 });
  doc.text(String(docRecord.total_cator || 0), left + cols2[0] + cols2[1] + 4, y + 6, {
    width: cols2[2] - 8,
    align: 'right',
  });
  doc.text(formatRupiah(docRecord.unit_price), left + cols2[0] + cols2[1] + cols2[2] + 4, y + 6, {
    width: cols2[3] - 8,
    align: 'right',
  });
  doc.text(formatRupiah(docRecord.total_amount), left + cols2[0] + cols2[1] + cols2[2] + cols2[3] + 4, y + 6, {
    width: cols2[4] - 8,
    align: 'right',
  });
  y += 30;

  // TOTAL PEMBAYARAN Box
  doc.rect(left, y, contentW - 180, 26).fillAndStroke('#f0fdf4', '#0f172a');
  doc.rect(left + contentW - 180, y, 180, 26).fillAndStroke('#f0fdf4', '#0f172a');
  doc.fillColor('#14532d').font('Helvetica-Bold').fontSize(12).text('TOTAL PEMBAYARAN', left + 8, y + 7);
  doc.text(formatRupiah(docRecord.total_amount), left + contentW - 174, y + 7, { width: 166, align: 'right' });
  y += 36;

  // TERBILANG Bar
  doc.rect(left, y, 80, 20).fillAndStroke('#f0fdf4', '#94a3b8');
  doc.rect(left + 80, y, contentW - 80, 20).fillAndStroke('#f0fdf4', '#94a3b8');
  doc.fillColor('#0f172a').font('Helvetica-Bold').fontSize(9).text('TERBILANG:', left + 6, y + 5.5);
  doc.fillColor('#14532d').font('Helvetica-BoldOblique').text(docRecord.terbilang || '', left + 86, y + 5.5, {
    width: contentW - 92,
  });
  y += 32;

  // Bottom: REKENING PEMBAYARAN + Signature
  const bankRows = [
    ['Atas Nama', 'Ridwan Nur Rohman'],
    ['Bank BCA', '3760742502'],
    ['Bank BRI', '429201027893502'],
    ['Bank BNI', '2094516883'],
  ];
  doc.rect(left, y, 220, 18).fillAndStroke('#166534', '#0f172a');
  doc.fillColor('#ffffff').font('Helvetica-Bold').fontSize(8.5).text('REKENING PEMBAYARAN', left, y + 5, {
    width: 220,
    align: 'center',
  });
  bankRows.forEach(([label, val], idx) => {
    const ry = y + 18 + idx * 17;
    doc.rect(left, ry, 85, 17).fillAndStroke('#ffffff', '#94a3b8');
    doc.rect(left + 85, ry, 135, 17).fillAndStroke('#ffffff', '#94a3b8');
    doc.fillColor('#0f172a').font('Helvetica').fontSize(8.5).text(label, left + 5, ry + 4.5);
    doc.font('Helvetica-Bold').text(val, left + 90, ry + 4.5);
  });

  const sigX = left + 310;
  doc.fillColor('#0f172a').font('Helvetica').fontSize(9.5).text(`Bandung, ${formatDateLong(docRecord.invoice_date)}`, sigX, y + 4, {
    width: 200,
    align: 'center',
  });
  doc.font('Helvetica-Bold').text('TPS 3R JEMBAR MANAH', sigX, y + 18, { width: 200, align: 'center' });
  doc.text(docRecord.signer_name || 'M. Yakub', sigX, y + 72, {
    width: 200,
    align: 'center',
    underline: true,
  });
}

export function renderKwitansiPage(doc, docRecord) {
  doc.addPage({ size: 'A4', layout: 'landscape', margin: 36 });

  const pageW = 841.89;
  const pageH = 595.28;
  const pad = 34;
  const blue = '#0b4f8c';

  doc.rect(pad, pad, pageW - pad * 2, pageH - pad * 2).strokeColor(blue).lineWidth(2).stroke();
  doc.fillColor(blue).font('Helvetica-Bold').fontSize(24).text('K W I T A N S I', pad + 26, pad + 26);

  const noBoxW = 250;
  const noBoxX = pageW - pad - 26 - noBoxW;
  doc.rect(noBoxX, pad + 22, noBoxW, 30).strokeColor(blue).lineWidth(1).stroke();
  doc.fillColor(blue).font('Helvetica-Bold').fontSize(10.5).text(`No.: ${toKwitansiNumber(docRecord.doc_number)}`, noBoxX + 8, pad + 31, {
    width: noBoxW - 16,
    align: 'center',
  });

  doc.moveTo(pad + 26, pad + 68).lineTo(pageW - pad - 26, pad + 68).strokeColor(blue).lineWidth(2.2).stroke();

  const labelX = pad + 26;
  const colonX = pad + 165;
  const valX = pad + 185;
  const valW = pageW - pad - 26 - valX;

  let y = pad + 135;
  doc.fillColor(blue).font('Helvetica-Bold').fontSize(13).text('Telah terima dari', labelX, y);
  doc.text(':', colonX, y);
  doc.fillColor('#0f172a').font('Helvetica-Bold').fontSize(13).text(docRecord.client_name || 'PT YIYI JAYA PACKAGING', valX, y);
  doc.save().moveTo(valX, y + 18).lineTo(valX + valW, y + 18).dash(4, { space: 3 }).strokeColor(blue).lineWidth(1).stroke().restore();

  y += 52;
  doc.fillColor(blue).font('Helvetica-Bold').fontSize(13).text('Uang sejumlah', labelX, y + 4);
  doc.text(':', colonX, y + 4);
  drawHatchedRect(doc, valX, y - 4, valW, 30, blue, '#eef6ff');
  doc.fillColor('#0f172a').font('Helvetica-BoldOblique').fontSize(12).text(docRecord.terbilang || '', valX + 12, y + 5, {
    width: valW - 24,
  });

  y += 54;
  doc.fillColor(blue).font('Helvetica-Bold').fontSize(13).text('Untuk pembayaran', labelX, y);
  doc.text(':', colonX, y);
  doc.fillColor('#0f172a').font('Helvetica').fontSize(12.5).text(
    'Jasa pengangkutan sampah domestik',
    valX,
    y
  );
  doc.save().moveTo(valX, y + 18).lineTo(valX + valW, y + 18).dash(4, { space: 3 }).strokeColor(blue).lineWidth(1).stroke().restore();

  const nomX = pad + 26;
  const nomY = pageH - pad - 105;
  const nomW = 220;
  const nomH = 48;
  doc.save();
  doc.polygon(
    [nomX + 14, nomY],
    [nomX + nomW, nomY],
    [nomX + nomW - 14, nomY + nomH],
    [nomX, nomY + nomH]
  ).fillColor('#eef6ff').fill();
  doc.polygon(
    [nomX + 14, nomY],
    [nomX + nomW, nomY],
    [nomX + nomW - 14, nomY + nomH],
    [nomX, nomY + nomH]
  ).strokeColor(blue).lineWidth(1.5).stroke();
  doc.restore();

  doc.fillColor('#0f172a').font('Helvetica-Bold').fontSize(18).text(
    formatRupiahKwitansi(docRecord.total_amount),
    nomX,
    nomY + 14,
    { width: nomW, align: 'center' }
  );

  const sigX = pageW - pad - 240;
  const sigY = pageH - pad - 170;
  doc.fillColor('#0f172a').font('Helvetica').fontSize(12).text(`Bandung, ${formatDateLong(docRecord.invoice_date)}`, sigX, sigY, {
    width: 210,
    align: 'center',
  });
  doc.text('Penerima,', sigX, sigY + 18, { width: 210, align: 'center' });
  doc.moveTo(sigX, sigY + 110).lineTo(sigX + 210, sigY + 110).strokeColor(blue).lineWidth(1.5).stroke();
  doc.fillColor(blue).font('Helvetica-Bold').fontSize(12).text(docRecord.signer_name || 'M. Yakub', sigX, sigY + 116, {
    width: 210,
    align: 'center',
  });
}

export function renderTandaTerimaPage(doc, docRecord, logoPath) {
  doc.addPage({ size: 'A4', layout: 'portrait', margin: 45 });

  const items = Array.isArray(docRecord.items) ? docRecord.items : [];
  const pageW = 595.28;
  const left = 45;
  const contentW = pageW - left * 2;
  const darkGreen = '#14532d';

  if (logoPath) {
    try {
      doc.image(logoPath, left + 8, 36, { width: 52, height: 52 });
    } catch {
      // ignore
    }
  }
  doc.fillColor(darkGreen).font('Helvetica-Bold').fontSize(20).text('TPS 3R JEMBAR MANAH', left + 74, 42);
  doc.fillColor('#0f172a').font('Helvetica').fontSize(9.5).text(
    'Desa Hegarmanah, Kecamatan Cikancung, Kabupaten Bandung, Jawa Barat',
    left + 74,
    68
  );

  doc.moveTo(left, 102).lineTo(left + contentW, 102).strokeColor(darkGreen).lineWidth(1.5).stroke();
  doc.moveTo(left, 105).lineTo(left + contentW, 105).strokeColor(darkGreen).lineWidth(0.8).stroke();

  doc.fillColor(darkGreen).font('Helvetica-Bold').fontSize(15).text('INVOICE', left, 118, {
    width: contentW,
    align: 'center',
  });
  doc.fillColor('#0f172a').font('Helvetica-Bold').fontSize(10.5).text(
    'REKAPITULASI PENGANGKUTAN SAMPAH DOMESTIK',
    left,
    138,
    { width: contentW, align: 'center' }
  );

  let y = 166;
  const periodText =
    docRecord.period_start === docRecord.period_end
      ? formatDateLong(docRecord.period_start)
      : `${formatDateLong(docRecord.period_start)} – ${formatDateLong(docRecord.period_end)}`;
  const meta = [
    ['Nomor Invoice', docRecord.doc_number],
    ['Kepada Yth.', docRecord.client_name || 'PT YIYI JAYA PACKAGING'],
    ['Alamat', docRecord.client_address || 'Cicalengka – Bandung, Jawa Barat'],
    ['Periode Pengangkutan', periodText],
  ];
  meta.forEach(([label, val]) => {
    doc.fillColor('#0f172a').font('Helvetica').fontSize(10).text(label, left, y);
    doc.text(':', left + 115, y);
    doc.font('Helvetica-Bold').text(val, left + 130, y);
    y += 16;
  });

  y += 8;
  const cols = [32, 148, 95, 75, contentW - 350];
  const headers = ['No.', 'Tanggal Pengangkutan', 'Kendaraan', 'Jumlah', 'Total Pembayaran'];
  let cx = left;
  headers.forEach((h, i) => {
    doc.rect(cx, y, cols[i], 22).fillAndStroke(darkGreen, '#0f172a');
    doc.fillColor('#ffffff').font('Helvetica-Bold').fontSize(8.8).text(h, cx + 3, y + 7, {
      width: cols[i] - 6,
      align: 'center',
    });
    cx += cols[i];
  });
  y += 22;

  items.forEach((item, idx) => {
    if (y > 650) {
      doc.addPage({ size: 'A4', layout: 'portrait', margin: 45 });
      y = 45;
    }
    const bg = idx % 2 === 1 ? '#f0fdf4' : '#ffffff';
    cx = left;
    cols.forEach((w) => {
      doc.rect(cx, y, w, 19).fillAndStroke(bg, '#0f172a');
      cx += w;
    });
    const qty = Number(item.total_angkut ?? docRecord.total_cator ?? 0);
    doc.fillColor('#0f172a').font('Helvetica').fontSize(8.8);
    doc.text(String(idx + 1), left + 3, y + 5.5, { width: cols[0] - 6, align: 'center' });
    doc.text(formatDateLong(item.date), left + cols[0] + 3, y + 5.5, { width: cols[1] - 6, align: 'center' });
    doc.text('CATOR', left + cols[0] + cols[1] + 3, y + 5.5, { width: cols[2] - 6, align: 'center' });
    doc.text(`${qty}x`, left + cols[0] + cols[1] + cols[2] + 3, y + 5.5, { width: cols[3] - 6, align: 'center' });
    doc.text(formatRupiah(item.total_biaya), left + cols[0] + cols[1] + cols[2] + cols[3] + 3, y + 5.5, {
      width: cols[4] - 6,
      align: 'right',
    });
    y += 19;
  });

  const spanW = cols[0] + cols[1] + cols[2] + cols[3];
  doc.rect(left, y, spanW, 21).fillAndStroke('#dcfce7', '#0f172a');
  doc.rect(left + spanW, y, cols[4], 21).fillAndStroke('#dcfce7', '#0f172a');
  doc.fillColor(darkGreen).font('Helvetica-Bold').fontSize(10).text(
    'TOTAL KESELURUHAN',
    left + 4,
    y + 5.5,
    { width: spanW - 10, align: 'right' }
  );
  doc.text(formatRupiah(docRecord.total_amount), left + spanW + 3, y + 5.5, {
    width: cols[4] - 6,
    align: 'right',
  });
  y += 21;

  doc.rect(left, y, contentW, 20).fillAndStroke('#f0fdf4', '#0f172a');
  doc.fillColor(darkGreen).font('Helvetica-BoldOblique').fontSize(9.5).text(
    `Terbilang: ${docRecord.terbilang || ''}`,
    left + 8,
    y + 5.5,
    { width: contentW - 16 }
  );
  y += 30;

  if (y > 640) {
    doc.addPage({ size: 'A4', layout: 'portrait', margin: 45 });
    y = 45;
  }

  // Rekening Pembayaran
  const bankRows = [
    ['Atas Nama', 'Ridwan Nur Rohman'],
    ['Bank BCA', '3760742502'],
    ['Bank BRI', '429201027893502'],
    ['Bank BNI', '2094516883'],
  ];
  doc.rect(left, y, 240, 18).fillAndStroke(darkGreen, '#0f172a');
  doc.fillColor('#ffffff').font('Helvetica-Bold').fontSize(8.5).text('REKENING PEMBAYARAN', left, y + 5, {
    width: 240,
    align: 'center',
  });
  bankRows.forEach(([label, val], idx) => {
    const ry = y + 18 + idx * 17;
    doc.rect(left, ry, 85, 17).fillAndStroke('#ffffff', '#94a3b8');
    doc.rect(left + 85, ry, 155, 17).fillAndStroke('#ffffff', '#94a3b8');
    doc.fillColor('#0f172a').font('Helvetica').fontSize(8.5).text(label, left + 5, ry + 4.5);
    doc.font('Helvetica-Bold').text(val, left + 90, ry + 4.5);
  });

  y += 18 + bankRows.length * 17 + 16;
  if (y > 680) {
    doc.addPage({ size: 'A4', layout: 'portrait', margin: 45 });
    y = 45;
  }

  // Closing text (retained per user request)
  doc.fillColor('#0f172a').font('Helvetica').fontSize(9.5).text(
    'Demikian tanda terima ini dibuat dengan sebenarnya sebagai bukti penyerahan kwitansi dan rekapitulasi penarikan sampah domestik.',
    left,
    y,
    { width: contentW }
  );
  y += 34;

  // 2-column Signatures
  doc.font('Helvetica-Bold').fontSize(9.5);
  doc.text('Yang Menerima,', left + 10, y + 14, { width: 190, align: 'center' });
  doc.text('PT Yiyi Jaya Packaging', left + 10, y + 28, { width: 190, align: 'center' });
  doc.text('( _____________________ )', left + 10, y + 86, { width: 190, align: 'center' });

  const rX = left + contentW - 210;
  doc.text(`Bandung, ${formatDateLong(docRecord.handover_date || docRecord.invoice_date)}`, rX, y, {
    width: 200,
    align: 'center',
  });
  doc.text('Yang Menyerahkan,', rX, y + 14, { width: 200, align: 'center' });
  doc.text('TPS 3R Jembar Manah', rX, y + 28, { width: 200, align: 'center' });
  doc.text(docRecord.handover_signer || docRecord.signer_name || 'Taufik Rahman', rX, y + 86, {
    width: 200,
    align: 'center',
    underline: true,
  });
}

function renderToBuffer(drawFn) {
  return new Promise((resolve) => {
    const doc = new PDFDocument({ autoFirstPage: false });
    const chunks = [];
    doc.on('data', (c) => chunks.push(c));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    const logoPath = resolveLogoPath();
    drawFn(doc, logoPath);
    doc.end();
  });
}

export function buildInvoiceDocumentPdf(docRecord) {
  return renderToBuffer((doc, logoPath) => renderInvoicePage(doc, docRecord, logoPath));
}

export function buildKwitansiDocumentPdf(docRecord) {
  return renderToBuffer((doc) => renderKwitansiPage(doc, docRecord));
}

export function buildTandaTerimaDocumentPdf(docRecord) {
  return renderToBuffer((doc, logoPath) => renderTandaTerimaPage(doc, docRecord, logoPath));
}

function buildMonthlyTandaTerimaRecapRecord(dailyDocs) {
  if (!dailyDocs.length) return null;
  const first = dailyDocs[0];
  const last = dailyDocs[dailyDocs.length - 1];
  let totalAmount = 0;
  let totalCator = 0;
  const items = dailyDocs.map((d) => {
    totalAmount += Number(d.total_amount || 0);
    totalCator += Number(d.total_cator || 0);
    return {
      date: d.period_start,
      doc_number: d.doc_number,
      total_angkut: Number(d.total_cator || 0),
      total_biaya: Number(d.total_amount || 0),
    };
  });

  // Lazy terbilang from existing numeric total
  return {
    doc_number: `${first.doc_number} s/d ${last.doc_number}`,
    handover_date: last.handover_date || last.period_end,
    period_start: first.period_start,
    period_end: last.period_end,
    client_name: first.client_name,
    handover_signer: first.handover_signer,
    total_cator: totalCator,
    total_amount: totalAmount,
    terbilang: dailyDocs.length === 1 ? first.terbilang : null,
    items,
  };
}

/**
 * Combined Monthly PDF Bundle:
 * - mode = 'invoice': N invoices (1 per date)
 * - mode = 'kwitansi': N kwitansi (1 per date)
 * - mode = 'tanda-terima': 1 combined Tanda Terima recap listing all dates
 * - mode = 'paket': All daily Invoices + Kwitansi + 1 combined Tanda Terima recap
 */
export function buildMonthlyBundlePdf(dailyDocs, mode = 'paket', terbilangFn = null) {
  return renderToBuffer((doc, logoPath) => {
    if (mode === 'invoice') {
      for (const d of dailyDocs) renderInvoicePage(doc, d, logoPath);
      return;
    }
    if (mode === 'kwitansi') {
      for (const d of dailyDocs) renderKwitansiPage(doc, d);
      return;
    }
    const recap = buildMonthlyTandaTerimaRecapRecord(dailyDocs);
    if (recap && !recap.terbilang && typeof terbilangFn === 'function') {
      recap.terbilang = terbilangFn(recap.total_amount);
    }
    if (mode === 'tanda-terima') {
      if (recap) renderTandaTerimaPage(doc, recap, logoPath);
      return;
    }
    for (const d of dailyDocs) {
      renderInvoicePage(doc, d, logoPath);
      renderKwitansiPage(doc, d);
    }
    if (recap) renderTandaTerimaPage(doc, recap, logoPath);
  });
}
