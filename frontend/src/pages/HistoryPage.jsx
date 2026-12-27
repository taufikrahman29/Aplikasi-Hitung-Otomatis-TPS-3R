import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BarChart3,
  Printer,
  Trash2,
  PlusCircle,
  Search,
  Calculator,
  Pencil,
  Loader2,
  X,
  AlertTriangle,
} from 'lucide-react';
import api, { downloadAuthenticatedFile } from '../lib/api';
import { formatDayMonth, formatRupiah, getMonthLabel } from '../lib/format';
import MonthYearFilter from '../components/MonthYearFilter';
import CountUpNumber from '../components/CountUpNumber';
import { CatorLoadingState, EmptyCatorState } from '../components/Skeleton';
import { useToast } from '../components/ToastContext';

export default function HistoryPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const now = new Date();
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());
  const [search, setSearch] = useState('');
  const [items, setItems] = useState([]);
  const [summary, setSummary] = useState({ total_penarikan: 0, total_cator: 0, total_biaya: 0 });
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);

  const [editTarget, setEditTarget] = useState(null);
  const [editSaving, setEditSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadData = useCallback(() => {
    setLoading(true);
    const params = new URLSearchParams({ month, year, search });
    api
      .get(`/transactions?${params.toString()}`)
      .then((res) => {
        setItems(res.data?.data ?? []);
        setSummary(res.data?.summary ?? { total_penarikan: 0, total_cator: 0, total_biaya: 0 });
      })
      .catch(() => {
        showToast('Gagal memuat riwayat transaksi.', 'error');
      })
      .finally(() => setLoading(false));
  }, [month, year, search, showToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleDownloadInvoice = async (trx) => {
    setBusyId(trx.id);
    try {
      await downloadAuthenticatedFile(
        `/transactions/${trx.id}/invoice`,
        `Invoice_${trx.invoice_number}.pdf`
      );
      showToast(`Invoice ${trx.invoice_number}.pdf berhasil dibuat!`, 'success');
    } catch {
      showToast('Gagal mengunduh invoice PDF.', 'error');
    } finally {
      setBusyId(null);
    }
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (!editTarget) return;
    setEditSaving(true);
    try {
      await api.put(`/transactions/${editTarget.id}`, {
        transport_date: editTarget.transport_date.slice(0, 10),
        waste_name: editTarget.waste_name,
        cator_count: Number(editTarget.cator_count),
        officer_name: editTarget.officer_name,
      });
      showToast(`Transaksi ${editTarget.invoice_number} berhasil diperbarui!`, 'success');
      setEditTarget(null);
      loadData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Gagal memperbarui transaksi.', 'error');
    } finally {
      setEditSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/transactions/${deleteTarget.id}`);
      showToast(`Transaksi ${deleteTarget.invoice_number} berhasil dihapus!`, 'success');
      setDeleteTarget(null);
      loadData();
    } catch {
      showToast('Gagal menghapus transaksi.', 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-[#0d3e80]" />
          <h2 className="text-base font-extrabold text-slate-800">Riwayat Surat Jalan</h2>
        </div>
        <MonthYearFilter
          month={month}
          year={year}
          onMonthChange={setMonth}
          onYearChange={setYear}
        />
      </div>

      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari no. invoice atau limbah..."
            className="w-full pl-9 pr-3 py-2.5 text-xs bg-white border border-slate-200 rounded-xl transition focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <button
          type="button"
          onClick={() => navigate('/input')}
          className="btn-interactive inline-flex items-center gap-1.5 bg-[#0d3e80] hover:bg-[#0a3166] text-white text-xs font-bold px-3.5 py-2.5 rounded-xl shadow-xs cursor-pointer"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Tambah</span>
        </button>
      </div>

      {/* Transaction List */}
      <div className="space-y-2.5">
        {loading ? (
          <CatorLoadingState message="Memuat riwayat surat jalan..." />
        ) : items.length === 0 ? (
          <EmptyCatorState
            title={`Belum ada transaksi pada ${getMonthLabel(month)} ${year}`}
            description="Tambahkan surat jalan pengangkutan pertama untuk bulan ini."
            actionLabel="Buat Transaksi Pertama"
            onAction={() => navigate('/input')}
          />
        ) : (
          <AnimatePresence>
            {items.map((trx, idx) => {
              const { day, month: mShort } = formatDayMonth(trx.transport_date);
              return (
                <motion.div
                  key={trx.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -16 }}
                  transition={{ duration: 0.2, delay: Math.min(idx * 0.03, 0.25) }}
                  className="bg-white rounded-2xl p-3.5 border border-slate-200/80 shadow-xs flex items-center justify-between gap-2.5"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-11 h-11 rounded-xl bg-blue-50 border border-blue-100 flex flex-col items-center justify-center shrink-0">
                      <span className="text-sm font-extrabold text-[#0d3e80] leading-none">{day}</span>
                      <span className="text-[10.5px] font-bold text-slate-500 mt-0.5">{mShort}</span>
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs sm:text-sm font-bold text-slate-800 truncate">{trx.waste_name}</p>
                      <p className="text-[11px] text-slate-500">
                        {trx.cator_count} x Cator &bull; {formatRupiah(trx.unit_price)}
                      </p>
                      <p className="text-[10px] font-semibold text-slate-400 mt-0.5">
                        {trx.invoice_number}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-1.5 shrink-0">
                    <span className="bg-emerald-100 text-emerald-800 text-xs font-extrabold px-2.5 py-1 rounded-lg">
                      {formatRupiah(trx.total_cost)}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={busyId === trx.id}
                        onClick={() => handleDownloadInvoice(trx)}
                        title="Cetak Invoice PDF"
                        className="btn-interactive inline-flex items-center gap-1 text-[11px] font-bold text-[#0d3e80] bg-blue-50 hover:bg-blue-100 px-2 py-1 rounded-lg cursor-pointer"
                      >
                        {busyId === trx.id ? (
                          <Loader2 className="w-3 h-3 animate-spin" />
                        ) : (
                          <Printer className="w-3 h-3" />
                        )}
                        <span>PDF</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditTarget({ ...trx })}
                        title="Edit Transaksi"
                        className="btn-interactive p-1.5 text-amber-600 hover:bg-amber-50 rounded-lg cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(trx)}
                        title="Hapus Transaksi"
                        className="btn-interactive p-1.5 text-red-500 hover:bg-red-50 rounded-lg cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        )}
      </div>

      {/* Bottom Monthly Total Banner */}
      <div className="bg-gradient-to-r from-[#dbeafe] to-[#dcfce7] border border-blue-200 rounded-2xl p-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#0d3e80] text-white flex items-center justify-center">
            <Calculator className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-600">
              Total Bulan {getMonthLabel(month)} {year}
            </p>
            <p className="text-lg font-extrabold text-[#0d3e80]">
              <CountUpNumber value={summary.total_biaya} formatter={formatRupiah} />
            </p>
          </div>
        </div>
        <div className="text-right text-xs font-bold text-slate-600">
          <div>{summary.total_penarikan} Kali Penarikan</div>
          <div className="text-emerald-700">{summary.total_cator}x Cator</div>
        </div>
      </div>

      {/* Edit Transaction Modal */}
      <AnimatePresence>
        {editTarget && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
          >
            <motion.form
              initial={{ opacity: 0, scale: 0.92, y: 14 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 14 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              onSubmit={handleEditSubmit}
              className="w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden"
            >
              <div className="bg-[#0d3e80] text-white px-4 py-3 flex items-center justify-between">
                <span className="text-xs font-bold">Edit {editTarget.invoice_number}</span>
                <button
                  type="button"
                  onClick={() => setEditTarget(null)}
                  className="p-1 rounded-lg hover:bg-white/20 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="p-4 space-y-3 text-xs">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Tanggal Pengangkutan</label>
                  <input
                    type="date"
                    required
                    value={editTarget.transport_date?.slice(0, 10) || ''}
                    onChange={(e) => setEditTarget({ ...editTarget, transport_date: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Nama Limbah</label>
                  <input
                    type="text"
                    required
                    value={editTarget.waste_name}
                    onChange={(e) => setEditTarget({ ...editTarget, waste_name: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Jumlah Cator</label>
                  <div className="grid grid-cols-3 gap-2">
                    {[1, 2, 3].map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setEditTarget({ ...editTarget, cator_count: c })}
                        className={`py-2 rounded-xl border font-bold cursor-pointer ${
                          Number(editTarget.cator_count) === c
                            ? 'bg-[#0d3e80] text-white border-[#0d3e80]'
                            : 'bg-slate-50 text-slate-700 border-slate-200'
                        }`}
                      >
                        {c}x Cator
                      </button>
                    ))}
                  </div>
                </div>
                <div className="flex gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setEditTarget(null)}
                    className="btn-interactive flex-1 py-2.5 rounded-xl border border-slate-200 font-bold text-slate-600 cursor-pointer"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={editSaving}
                    className="btn-interactive flex-1 py-2.5 rounded-xl bg-[#0d3e80] text-white font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    {editSaving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                    <span>{editSaving ? 'Menyimpan...' : 'Simpan Perubahan'}</span>
                  </button>
                </div>
              </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {deleteTarget && (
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
              <h3 className="text-sm font-extrabold text-slate-800">Hapus Transaksi?</h3>
              <p className="text-xs text-slate-500">
                Transaksi <strong>{deleteTarget.invoice_number}</strong> ({deleteTarget.cator_count}x Cator) akan dihapus permanen dari database MySQL.
              </p>
              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setDeleteTarget(null)}
                  className="btn-interactive flex-1 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="button"
                  disabled={deleting}
                  onClick={handleConfirmDelete}
                  className="btn-interactive flex-1 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  {deleting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>{deleting ? 'Menghapus...' : 'Ya, Hapus'}</span>
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
