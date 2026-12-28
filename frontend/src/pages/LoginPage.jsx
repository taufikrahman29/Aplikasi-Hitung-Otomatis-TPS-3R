import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, Phone, LogIn, ShieldCheck } from 'lucide-react';
import LogoMark from '../components/LogoMark';
import api from '../lib/api';

export default function LoginPage() {
  const navigate = useNavigate();
  const [login, setLogin] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { data } = await api.post('/login', { login, password });
      localStorage.setItem('tps3r_token', data.token);
      localStorage.setItem('tps3r_user', JSON.stringify(data.user));
      navigate('/');
    } catch (err) {
      setError(
        err.response?.data?.message || 'Gagal masuk. Periksa nomor handphone dan kata sandi Anda.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0b356e] via-[#0e4287] to-[#15803d] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl overflow-hidden">
        <div className="bg-[#0b356e] text-white px-6 py-7 text-center">
          <div className="flex justify-center mb-3">
            <LogoMark className="w-16 h-16" />
          </div>
          <h1 className="text-xl font-extrabold tracking-wide">TPS 3R JEMBARMANAH</h1>
          <p className="text-xs text-blue-100 mt-1 italic">Bersih Desa, Sehat Lingkungan</p>
          <p className="text-[11px] text-blue-200/80 mt-0.5">
            Kp. Jembarmanah, Kec. Cikancung, Kab. Bandung
          </p>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="flex items-center gap-2 text-slate-700 mb-1">
            <ShieldCheck className="w-5 h-5 text-emerald-600" />
            <h2 className="text-base font-bold">Masuk Dashboard Admin</h2>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-xs font-medium px-3.5 py-2.5 rounded-xl">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              Nomor Handphone
            </label>
            <div className="relative">
              <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="tel"
                inputMode="numeric"
                required
                value={login}
                onChange={(e) => setLogin(e.target.value)}
                placeholder="Masukkan nomor handphone"
                className="w-full pl-10 pr-4 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">Kata Sandi</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-4 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn-interactive w-full flex items-center justify-center gap-2 bg-[#0e4287] hover:bg-[#0b356e] disabled:opacity-60 text-white font-bold text-sm py-3 rounded-xl shadow-md cursor-pointer"
          >
            <LogIn className="w-4 h-4" />
            {loading ? 'Memproses...' : 'Masuk Sistem'}
          </button>
        </form>
      </div>
    </div>
  );
}
