import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BarChart3,
  Printer,
  Trash2,
  PlusCircle,
  Search,
  Calculator,
} from 'lucide-react';
import api, { downloadAuthenticatedFile } from '../lib/api';
import { formatDayMonth, formatRupiah, getMonthLabel } from '../lib/format';
import MonthYearFilter from '../components/MonthYearFilter';

export default function HistoryPage() {
  const navigate = useNavigate();
  const now = new Date();
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());
  const [search, setSearch] = useState('');
  const [items, setItems] = useState([]);
  const [summary, setSummary] = useState({ total_penarikan: 0, total_cator: 0, total_biaya: 0 });
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);

  const loadData = useCallback(() => {
    setLoading(true);
    const params = new URLSearchParams({ month, year, search });
    api
      .get(`/transactions?${params.toString()}`)
      .then((res) => {
        setItems(res.data?.data ?? []);
        setSummary(res.data?.summary ?? { total_penarikan: 0, total_cator: 0, total_biaya: 0 });
      })
      .finally(() => setLoading(false));
  }, [month, year, search]);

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
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (trx) => {
    if (!window.confirm(`Hapus transaksi ${trx.invoice_number}?`)) return;
    setBusyId(trx.id);
    try {
      await api.delete(`/transactions/${trx.id}`);
      loadData();
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-[#0e4287]" />
          <h2 className="text-base sm:text-lg font-extrabold text-slate-800">Riwayat Surat Jalan</h2>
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
            className="w-full pl-9 pr-3 py-2.5 text-xs sm:text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <button
          type="button"
          onClick={() => navigate('/input')}
          className="inline-flex items-center gap-1.5 bg-[#0e4287] hover:bg-[#0b356e] text-white text-xs font-bold px-3.5 py-2.5 rounded-xl shadow-xs cursor-pointer"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Tambah</span>
        </button>
      </div>

      {/* Transaction List */}
      <div className="space-y-2.5">
        {loading ? (
          <div className="bg-white rounded-2xl p-6 text-center text-xs text-slate-500 border border-slate-200">
            Memuat riwayat transaksi...
          </div>
        ) : items.length === 0 ? (
          <div className="bg-white rounded-2xl p-6 text-center text-xs text-slate-500 border border-slate-200">
            Belum ada transaksi pada {getMonthLabel(month)} {year}.
          </div>
        ) : (
          items.map((trx) => {
            const { day, month: mShort } = formatDayMonth(trx.transport_date);
            return (
              <div
                key={trx.id}
                className="bg-white rounded-2xl p-3.5 border border-slate-200/80 shadow-xs flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-12 h-12 rounded-xl bg-blue-50 border border-blue-100 flex flex-col items-center justify-center shrink-0">
                    <span className="text-base font-extrabold text-[#0e4287] leading-none">{day}</span>
                    <span className="text-[11px] font-bold text-slate-500 mt-0.5">{mShort}</span>
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-slate-800 truncate">{trx.waste_name}</p>
                    <p className="text-xs text-slate-500">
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
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={busyId === trx.id}
                      onClick={() => handleDownloadInvoice(trx)}
                      title="Cetak Invoice PDF"
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-[#0e4287] bg-blue-50 hover:bg-blue-100 px-2 py-1 rounded-lg cursor-pointer"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      <span>PDF</span>
                    </button>
                    <button
                      type="button"
                      disabled={busyId === trx.id}
                      onClick={() => handleDelete(trx)}
                      title="Hapus Transaksi"
                      className="p-1 text-red-500 hover:bg-red-50 rounded-lg cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Bottom Monthly Total Banner */}
      <div className="bg-gradient-to-r from-[#dbeafe] to-[#dcfce7] border border-blue-200 rounded-2xl p-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#0e4287] text-white flex items-center justify-center">
            <Calculator className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-600">
              Total Bulan {getMonthLabel(month)} {year}
            </p>
            <p className="text-lg sm:text-xl font-extrabold text-[#0e4287]">
              {formatRupiah(summary.total_biaya)}
            </p>
          </div>
        </div>
        <div className="text-right text-xs font-bold text-slate-600">
          <div>{summary.total_penarikan} Kali Penarikan</div>
          <div className="text-emerald-700">{summary.total_cator}x Cator</div>
        </div>
      </div>
    </div>
  );
}
