import React, { useEffect, useState } from 'react';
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
  ArrowLeft,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import api, { downloadAuthenticatedFile } from '../lib/api';
import { formatRupiah } from '../lib/format';

export default function InputTransactionPage() {
  const navigate = useNavigate();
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
      setSuccessMsg(
        `Transaksi ${res.data.data.invoice_number} berhasil disimpan ke database MySQL!`
      );
    } catch (err) {
      setError(err.response?.data?.message || 'Gagal menyimpan transaksi.');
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
    } catch {
      setError('Gagal mengunduh invoice PDF.');
    } finally {
      setPrinting(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="p-2 rounded-xl bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl bg-[#0e4287] text-white flex items-center justify-center">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-extrabold text-slate-800">Surat Jalan Pengangkutan</h2>
            <p className="text-xs text-slate-500">Limbah Sampah Domestik</p>
          </div>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-xs font-semibold px-4 py-3 rounded-xl">
          {error}
        </div>
      )}

      {successMsg && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold px-4 py-3 rounded-xl flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      <form onSubmit={handleSave} className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-xs space-y-4">
        {/* Tanggal Pengangkutan */}
        <div>
          <label className="flex items-center gap-1.5 text-xs font-bold text-slate-700 mb-1.5">
            <Calendar className="w-4 h-4 text-[#0e4287]" />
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
            className="w-full px-3.5 py-2.5 text-sm font-semibold border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <p className="mt-1.5 flex items-center gap-1.5 text-[11px] text-blue-700 bg-blue-50 px-2.5 py-1.5 rounded-lg">
            <Info className="w-3.5 h-3.5 shrink-0" />
            Admin dapat mengisi tanggal sebelumnya (transaksi bertanggal mundur masuk sesuai tanggal pengangkutan).
          </p>
        </div>

        {/* Nama Limbah */}
        <div>
          <label className="flex items-center gap-1.5 text-xs font-bold text-slate-700 mb-1.5">
            <Trash2 className="w-4 h-4 text-[#0e4287]" />
            Nama Limbah
          </label>
          <input
            type="text"
            required
            value={wasteName}
            onChange={(e) => setWasteName(e.target.value)}
            placeholder="Limbah Sampah Domestik"
            className="w-full px-3.5 py-2.5 text-sm font-medium border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Jumlah Pengangkutan (Cator) */}
        <div>
          <label className="flex items-center gap-1.5 text-xs font-bold text-slate-700 mb-2">
            <Truck className="w-4 h-4 text-[#0e4287]" />
            Jumlah Pengangkutan
          </label>
          <div className="grid grid-cols-3 gap-2.5">
            {[1, 2, 3].map((count) => {
              const selected = catorCount === count;
              return (
                <button
                  key={count}
                  type="button"
                  onClick={() => {
                    setCatorCount(count);
                    setSavedTransaction(null);
                  }}
                  className={`relative py-3 px-2 rounded-xl border text-center transition cursor-pointer ${
                    selected
                      ? 'bg-[#0e4287] border-[#0e4287] text-white shadow-md'
                      : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <div className="text-sm font-extrabold">{count}x</div>
                  <div className="text-xs font-semibold">Cator</div>
                  {count === 3 && (
                    <div className={`text-[10px] mt-0.5 ${selected ? 'text-blue-100' : 'text-slate-400'}`}>
                      (Maksimal)
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Harga Satuan */}
        <div className="flex items-center justify-between bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5">
          <span className="flex items-center gap-1.5 text-xs font-bold text-slate-600">
            <Tag className="w-4 h-4 text-slate-500" />
            Harga Satuan
          </span>
          <span className="text-sm font-extrabold text-slate-800">
            {formatRupiah(unitPrice)} <span className="text-xs font-medium text-slate-500">/ Cator</span>
          </span>
        </div>

        {/* Petugas */}
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1.5">Petugas Pengangkutan</label>
          <input
            type="text"
            value={officerName}
            onChange={(e) => setOfficerName(e.target.value)}
            className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Total Biaya Card */}
        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center">
              <Wallet className="w-5 h-5" />
            </div>
            <span className="text-sm font-bold text-emerald-900">Total Biaya</span>
          </div>
          <div className="text-right">
            <div className="text-xl font-extrabold text-emerald-700">{formatRupiah(totalCost)}</div>
            <div className="text-xs font-semibold text-emerald-700/80">({catorCount} x Cator)</div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-2 gap-3 pt-1">
          <button
            type="button"
            disabled={!savedTransaction || printing}
            onClick={handlePrintInvoice}
            className={`flex items-center justify-center gap-2 py-3 px-4 rounded-xl border text-xs sm:text-sm font-bold transition ${
              savedTransaction
                ? 'border-[#0e4287] text-[#0e4287] bg-blue-50 hover:bg-blue-100 cursor-pointer'
                : 'border-slate-200 text-slate-400 bg-slate-50 cursor-not-allowed'
            }`}
          >
            <Printer className="w-4 h-4" />
            {printing ? 'Mengunduh...' : 'Cetak Invoice (PDF)'}
          </button>

          <button
            type="submit"
            disabled={saving}
            className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#0e4287] hover:bg-[#0b356e] disabled:opacity-60 text-white text-xs sm:text-sm font-bold shadow-md transition cursor-pointer"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Menyimpan...' : 'Simpan Data'}
          </button>
        </div>
      </form>
    </div>
  );
}
