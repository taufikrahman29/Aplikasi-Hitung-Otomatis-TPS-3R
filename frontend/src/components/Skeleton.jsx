import React from 'react';
import MotorCator from './MotorCator';

export function SkeletonBox({ className = 'h-4 w-full' }) {
  return <div className={`animate-pulse bg-slate-200/80 rounded-xl ${className}`} />;
}

export function CatorLoadingState({ message = 'Memuat data dari MySQL...' }) {
  return (
    <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs flex flex-col items-center justify-center text-center space-y-3">
      <MotorCator className="w-28 h-18" rolling />
      <p className="text-xs font-bold text-slate-500">{message}</p>
      <div className="w-full space-y-2 pt-1">
        <SkeletonBox className="h-3 w-3/4 mx-auto" />
        <SkeletonBox className="h-3 w-1/2 mx-auto" />
      </div>
    </div>
  );
}

export function EmptyCatorState({
  title = 'Belum ada transaksi pengangkutan',
  description = 'Catat surat jalan pertama untuk mulai menghitung laporan bulanan otomatis.',
  actionLabel = 'Buat Transaksi Pertama',
  onAction,
}) {
  return (
    <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs flex flex-col items-center justify-center text-center space-y-3">
      <MotorCator className="w-32 h-20" rolling />
      <div className="space-y-1">
        <p className="text-sm font-extrabold text-slate-800">{title}</p>
        <p className="text-xs text-slate-500 max-w-xs">{description}</p>
      </div>
      {onAction && (
        <button
          type="button"
          onClick={onAction}
          className="btn-interactive inline-flex items-center gap-1.5 bg-[#0d3e80] hover:bg-[#0a3166] text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-sm cursor-pointer"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}

