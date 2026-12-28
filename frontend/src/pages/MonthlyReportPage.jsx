import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Truck,
  Wallet,
  FileSpreadsheet,
  FileText,
  Printer,
  CheckCircle2,
  ClipboardList,
  Loader2,
  Calendar,
} from 'lucide-react';
import api, { downloadAuthenticatedFile } from '../lib/api';
import { formatDateShort, formatRupiah, getMonthLabel } from '../lib/format';
import MonthYearFilter from '../components/MonthYearFilter';
import CountUpNumber from '../components/CountUpNumber';
import { CatorLoadingState, EmptyCatorState, SkeletonBox } from '../components/Skeleton';
import { useToast } from '../components/ToastContext';

export default function MonthlyReportPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();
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
      .catch(() => {
        if (active) showToast('Gagal memuat laporan bulanan.', 'error');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [month, year, showToast]);

  const handleExportPdf = async () => {
    setExporting('pdf');
    try {
      await downloadAuthenticatedFile(
        `/reports/monthly/pdf?month=${month}&year=${year}`,
        `Laporan_Bulanan_${getMonthLabel(month)}_${year}.pdf`
      );
      showToast('Laporan PDF berhasil diekspor!', 'success');
    } catch {
      showToast('Gagal mengekspor laporan PDF.', 'error');
    } finally {
      setExporting('');
    }
  };

  const handleExportInvoiceA4 = async () => {
    setExporting('inv-a4');
    try {
      await downloadAuthenticatedFile(
        `/reports/monthly/invoice-pdf?month=${month}&year=${year}`,
        `Invoice_PT_Yiyi_Jaya_Packaging_${getMonthLabel(month)}_${year}.pdf`
      );
      showToast('Invoice A4 PT Yiyi Jaya Packaging berhasil dibuat!', 'success');
    } catch {
      showToast('Gagal membuat Invoice A4 PDF.', 'error');
    } finally {
      setExporting('');
    }
  };

  const handleExportExcel = async () => {
    setExporting('excel');
    try {
      await downloadAuthenticatedFile(
        `/reports/monthly/excel?month=${month}&year=${year}`,
        `Invoice_Rekap_${getMonthLabel(month)}_${year}.xlsx`
      );
      showToast('Excel Invoice (.xlsx) berhasil diekspor!', 'success');
    } catch {
      showToast('Gagal mengekspor Excel Invoice.', 'error');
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
      showToast(`Invoice ${trx.invoice_number}.pdf berhasil dibuat!`, 'success');
    } catch {
      showToast('Gagal mengunduh invoice PDF.', 'error');
    } finally {
      setExporting('');
    }
  };

  const transactions = report?.transactions ?? [];
  const dailyRekap = report?.daily_rekap ?? [];
  const weekly = report?.weekly_breakdown ?? [];

  return (
    <div className="space-y-3.5">
      {/* Header & Filter */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-extrabold text-slate-800">Rekap &amp; Laporan Bulanan</h2>
          <p className="text-[11px] text-slate-500">TPS 3R Jembarmanah &ndash; PT Yiyi Jaya Packaging</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => navigate('/dokumen')}
            className="btn-interactive inline-flex items-center gap-1 bg-[#14532d] hover:bg-[#0f3f22] text-white text-[11px] font-bold px-2.5 py-1.5 rounded-xl cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Dokumen Resmi</span>
          </button>
          <MonthYearFilter
            month={month}
            year={year}
            onMonthChange={setMonth}
            onYearChange={setYear}
          />
        </div>
      </div>

      {/* Export Actions */}
      <div className="grid grid-cols-3 gap-2">
        <button
          type="button"
          disabled={exporting === 'excel'}
          onClick={handleExportExcel}
          className="btn-interactive flex items-center justify-center gap-1.5 bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60 text-white text-[11px] font-bold py-2.5 px-2 rounded-xl shadow-xs cursor-pointer"
        >
          {exporting === 'excel' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <FileSpreadsheet className="w-3.5 h-3.5" />}
          <span>{exporting === 'excel' ? 'Proses...' : 'Excel (.xlsx)'}</span>
        </button>

        <button
          type="button"
          disabled={exporting === 'inv-a4'}
          onClick={handleExportInvoiceA4}
          className="btn-interactive flex items-center justify-center gap-1.5 bg-[#14532d] hover:bg-[#0f3f22] disabled:opacity-60 text-white text-[11px] font-bold py-2.5 px-2 rounded-xl shadow-xs cursor-pointer"
        >
          {exporting === 'inv-a4' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Printer className="w-3.5 h-3.5" />}
          <span>{exporting === 'inv-a4' ? 'Proses...' : 'Invoice A4'}</span>
        </button>

        <button
          type="button"
          disabled={exporting === 'pdf'}
          onClick={handleExportPdf}
          className="btn-interactive flex items-center justify-center gap-1.5 bg-[#0d3e80] hover:bg-[#0a3166] disabled:opacity-60 text-white text-[11px] font-bold py-2.5 px-2 rounded-xl shadow-xs cursor-pointer"
        >
          {exporting === 'pdf' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <FileText className="w-3.5 h-3.5" />}
          <span>{exporting === 'pdf' ? 'Proses...' : 'Laporan PDF'}</span>
        </button>
      </div>

      {/* 3 Summary Cards */}
      <div className="grid grid-cols-3 gap-2">
        <div className="bg-[#eaf2ff] rounded-2xl p-3 border border-blue-100 shadow-xs text-center">
          <Calendar className="w-4 h-4 text-[#0d3e80] mx-auto mb-1" />
          <p className="text-[10.5px] font-bold text-slate-600">Hari Operasional</p>
          <div className="text-base font-extrabold text-[#0d3e80] mt-0.5">
            {loading ? <SkeletonBox className="h-5 w-12 mx-auto" /> : <CountUpNumber value={report?.total_hari_pengangkutan ?? 0} formatter={(v) => `${v} Hari`} />}
          </div>
        </div>

        <div className="bg-[#eaf2ff] rounded-2xl p-3 border border-blue-100 shadow-xs text-center">
          <Truck className="w-4 h-4 text-indigo-700 mx-auto mb-1" />
          <p className="text-[10.5px] font-bold text-slate-600">Total Cator</p>
          <div className="text-base font-extrabold text-indigo-800 mt-0.5">
            {loading ? <SkeletonBox className="h-5 w-10 mx-auto" /> : <CountUpNumber value={report?.total_cator ?? 0} formatter={(v) => `${v}x`} />}
          </div>
        </div>

        <div className="bg-[#e3f6ea] rounded-2xl p-3 border border-emerald-200 shadow-xs text-center">
          <Wallet className="w-4 h-4 text-emerald-700 mx-auto mb-1" />
          <p className="text-[10.5px] font-bold text-emerald-800">Total Pembayaran</p>
          <div className="text-[13px] font-extrabold text-emerald-800 mt-0.5 break-words">
            {loading ? <SkeletonBox className="h-5 w-16 mx-auto" /> : <CountUpNumber value={report?.total_biaya ?? 0} formatter={formatRupiah} />}
          </div>
        </div>
      </div>

      {/* Rekapitulasi Keseluruhan Pengangkutan */}
      <div className="bg-white rounded-2xl p-3.5 border border-slate-200/80 shadow-xs space-y-2">
        <h3 className="text-xs font-extrabold text-[#14532d]">Hasil Keseluruhan Pengangkutan</h3>
        <div className="grid grid-cols-2 gap-2 text-xs">
          <div className="bg-slate-50 rounded-xl px-3 py-2 flex justify-between">
            <span className="text-slate-500">Total Hari</span>
            <span className="font-bold text-slate-800">{report?.total_hari_pengangkutan ?? 0} Hari</span>
          </div>
          <div className="bg-slate-50 rounded-xl px-3 py-2 flex justify-between">
            <span className="text-slate-500">Frekuensi Angkut</span>
            <span className="font-bold text-slate-800">{report?.total_penarikan ?? 0} Kali</span>
          </div>
          <div className="bg-slate-50 rounded-xl px-3 py-2 flex justify-between">
            <span className="text-slate-500">Total Cator</span>
            <span className="font-bold text-slate-800">{report?.total_cator ?? 0} Cator</span>
          </div>
          <div className="bg-slate-50 rounded-xl px-3 py-2 flex justify-between">
            <span className="text-slate-500">Harga/Cator</span>
            <span className="font-bold text-slate-800">{formatRupiah(report?.unit_price ?? 300000)}</span>
          </div>
        </div>
        {report?.terbilang && (
          <p className="text-[11px] italic font-semibold text-emerald-800 bg-emerald-50 px-3 py-1.5 rounded-xl">
            Terbilang: {report.terbilang}
          </p>
        )}
      </div>

      {/* Rekap Biaya Per Tanggal */}
      {!loading && dailyRekap.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden"
        >
          <div className="px-3.5 py-2.5 border-b border-slate-100 flex items-center gap-2">
            <Calendar className="w-4 h-4 text-[#14532d]" />
            <h3 className="text-xs font-extrabold text-slate-800">Rekap Pengangkutan &amp; Biaya Per Tanggal</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#14532d] text-white text-[10.5px]">
                  <th className="py-2 px-2.5">Tanggal</th>
                  <th className="py-2 px-2.5 text-center">Angkut</th>
                  <th className="py-2 px-2.5 text-right">Harga/Cator</th>
                  <th className="py-2 px-2.5 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-[11px]">
                {dailyRekap.map((d) => (
                  <tr key={d.date} className="hover:bg-slate-50">
                    <td className="py-2 px-2.5 font-semibold text-slate-700 whitespace-nowrap">
                      {formatDateShort(d.date)}
                      {d.transaction_count > 1 && (
                        <span className="ml-1 text-[9.5px] text-blue-600">({d.transaction_count}x input)</span>
                      )}
                    </td>
                    <td className="py-2 px-2.5 text-center font-bold text-slate-800">{d.total_angkut}</td>
                    <td className="py-2 px-2.5 text-right text-slate-600">{formatRupiah(d.unit_price)}</td>
                    <td className="py-2 px-2.5 text-right font-bold text-emerald-700">{formatRupiah(d.total_biaya)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      )}

      {/* Weekly Breakdown */}
      <div className="bg-white rounded-2xl p-3.5 border border-slate-200/80 shadow-xs space-y-2.5">
        <h3 className="text-xs font-extrabold text-slate-800">Jumlah Penarikan Per Minggu</h3>
        <div className="grid grid-cols-2 gap-2">
          {weekly.map((w, idx) => (
            <motion.div
              key={`${month}-${year}-${w.week}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2, delay: idx * 0.04 }}
              className="bg-slate-50 border border-slate-200/80 rounded-xl p-2.5"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-[#0d3e80]">{w.label}</span>
                <span className="text-[10px] text-slate-400">{w.range}</span>
              </div>
              <p className="text-sm font-extrabold text-slate-800 mt-0.5">{w.total_penarikan} Kali</p>
              <p className="text-[10.5px] text-slate-500">
                {w.total_cator}x Cator &bull; {formatRupiah(w.total_biaya)}
              </p>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Rincian Transaksi Table or Loading/Empty */}
      {loading ? (
        <CatorLoadingState message={`Memuat rincian ${getMonthLabel(month)} ${year}...`} />
      ) : transactions.length === 0 ? (
        <EmptyCatorState
          title={`Belum ada transaksi pada ${getMonthLabel(month)} ${year}`}
          description="Catat transaksi pengangkutan pertama untuk melihat rincian laporan bulanan."
          actionLabel="Buat Transaksi Pertama"
          onAction={() => navigate('/input')}
        />
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22 }}
          className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden"
        >
          <div className="px-3.5 py-2.5 border-b border-slate-100 flex items-center gap-2">
            <ClipboardList className="w-4 h-4 text-[#0d3e80]" />
            <h3 className="text-xs font-extrabold text-slate-800">Rincian Transaksi</h3>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#0d3e80] text-white text-[10.5px]">
                  <th className="py-2 px-2.5 text-center">No</th>
                  <th className="py-2 px-2.5">Tanggal</th>
                  <th className="py-2 px-2.5">Jumlah</th>
                  <th className="py-2 px-2.5 text-right">Harga</th>
                  <th className="py-2 px-2.5 text-right">Total</th>
                  <th className="py-2 px-2.5 text-center">Invoice</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-[11px]">
                {transactions.map((trx, idx) => (
                  <tr key={trx.id} className="hover:bg-slate-50 transition-colors">
                    <td className="py-2 px-2.5 text-center font-semibold text-slate-500">{idx + 1}</td>
                    <td className="py-2 px-2.5 font-semibold text-slate-700 whitespace-nowrap">
                      {formatDateShort(trx.transport_date)}
                    </td>
                    <td className="py-2 px-2.5 text-slate-700 whitespace-nowrap">
                      {trx.cator_count}x
                    </td>
                    <td className="py-2 px-2.5 text-right text-slate-600 whitespace-nowrap">
                      {formatRupiah(trx.unit_price)}
                    </td>
                    <td className="py-2 px-2.5 text-right font-bold text-slate-800 whitespace-nowrap">
                      {formatRupiah(trx.total_cost)}
                    </td>
                    <td className="py-2 px-2.5 text-center">
                      <button
                        type="button"
                        disabled={exporting === `inv-${trx.id}`}
                        onClick={() => handleInvoicePdf(trx)}
                        className="btn-interactive inline-flex items-center gap-1 bg-blue-50 hover:bg-blue-100 text-[#0d3e80] text-[10px] font-bold px-2 py-1 rounded-lg cursor-pointer"
                      >
                        {exporting === `inv-${trx.id}` ? (
                          <Loader2 className="w-3 h-3 animate-spin" />
                        ) : (
                          <Printer className="w-3 h-3" />
                        )}
                        <span>PDF</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      )}

      {/* Bottom Grand Total */}
      <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-3.5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <CheckCircle2 className="w-7 h-7 text-emerald-600 shrink-0" />
          <div>
            <p className="text-[11px] font-semibold text-emerald-800">
              Total Keseluruhan Bulan {getMonthLabel(month)} {year}
            </p>
            <p className="text-lg font-extrabold text-emerald-800">
              <CountUpNumber value={report?.total_biaya ?? 0} formatter={formatRupiah} />
            </p>
          </div>
        </div>
        <span className="bg-emerald-200/80 text-emerald-900 text-[11px] font-bold px-2.5 py-1.5 rounded-xl shrink-0">
          {report?.total_penarikan ?? 0} Kali Transaksi
        </span>
      </div>
    </div>
  );
}
