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
} from 'lucide-react';
import api, { downloadAuthenticatedFile } from '../lib/api';
import { formatDateShort, formatRupiah } from '../lib/format';
import { useToast } from '../components/ToastContext';
import { CatorLoadingState, EmptyCatorState } from '../components/Skeleton';

export default function DocumentsPage() {
  const { showToast } = useToast();
  const today = new Date().toISOString().slice(0, 10);
  const firstOfMonth = `${today.slice(0, 7)}-01`;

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
    loadPreview();
  }, [loadPreview]);

  useEffect(() => {
    loadDocuments();
  }, [loadDocuments]);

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

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <FolderOpen className="w-5 h-5 text-[#14532d]" />
        <div>
          <h2 className="text-base font-extrabold text-slate-800">
            Dokumen Resmi (Invoice, Kwitansi &amp; Tanda Terima)
          </h2>
          <p className="text-[11px] text-slate-500">
            1 Nomor Surat tersinkronisasi untuk ketiga dokumen PDF
          </p>
        </div>
      </div>

      {/* Form Buat Tagihan Terintegrasi */}
      <form
        onSubmit={handleCreateDocument}
        className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs space-y-3"
      >
        <h3 className="text-xs font-extrabold text-[#14532d] border-b border-slate-100 pb-2">
          Buat Tagihan &amp; Sinkronkan Nomor Surat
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

        {/* Live Preview Data Periode */}
        <div className="bg-emerald-50/80 border border-emerald-200 rounded-xl p-3 text-xs space-y-1">
          <div className="flex justify-between font-bold text-[#14532d]">
            <span>Preview Data Database ({formatDateShort(periodStart)} &ndash; {formatDateShort(periodEnd)})</span>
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
          <span>{creating ? 'Membuat Nomor Surat...' : 'Buat Tagihan & Sinkronkan Nomor Surat'}</span>
        </button>

        {/* Quick 3-PDF Print Bar after creating */}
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
                  <span>Tanda Terima</span>
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </form>

      {/* Riwayat Dokumen */}
      <div className="space-y-2.5">
        <h3 className="text-xs font-extrabold text-slate-800">Riwayat Dokumen (Invoice, Kwitansi &amp; Tanda Terima)</h3>

        <div className="grid grid-cols-2 gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nomor surat / klien..."
              className="w-full pl-8 pr-2.5 py-2 text-xs bg-white border border-slate-200 rounded-xl"
            />
          </div>
          <div className="relative">
            <Calendar className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="date"
              value={filterDate}
              onChange={(e) => setFilterDate(e.target.value)}
              className="w-full pl-8 pr-2.5 py-2 text-xs bg-white border border-slate-200 rounded-xl"
            />
          </div>
        </div>

        {docsLoading ? (
          <CatorLoadingState message="Memuat riwayat dokumen..." />
        ) : docs.length === 0 ? (
          <EmptyCatorState
            title="Belum ada dokumen tagihan tersimpan"
            description="Pilih periode di atas lalu klik Buat Tagihan untuk menerbitkan Invoice, Kwitansi, dan Tanda Terima dengan satu nomor surat."
          />
        ) : (
          <div className="space-y-2.5">
            {docs.map((d) => (
              <motion.div
                key={d.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-2xl p-3.5 border border-slate-200/80 shadow-xs space-y-2.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-xs font-extrabold text-[#14532d]">{d.doc_number}</p>
                    <p className="text-[11px] font-bold text-slate-700">{d.client_name}</p>
                    <p className="text-[10.5px] text-slate-500">
                      Periode: {formatDateShort(d.period_start)} &ndash; {formatDateShort(d.period_end)}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="inline-block bg-emerald-100 text-emerald-800 text-xs font-extrabold px-2.5 py-1 rounded-lg">
                      {formatRupiah(d.total_amount)}
                    </span>
                    <p className="text-[10px] text-slate-500 mt-0.5">
                      {d.total_days} Hari &bull; {d.total_cator} Cator
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-1.5 pt-1 border-t border-slate-100">
                  <button
                    type="button"
                    disabled={busyPdf === `${d.id}-invoice-pdf`}
                    onClick={() => handleDownloadPdf(d, 'invoice-pdf')}
                    className="btn-interactive flex items-center justify-center gap-1 bg-emerald-50 hover:bg-emerald-100 text-[#14532d] text-[10.5px] font-bold py-1.5 rounded-lg cursor-pointer"
                  >
                    {busyPdf === `${d.id}-invoice-pdf` ? <Loader2 className="w-3 h-3 animate-spin" /> : <Printer className="w-3 h-3" />}
                    <span>Invoice</span>
                  </button>
                  <button
                    type="button"
                    disabled={busyPdf === `${d.id}-kwitansi-pdf`}
                    onClick={() => handleDownloadPdf(d, 'kwitansi-pdf')}
                    className="btn-interactive flex items-center justify-center gap-1 bg-blue-50 hover:bg-blue-100 text-[#0b4f8c] text-[10.5px] font-bold py-1.5 rounded-lg cursor-pointer"
                  >
                    {busyPdf === `${d.id}-kwitansi-pdf` ? <Loader2 className="w-3 h-3 animate-spin" /> : <Printer className="w-3 h-3" />}
                    <span>Kwitansi</span>
                  </button>
                  <button
                    type="button"
                    disabled={busyPdf === `${d.id}-tanda-terima-pdf`}
                    onClick={() => handleDownloadPdf(d, 'tanda-terima-pdf')}
                    className="btn-interactive flex items-center justify-center gap-1 bg-teal-50 hover:bg-teal-100 text-teal-800 text-[10.5px] font-bold py-1.5 rounded-lg cursor-pointer"
                  >
                    {busyPdf === `${d.id}-tanda-terima-pdf` ? <Loader2 className="w-3 h-3 animate-spin" /> : <Printer className="w-3 h-3" />}
                    <span>Tanda Terima</span>
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
