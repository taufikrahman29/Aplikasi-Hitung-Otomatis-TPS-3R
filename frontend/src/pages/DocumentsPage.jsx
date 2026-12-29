import React, { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  FileText,
  Receipt,
  ClipboardCheck,
  Search,
  Calendar,
  Loader2,
  CheckCircle2,
  Printer,
  FolderOpen,
  Layers,
  Trash2,
  AlertTriangle,
  X,
} from 'lucide-react';
import api, { downloadAuthenticatedFile } from '../lib/api';
import { formatDateShort, formatRupiah, getMonthLabel } from '../lib/format';
import { useToast } from '../components/ToastContext';
import MonthYearFilter from '../components/MonthYearFilter';
import { CatorLoadingState, EmptyCatorState } from '../components/Skeleton';

export default function DocumentsPage() {
  const { showToast } = useToast();
  const currentUser = (() => {
    try {
      return JSON.parse(localStorage.getItem('tps3r_user') || 'null');
    } catch {
      return null;
    }
  })();
  const isTaufik =
    currentUser?.phone === '082214139962' ||
    currentUser?.email === 'taufik@tps3r.jembarmanah.id';

  const now = new Date();
  const today = now.toISOString().slice(0, 10);
  const firstOfMonth = `${today.slice(0, 7)}-01`;

  // Section 1: Cetak Dokumen Harian
  const [dailyDate, setDailyDate] = useState(today);
  const [dailyPreview, setDailyPreview] = useState(null);
  const [dailyLoading, setDailyLoading] = useState(false);

  // Section 2: Cetak Gabungan Akhir Bulan
  const [bundleMonth, setBundleMonth] = useState(now.getMonth() + 1);
  const [bundleYear, setBundleYear] = useState(now.getFullYear());
  const [monthlyPreview, setMonthlyPreview] = useState(null);
  const [monthlyLoading, setMonthlyLoading] = useState(false);

  // Section 3: Buat Tagihan Periode (Manual Range)
  const [periodStart, setPeriodStart] = useState(firstOfMonth);
  const [periodEnd, setPeriodEnd] = useState(today);
  const [invoiceDate, setInvoiceDate] = useState(today);
  const [handoverDate, setHandoverDate] = useState(today);
  const [clientName, setClientName] = useState('PT YIYI JAYA PACKAGING');
  const [clientAddress, setClientAddress] = useState('Cicalengka – Bandung, Jawa Barat');
  const [signerName, setSignerName] = useState('M. Yakub');
  const [handoverSigner, setHandoverSigner] = useState('Taufik');

  const [preview, setPreview] = useState(null);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [creating, setCreating] = useState(false);
  const [createdDoc, setCreatedDoc] = useState(null);

  const [docs, setDocs] = useState([]);
  const [docsLoading, setDocsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterDate, setFilterDate] = useState('');
  const [busyPdf, setBusyPdf] = useState('');
  const [deleteAllOpen, setDeleteAllOpen] = useState(false);
  const [deletingAll, setDeletingAll] = useState(false);

  const loadDailyPreview = useCallback(() => {
    if (!dailyDate) return;
    setDailyLoading(true);
    api
      .get(`/documents/daily-preview?date=${dailyDate}`)
      .then((res) => setDailyPreview(res.data))
      .catch(() => setDailyPreview(null))
      .finally(() => setDailyLoading(false));
  }, [dailyDate]);

  const loadMonthlyPreview = useCallback(() => {
    setMonthlyLoading(true);
    api
      .get(`/documents/monthly-preview?month=${bundleMonth}&year=${bundleYear}`)
      .then((res) => setMonthlyPreview(res.data))
      .catch(() => setMonthlyPreview(null))
      .finally(() => setMonthlyLoading(false));
  }, [bundleMonth, bundleYear]);

  const loadPreview = useCallback(() => {
    if (!periodStart || !periodEnd) return;
    setPreviewLoading(true);
    api
      .get(`/documents/preview?period_start=${periodStart}&period_end=${periodEnd}`)
      .then((res) => setPreview(res.data))
      .catch(() => setPreview(null))
      .finally(() => setPreviewLoading(false));
  }, [periodStart, periodEnd]);

  const loadDocuments = useCallback(() => {
    setDocsLoading(true);
    const params = new URLSearchParams();
    if (search) params.set('search', search);
    if (filterDate) params.set('date', filterDate);
    api
      .get(`/documents?${params.toString()}`)
      .then((res) => setDocs(res.data?.data ?? []))
      .catch(() => showToast('Gagal memuat riwayat dokumen.', 'error'))
      .finally(() => setDocsLoading(false));
  }, [search, filterDate, showToast]);

  useEffect(() => {
    loadDailyPreview();
  }, [loadDailyPreview]);

  useEffect(() => {
    loadMonthlyPreview();
  }, [loadMonthlyPreview]);

  useEffect(() => {
    loadPreview();
  }, [loadPreview]);

  useEffect(() => {
    loadDocuments();
  }, [loadDocuments]);

  const handleDailyPrint = async (type) => {
    const key = `daily-${type}`;
    setBusyPdf(key);
    const labelMap = {
      invoice: `Invoice_Harian_${dailyDate}.pdf`,
      kwitansi: `Kwitansi_Harian_${dailyDate}.pdf`,
      'tanda-terima': `TandaTerima_Harian_${dailyDate}.pdf`,
    };
    try {
      const qs = new URLSearchParams({
        date: dailyDate,
        type,
        client_name: clientName,
        signer_name: signerName,
        handover_signer: handoverSigner,
      });
      await downloadAuthenticatedFile(`/documents/daily-print?${qs.toString()}`, labelMap[type]);
      showToast(`${labelMap[type]} berhasil dibuat!`, 'success');
      loadDailyPreview();
      loadMonthlyPreview();
      loadDocuments();
    } catch (err) {
      showToast(err.response?.data?.message || 'Tidak ada transaksi pada tanggal tersebut.', 'error');
    } finally {
      setBusyPdf('');
    }
  };

  const handleMonthlyBundle = async (type) => {
    const key = `bundle-${type}`;
    setBusyPdf(key);
    const mName = getMonthLabel(bundleMonth);
    const labelMap = {
      invoice: `Invoice_Bulanan_${mName}_${bundleYear}.pdf`,
      kwitansi: `Kwitansi_Bulanan_${mName}_${bundleYear}.pdf`,
      'tanda-terima': `TandaTerima_Bulanan_${mName}_${bundleYear}.pdf`,
      paket: `Paket_Dokumen_Bulanan_${mName}_${bundleYear}.pdf`,
    };
    try {
      const qs = new URLSearchParams({
        month: bundleMonth,
        year: bundleYear,
        type,
        client_name: clientName,
        signer_name: signerName,
        handover_signer: handoverSigner,
      });
      await downloadAuthenticatedFile(`/documents/monthly-bundle?${qs.toString()}`, labelMap[type]);
      showToast(`${labelMap[type]} berhasil diunduh!`, 'success');
      loadMonthlyPreview();
      loadDocuments();
    } catch (err) {
      showToast(err.response?.data?.message || 'Gagal membuat PDF bulanan.', 'error');
    } finally {
      setBusyPdf('');
    }
  };

  const handleCreateDocument = async (e) => {
    e.preventDefault();
    setCreating(true);
    try {
      const res = await api.post('/documents', {
        period_start: periodStart,
        period_end: periodEnd,
        invoice_date: invoiceDate,
        handover_date: handoverDate,
        client_name: clientName,
        client_address: clientAddress,
        signer_name: signerName,
        handover_signer: handoverSigner,
      });
      setCreatedDoc(res.data.data);
      showToast(res.data.message, 'success');
      loadDocuments();
    } catch (err) {
      showToast(err.response?.data?.message || 'Gagal membuat dokumen tagihan.', 'error');
    } finally {
      setCreating(false);
    }
  };

  const handleDownloadPdf = async (docItem, type) => {
    const key = `${docItem.id}-${type}`;
    setBusyPdf(key);
    const safeNo = docItem.doc_number.replaceAll('/', '-');
    const nameMap = {
      'invoice-pdf': `Invoice_${safeNo}.pdf`,
      'kwitansi-pdf': `Kwitansi_${safeNo}.pdf`,
      'tanda-terima-pdf': `TandaTerima_${safeNo}.pdf`,
    };
    try {
      await downloadAuthenticatedFile(`/documents/${docItem.id}/${type}`, nameMap[type]);
      showToast(`${nameMap[type]} berhasil diunduh!`, 'success');
    } catch {
      showToast('Gagal mengunduh PDF.', 'error');
    } finally {
      setBusyPdf('');
    }
  };

  const handleConfirmDeleteAll = async () => {
    setDeletingAll(true);
    try {
      await api.delete('/documents');
      showToast('Semua riwayat dokumen berhasil dihapus!', 'success');
      setDeleteAllOpen(false);
      loadDocuments();
      loadMonthlyPreview();
      loadDailyPreview();
    } catch (err) {
      showToast(err.response?.data?.message || 'Gagal menghapus semua dokumen.', 'error');
    } finally {
      setDeletingAll(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <FolderOpen className="w-5 h-5 text-[#14532d]" />
        <div>
          <h2 className="text-base font-extrabold text-slate-800">
            Cetak Dokumen Harian &amp; Gabungan Bulanan
          </h2>
          <p className="text-[11px] text-slate-500">
            1 Nomor Surat per tanggal &bull; Invoice, Kwitansi &amp; Tanda Terima
          </p>
        </div>
      </div>

      {/* SECTION A: CETAK DOKUMEN PER TANGGAL (HARIAN) */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs space-y-3">
        <div className="flex items-center justify-between border-b border-slate-100 pb-2">
          <h3 className="text-xs font-extrabold text-[#14532d]">1. Cetak Dokumen Per Tanggal (Harian)</h3>
          {dailyLoading && <Loader2 className="w-3.5 h-3.5 animate-spin text-emerald-700" />}
        </div>

        <div>
          <label className="block text-[11px] font-bold text-slate-600 mb-1">Pilih Tanggal Pengangkutan</label>
          <input
            type="date"
            value={dailyDate}
            onChange={(e) => setDailyDate(e.target.value)}
            className="w-full px-3 py-2 text-xs font-semibold border border-slate-200 rounded-xl"
          />
        </div>

        <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-2.5 text-xs space-y-1">
          {dailyPreview && dailyPreview.total_frequency > 0 ? (
            <>
              <div className="flex justify-between">
                <span className="text-slate-500">Nomor Dokumen</span>
                <span className="font-extrabold text-[#14532d]">
                  {dailyPreview.doc_number || 'Otomatis dibuat saat cetak'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Total Pengangkutan</span>
                <span className="font-bold text-slate-800">
                  {dailyPreview.total_cator}x Cator ({formatRupiah(dailyPreview.total_amount)})
                </span>
              </div>
            </>
          ) : (
            <p className="text-[11px] text-slate-500 text-center">
              Belum ada transaksi pada tanggal {formatDateShort(dailyDate)}.
            </p>
          )}
        </div>

        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            disabled={!dailyPreview || dailyPreview.total_frequency === 0 || busyPdf === 'daily-invoice'}
            onClick={() => handleDailyPrint('invoice')}
            className="btn-interactive flex items-center justify-center gap-1 bg-[#14532d] disabled:opacity-45 text-white text-[10.5px] font-bold py-2 px-1.5 rounded-xl cursor-pointer"
          >
            {busyPdf === 'daily-invoice' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <FileText className="w-3.5 h-3.5" />}
            <span>Invoice Harian</span>
          </button>

          <button
            type="button"
            disabled={!dailyPreview || dailyPreview.total_frequency === 0 || busyPdf === 'daily-kwitansi'}
            onClick={() => handleDailyPrint('kwitansi')}
            className="btn-interactive flex items-center justify-center gap-1 bg-[#0b4f8c] disabled:opacity-45 text-white text-[10.5px] font-bold py-2 px-1.5 rounded-xl cursor-pointer"
          >
            {busyPdf === 'daily-kwitansi' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Receipt className="w-3.5 h-3.5" />}
            <span>Kwitansi Harian</span>
          </button>

          <button
            type="button"
            disabled={!dailyPreview || dailyPreview.total_frequency === 0 || busyPdf === 'daily-tanda-terima'}
            onClick={() => handleDailyPrint('tanda-terima')}
            className="btn-interactive flex items-center justify-center gap-1 bg-emerald-700 disabled:opacity-45 text-white text-[10.5px] font-bold py-2 px-1.5 rounded-xl cursor-pointer"
          >
            {busyPdf === 'daily-tanda-terima' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <ClipboardCheck className="w-3.5 h-3.5" />}
            <span>Invoice Rekap</span>
          </button>
        </div>
      </div>

      {/* SECTION B: CETAK GABUNGAN AKHIR BULAN */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2">
          <div className="flex items-center gap-1.5">
            <Layers className="w-4 h-4 text-[#0d3e80]" />
            <h3 className="text-xs font-extrabold text-[#0d3e80]">2. Cetak Gabungan Akhir Bulan (PDF)</h3>
          </div>
          <MonthYearFilter
            month={bundleMonth}
            year={bundleYear}
            onMonthChange={setBundleMonth}
            onYearChange={setBundleYear}
          />
        </div>

        {/* Rekapitulasi Akhir Bulan */}
        <div className="bg-blue-50/70 border border-blue-100 rounded-xl p-3 space-y-2 text-xs">
          <div className="flex items-center justify-between">
            <span className="font-extrabold text-[#0d3e80]">
              Pratinjau &amp; Rekapitulasi {getMonthLabel(bundleMonth)} {bundleYear}
            </span>
            {monthlyLoading ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin text-[#0d3e80]" />
            ) : (
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                {monthlyPreview?.kelengkapan || '-'}
              </span>
            )}
          </div>

          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="bg-white rounded-lg p-2 border border-blue-100">
              <div className="text-[10px] text-slate-500">Tanggal</div>
              <div className="font-extrabold text-slate-800">{monthlyPreview?.total_tanggal ?? 0} Hari</div>
            </div>
            <div className="bg-white rounded-lg p-2 border border-blue-100">
              <div className="text-[10px] text-slate-500">Total Angkut</div>
              <div className="font-extrabold text-slate-800">{monthlyPreview?.total_pengangkutan ?? 0} Cator</div>
            </div>
            <div className="bg-white rounded-lg p-2 border border-blue-100">
              <div className="text-[10px] text-slate-500">Total Nominal</div>
              <div className="font-extrabold text-emerald-700">{formatRupiah(monthlyPreview?.total_nominal ?? 0)}</div>
            </div>
          </div>

          {monthlyPreview && monthlyPreview.total_tanggal > 0 && (
            <div className="text-[10.5px] text-slate-600 space-y-1 pt-1">
              <p className="font-semibold">
                Jumlah Dokumen: {monthlyPreview.jumlah_invoice} Invoice &bull; {monthlyPreview.jumlah_kwitansi} Kwitansi &bull; 1 Tanda Terima Rekap
                (Total Paket: {monthlyPreview.total_tanggal * 2 + 1} dokumen)
              </p>
              <div className="max-h-24 overflow-y-auto bg-white rounded-lg p-2 border border-blue-100 divide-y divide-slate-100">
                {monthlyPreview.dates.map((d) => (
                  <div key={d.date} className="py-1 flex justify-between text-[10px]">
                    <span className="font-semibold text-slate-700">{formatDateShort(d.date)}</span>
                    <span className="text-slate-500">{d.doc_number || 'Auto-assign'}</span>
                    <span className="font-bold text-emerald-700">{d.total_angkut}x ({formatRupiah(d.total_biaya)})</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            disabled={!monthlyPreview || monthlyPreview.total_tanggal === 0 || busyPdf === 'bundle-invoice'}
            onClick={() => handleMonthlyBundle('invoice')}
            className="btn-interactive flex items-center justify-center gap-1 bg-[#14532d] disabled:opacity-45 text-white text-[10px] font-bold py-2 px-1.5 rounded-xl cursor-pointer"
          >
            {busyPdf === 'bundle-invoice' ? <Loader2 className="w-3 h-3 animate-spin" /> : <FileText className="w-3 h-3" />}
            <span>Semua Invoice</span>
          </button>

          <button
            type="button"
            disabled={!monthlyPreview || monthlyPreview.total_tanggal === 0 || busyPdf === 'bundle-kwitansi'}
            onClick={() => handleMonthlyBundle('kwitansi')}
            className="btn-interactive flex items-center justify-center gap-1 bg-[#0b4f8c] disabled:opacity-45 text-white text-[10px] font-bold py-2 px-1.5 rounded-xl cursor-pointer"
          >
            {busyPdf === 'bundle-kwitansi' ? <Loader2 className="w-3 h-3 animate-spin" /> : <Receipt className="w-3 h-3" />}
            <span>Semua Kwitansi</span>
          </button>

          <button
            type="button"
            disabled={!monthlyPreview || monthlyPreview.total_tanggal === 0 || busyPdf === 'bundle-tanda-terima'}
            onClick={() => handleMonthlyBundle('tanda-terima')}
            className="btn-interactive flex items-center justify-center gap-1 bg-emerald-700 disabled:opacity-45 text-white text-[10px] font-bold py-2 px-1.5 rounded-xl cursor-pointer"
          >
            {busyPdf === 'bundle-tanda-terima' ? <Loader2 className="w-3 h-3 animate-spin" /> : <ClipboardCheck className="w-3 h-3" />}
            <span>Semua Invoice Rekap</span>
          </button>
        </div>

        <button
          type="button"
          disabled={!monthlyPreview || monthlyPreview.total_tanggal === 0 || busyPdf === 'bundle-paket'}
          onClick={() => handleMonthlyBundle('paket')}
          className="btn-interactive w-full flex items-center justify-center gap-2 bg-gradient-to-r from-[#14532d] to-[#0b4f8c] disabled:opacity-45 text-white text-xs font-extrabold py-2.5 rounded-xl shadow-sm cursor-pointer"
        >
          {busyPdf === 'bundle-paket' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Layers className="w-4 h-4" />}
          <span>
            {busyPdf === 'bundle-paket'
              ? 'Menggabungkan Paket PDF...'
              : `Cetak Paket Dokumen Bulanan (${(monthlyPreview?.total_tanggal ?? 0) * 2 + (monthlyPreview?.total_tanggal ? 1 : 0)} Dokumen)`}
          </span>
        </button>
      </div>

      {/* SECTION C: BUAT TAGIHAN PERIODE */}
      <form
        onSubmit={handleCreateDocument}
        className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs space-y-3"
      >
        <h3 className="text-xs font-extrabold text-[#14532d] border-b border-slate-100 pb-2">
          3. Buat Tagihan Periode (Gabungan Rentang Tanggal)
        </h3>

        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label className="block text-[11px] font-bold text-slate-600 mb-1">Periode Awal</label>
            <input
              type="date"
              required
              value={periodStart}
              onChange={(e) => setPeriodStart(e.target.value)}
              className="w-full px-2.5 py-2 text-xs border border-slate-200 rounded-xl"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-slate-600 mb-1">Periode Akhir</label>
            <input
              type="date"
              required
              value={periodEnd}
              onChange={(e) => setPeriodEnd(e.target.value)}
              className="w-full px-2.5 py-2 text-xs border border-slate-200 rounded-xl"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-slate-600 mb-1">Tanggal Invoice</label>
            <input
              type="date"
              required
              value={invoiceDate}
              onChange={(e) => setInvoiceDate(e.target.value)}
              className="w-full px-2.5 py-2 text-xs border border-slate-200 rounded-xl"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-slate-600 mb-1">Tgl Penyerahan</label>
            <input
              type="date"
              required
              value={handoverDate}
              onChange={(e) => setHandoverDate(e.target.value)}
              className="w-full px-2.5 py-2 text-xs border border-slate-200 rounded-xl"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label className="block text-[11px] font-bold text-slate-600 mb-1">Nama Perusahaan</label>
            <input
              type="text"
              required
              value={clientName}
              onChange={(e) => setClientName(e.target.value)}
              className="w-full px-2.5 py-2 text-xs border border-slate-200 rounded-xl"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-slate-600 mb-1">Alamat Perusahaan</label>
            <input
              type="text"
              required
              value={clientAddress}
              onChange={(e) => setClientAddress(e.target.value)}
              className="w-full px-2.5 py-2 text-xs border border-slate-200 rounded-xl"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-slate-600 mb-1">TTD Invoice/Kwitansi</label>
            <input
              type="text"
              required
              value={signerName}
              onChange={(e) => setSignerName(e.target.value)}
              className="w-full px-2.5 py-2 text-xs border border-slate-200 rounded-xl"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-slate-600 mb-1">TTD Tanda Terima</label>
            <input
              type="text"
              required
              value={handoverSigner}
              onChange={(e) => setHandoverSigner(e.target.value)}
              className="w-full px-2.5 py-2 text-xs border border-slate-200 rounded-xl"
            />
          </div>
        </div>

        <div className="bg-emerald-50/80 border border-emerald-200 rounded-xl p-3 text-xs space-y-1">
          <div className="flex justify-between font-bold text-[#14532d]">
            <span>Preview Periode ({formatDateShort(periodStart)} &ndash; {formatDateShort(periodEnd)})</span>
            {previewLoading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
          </div>
          {preview ? (
            <>
              <div className="grid grid-cols-3 gap-2 pt-1 text-center">
                <div className="bg-white rounded-lg p-1.5 border border-emerald-100">
                  <div className="text-[10px] text-slate-500">Hari</div>
                  <div className="font-extrabold text-slate-800">{preview.total_days}</div>
                </div>
                <div className="bg-white rounded-lg p-1.5 border border-emerald-100">
                  <div className="text-[10px] text-slate-500">Total Cator</div>
                  <div className="font-extrabold text-slate-800">{preview.total_cator}x</div>
                </div>
                <div className="bg-white rounded-lg p-1.5 border border-emerald-100">
                  <div className="text-[10px] text-slate-500">Total Tagihan</div>
                  <div className="font-extrabold text-emerald-700">{formatRupiah(preview.total_amount)}</div>
                </div>
              </div>
              <p className="text-[10.5px] italic text-emerald-800 pt-1">
                Terbilang: {preview.terbilang}
              </p>
            </>
          ) : (
            <p className="text-[11px] text-slate-500">Memuat ringkasan transaksi...</p>
          )}
        </div>

        <button
          type="submit"
          disabled={creating || !preview || preview.total_frequency === 0}
          className="btn-interactive w-full flex items-center justify-center gap-2 bg-[#14532d] hover:bg-[#0f3f22] disabled:opacity-50 text-white text-xs font-bold py-2.5 rounded-xl shadow-xs cursor-pointer"
        >
          {creating ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
          <span>{creating ? 'Membuat Nomor Surat...' : 'Buat Tagihan Periode & Sinkronkan Nomor'}</span>
        </button>

        <AnimatePresence>
          {createdDoc && (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-blue-50 border border-blue-200 rounded-xl p-3 space-y-2"
            >
              <p className="text-xs font-extrabold text-[#0d3e80]">
                Nomor Tersinkronisasi: {createdDoc.doc_number}
              </p>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => handleDownloadPdf(createdDoc, 'invoice-pdf')}
                  className="btn-interactive flex items-center justify-center gap-1 bg-[#14532d] text-white text-[10.5px] font-bold py-2 rounded-lg cursor-pointer"
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>Invoice</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleDownloadPdf(createdDoc, 'kwitansi-pdf')}
                  className="btn-interactive flex items-center justify-center gap-1 bg-[#0b4f8c] text-white text-[10.5px] font-bold py-2 rounded-lg cursor-pointer"
                >
                  <Receipt className="w-3.5 h-3.5" />
                  <span>Kwitansi</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleDownloadPdf(createdDoc, 'tanda-terima-pdf')}
                  className="btn-interactive flex items-center justify-center gap-1 bg-emerald-700 text-white text-[10.5px] font-bold py-2 rounded-lg cursor-pointer"
                >
                  <ClipboardCheck className="w-3.5 h-3.5" />
                  <span>Invoice Rekap</span>
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </form>

      {/* SECTION D: RIWAYAT DOKUMEN */}
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-xs font-extrabold text-slate-800">Riwayat Dokumen Tersimpan</h3>
          <div className="flex items-center gap-2">
            {(search || filterDate) && (
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setFilterDate('');
                }}
                className="btn-interactive inline-flex items-center gap-1 text-[11px] font-bold text-slate-500 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            )}
            {isTaufik && docs.length > 0 && (
              <button
                type="button"
                onClick={() => setDeleteAllOpen(true)}
                className="btn-interactive inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-red-600 bg-red-50 hover:bg-red-100 border border-red-200 text-[11px] font-bold cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Hapus Semua</span>
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nomor surat / klien..."
              className="w-full pl-8 pr-3 py-2 text-xs bg-white border border-slate-200 rounded-xl"
            />
          </div>
          <input
            type="date"
            value={filterDate}
            onChange={(e) => setFilterDate(e.target.value)}
            className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl"
          />
        </div>

        {docsLoading ? (
          <CatorLoadingState message="Memuat riwayat dokumen..." />
        ) : docs.length === 0 ? (
          <EmptyCatorState
            title="Belum ada dokumen tagihan tersimpan"
            description="Cetak dokumen harian, paket bulanan, atau buat tagihan periode untuk menyimpan riwayat nomor surat."
          />
        ) : (
          <div className="space-y-3">
            {docs.map((d) => (
              <motion.div
                key={d.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs font-extrabold text-[#14532d] truncate">{d.doc_number}</p>
                    <p className="text-[10.5px] font-bold text-[#0b4f8c] truncate">
                      {String(d.doc_number || '').replace(/^INV\//, 'KWT/')}
                    </p>
                    <p className="text-[11px] font-bold text-slate-700 mt-0.5">{d.client_name}</p>
                    <p className="text-[10.5px] text-slate-500 mt-0.5">
                      {d.period_start === d.period_end
                        ? `Harian: ${formatDateShort(d.period_start)}`
                        : `Periode: ${formatDateShort(d.period_start)} – ${formatDateShort(d.period_end)}`}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="inline-block bg-emerald-100 text-emerald-800 text-xs font-extrabold px-2.5 py-1 rounded-lg">
                      {formatRupiah(d.total_amount)}
                    </span>
                    <p className="text-[10px] text-slate-500 mt-1">
                      {d.total_days} Hari &bull; {d.total_cator} Cator
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 pt-2.5 border-t border-slate-100">
                  <button
                    type="button"
                    disabled={busyPdf === `${d.id}-invoice-pdf`}
                    onClick={() => handleDownloadPdf(d, 'invoice-pdf')}
                    className="btn-interactive flex items-center justify-center gap-1.5 bg-emerald-50 hover:bg-emerald-100 text-[#14532d] text-[11px] font-bold py-2 rounded-xl cursor-pointer"
                  >
                    {busyPdf === `${d.id}-invoice-pdf` ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Printer className="w-3.5 h-3.5" />}
                    <span>Invoice</span>
                  </button>
                  <button
                    type="button"
                    disabled={busyPdf === `${d.id}-kwitansi-pdf`}
                    onClick={() => handleDownloadPdf(d, 'kwitansi-pdf')}
                    className="btn-interactive flex items-center justify-center gap-1.5 bg-blue-50 hover:bg-blue-100 text-[#0b4f8c] text-[11px] font-bold py-2 rounded-xl cursor-pointer"
                  >
                    {busyPdf === `${d.id}-kwitansi-pdf` ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Printer className="w-3.5 h-3.5" />}
                    <span>Kwitansi</span>
                  </button>
                  <button
                    type="button"
                    disabled={busyPdf === `${d.id}-tanda-terima-pdf`}
                    onClick={() => handleDownloadPdf(d, 'tanda-terima-pdf')}
                    className="btn-interactive flex items-center justify-center gap-1.5 bg-teal-50 hover:bg-teal-100 text-teal-800 text-[11px] font-bold py-2 rounded-xl cursor-pointer"
                  >
                    {busyPdf === `${d.id}-tanda-terima-pdf` ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Printer className="w-3.5 h-3.5" />}
                    <span>Invoice Rekap</span>
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Modal Konfirmasi Hapus Semua Dokumen */}
      <AnimatePresence>
        {deleteAllOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
              className="w-full max-w-sm bg-white rounded-2xl shadow-2xl p-5 text-center space-y-3"
            >
              <div className="w-12 h-12 rounded-full bg-red-100 text-red-600 flex items-center justify-center mx-auto">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <h3 className="text-sm font-extrabold text-slate-800">Hapus Semua Riwayat Dokumen?</h3>
              <p className="text-xs text-slate-500">
                Seluruh <strong>{docs.length} dokumen</strong> di riwayat akan dihapus. Data transaksi pengangkutan tetap aman dan tidak ikut terhapus.
              </p>
              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setDeleteAllOpen(false)}
                  className="btn-interactive flex-1 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="button"
                  disabled={deletingAll}
                  onClick={handleConfirmDeleteAll}
                  className="btn-interactive flex-1 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  {deletingAll && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>{deletingAll ? 'Menghapus...' : 'Ya, Hapus Semua'}</span>
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
