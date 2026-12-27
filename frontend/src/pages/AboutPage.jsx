import React from 'react';
import { Info, ShieldCheck, Database, FileText } from 'lucide-react';
import LogoMark from '../components/LogoMark';

export default function AboutPage() {
  return (
    <div className="space-y-4">
      <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs text-center space-y-2">
        <div className="flex justify-center">
          <div className="p-2 rounded-2xl bg-[#0e4287]">
            <LogoMark className="w-12 h-12" />
          </div>
        </div>
        <h2 className="text-lg font-extrabold text-[#0e4287]">TPS 3R JEMBARMANAH</h2>
        <p className="text-xs italic text-emerald-700 font-semibold">Bersih Desa, Sehat Lingkungan</p>
        <p className="text-xs text-slate-500">Kp. Jembarmanah, Kec. Cikancung, Kab. Bandung</p>
      </div>

      <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs space-y-3 text-xs text-slate-600">
        <div className="flex items-start gap-2.5">
          <Database className="w-4 h-4 text-[#0e4287] shrink-0 mt-0.5" />
          <div>
            <p className="font-bold text-slate-800">Perhitungan Otomatis MySQL</p>
            <p>
              Total penarikan, total Cator, dan total keseluruhan biaya dihitung otomatis langsung dari
              database MySQL berdasarkan tanggal pengangkutan (termasuk transaksi bertanggal mundur).
            </p>
          </div>
        </div>

        <div className="flex items-start gap-2.5">
          <FileText className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold text-slate-800">Cetak Invoice &amp; Laporan Bulanan</p>
            <p>
              Invoice PDF setiap transaksi dan laporan bulanan (PDF &amp; Excel) dibuat langsung dari server
              Laravel secara real-time.
            </p>
          </div>
        </div>

        <div className="flex items-start gap-2.5">
          <ShieldCheck className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold text-slate-800">Tarif Resmi Pengangkutan</p>
            <p>Rp300.000 per Cator (1x, 2x, atau maksimal 3x Cator per surat jalan).</p>
          </div>
        </div>

        <div className="flex items-start gap-2.5">
          <Info className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold text-slate-800">Versi Aplikasi</p>
            <p>v1.0.0 — React (Vercel) + Laravel API &amp; MySQL (Railway)</p>
          </div>
        </div>
      </div>
    </div>
  );
}

