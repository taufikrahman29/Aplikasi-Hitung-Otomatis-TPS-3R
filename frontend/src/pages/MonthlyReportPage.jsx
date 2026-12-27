import React, { useEffect, useState } from 'react';
import {
  Truck,
  Wallet,
  FileSpreadsheet,
  FileText,
  Printer,
  CheckCircle2,
  ClipboardList,
} from 'lucide-react';
import api, { downloadAuthenticatedFile } from '../lib/api';
import { formatDateShort, formatRupiah, getMonthLabel } from '../lib/format';
import MonthYearFilter from '../components/MonthYearFilter';

export default function MonthlyReportPage() {
  const now = new Date();
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    api
      .get(`/reports/monthly?month=${month}&year=${year}`)
      .then((res) => {
        if (active) setReport(res.data);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [month, year]);

  const handleExportPdf = async () => {
    setExporting('pdf');
    try {
      await downloadAuthenticatedFile(
        `/reports/monthly/pdf?month=${month}&year=${year}`,
        `Laporan_Bulanan_${getMonthLabel(month)}_${year}.pdf`
      );
    } finally {
      setExporting('');
    }
  };

  const handleExportExcel = async () => {
    setExporting('excel');
    try {
      await downloadAuthenticatedFile(
        `/reports/monthly/excel?month=${month}&year=${year}`,
        `Laporan_Bulanan_${getMonthLabel(month)}_${year}.xls`
      );
    } finally {
      setExporting('');
    }
  };

  const handleInvoicePdf = async (trx) => {
    setExporting(`inv-${trx.id}`);
    try {
      await downloadAuthenticatedFile(
        `/transactions/${trx.id}/invoice`,
        `Invoice_${trx.invoice_number}.pdf`
      );
    } finally {
      setExporting('');
    }
  };

  const transactions = report?.transactions ?? [];
  const weekly = report?.weekly_breakdown ?? [];

  return (
    <div className="space-y-4">
      {/* Header & Filter */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base sm:text-lg font-extrabold text-slate-800">Detail Laporan Bulanan</h2>
          <p className="text-xs text-slate-500">Perhitungan otomatis langsung dari database MySQL</p>
        </div>
        <MonthYearFilter
          month={month}
          year={year}
          onMonthChange={setMonth}
          onYearChange={setYear}
        />
      </div>

      {/* Export Actions */}
      <div className="grid grid-cols-2 gap-2.5">
        <button
          type="button"
          disabled={exporting === 'pdf'}
          onClick={handleExportPdf}
          className="flex items-center justify-center gap-2 bg-[#0e4287] hover:bg-[#0b356e] disabled:opacity-60 text-white text-xs sm:text-sm font-bold py-2.5 px-4 rounded-xl shadow-xs cursor-pointer"
        >
          <FileText className="w-4 h-4" />
          {exporting === 'pdf' ? 'Menyiapkan PDF...' : 'Cetak Laporan PDF'}
        </button>

        <button
          type="button"
          disabled={exporting === 'excel'}
          onClick={handleExportExcel}
          className="flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-xs sm:text-sm font-bold py-2.5 px-4 rounded-xl shadow-xs cursor-pointer"
        >
          <FileSpreadsheet className="w-4 h-4" />
          {exporting === 'excel' ? 'Menyiapkan Excel...' : 'Export Excel (.xls)'}
        </button>
      </div>

      {/* 3 Summary Cards */}
      <div className="grid grid-cols-3 gap-2.5">
        <div className="bg-white rounded-2xl p-3.5 border border-slate-200/80 shadow-xs text-center">
          <Truck className="w-5 h-5 text-[#0e4287] mx-auto mb-1" />
          <p className="text-[11px] font-semibold text-slate-500">Total Penarikan</p>
          <p className="text-base sm:text-lg font-extrabold text-[#0e4287]">
            {loading ? '...' : `${report?.total_penarikan ?? 0} Kali`}
          </p>
        </div>

        <div className="bg-white rounded-2xl p-3.5 border border-slate-200/80 shadow-xs text-center">
          <Truck className="w-5 h-5 text-indigo-700 mx-auto mb-1" />
          <p className="text-[11px] font-semibold text-slate-500">Total Cator</p>
          <p className="text-base sm:text-lg font-extrabold text-indigo-800">
            {loading ? '...' : `${report?.total_cator ?? 0}x`}
          </p>
        </div>

        <div className="bg-emerald-50 rounded-2xl p-3.5 border border-emerald-200 shadow-xs text-center">
          <Wallet className="w-5 h-5 text-emerald-700 mx-auto mb-1" />
          <p className="text-[11px] font-semibold text-emerald-700">Total Biaya</p>
          <p className="text-sm sm:text-base font-extrabold text-emerald-800 break-words">
            {loading ? '...' : formatRupiah(report?.total_biaya ?? 0)}
          </p>
        </div>
      </div>

      {/* Weekly Breakdown */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs space-y-2.5">
        <h3 className="text-xs sm:text-sm font-extrabold text-slate-800">
          Jumlah Penarikan Per Minggu
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {weekly.map((w) => (
            <div key={w.week} className="bg-slate-50 border border-slate-200/80 rounded-xl p-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-[#0e4287]">{w.label}</span>
                <span className="text-[10px] text-slate-400">{w.range}</span>
              </div>
              <p className="text-sm font-extrabold text-slate-800 mt-1">{w.total_penarikan} Kali</p>
              <p className="text-[11px] text-slate-500">
                {w.total_cator}x Cator &bull; {formatRupiah(w.total_biaya)}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Rincian Transaksi Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-100 flex items-center gap-2">
          <ClipboardList className="w-4 h-4 text-[#0e4287]" />
          <h3 className="text-xs sm:text-sm font-extrabold text-slate-800">Rincian Transaksi</h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#0e4287] text-white text-[11px]">
                <th className="py-2.5 px-3 text-center">No</th>
                <th className="py-2.5 px-3">Tanggal</th>
                <th className="py-2.5 px-3">Jumlah</th>
                <th className="py-2.5 px-3 text-right">Harga Satuan</th>
                <th className="py-2.5 px-3 text-right">Total</th>
                <th className="py-2.5 px-3 text-center">Invoice</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-6 text-center text-slate-400">
                    Memuat data laporan...
                  </td>
                </tr>
              ) : transactions.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-6 text-center text-slate-400">
                    Belum ada transaksi pada {getMonthLabel(month)} {year}.
                  </td>
                </tr>
              ) : (
                transactions.map((trx, idx) => (
                  <tr key={trx.id} className="hover:bg-slate-50">
                    <td className="py-2.5 px-3 text-center font-semibold text-slate-500">
                      {idx + 1}
                    </td>
                    <td className="py-2.5 px-3 font-semibold text-slate-700 whitespace-nowrap">
                      {formatDateShort(trx.transport_date)}
                    </td>
                    <td className="py-2.5 px-3 text-slate-700 whitespace-nowrap">
                      {trx.cator_count} x Cator
                    </td>
                    <td className="py-2.5 px-3 text-right text-slate-600 whitespace-nowrap">
                      {formatRupiah(trx.unit_price)}
                    </td>
                    <td className="py-2.5 px-3 text-right font-bold text-slate-800 whitespace-nowrap">
                      {formatRupiah(trx.total_cost)}
                    </td>
                    <td className="py-2.5 px-3 text-center">
                      <button
                        type="button"
                        disabled={exporting === `inv-${trx.id}`}
                        onClick={() => handleInvoicePdf(trx)}
                        className="inline-flex items-center gap-1 bg-blue-50 hover:bg-blue-100 text-[#0e4287] text-[11px] font-bold px-2 py-1 rounded-lg cursor-pointer"
                      >
                        <Printer className="w-3 h-3" />
                        <span>PDF</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Bottom Grand Total */}
      <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <CheckCircle2 className="w-7 h-7 text-emerald-600 shrink-0" />
          <div>
            <p className="text-xs font-semibold text-emerald-800">
              Total Keseluruhan Bulan {getMonthLabel(month)} {year}
            </p>
            <p className="text-lg sm:text-xl font-extrabold text-emerald-800">
              {formatRupiah(report?.total_biaya ?? 0)}
            </p>
          </div>
        </div>
        <span className="bg-emerald-200/80 text-emerald-900 text-xs font-bold px-3 py-1.5 rounded-xl shrink-0">
          {report?.total_penarikan ?? 0} Kali Transaksi
        </span>
      </div>
    </div>
  );
}
