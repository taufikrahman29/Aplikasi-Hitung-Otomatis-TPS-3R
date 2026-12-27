import React from 'react';
import { Calendar } from 'lucide-react';
import { MONTHS_ID } from '../lib/format';

export default function MonthYearFilter({ month, year, onMonthChange, onYearChange }) {
  const currentYear = new Date().getFullYear();
  const years = [];
  for (let y = currentYear - 2; y <= currentYear + 2; y++) {
    years.push(y);
  }

  return (
    <div className="inline-flex items-center gap-1.5 bg-white border border-slate-200 rounded-xl px-2.5 py-1.5 shadow-xs">
      <Calendar className="w-4 h-4 text-[#0e4287] shrink-0" />
      <select
        aria-label="Pilih Bulan"
        value={month}
        onChange={(e) => onMonthChange(Number(e.target.value))}
        className="text-xs font-bold text-slate-700 bg-transparent focus:outline-none cursor-pointer"
      >
        {MONTHS_ID.map((m) => (
          <option key={m.value} value={m.value}>
            {m.label}
          </option>
        ))}
      </select>
      <select
        aria-label="Pilih Tahun"
        value={year}
        onChange={(e) => onYearChange(Number(e.target.value))}
        className="text-xs font-bold text-slate-700 bg-transparent focus:outline-none cursor-pointer"
      >
        {years.map((y) => (
          <option key={y} value={y}>
            {y}
          </option>
        ))}
      </select>
    </div>
  );
}

