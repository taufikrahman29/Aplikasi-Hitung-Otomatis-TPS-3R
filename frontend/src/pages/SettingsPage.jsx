import React, { useEffect, useState } from 'react';
import { Save, Settings, CheckCircle2, Loader2 } from 'lucide-react';
import api from '../lib/api';
import { useToast } from '../components/ToastContext';

export default function SettingsPage() {
  const { showToast } = useToast();
  const [form, setForm] = useState({
    tps_name: 'TPS 3R JEMBARMANAH',
    tps_tagline: 'Bersih Desa, Sehat Lingkungan',
    tps_address: 'Kp. Jembarmanah, Kec. Cikancung, Kab. Bandung',
    default_waste_name: 'Limbah Sampah Domestik',
    default_officer: 'Tim TPS 3R Jembarmanah',
    unit_price: '300000',
  });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    api.get('/settings').then((res) => {
      if (res.data?.data) {
        setForm((prev) => ({ ...prev, ...res.data.data }));
      }
    });
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    try {
      await api.put('/settings', {
        ...form,
        unit_price: Number(form.unit_price),
      });
      setSaved(true);
      showToast('Pengaturan TPS 3R berhasil disimpan!', 'success');
    } catch {
      showToast('Gagal menyimpan pengaturan.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <Settings className="w-5 h-5 text-[#0e4287]" />
        <h2 className="text-base sm:text-lg font-extrabold text-slate-800">Pengaturan TPS 3R</h2>
      </div>

      {saved && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold px-4 py-3 rounded-xl flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>Pengaturan berhasil disimpan ke database.</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-xs space-y-3.5">
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Nama Lembaga</label>
          <input
            type="text"
            value={form.tps_name}
            onChange={(e) => setForm({ ...form, tps_name: e.target.value })}
            className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Slogan</label>
          <input
            type="text"
            value={form.tps_tagline}
            onChange={(e) => setForm({ ...form, tps_tagline: e.target.value })}
            className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Alamat</label>
          <input
            type="text"
            value={form.tps_address}
            onChange={(e) => setForm({ ...form, tps_address: e.target.value })}
            className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Nama Limbah Default</label>
          <input
            type="text"
            value={form.default_waste_name}
            onChange={(e) => setForm({ ...form, default_waste_name: e.target.value })}
            className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Petugas Default</label>
          <input
            type="text"
            value={form.default_officer}
            onChange={(e) => setForm({ ...form, default_officer: e.target.value })}
            className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Harga Satuan per Cator (Rp)</label>
          <input
            type="number"
            min={1000}
            value={form.unit_price}
            onChange={(e) => setForm({ ...form, unit_price: e.target.value })}
            className="w-full px-3.5 py-2 text-sm font-bold border border-slate-200 rounded-xl"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="btn-interactive w-full flex items-center justify-center gap-2 bg-[#0e4287] hover:bg-[#0b356e] text-white text-sm font-bold py-2.5 rounded-xl cursor-pointer"
        >
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          {saving ? 'Menyimpan...' : 'Simpan Pengaturan'}
        </button>
      </form>
    </div>
  );
}

