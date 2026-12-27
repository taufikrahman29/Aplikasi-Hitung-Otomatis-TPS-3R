import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  FileText,
  Calendar,
  Trash2,
  Truck,
  Tag,
  Wallet,
  Printer,
  Save,
  Info,
  CheckCircle2,
  Check,
  Loader2,
  AlertTriangle,
  X,
} from 'lucide-react';
import api, { downloadAuthenticatedFile } from '../lib/api';
import { formatDateLong, formatRupiah } from '../lib/format';
import CountUpNumber from '../components/CountUpNumber';
import { useToast } from '../components/ToastContext';

export default function InputTransactionPage() {
  const { showToast } = useToast();
  const today = new Date().toISOString().slice(0, 10);

  const [transportDate, setTransportDate] = useState(today);
  const [wasteName, setWasteName] = useState('Limbah Sampah Domestik');
  const [catorCount, setCatorCount] = useState(2);
  const [officerName, setOfficerName] = useState('Tim TPS 3R Jembarmanah');
  const [notes, setNotes] = useState('');
  const [unitPrice, setUnitPrice] = useState(300000);

  const [saving, setSaving] = useState(false);
  const [printing, setPrinting] = useState(false);
  const [savedTransaction, setSavedTransaction] = useState(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    api
      .get('/settings')
      .then((res) => {
        const s = res.data?.data;
        if (s?.unit_price) setUnitPrice(Number(s.unit_price));
        if (s?.default_waste_name) setWasteName(s.default_waste_name);
        if (s?.default_officer) setOfficerName(s.default_officer);
      })
      .catch(() => {});
  }, []);

  const totalCost = catorCount * unitPrice;

  const handleSave = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setSaving(true);
    try {
      const res = await api.post('/transactions', {
        transport_date: transportDate,
        waste_name: wasteName,
        cator_count: catorCount,
        officer_name: officerName,
        notes,
      });
      setSavedTransaction(res.data.data);
      const msg = `Transaksi ${res.data.data.invoice_number} berhasil disimpan!`;
      setSuccessMsg(msg);
      showToast(msg, 'success');
    } catch (err) {
      const errMsg = err.response?.data?.message || 'Gagal menyimpan transaksi.';
      setError(errMsg);
      showToast(errMsg, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handlePrintInvoice = async () => {
    if (!savedTransaction) return;
    setPrinting(true);
    try {
      await downloadAuthenticatedFile(
        `/transactions/${savedTransaction.id}/invoice`,
        `Invoice_${savedTransaction.invoice_number}.pdf`
      );
      showToast(`Invoice ${savedTransaction.invoice_number}.pdf berhasil dibuat!`, 'success');
    } catch {
      const msg = 'Gagal mengunduh invoice PDF.';
      setError(msg);
      showToast(msg, 'error');
    } finally {
      setPrinting(false);
    }
  };

  return (
    <div className="space-y-3.5">
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: [0, -6, 6, -4, 4, 0] }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.3 }}
            className="bg-red-50 border border-red-200 text-red-700 text-xs font-semibold px-3.5 py-2.5 rounded-xl flex items-center gap-2"
          >
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {successMsg && (
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: -6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold px-3.5 py-2.5 rounded-xl flex items-center justify-between gap-2"
          >
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{successMsg}</span>
            </div>
            <button
              type="button"
              onClick={() => setPreviewOpen(true)}
              className="btn-interactive text-[11px] font-extrabold text-[#0d3e80] underline shrink-0 cursor-pointer"
            >
              Lihat Invoice
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.form
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
        onSubmit={handleSave}
        className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs space-y-4"
      >
        <div className="flex items-center gap-3 pb-2 border-b border-slate-100">
          <div className="w-10 h-10 rounded-xl bg-[#0d3e80] text-white flex items-center justify-center shrink-0">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-extrabold text-[#0d3e80] leading-tight">
              Surat Jalan Pengangkutan
            </h2>
            <p className="text-xs text-slate-500">Limbah Sampah Domestik</p>
          </div>
        </div>

        {/* Tanggal Pengangkutan */}
        <div>
          <label className="flex items-center gap-1.5 text-xs font-bold text-slate-700 mb-1.5">
            <Calendar className="w-4 h-4 text-[#0d3e80]" />
            Tanggal Pengangkutan
          </label>
          <input
            type="date"
            required
            value={transportDate}
            onChange={(e) => {
              setTransportDate(e.target.value);
              setSavedTransaction(null);
            }}
            className="w-full px-3.5 py-2.5 text-sm font-semibold border border-slate-200 rounded-xl transition focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
          <p className="mt-1.5 flex items-center gap-1.5 text-[11px] text-blue-700 bg-blue-50 px-2.5 py-1.5 rounded-lg">
            <Info className="w-3.5 h-3.5 shrink-0" />
            Admin dapat mengisi tanggal sebelumnya
          </p>
        </div>

        {/* Nama Limbah */}
        <div>
          <label className="flex items-center gap-1.5 text-xs font-bold text-slate-700 mb-1.5">
            <Trash2 className="w-4 h-4 text-[#0d3e80]" />
            Nama Limbah
          </label>
          <input
            type="text"
            required
            value={wasteName}
            onChange={(e) => setWasteName(e.target.value)}
            placeholder="Limbah Sampah Domestik"
            className="w-full px-3.5 py-2.5 text-sm font-medium bg-slate-50 border border-slate-200 rounded-xl transition focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white"
          />
        </div>

        {/* Jumlah Pengangkutan (1x, 2x, 3x Cator) */}
        <div>
          <label className="flex items-center gap-1.5 text-xs font-bold text-slate-700 mb-2">
            <Truck className="w-4 h-4 text-[#0d3e80]" />
            Jumlah Pengangkutan
          </label>
          <div className="grid grid-cols-3 gap-2.5">
            {[1, 2, 3].map((count) => {
              const selected = catorCount === count;
              return (
                <motion.button
                  key={count}
                  type="button"
                  whileTap={{ scale: 0.94 }}
                  animate={{ scale: selected ? 1.02 : 1 }}
                  transition={{ type: 'spring', stiffness: 450, damping: 28 }}
                  onClick={() => {
                    setCatorCount(count);
                    setSavedTransaction(null);
                  }}
                  className={`relative py-3 px-2 rounded-xl border text-center cursor-pointer ${
                    selected
                      ? 'bg-[#0066cc] border-[#0066cc] text-white shadow-md'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <AnimatePresence>
                    {selected && (
                      <motion.span
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0, opacity: 0 }}
                        className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-white text-[#0066cc] border border-blue-200 flex items-center justify-center shadow-xs"
                      >
                        <Check className="w-3 h-3 stroke-[3]" />
                      </motion.span>
                    )}
                  </AnimatePresence>
                  <div className="text-sm font-extrabold">{count}x</div>
                  <div className="text-xs font-semibold">Cator</div>
                  {count === 3 && (
                    <div className={`text-[10px] mt-0.5 ${selected ? 'text-blue-100' : 'text-slate-400'}`}>
                      (Maksimal)
                    </div>
                  )}
                </motion.button>
              );
            })}
          </div>
        </div>

        {/* Harga Satuan */}
        <div className="flex items-center justify-between pt-1">
          <span className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
            <Tag className="w-4 h-4 text-[#0d3e80]" />
            Harga Satuan
          </span>
          <div className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs font-extrabold text-slate-800">
            {formatRupiah(unitPrice)} <span className="font-medium text-slate-500">/ Cator</span>
          </div>
        </div>

        {/* Petugas */}
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Petugas</label>
          <input
            type="text"
            value={officerName}
            onChange={(e) => setOfficerName(e.target.value)}
            className="w-full px-3.5 py-2 text-xs sm:text-sm border border-slate-200 rounded-xl transition focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Total Biaya Card with CountUp */}
        <div className="bg-gradient-to-r from-[#dcfce7] to-[#bbf7d0] border border-emerald-200 rounded-2xl p-3.5 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-full bg-emerald-600 text-white flex items-center justify-center shadow-xs">
              <Wallet className="w-5 h-5" />
            </div>
            <span className="text-sm font-extrabold text-emerald-900">Total Biaya</span>
          </div>
          <div className="text-right">
            <div className="text-xl font-extrabold text-emerald-700 leading-tight">
              <CountUpNumber value={totalCost} duration={320} formatter={formatRupiah} />
            </div>
            <div className="text-xs font-bold text-emerald-800/80">({catorCount} x Cator)</div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-2 gap-2.5 pt-1">
          <button
            type="button"
            disabled={!savedTransaction || printing}
            onClick={() => setPreviewOpen(true)}
            className={`btn-interactive flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl border text-xs font-bold ${
              savedTransaction
                ? 'border-[#0d3e80] text-[#0d3e80] bg-white hover:bg-blue-50 cursor-pointer'
                : 'border-slate-200 text-slate-400 bg-slate-50 cursor-not-allowed'
            }`}
          >
            {printing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Printer className="w-4 h-4" />}
            <span>{printing ? 'Membuat PDF...' : 'Cetak Invoice (PDF)'}</span>
          </button>

          <button
            type="submit"
            disabled={saving}
            className="btn-interactive flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-[#0066cc] hover:bg-[#0d3e80] disabled:opacity-60 text-white text-xs font-bold shadow-md cursor-pointer"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            <span>{saving ? 'Menyimpan...' : 'Simpan Data'}</span>
          </button>
        </div>
      </motion.form>

      {/* Invoice Preview Modal */}
      <AnimatePresence>
        {previewOpen && savedTransaction && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 12 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden"
            >
              <div className="bg-[#0d3e80] text-white px-4 py-3 flex items-center justify-between">
                <span className="text-xs font-bold">Preview Invoice — {savedTransaction.invoice_number}</span>
                <button
                  type="button"
                  onClick={() => setPreviewOpen(false)}
                  className="p-1 rounded-lg hover:bg-white/20 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="p-4 space-y-3 text-xs">
                <div className="text-center border-b border-slate-100 pb-2">
                  <p className="font-extrabold text-[#0d3e80] text-sm">TPS 3R JEMBARMANAH</p>
                  <p className="text-[11px] text-emerald-700 italic">Bersih Desa, Sehat Lingkungan</p>
                </div>
                <div className="space-y-1 text-slate-600">
                  <div className="flex justify-between">
                    <span>No. Invoice</span>
                    <span className="font-bold text-slate-800">{savedTransaction.invoice_number}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Tanggal</span>
                    <span className="font-bold text-slate-800">{formatDateLong(savedTransaction.transport_date)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Limbah</span>
                    <span className="font-bold text-slate-800">{savedTransaction.waste_name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Jumlah</span>
                    <span className="font-bold text-slate-800">{savedTransaction.cator_count} x Cator</span>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-slate-100 text-sm">
                    <span className="font-bold text-slate-700">Total Pembayaran</span>
                    <span className="font-extrabold text-emerald-700">{formatRupiah(savedTransaction.total_cost)}</span>
                  </div>
                </div>
                <div className="flex gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setPreviewOpen(false)}
                    className="btn-interactive flex-1 py-2.5 rounded-xl border border-slate-200 font-bold text-slate-600 cursor-pointer"
                  >
                    Tutup
                  </button>
                  <button
                    type="button"
                    disabled={printing}
                    onClick={handlePrintInvoice}
                    className="btn-interactive flex-1 py-2.5 rounded-xl bg-[#0d3e80] text-white font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    {printing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Printer className="w-4 h-4" />}
                    <span>{printing ? 'Mengunduh...' : 'Unduh PDF'}</span>
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
