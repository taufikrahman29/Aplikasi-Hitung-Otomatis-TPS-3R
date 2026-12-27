import React from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Home,
  FileText,
  BarChart3,
  Settings,
  Info,
  LogOut,
  PlusCircle,
} from 'lucide-react';
import LogoMark from './LogoMark';
import api from '../lib/api';

const navItems = [
  { to: '/', label: 'Beranda', icon: Home },
  { to: '/riwayat', label: 'Riwayat', icon: FileText },
  { to: '/laporan', label: 'Laporan', icon: BarChart3 },
  { to: '/pengaturan', label: 'Pengaturan', icon: Settings },
  { to: '/tentang', label: 'Tentang', icon: Info },
];

export default function Layout() {
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    try {
      await api.post('/logout');
    } catch {
      // Ignore network errors on logout
    } finally {
      localStorage.removeItem('tps3r_token');
      localStorage.removeItem('tps3r_user');
      navigate('/login');
    }
  };

  return (
    <div className="min-h-screen bg-[#e8eff7] flex justify-center">
      <div className="w-full max-w-2xl min-h-screen bg-[#f4f7fb] shadow-xl flex flex-col relative">
        {/* Top Navy Header */}
        <header className="bg-gradient-to-r from-[#0b356e] via-[#0e4287] to-[#1352a2] text-white px-4 py-3.5 sticky top-0 z-30 shadow-md">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <LogoMark className="w-10 h-10 shrink-0" />
              <div className="min-w-0">
                <h1 className="text-sm sm:text-base font-extrabold tracking-wide truncate">
                  TPS 3R JEMBARMANAH
                </h1>
                <p className="text-[11px] sm:text-xs text-blue-100/90 italic truncate">
                  Bersih Desa, Sehat Lingkungan
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {location.pathname !== '/input' && (
                <button
                  type="button"
                  onClick={() => navigate('/input')}
                  className="inline-flex items-center gap-1.5 bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold px-3 py-2 rounded-xl shadow transition cursor-pointer"
                >
                  <PlusCircle className="w-4 h-4" />
                  <span className="hidden sm:inline">Input Surat Jalan</span>
                  <span className="sm:hidden">Input</span>
                </button>
              )}
              <button
                type="button"
                onClick={handleLogout}
                title="Keluar"
                className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 px-4 pt-4 pb-24 overflow-x-hidden">
          <Outlet />
        </main>

        {/* Bottom Navigation */}
        <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-2xl bg-white border-t border-slate-200 px-2 py-1.5 z-30 shadow-[0_-4px_20px_rgba(15,23,42,0.06)]">
          <div className="grid grid-cols-5 gap-1">
            {navItems.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/'}
                className={({ isActive }) =>
                  `flex flex-col items-center justify-center py-1.5 rounded-xl text-[11px] font-semibold transition ${
                    isActive
                      ? 'text-[#0e4287] bg-blue-50'
                      : 'text-slate-500 hover:text-slate-700 hover:bg-slate-50'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon className={`w-5 h-5 mb-0.5 ${isActive ? 'stroke-[2.4]' : 'stroke-[1.8]'}`} />
                    <span>{label}</span>
                  </>
                )}
              </NavLink>
            ))}
          </div>
        </nav>
      </div>
    </div>
  );
}
