import ExcelJS from 'exceljs';

const MONTHS_ID = [
  '',
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];

export function terbilangAngka(n) {
  const num = Math.floor(Math.abs(Number(n) || 0));
  if (num === 0) return 'Nol';
  const satuan = ['', 'Satu', 'Dua', 'Tiga', 'Empat', 'Lima', 'Enam', 'Tujuh', 'Delapan', 'Sembilan', 'Sepuluh', 'Sebelas'];

  const convert = (x) => {
    if (x < 12) return satuan[x];
    if (x < 20) return `${convert(x - 10)} Belas`;
    if (x < 100) return `${convert(Math.floor(x / 10))} Puluh${x % 10 ? ' ' + convert(x % 10) : ''}`;
    if (x < 200) return `Seratus${x % 100 ? ' ' + convert(x % 100) : ''}`;
    if (x < 1000) return `${convert(Math.floor(x / 100))} Ratus${x % 100 ? ' ' + convert(x % 100) : ''}`;
    if (x < 2000) return `Seribu${x % 1000 ? ' ' + convert(x % 1000) : ''}`;
    if (x < 1_000_000) return `${convert(Math.floor(x / 1000))} Ribu${x % 1000 ? ' ' + convert(x % 1000) : ''}`;
    if (x < 1_000_000_000) return `${convert(Math.floor(x / 1_000_000))} Juta${x % 1_000_000 ? ' ' + convert(x % 1_000_000) : ''}`;
    return `${convert(Math.floor(x / 1_000_000_000))} Miliar${x % 1_000_000_000 ? ' ' + convert(x % 1_000_000_000) : ''}`;
  };

  return convert(num).replace(/\s+/g, ' ').trim();
}

export function terbilangRupiah(amount) {
  return `${terbilangAngka(amount)} Rupiah`;
}

function parseDateObj(ymd) {
  const [y, m, d] = String(ymd).slice(0, 10).split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

/**
 * Build a complete 4-sheet Excel (.xlsx) Invoice & Rekapitulasi workbook
 * for TPS 3R JEMBARMANAH – PT YIYI JAYA PACKAGING.
 */
export async function buildInvoiceWorkbookBuffer({
  month,
  year,
  transactions = [],
  settings = {},
  unitPriceOverride = null,
}) {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'TPS 3R JEMBARMANAH';
  workbook.created = new Date();

  const unitPrice = Number(unitPriceOverride || settings.unit_price || 300000);
  const periodLabel = `${MONTHS_ID[month] || ''} ${year}`;
  const invoiceNumber = `INV-YJP-${year}${String(month).padStart(2, '0')}-001`;
  const darkGreen = 'FF14532D';
  const medGreen = 'FF166534';
  const softGreen = 'FFDCFCE7';
  const softGray = 'FFF1F5F9';
  const borderThin = {
    top: { style: 'thin', color: { argb: 'FFCBD5E1' } },
    left: { style: 'thin', color: { argb: 'FFCBD5E1' } },
    bottom: { style: 'thin', color: { argb: 'FFCBD5E1' } },
    right: { style: 'thin', color: { argb: 'FFCBD5E1' } },
  };

  // Create sheets in logical tab order: INVOICE, DATA PENGANGKUTAN, REKAP BULANAN, PENGATURAN
  const wsInvoice = workbook.addWorksheet('INVOICE', {
    pageSetup: { paperSize: 9, orientation: 'portrait', fitToPage: true, fitToWidth: 1, fitToHeight: 0 },
  });
  const wsData = workbook.addWorksheet('DATA PENGANGKUTAN');
  const wsRekap = workbook.addWorksheet('REKAP BULANAN');
  const wsSettings = workbook.addWorksheet('PENGATURAN');

  // ==================== 4. PENGATURAN ====================
  wsSettings.columns = [{ width: 28 }, { width: 48 }];
  wsSettings.getCell('A1').value = 'PENGATURAN IDENTITAS & TARIF TPS 3R JEMBARMANAH';
  wsSettings.getCell('A1').font = { bold: true, size: 13, color: { argb: 'FFFFFFFF' } };
  wsSettings.mergeCells('A1:B1');
  wsSettings.getCell('A1').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: darkGreen } };
  wsSettings.getRow(1).height = 26;

  const settingsRows = [
    ['Nama Lembaga', settings.tps_name || 'TPS 3R JEMBARMANAH'],
    ['Slogan', settings.tps_tagline || 'Bersih Desa, Sehat Lingkungan'],
    ['Alamat TPS 3R', settings.tps_address || 'Kp. Jembarmanah, Kec. Cikancung, Kab. Bandung'],
    ['Nama Klien / Perusahaan', 'PT YIYI JAYA PACKAGING'],
    ['Alamat Klien', 'Cicalengka – Bandung, Jawa Barat'],
    ['Nama Barang Default', settings.default_waste_name || 'Sampah Domestik'],
    ['Harga per Cator (Rp)', unitPrice],
  ];

  settingsRows.forEach(([label, val], idx) => {
    const r = idx + 3;
    wsSettings.getCell(`A${r}`).value = label;
    wsSettings.getCell(`A${r}`).font = { bold: true };
    wsSettings.getCell(`A${r}`).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: softGray } };
    wsSettings.getCell(`B${r}`).value = val;
    wsSettings.getCell(`A${r}`).border = borderThin;
    wsSettings.getCell(`B${r}`).border = borderThin;
  });
  // Harga per Cator at B9
  wsSettings.getCell('B9').numFmt = '"Rp"#,##0';
  wsSettings.getCell('B9').font = { bold: true, color: { argb: darkGreen } };
  wsSettings.getCell('B9').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: softGreen } };

  // ==================== 2. DATA PENGANGKUTAN ====================
  wsData.columns = [
    { width: 15 }, { width: 7 }, { width: 28 }, { width: 16 },
    { width: 16 }, { width: 18 }, { width: 14 }, { width: 22 },
  ];
  wsData.mergeCells('A1:H1');
  wsData.getCell('A1').value = 'DATA PENGANGKUTAN SAMPAH DOMESTIK (SUMBER DATABASE)';
  wsData.getCell('A1').font = { bold: true, size: 13, color: { argb: 'FFFFFFFF' } };
  wsData.getCell('A1').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: darkGreen } };
  wsData.getRow(1).height = 26;

  const dataHeaders = ['TANGGAL', 'NO', 'NAMA BARANG', 'JUMLAH ANGKUT', 'HARGA/CATOR', 'TOTAL BIAYA', 'PERIODE', 'NO INVOICE'];
  dataHeaders.forEach((h, i) => {
    const cell = wsData.getRow(4).getCell(i + 1);
    cell.value = h;
    cell.font = { bold: true, color: { argb: 'FFFFFFFF' }, size: 10 };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: medGreen } };
    cell.alignment = { horizontal: 'center', vertical: 'middle' };
    cell.border = borderThin;
  });
  wsData.getRow(4).height = 22;

  const MAX_DATA_ROW = 204;
  for (let r = 5; r <= MAX_DATA_ROW; r++) {
    const trx = transactions[r - 5];
    const row = wsData.getRow(r);
    if (trx) {
      row.getCell(1).value = parseDateObj(trx.transport_date);
      row.getCell(1).numFmt = 'dd/mm/yyyy';
      row.getCell(3).value = trx.waste_name || 'Sampah Domestik';
      row.getCell(4).value = Number(trx.cator_count);
      row.getCell(8).value = trx.invoice_number || '';
    }
    row.getCell(2).value = { formula: `IF(A${r}="","",ROW()-4)` };
    row.getCell(5).value = { formula: `IF(A${r}="","",PENGATURAN!$B$9)` };
    row.getCell(5).numFmt = '"Rp"#,##0';
    row.getCell(6).value = { formula: `IF(A${r}="","",D${r}*E${r})` };
    row.getCell(6).numFmt = '"Rp"#,##0';
    row.getCell(7).value = { formula: `IF(A${r}="","",TEXT(A${r},"mm-yyyy"))` };
    if (trx || r <= 15) {
      for (let c = 1; c <= 8; c++) row.getCell(c).border = borderThin;
    }
  }

  wsData.getCell('C2').value = 'TOTAL ANGKUTAN:';
  wsData.getCell('C2').font = { bold: true };
  wsData.getCell('D2').value = { formula: `SUM(D5:D${MAX_DATA_ROW})` };
  wsData.getCell('D2').font = { bold: true };
  wsData.getCell('E2').value = 'TOTAL BIAYA:';
  wsData.getCell('E2').font = { bold: true };
  wsData.getCell('F2').value = { formula: `SUM(F5:F${MAX_DATA_ROW})` };
  wsData.getCell('F2').numFmt = '"Rp"#,##0';
  wsData.getCell('F2').font = { bold: true, color: { argb: darkGreen } };

  // ==================== 1. INVOICE ====================
  wsInvoice.columns = [
    { width: 15 }, { width: 7 }, { width: 28 }, { width: 16 }, { width: 16 }, { width: 18 },
  ];

  // Top Header
  wsInvoice.mergeCells('A1:F1');
  wsInvoice.getCell('A1').value = { formula: 'PENGATURAN!B3' };
  wsInvoice.getCell('A1').font = { bold: true, size: 16, color: { argb: darkGreen } };
  wsInvoice.mergeCells('A2:F2');
  wsInvoice.getCell('A2').value = { formula: 'PENGATURAN!B4' };
  wsInvoice.getCell('A2').font = { italic: true, size: 10, color: { argb: medGreen } };
  wsInvoice.mergeCells('A3:F3');
  wsInvoice.getCell('A3').value = { formula: 'PENGATURAN!B5' };
  wsInvoice.getCell('A3').font = { size: 9.5, color: { argb: 'FF475569' } };

  // Title Banner
  wsInvoice.mergeCells('A5:F5');
  wsInvoice.getCell('A5').value = 'INVOICE / REKAPITULASI PENGANGKUTAN SAMPAH DOMESTIK';
  wsInvoice.getCell('A5').font = { bold: true, size: 12, color: { argb: 'FFFFFFFF' } };
  wsInvoice.getCell('A5').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: darkGreen } };
  wsInvoice.getCell('A5').alignment = { horizontal: 'center', vertical: 'middle' };
  wsInvoice.getRow(5).height = 26;

  // Client & Invoice Metadata
  wsInvoice.getCell('A7').value = 'Kepada Yth.';
  wsInvoice.getCell('A7').font = { bold: true };
  wsInvoice.getCell('A8').value = { formula: 'PENGATURAN!B6' };
  wsInvoice.getCell('A8').font = { bold: true, size: 11 };
  wsInvoice.getCell('A9').value = { formula: 'PENGATURAN!B7' };

  wsInvoice.getCell('D7').value = 'No. Invoice';
  wsInvoice.getCell('E7').value = `: ${invoiceNumber}`;
  wsInvoice.getCell('D8').value = 'Tanggal Invoice';
  wsInvoice.getCell('E8').value = new Date();
  wsInvoice.getCell('E8').numFmt = 'dd/mm/yyyy';
  wsInvoice.getCell('D9').value = 'Periode Tagihan';
  wsInvoice.getCell('E9').value = `: ${periodLabel}`;

  // Group transactions by date
  const dateMap = new Map();
  for (const t of transactions) {
    const key = String(t.transport_date).slice(0, 10);
    if (!dateMap.has(key)) {
      dateMap.set(key, {
        date: key,
        waste_name: t.waste_name || 'Sampah Domestik',
        total_angkut: 0,
      });
    }
    dateMap.get(key).total_angkut += Number(t.cator_count);
  }
  const uniqueDates = Array.from(dateMap.values()).sort((a, b) => a.date.localeCompare(b.date));

  wsInvoice.mergeCells('A11:F11');
  wsInvoice.getCell('A11').value = '1. HASIL PENGANGKUTAN & REKAP BIAYA PER TANGGAL';
  wsInvoice.getCell('A11').font = { bold: true, size: 10.5, color: { argb: darkGreen } };

  const invHeaders = ['TANGGAL', 'NO', 'NAMA BARANG', 'JUMLAH ANGKUT', 'HARGA/CATOR', 'TOTAL BIAYA'];
  invHeaders.forEach((h, i) => {
    const cell = wsInvoice.getRow(12).getCell(i + 1);
    cell.value = h;
    cell.font = { bold: true, color: { argb: 'FFFFFFFF' }, size: 10 };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: darkGreen } };
    cell.alignment = { horizontal: 'center', vertical: 'middle' };
    cell.border = borderThin;
  });
  wsInvoice.getRow(12).height = 22;

  const START_ROW = 13;
  const ROW_SLOTS = Math.max(uniqueDates.length, 5);
  const END_ROW = START_ROW + ROW_SLOTS - 1;
  let totalAngkutComputed = 0;

  for (let i = 0; i < ROW_SLOTS; i++) {
    const r = START_ROW + i;
    const item = uniqueDates[i];
    const row = wsInvoice.getRow(r);
    if (item) {
      totalAngkutComputed += item.total_angkut;
      row.getCell(1).value = parseDateObj(item.date);
      row.getCell(1).numFmt = 'dd/mm/yyyy';
      row.getCell(3).value = item.waste_name;
    }
    row.getCell(2).value = { formula: `IF(A${r}="","",${i + 1})` };
    row.getCell(2).alignment = { horizontal: 'center' };
    row.getCell(4).value = { formula: `IF(A${r}="","",SUMIF('DATA PENGANGKUTAN'!$A$5:$A$${MAX_DATA_ROW},A${r},'DATA PENGANGKUTAN'!$D$5:$D$${MAX_DATA_ROW}))` };
    row.getCell(4).alignment = { horizontal: 'center' };
    row.getCell(5).value = { formula: `IF(A${r}="","",PENGATURAN!$B$9)` };
    row.getCell(5).numFmt = '"Rp"#,##0';
    row.getCell(6).value = { formula: `IF(A${r}="","",D${r}*E${r})` };
    row.getCell(6).numFmt = '"Rp"#,##0';
    for (let c = 1; c <= 6; c++) {
      row.getCell(c).border = borderThin;
      if (i % 2 === 1) {
        row.getCell(c).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: softGray } };
      }
    }
  }

  const TOTAL_ROW = END_ROW + 1;
  wsInvoice.mergeCells(`A${TOTAL_ROW}:C${TOTAL_ROW}`);
  wsInvoice.getCell(`A${TOTAL_ROW}`).value = 'TOTAL';
  wsInvoice.getCell(`A${TOTAL_ROW}`).font = { bold: true };
  wsInvoice.getCell(`A${TOTAL_ROW}`).alignment = { horizontal: 'right' };
  wsInvoice.getCell(`D${TOTAL_ROW}`).value = { formula: `SUM(D${START_ROW}:D${END_ROW})` };
  wsInvoice.getCell(`D${TOTAL_ROW}`).font = { bold: true };
  wsInvoice.getCell(`D${TOTAL_ROW}`).alignment = { horizontal: 'center' };
  wsInvoice.getCell(`F${TOTAL_ROW}`).value = { formula: `SUM(F${START_ROW}:F${END_ROW})` };
  wsInvoice.getCell(`F${TOTAL_ROW}`).font = { bold: true, color: { argb: darkGreen } };
  wsInvoice.getCell(`F${TOTAL_ROW}`).numFmt = '"Rp"#,##0';
  for (let c = 1; c <= 6; c++) {
    wsInvoice.getRow(TOTAL_ROW).getCell(c).border = borderThin;
    wsInvoice.getRow(TOTAL_ROW).getCell(c).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: softGreen } };
  }

  // Bagian 2: HASIL KESELURUHAN PENGANGKUTAN
  const REKAP_START = TOTAL_ROW + 2;
  wsInvoice.mergeCells(`A${REKAP_START}:F${REKAP_START}`);
  wsInvoice.getCell(`A${REKAP_START}`).value = '2. HASIL KESELURUHAN PENGANGKUTAN';
  wsInvoice.getCell(`A${REKAP_START}`).font = { bold: true, size: 10.5, color: { argb: darkGreen } };

  const summaryItems = [
    ['1', 'Total Hari Pengangkutan', { formula: `COUNTIF(D${START_ROW}:D${END_ROW},">0")` }, '#,##0" Hari"'],
    ['2', 'Total Frekuensi Angkut', { formula: `COUNTIF('DATA PENGANGKUTAN'!A5:A${MAX_DATA_ROW},"<>")` }, '#,##0" Kali"'],
    ['3', 'Total Sampah Domestik (Cator)', { formula: `D${TOTAL_ROW}` }, '#,##0" Cator"'],
    ['4', 'Harga per Cator', { formula: 'PENGATURAN!$B$9' }, '"Rp"#,##0'],
    ['5', 'TOTAL PEMBAYARAN', { formula: `F${TOTAL_ROW}` }, '"Rp"#,##0'],
  ];

  summaryItems.forEach(([no, label, val, fmt], idx) => {
    const r = REKAP_START + 1 + idx;
    wsInvoice.getCell(`A${r}`).value = Number(no);
    wsInvoice.getCell(`A${r}`).alignment = { horizontal: 'center' };
    wsInvoice.mergeCells(`B${r}:D${r}`);
    wsInvoice.getCell(`B${r}`).value = label;
    wsInvoice.mergeCells(`E${r}:F${r}`);
    wsInvoice.getCell(`E${r}`).value = val;
    wsInvoice.getCell(`E${r}`).numFmt = fmt;
    wsInvoice.getCell(`E${r}`).alignment = { horizontal: 'right' };
    const isLast = idx === summaryItems.length - 1;
    for (let c = 1; c <= 6; c++) {
      wsInvoice.getRow(r).getCell(c).border = borderThin;
      if (isLast) {
        wsInvoice.getRow(r).getCell(c).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: darkGreen } };
        wsInvoice.getRow(r).getCell(c).font = { bold: true, size: 12, color: { argb: 'FFFFFFFF' } };
      }
    }
  });

  // Terbilang
  const totalPaymentNumeric = totalAngkutComputed * unitPrice;
  const TERBILANG_ROW = REKAP_START + 7;
  wsInvoice.mergeCells(`A${TERBILANG_ROW}:F${TERBILANG_ROW}`);
  wsInvoice.getCell(`A${TERBILANG_ROW}`).value = `Terbilang: ${terbilangRupiah(totalPaymentNumeric)}`;
  wsInvoice.getCell(`A${TERBILANG_ROW}`).font = { bold: true, italic: true, size: 10, color: { argb: darkGreen } };
  wsInvoice.getCell(`A${TERBILANG_ROW}`).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: softGreen } };
  wsInvoice.getCell(`A${TERBILANG_ROW}`).border = borderThin;

  // Signatures
  const SIG_ROW = TERBILANG_ROW + 2;
  wsInvoice.mergeCells(`A${SIG_ROW}:C${SIG_ROW}`);
  wsInvoice.getCell(`A${SIG_ROW}`).value = 'Pihak PT YIYI JAYA PACKAGING';
  wsInvoice.getCell(`A${SIG_ROW}`).alignment = { horizontal: 'center' };
  wsInvoice.getCell(`A${SIG_ROW}`).font = { bold: true };

  wsInvoice.mergeCells(`D${SIG_ROW}:F${SIG_ROW}`);
  wsInvoice.getCell(`D${SIG_ROW}`).value = 'Pihak TPS 3R JEMBARMANAH';
  wsInvoice.getCell(`D${SIG_ROW}`).alignment = { horizontal: 'center' };
  wsInvoice.getCell(`D${SIG_ROW}`).font = { bold: true };

  wsInvoice.mergeCells(`A${SIG_ROW + 4}:C${SIG_ROW + 4}`);
  wsInvoice.getCell(`A${SIG_ROW + 4}`).value = '( _______________________ )';
  wsInvoice.getCell(`A${SIG_ROW + 4}`).alignment = { horizontal: 'center' };

  wsInvoice.mergeCells(`D${SIG_ROW + 4}:F${SIG_ROW + 4}`);
  wsInvoice.getCell(`D${SIG_ROW + 4}`).value = '( _______________________ )';
  wsInvoice.getCell(`D${SIG_ROW + 4}`).alignment = { horizontal: 'center' };

  // ==================== 3. REKAP BULANAN ====================
  wsRekap.columns = [{ width: 14 }, { width: 18 }, { width: 18 }, { width: 18 }, { width: 22 }];
  wsRekap.mergeCells('A1:E1');
  wsRekap.getCell('A1').value = `REKAPITULASI BULANAN — TAHUN ${year}`;
  wsRekap.getCell('A1').font = { bold: true, size: 13, color: { argb: 'FFFFFFFF' } };
  wsRekap.getCell('A1').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: darkGreen } };
  wsRekap.getRow(1).height = 26;

  ['KODE PERIODE', 'BULAN', 'FREKUENSI ANGKUT', 'TOTAL CATOR', 'TOTAL BIAYA'].forEach((h, i) => {
    const cell = wsRekap.getRow(3).getCell(i + 1);
    cell.value = h;
    cell.font = { bold: true, color: { argb: 'FFFFFFFF' }, size: 10 };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: medGreen } };
    cell.alignment = { horizontal: 'center', vertical: 'middle' };
    cell.border = borderThin;
  });

  for (let m = 1; m <= 12; m++) {
    const r = 3 + m;
    const code = `${String(m).padStart(2, '0')}-${year}`;
    const row = wsRekap.getRow(r);
    row.getCell(1).value = code;
    row.getCell(2).value = MONTHS_ID[m];
    row.getCell(3).value = { formula: `COUNTIF('DATA PENGANGKUTAN'!$G$5:$G$${MAX_DATA_ROW},A${r})` };
    row.getCell(4).value = { formula: `SUMIF('DATA PENGANGKUTAN'!$G$5:$G$${MAX_DATA_ROW},A${r},'DATA PENGANGKUTAN'!$D$5:$D$${MAX_DATA_ROW})` };
    row.getCell(5).value = { formula: `D${r}*PENGATURAN!$B$9` };
    row.getCell(5).numFmt = '"Rp"#,##0';
    for (let c = 1; c <= 5; c++) row.getCell(c).border = borderThin;
  }

  wsRekap.getCell('B16').value = 'TOTAL TAHUNAN';
  wsRekap.getCell('B16').font = { bold: true };
  wsRekap.getCell('C16').value = { formula: 'SUM(C4:C15)' };
  wsRekap.getCell('C16').font = { bold: true };
  wsRekap.getCell('D16').value = { formula: 'SUM(D4:D15)' };
  wsRekap.getCell('D16').font = { bold: true };
  wsRekap.getCell('E16').value = { formula: 'SUM(E4:E15)' };
  wsRekap.getCell('E16').font = { bold: true, color: { argb: darkGreen } };
  wsRekap.getCell('E16').numFmt = '"Rp"#,##0';
  for (let c = 1; c <= 5; c++) {
    wsRekap.getRow(16).getCell(c).border = borderThin;
    wsRekap.getRow(16).getCell(c).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: softGreen } };
  }

  return Buffer.from(await workbook.xlsx.writeBuffer());
}

