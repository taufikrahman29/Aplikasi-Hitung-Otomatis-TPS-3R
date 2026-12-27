export const MONTHS_ID = [
  { value: 1, label: 'Januari', short: 'Jan' },
  { value: 2, label: 'Februari', short: 'Feb' },
  { value: 3, label: 'Maret', short: 'Mar' },
  { value: 4, label: 'April', short: 'Apr' },
  { value: 5, label: 'Mei', short: 'Mei' },
  { value: 6, label: 'Juni', short: 'Jun' },
  { value: 7, label: 'Juli', short: 'Jul' },
  { value: 8, label: 'Agustus', short: 'Agu' },
  { value: 9, label: 'September', short: 'Sep' },
  { value: 10, label: 'Oktober', short: 'Okt' },
  { value: 11, label: 'November', short: 'Nov' },
  { value: 12, label: 'Desember', short: 'Des' },
];

export function formatRupiah(amount) {
  const num = Number(amount || 0);
  return 'Rp' + num.toLocaleString('id-ID');
}

export function formatDateLong(dateStr) {
  if (!dateStr) return '-';
  const [y, m, d] = dateStr.slice(0, 10).split('-').map(Number);
  const monthObj = MONTHS_ID.find((item) => item.value === m);
  return `${d} ${monthObj?.label || ''} ${y}`;
}

export function formatDateShort(dateStr) {
  if (!dateStr) return '-';
  const [y, m, d] = dateStr.slice(0, 10).split('-').map(Number);
  const monthObj = MONTHS_ID.find((item) => item.value === m);
  return `${String(d).padStart(2, '0')} ${monthObj?.short || ''} ${y}`;
}

export function formatDayMonth(dateStr) {
  if (!dateStr) return { day: '--', month: '---' };
  const [, m, d] = dateStr.slice(0, 10).split('-').map(Number);
  const monthObj = MONTHS_ID.find((item) => item.value === m);
  return {
    day: String(d).padStart(2, '0'),
    month: monthObj?.short || '',
  };
}

export function getMonthLabel(month) {
  return MONTHS_ID.find((m) => m.value === Number(month))?.label || '';
}

