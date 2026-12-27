import React from 'react';
import { NavLink, useLocation, useNavigate, useOutlet } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Home,
  FileText,
  BarChart3,
  Settings,
  Info,
  LogOut,
  ArrowLeft,
  Bell,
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
  const outlet = useOutlet();
  const isHome = location.pathname === '/';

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
    <div className="min-h-screen bg-[#dce6f2] flex justify-center">
      <div className="w-full max-w-[460px] min-h-screen bg-[#f3f6fb] shadow-2xl flex flex-col relative">
        {/* Top Navy Header */}
        <header className="bg-gradient-to-r from-[#0a3166] via-[#0d3e80] to-[#114b99] text-white px-4 py-3 sticky top-0 z-30 shadow-md">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              {!isHome && (
                <button
                  type="button"
                  onClick={() => navigate(-1)}
                  className="btn-interactive p-1.5 rounded-lg hover:bg-white/15 cursor-pointer shrink-0"
                  aria-label="Kembali"
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>
              )}
              <LogoMark className="w-9 h-9 shrink-0" spin />
              <div className="min-w-0">
                <h1 className="text-[15px] font-extrabold tracking-wide leading-tight truncate">
                  {location.pathname === '/laporan' ? 'Detail Laporan Bulanan' : 'TPS 3R JEMBARMANAH'}
                </h1>
                <p className="text-[11px] text-blue-100/90 italic leading-tight truncate">
                  Bersih Desa, Sehat Lingkungan
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => navigate('/riwayat')}
                className="btn-interactive relative p-2 rounded-xl hover:bg-white/15 cursor-pointer"
                title="Riwayat Terbaru"
              >
                <Bell className="w-4 h-4" />
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-red-500 ring-2 ring-[#0d3e80]" />
              </button>
              <button
                type="button"
                onClick={handleLogout}
                title="Keluar"
                className="btn-interactive p-2 rounded-xl hover:bg-white/15 text-white cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        </header>

        {/* Main Content with smooth page transitions */}
        <main className="flex-1 px-3.5 pt-3.5 pb-28 overflow-x-hidden">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            >
              {outlet}
            </motion.div>
          </AnimatePresence>
        </main>

        {/* Decorative Green Eco Wave above Bottom Nav */}
        <div className="fixed bottom-[58px] left-1/2 -translate-x-1/2 w-full max-w-[460px] pointer-events-none z-20 overflow-hidden">
          <svg viewBox="0 0 460 28" className="w-full h-6 block" preserveAspectRatio="none">
            <path
              d="M0,28 L0,16 Q75,2 155,14 T310,12 T460,15 L460,28 Z"
              fill="#dcfce7"
              fillOpacity="0.9"
            />
            <path
              d="M0,28 L0,20 Q110,10 230,20 T460,18 L460,28 Z"
              fill="#22c55e"
              fillOpacity="0.22"
            />
          </svg>
        </div>

        {/* Bottom Navigation */}
        <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[460px] bg-white border-t border-slate-200 px-1.5 py-1.5 z-30 shadow-[0_-4px_20px_rgba(15,23,42,0.08)]">
          <div className="grid grid-cols-5 gap-1">
            {navItems.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/'}
                className={({ isActive }) =>
                  `relative flex flex-col items-center justify-center py-1 rounded-xl text-[11px] font-semibold transition-colors ${
                    isActive
                      ? 'text-[#0d3e80]'
                      : 'text-slate-500 hover:text-slate-700'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <motion.div
                      whileTap={{ scale: 0.9 }}
                      transition={{ duration: 0.12 }}
                      className="flex flex-col items-center"
                    >
                      <Icon className={`w-5 h-5 mb-0.5 ${isActive ? 'stroke-[2.4]' : 'stroke-[1.8]'}`} />
                      <span>{label}</span>
                    </motion.div>
                    {isActive && (
                      <motion.span
                        layoutId="bottom-nav-pill"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        className="w-6 h-0.5 rounded-full bg-[#0d3e80] mt-0.5"
                      />
                    )}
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
