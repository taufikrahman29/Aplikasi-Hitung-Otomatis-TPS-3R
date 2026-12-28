import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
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
import MotorCator from '../components/MotorCator';
import CountUpNumber from '../components/CountUpNumber';
import { SkeletonBox } from '../components/Skeleton';
import { useToast } from '../components/ToastContext';

const kpiContainer = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.06 },
  },
};

const kpiItem = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: 0.25, ease: [0.22, 1, 0.36, 1] } },
};

export default function DashboardPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();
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
      .catch(() => {
        if (active) showToast('Gagal memuat data dashboard dari server.', 'error');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [month, year, showToast]);

  const totalPenarikan = data?.total_penarikan ?? 0;
  const totalHari = data?.total_hari_pengangkutan ?? 0;
  const totalCator = data?.total_cator ?? 0;
  const totalBiaya = data?.total_biaya ?? 0;
  const dailyRekap = data?.daily_rekap ?? [];
  const maxDailyAngkut = Math.max(3, ...dailyRekap.map((d) => d.total_angkut));
  const weekly = data?.weekly_breakdown ?? [
    { week: 1, label: 'Minggu 1', total_cator: 0, total_penarikan: 0 },
    { week: 2, label: 'Minggu 2', total_cator: 0, total_penarikan: 0 },
    { week: 3, label: 'Minggu 3', total_cator: 0, total_penarikan: 0 },
    { week: 4, label: 'Minggu 4', total_cator: 0, total_penarikan: 0 },
  ];

  const maxWeeklyCator = Math.max(15, ...weekly.map((w) => w.total_cator));

  return (
    <div className="space-y-3.5">
      {/* Welcome Banner with Animated Motor Cator */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="relative rounded-2xl overflow-hidden shadow-md bg-gradient-to-r from-[#174ea6] via-[#2b6cb0] to-[#3b82f6] text-white p-4 min-h-[116px] flex items-center justify-between"
      >
        <svg viewBox="0 0 400 120" className="absolute inset-0 w-full h-full pointer-events-none" preserveAspectRatio="none">
          <path d="M180,120 Q270,55 400,85 L400,120 Z" fill="#22c55e" fillOpacity="0.38" />
          <path d="M230,120 Q320,75 400,100 L400,120 Z" fill="#16a34a" fillOpacity="0.45" />
        </svg>

        <div className="relative z-10 max-w-[58%]">
          <h2 className="text-[19px] font-extrabold leading-tight">
            Selamat Datang,
            <br />
            Admin
          </h2>
          <p className="text-[11.5px] text-blue-100 mt-1.5 leading-snug">
            Kelola surat jalan &amp; laporan dengan mudah.
          </p>
        </div>

        <div className="relative z-10 shrink-0">
          <MotorCator className="w-28 h-20 drop-shadow-md" rolling />
        </div>
      </motion.div>

      {/* 3 Staggered KPI Cards */}
      <motion.div
        variants={kpiContainer}
        initial="hidden"
        animate="show"
        className="grid grid-cols-3 gap-2"
      >
        <motion.div
          variants={kpiItem}
          whileTap={{ scale: 0.97 }}
          className="bg-[#eaf2ff] rounded-2xl p-3 border border-blue-100 shadow-xs text-center cursor-pointer"
          onClick={() => navigate('/laporan')}
        >
          <div className="w-8 h-8 mx-auto mb-1 rounded-xl bg-white text-[#0d3e80] flex items-center justify-center shadow-2xs">
            <Truck className="w-4 h-4" />
          </div>
          <p className="text-[10.5px] font-bold text-slate-600 leading-tight">Total Cator Bulan Ini</p>
          <div className="text-lg font-extrabold text-[#0d3e80] mt-1">
            {loading ? <SkeletonBox className="h-6 w-12 mx-auto" /> : <CountUpNumber value={totalCator} formatter={(v) => `${v}x`} />}
          </div>
        </motion.div>

        <motion.div
          variants={kpiItem}
          whileTap={{ scale: 0.97 }}
          className="bg-[#eaf2ff] rounded-2xl p-3 border border-blue-100 shadow-xs text-center cursor-pointer"
          onClick={() => navigate('/riwayat')}
        >
          <div className="w-8 h-8 mx-auto mb-1 rounded-xl bg-white text-[#0d3e80] flex items-center justify-center shadow-2xs">
            <FileText className="w-4 h-4" />
          </div>
          <p className="text-[10.5px] font-bold text-slate-600 leading-tight">Total Transaksi Bulan Ini</p>
          <div className="text-lg font-extrabold text-[#0d3e80] mt-1">
            {loading ? <SkeletonBox className="h-6 w-14 mx-auto" /> : <CountUpNumber value={totalPenarikan} formatter={(v) => `${v} Kali`} />}
          </div>
        </motion.div>

        <motion.div
          variants={kpiItem}
          whileTap={{ scale: 0.97 }}
          className="bg-[#e3f6ea] rounded-2xl p-3 border border-emerald-200 shadow-xs text-center cursor-pointer"
          onClick={() => navigate('/laporan')}
        >
          <div className="w-8 h-8 mx-auto mb-1 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-2xs">
            <Wallet className="w-4 h-4" />
          </div>
          <p className="text-[10.5px] font-bold text-emerald-800 leading-tight">Total Biaya Bulan Ini</p>
          <div className="text-[13.5px] font-extrabold text-emerald-800 mt-1 break-words">
            {loading ? <SkeletonBox className="h-6 w-20 mx-auto" /> : <CountUpNumber value={totalBiaya} formatter={formatRupiah} />}
          </div>
        </motion.div>
      </motion.div>

      {/* Laporan Bulanan Preview Card */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25, delay: 0.08 }}
        className="bg-white rounded-2xl p-3.5 border border-slate-200/80 shadow-xs space-y-2.5"
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <CalendarDays className="w-4 h-4 text-[#0d3e80]" />
            <h3 className="text-sm font-extrabold text-slate-800">Laporan Bulanan</h3>
          </div>
          <MonthYearFilter
            month={month}
            year={year}
            onMonthChange={setMonth}
            onYearChange={setYear}
          />
        </div>

        <div className="bg-[#eef5fd] border border-blue-100 rounded-xl p-3 grid grid-cols-2 gap-2.5">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-white shadow-2xs flex items-center justify-center text-[#0d3e80] shrink-0">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[10.5px] font-semibold text-slate-500">Total Penarikan</p>
              <div className="text-base font-extrabold text-[#0d3e80] leading-tight">
                {loading ? <SkeletonBox className="h-5 w-10 mt-0.5" /> : <CountUpNumber value={totalCator} formatter={(v) => `${v}x`} />}
              </div>
              <p className="text-[10px] text-slate-500">
                ({loading ? '...' : totalPenarikan} Kali &bull; {loading ? '...' : totalHari} Hari Operasional)
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 border-l border-blue-200 pl-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-600 flex items-center justify-center text-white shrink-0">
              <Wallet className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <p className="text-[10.5px] font-semibold text-slate-500">Total Keseluruhan</p>
              <div className="text-sm font-extrabold text-emerald-700 truncate">
                {loading ? <SkeletonBox className="h-5 w-20 mt-0.5" /> : <CountUpNumber value={totalBiaya} formatter={formatRupiah} />}
              </div>
              <p className="text-[10px] text-slate-500">{getMonthLabel(month)} {year}</p>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Grafik Pengangkutan with Animated Bars */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25, delay: 0.14 }}
        className="bg-white rounded-2xl p-3.5 border border-slate-200/80 shadow-xs space-y-2.5"
      >
        <div className="flex items-center gap-2">
          <BarChart3 className="w-4 h-4 text-[#0d3e80]" />
          <h3 className="text-sm font-extrabold text-slate-800">Grafik Pengangkutan</h3>
        </div>

        <div className="flex gap-2 pt-1">
          <div className="flex flex-col justify-between text-[10px] font-semibold text-slate-400 h-32 pb-1 text-right pr-1">
            <span>{maxWeeklyCator}</span>
            <span>{Math.round(maxWeeklyCator * 0.66)}</span>
            <span>{Math.round(maxWeeklyCator * 0.33)}</span>
            <span>0</span>
          </div>

          <div className="flex-1">
            <div className="grid grid-cols-4 gap-3 items-end h-32 border-b border-slate-200 pb-1">
              {weekly.map((item, idx) => {
                const heightPct =
                  item.total_cator > 0
                    ? Math.max(14, Math.round((item.total_cator / maxWeeklyCator) * 100))
                    : 5;
                return (
                  <div key={`${month}-${year}-${item.week}`} className="flex flex-col items-center justify-end h-full">
                    <span className="text-[11px] font-extrabold text-[#0d3e80] mb-1">
                      {loading ? '-' : `${item.total_cator}x`}
                    </span>
                    <motion.div
                      initial={{ scaleY: 0 }}
                      animate={{ scaleY: 1 }}
                      transition={{ duration: 0.4, delay: idx * 0.06, ease: [0.22, 1, 0.36, 1] }}
                      style={{ height: `${heightPct}%`, originY: 1 }}
                      className={`w-9 rounded-t-md ${
                        item.total_cator > 0
                          ? 'bg-gradient-to-t from-[#0d3e80] to-[#2563eb]'
                          : 'bg-slate-200'
                      }`}
                    />
                  </div>
                );
              })}
            </div>
            <div className="grid grid-cols-4 gap-3 pt-1.5 text-center">
              {weekly.map((item) => (
                <div key={item.week}>
                  <p className="text-[11px] font-bold text-slate-700">{item.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Grafik Pengangkutan Harian */}
        {dailyRekap.length > 0 && (
          <div className="pt-2 border-t border-slate-100">
            <p className="text-[11px] font-bold text-slate-600 mb-2">Grafik Pengangkutan Harian</p>
            <div className="flex items-end gap-1.5 h-20 overflow-x-auto pb-1">
              {dailyRekap.map((d) => {
                const hPct = Math.max(18, Math.round((d.total_angkut / maxDailyAngkut) * 100));
                const dayNum = d.date.slice(8, 10);
                return (
                  <div key={d.date} className="flex flex-col items-center justify-end h-full min-w-[26px]">
                    <span className="text-[9.5px] font-extrabold text-emerald-700 mb-0.5">{d.total_angkut}</span>
                    <div
                      className="w-5 rounded-t bg-gradient-to-t from-emerald-600 to-emerald-400"
                      style={{ height: `${hPct}%` }}
                      title={`${d.date}: ${d.total_angkut}x Cator (${d.transaction_count} transaksi)`}
                    />
                    <span className="text-[9px] font-semibold text-slate-500 mt-0.5">{dayNum}</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </motion.div>

      {/* Menu Cepat */}
      <div className="bg-white rounded-2xl p-3.5 border border-slate-200/80 shadow-xs space-y-2.5">
        <h3 className="text-sm font-extrabold text-slate-800">Menu Cepat</h3>
        <div className="grid grid-cols-4 gap-2">
          <button
            type="button"
            onClick={() => navigate('/input')}
            className="btn-interactive flex flex-col items-center gap-1.5 p-2.5 rounded-2xl bg-[#eaf2ff] hover:bg-blue-100 text-[#0d3e80] cursor-pointer"
          >
            <PlusCircle className="w-6 h-6" />
            <span className="text-[10.5px] font-bold text-center leading-tight">Input Surat Jalan</span>
          </button>

          <button
            type="button"
            onClick={() => navigate('/laporan')}
            className="btn-interactive flex flex-col items-center gap-1.5 p-2.5 rounded-2xl bg-[#e3f6ea] hover:bg-emerald-100 text-emerald-700 cursor-pointer"
          >
            <BarChart3 className="w-6 h-6" />
            <span className="text-[10.5px] font-bold text-center leading-tight">Laporan Bulanan</span>
          </button>

          <button
            type="button"
            onClick={() => navigate('/dokumen')}
            className="btn-interactive flex flex-col items-center gap-1.5 p-2.5 rounded-2xl bg-[#f3ebff] hover:bg-purple-100 text-purple-700 cursor-pointer"
          >
            <Printer className="w-6 h-6" />
            <span className="text-[10.5px] font-bold text-center leading-tight">Dokumen &amp; Invoice</span>
          </button>

          <button
            type="button"
            onClick={() => navigate('/pengaturan')}
            className="btn-interactive flex flex-col items-center gap-1.5 p-2.5 rounded-2xl bg-[#fff3e0] hover:bg-amber-100 text-amber-700 cursor-pointer"
          >
            <Settings className="w-6 h-6" />
            <span className="text-[10.5px] font-bold text-center leading-tight">Pengaturan</span>
          </button>
        </div>
      </div>
    </div>
  );
}
