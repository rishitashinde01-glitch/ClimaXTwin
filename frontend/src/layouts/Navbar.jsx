/**
 * Navbar.jsx — ClimaXTwin
 * Responsive Glassmorphism Navigation System:
 *   - Desktop (>= 1024px): Full horizontal navigation bar.
 *   - Mobile (< 1024px): Compact mobile header + vertical side drawer menu with backdrop overlay.
 * Includes all 10 menu options and Capacitor hardware back-button listener.
 */

import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuthContext } from '../context/AuthContext';
import authService from '../services/authService';
import ServerStatusBadge from '../components/common/ServerStatusBadge';

const navLinks = [
  { path: '/dashboard', label: 'Command Center', icon: '▦' },
  { path: '/climate', label: 'Telemetry', icon: '◉' },
  { path: '/isro', label: 'ISRO Earth Obs', icon: '🛰' },
  { path: '/predictions', label: 'Predictions', icon: '📈' },
  { path: '/digital-twin', label: 'Digital Twin', icon: '◈' },
  { path: '/hardware', label: 'Hardware', icon: '⚙' },
  { path: '/alerts', label: 'Alerts', icon: '⚠' },
  { path: '/chatbot', label: 'AI Orb', icon: '✨' },
  { path: '/verification', label: 'Audit', icon: '◌' },
  { path: '/settings', label: 'Config', icon: '⚙' },
];

const Navbar = () => {
  const { user, logout } = useAuthContext();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const handleLogout = async () => {
    setIsDrawerOpen(false);
    try {
      if (logout) {
        await logout();
      } else {
        await authService.logout();
      }
    } finally {
      window.location.href = '/login';
    }
  };

  // Close drawer on route change
  useEffect(() => {
    setIsDrawerOpen(false);
  }, [pathname]);

  // Hook Android back button to close side drawer first if open
  useEffect(() => {
    window.CLIMAXTWIN_CLOSE_DRAWER = () => {
      if (isDrawerOpen) {
        setIsDrawerOpen(false);
        return true; // Drawer was open and closed
      }
      return false;
    };
    return () => {
      window.CLIMAXTWIN_CLOSE_DRAWER = null;
    };
  }, [isDrawerOpen]);

  return (
    <>
      <nav className="glass-panel mx-2 sm:mx-4 mt-2 sm:mt-4 rounded-2xl px-4 sm:px-6 py-3 flex items-center justify-between sticky top-2 sm:top-4 z-40 border border-emerald-500/20 bg-slate-950/70 backdrop-blur-xl shadow-[0_4px_24px_rgba(6,182,212,0.12)]">
        {/* Mobile Hamburger & Logo Header */}
        <div className="flex items-center gap-3">
          {user && (
            <button
              onClick={() => setIsDrawerOpen(true)}
              className="lg:hidden p-2 rounded-xl bg-slate-900/80 border border-cyan-500/30 text-cyan-400 hover:text-cyan-300 hover:bg-cyan-500/20 transition-all focus:outline-none shadow-[0_0_10px_rgba(6,182,212,0.2)]"
              aria-label="Open Mobile Menu"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          )}

          {/* Branding with ISRO Tag */}
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-br from-cyan-500/20 to-emerald-500/20 border border-cyan-400/40 flex items-center justify-center text-lg sm:text-xl shadow-[0_0_12px_rgba(6,182,212,0.3)] group-hover:scale-105 transition-transform">
              🌍
            </div>
            <div>
              <div className="text-cyan-400 font-extrabold text-sm sm:text-lg tracking-widest uppercase text-glow-cyan flex items-center gap-2">
                ClimaXTwin
                <span className="hidden sm:inline-block text-[9px] px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/40 text-emerald-400 font-mono tracking-normal">
                  ISRO EO-TWIN
                </span>
              </div>
              <p className="text-[8px] sm:text-[9px] text-slate-400 font-mono tracking-wider -mt-0.5">
                CLIMATE OBSERVATION & 3D DIGITAL TWIN
              </p>
            </div>
          </Link>

          <ServerStatusBadge />
        </div>


        {/* Desktop Horizontal Navigation (>= 1024px) */}
        {user && (
          <div className="hidden lg:flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {navLinks.map((link) => {
              const isActive = pathname === link.path;
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`text-xs px-3 py-2 rounded-xl transition-all duration-300 font-medium tracking-wide whitespace-nowrap ${
                    isActive
                      ? 'bg-gradient-to-r from-cyan-500/20 to-emerald-500/20 text-cyan-300 border border-cyan-400/50 shadow-[0_0_15px_rgba(6,182,212,0.25)] font-bold'
                      : 'text-slate-300 hover:text-cyan-300 hover:bg-emerald-500/10 hover:border hover:border-emerald-500/30'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}

            <div className="w-px h-6 bg-slate-800 mx-1.5"></div>

            <button
              onClick={handleLogout}
              className="text-xs px-3.5 py-2 rounded-xl text-red-400 hover:bg-red-500/20 hover:text-red-300 border border-red-500/30 hover:border-red-500/60 transition-all duration-300 font-mono tracking-wider uppercase"
            >
              Disconnect
            </button>
          </div>
        )}
      </nav>

      {/* Mobile Drawer Backdrop Overlay */}
      {isDrawerOpen && (
        <div
          onClick={() => setIsDrawerOpen(false)}
          className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md transition-opacity animate-fadeIn lg:hidden"
        />
      )}

      {/* Mobile Vertical Side Drawer Menu */}
      <div
        className={`fixed top-0 left-0 bottom-0 z-50 w-72 max-w-[85vw] bg-slate-950/95 border-r border-cyan-500/30 p-6 flex flex-col justify-between backdrop-blur-2xl shadow-[0_0_50px_rgba(6,182,212,0.3)] transform transition-transform duration-300 ease-in-out lg:hidden ${
          isDrawerOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Drawer Header */}
        <div>
          <div className="flex items-center justify-between pb-5 border-b border-cyan-500/20 mb-6">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-cyan-500/20 border border-cyan-400/40 flex items-center justify-center text-xl shadow-[0_0_12px_rgba(6,182,212,0.4)]">
                🌍
              </div>
              <div>
                <div className="text-cyan-400 font-bold text-base tracking-widest uppercase text-glow-cyan">
                  ClimaXTwin
                </div>
                <div className="text-[9px] text-emerald-400 font-mono">ISRO EO-TWIN PLATFORM</div>
              </div>
            </div>
            <button
              onClick={() => setIsDrawerOpen(false)}
              className="p-2 rounded-xl bg-slate-900 border border-slate-700 text-slate-400 hover:text-cyan-300 hover:bg-slate-800 transition-colors"
              aria-label="Close Menu"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* 10 Navigation Items */}
          <div className="space-y-1.5 overflow-y-auto max-h-[calc(100vh-220px)] pr-1 no-scrollbar">
            {navLinks.map((link) => {
              const isActive = pathname === link.path;
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  onClick={() => setIsDrawerOpen(false)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all text-sm font-medium tracking-wide ${
                    isActive
                      ? 'bg-gradient-to-r from-cyan-500/20 to-emerald-500/20 text-cyan-300 border border-cyan-400/50 shadow-[0_0_15px_rgba(6,182,212,0.25)] font-bold'
                      : 'text-slate-300 hover:text-cyan-300 hover:bg-slate-900/60 hover:border hover:border-slate-800'
                  }`}
                >
                  <span className="text-cyan-400 text-base font-mono">{link.icon}</span>
                  <span>{link.label}</span>
                </Link>
              );
            })}
          </div>
        </div>

        {/* Drawer Footer (Disconnect / Logout) */}
        <div className="pt-4 border-t border-slate-800">
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-3 px-4 py-3 rounded-xl text-red-400 bg-red-500/10 hover:bg-red-500/20 hover:text-red-300 border border-red-500/30 hover:border-red-500/60 transition-all text-sm font-mono tracking-wider uppercase"
          >
            <span className="text-base font-mono">⎋</span>
            <span>Disconnect / Logout</span>
          </button>
        </div>
      </div>
    </>
  );
};

export default Navbar;
