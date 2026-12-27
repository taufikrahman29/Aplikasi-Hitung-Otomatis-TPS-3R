import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Truck,
  FileText,
  Wallet,
  CalendarDays,
  BarChart3,
  Printer,
  Settings,
  PlusCircle,
} from 'lucide-react';
import api from '../lib/api';
import { formatRupiah, getMonthLabel } from '../lib/format';
import MonthYearFilter from '../components/MonthYearFilter';

export default function DashboardPage() {
  const navigate = useNavigate();
  const now = new Date();
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    api
      .get(`/dashboard?month=${month}&year=${year}`)
      .then((res) => {
        if (active) setData(res.data);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [month, year]);

  const totalPenarikan = data?.total_penarikan ?? 0;
  const totalCator = data?.total_cator ?? 0;
  const totalBiaya = data?.total_biaya ?? 0;
  const weekly = data?.weekly_breakdown ?? [
    { week: 1, label: 'Minggu 1', total_cator: 0, total_penarikan: 0 },
    { week: 2, label: 'Minggu 2', total_cator: 0, total_penarikan: 0 },
    { week: 3, label: 'Minggu 3', total_cator: 0, total_penarikan: 0 },
    { week: 4, label: 'Minggu 4', total_cator: 0, total_penarikan: 0 },
  ];

  const maxWeeklyCator = Math.max(1, ...weekly.map((w) => w.total_cator));

  return (
    <div className="space-y-4">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-[#1d4ed8] via-[#2563eb] to-[#16a34a] rounded-2xl p-5 text-white shadow-md flex items-center justify-between gap-4 overflow-hidden relative">
        <div className="z-10">
          <h2 className="text-lg sm:text-xl font-extrabold leading-tight">
            Selamat Datang, Admin
          </h2>
          <p className="text-xs sm:text-sm text-blue-100 mt-1 max-w-xs">
            Kelola surat jalan &amp; laporan bulanan otomatis TPS 3R Jembarmanah dengan mudah.
          </p>
        </div>
        <div className="bg-white/15 p-3.5 rounded-2xl shrink-0">
          <Truck className="w-10 h-10 text-emerald-200" />
        </div>
      </div>

      {/* 3 KPI Cards */}
      <div className="grid grid-cols-3 gap-2.5">
        <div className="bg-white rounded-2xl p-3.5 border border-slate-200/80 shadow-xs text-center">
          <div className="w-9 h-9 mx-auto mb-1.5 rounded-xl bg-blue-50 text-[#0e4287] flex items-center justify-center">
            <Truck className="w-5 h-5" />
          </div>
          <p className="text-[11px] font-semibold text-slate-500">Total Cator Bulan Ini</p>
          <p className="text-lg sm:text-xl font-extrabold text-[#0e4287] mt-0.5">
            {loading ? '...' : `${totalCator}x`}
          </p>
        </div>

        <div className="bg-white rounded-2xl p-3.5 border border-slate-200/80 shadow-xs text-center">
          <div className="w-9 h-9 mx-auto mb-1.5 rounded-xl bg-indigo-50 text-indigo-700 flex items-center justify-center">
            <FileText className="w-5 h-5" />
          </div>
          <p className="text-[11px] font-semibold text-slate-500">Total Transaksi Bulan Ini</p>
          <p className="text-lg sm:text-xl font-extrabold text-indigo-800 mt-0.5">
            {loading ? '...' : `${totalPenarikan} Kali`}
          </p>
        </div>

        <div className="bg-emerald-50 rounded-2xl p-3.5 border border-emerald-200 shadow-xs text-center">
          <div className="w-9 h-9 mx-auto mb-1.5 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
            <Wallet className="w-5 h-5" />
          </div>
          <p className="text-[11px] font-semibold text-emerald-700">Total Biaya Bulan Ini</p>
          <p className="text-sm sm:text-lg font-extrabold text-emerald-800 mt-0.5 break-words">
            {loading ? '...' : formatRupiah(totalBiaya)}
          </p>
        </div>
      </div>

      {/* Laporan Bulanan Card */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <CalendarDays className="w-5 h-5 text-[#0e4287]" />
            <h3 className="text-sm sm:text-base font-bold text-slate-800">Laporan Bulanan</h3>
          </div>
          <MonthYearFilter
            month={month}
            year={year}
            onMonthChange={setMonth}
            onYearChange={setYear}
          />
        </div>

        <div className="bg-blue-50/70 border border-blue-100 rounded-xl p-3.5 grid grid-cols-2 gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white shadow-xs flex items-center justify-center text-[#0e4287] shrink-0">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[11px] font-semibold text-slate-500">Total Penarikan</p>
              <p className="text-base sm:text-lg font-extrabold text-[#0e4287]">
                {totalCator}x
              </p>
              <p className="text-[11px] text-slate-500">({totalPenarikan} Kali Transaksi)</p>
            </div>
          </div>

          <div className="flex items-center gap-3 border-l border-blue-200/70 pl-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center text-emerald-700 shrink-0">
              <Wallet className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold text-slate-500">Total Keseluruhan</p>
              <p className="text-base sm:text-lg font-extrabold text-emerald-700 truncate">
                {formatRupiah(totalBiaya)}
              </p>
              <p className="text-[11px] text-slate-500">{getMonthLabel(month)} {year}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Grafik Pengangkutan */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-[#0e4287]" />
            <h3 className="text-sm sm:text-base font-bold text-slate-800">
              Grafik Pengangkutan ({getMonthLabel(month)} {year})
            </h3>
          </div>
          <span className="text-[11px] font-semibold text-slate-500">Cator / Minggu</span>
        </div>

        <div className="pt-2 pb-1">
          <div className="grid grid-cols-4 gap-3 items-end h-36 border-b border-slate-200 pb-2">
            {weekly.map((item) => {
              const heightPct = item.total_cator > 0 ? Math.max(18, Math.round((item.total_cator / maxWeeklyCator) * 100)) : 6;
              return (
                <div key={item.week} className="flex flex-col items-center justify-end h-full">
                  <span className="text-xs font-extrabold text-[#0e4287] mb-1">
                    {item.total_cator}x
                  </span>
                  <div
                    className={`w-10 sm:w-12 rounded-t-lg transition-all duration-300 ${
                      item.total_cator > 0 ? 'bg-gradient-to-t from-[#0e4287] to-[#2563eb]' : 'bg-slate-200'
                    }`}
                    style={{ height: `${heightPct}%` }}
                  />
                </div>
              );
            })}
          </div>
          <div className="grid grid-cols-4 gap-3 pt-2 text-center">
            {weekly.map((item) => (
              <div key={item.week}>
                <p className="text-xs font-bold text-slate-700">{item.label}</p>
                <p className="text-[10px] text-slate-500">{item.total_penarikan} penarikan</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Menu Cepat */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs space-y-3">
        <h3 className="text-sm sm:text-base font-bold text-slate-800">Menu Cepat</h3>
        <div className="grid grid-cols-4 gap-2.5">
          <button
            type="button"
            onClick={() => navigate('/input')}
            className="flex flex-col items-center gap-1.5 p-3 rounded-2xl bg-blue-50 hover:bg-blue-100 text-[#0e4287] transition cursor-pointer"
          >
            <PlusCircle className="w-6 h-6" />
            <span className="text-[11px] font-bold text-center leading-tight">Input Surat Jalan</span>
          </button>

          <button
            type="button"
            onClick={() => navigate('/laporan')}
            className="flex flex-col items-center gap-1.5 p-3 rounded-2xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 transition cursor-pointer"
          >
            <BarChart3 className="w-6 h-6" />
            <span className="text-[11px] font-bold text-center leading-tight">Laporan Bulanan</span>
          </button>

          <button
            type="button"
            onClick={() => navigate('/riwayat')}
            className="flex flex-col items-center gap-1.5 p-3 rounded-2xl bg-purple-50 hover:bg-purple-100 text-purple-700 transition cursor-pointer"
          >
            <Printer className="w-6 h-6" />
            <span className="text-[11px] font-bold text-center leading-tight">Cetak Invoice</span>
          </button>

          <button
            type="button"
            onClick={() => navigate('/pengaturan')}
            className="flex flex-col items-center gap-1.5 p-3 rounded-2xl bg-amber-50 hover:bg-amber-100 text-amber-700 transition cursor-pointer"
          >
            <Settings className="w-6 h-6" />
            <span className="text-[11px] font-bold text-center leading-tight">Pengaturan</span>
          </button>
        </div>
      </div>
    </div>
  );
}
