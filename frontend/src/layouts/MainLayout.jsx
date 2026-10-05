/**
 * MainLayout.jsx — ClimaXTwin
 * Master layout featuring the 3D Space + Earth + ISRO Satellite backdrop,
 * green-blue glassmorphism overlay, responsive navbar, and eco performance mode control.
 */

import React, { useState } from 'react';
import Navbar from './Navbar';
import Space3DBackground from '../components/3d/Space3DBackground';

const MainLayout = ({ children, hideEarth = false }) => {
  const [isPerformanceMode, setIsPerformanceMode] = useState(false);

  return (
    <div className="min-h-screen text-slate-100 relative overflow-x-hidden bg-transparent">
      {/* 3D Space + Earth + ISRO Satellite + Planets + Astronaut Background */}
      {!hideEarth && (
        <Space3DBackground isPerformanceMode={isPerformanceMode} />
      )}

      {/* Main UI Overlay */}
      <div className="relative z-10 flex flex-col min-h-screen pointer-events-none">
        <div className="pointer-events-auto relative">
          <Navbar />
          {/* Performance Mode Toggle */}
          <div className="absolute top-4 sm:top-5 right-4 sm:right-6 flex items-center gap-2 bg-slate-950/80 border border-emerald-500/35 px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-full backdrop-blur-md shadow-[0_0_15px_rgba(16,185,129,0.2)]">
            <span className="text-[9px] sm:text-[10px] text-emerald-400 font-mono font-bold tracking-widest uppercase">
              ⚡ ECO 3D
            </span>
            <button
              onClick={() => setIsPerformanceMode(!isPerformanceMode)}
              className={`w-8 sm:w-9 h-3.5 sm:h-4 rounded-full p-0.5 transition-colors ${
                isPerformanceMode ? 'bg-emerald-500' : 'bg-slate-800 border border-cyan-500/40'
              }`}
              title="Toggle Eco/High Performance 3D"
            >
              <div
                className={`w-2.5 sm:w-3 h-2.5 sm:h-3 rounded-full transition-transform ${
                  isPerformanceMode ? 'translate-x-4 sm:translate-x-5 bg-slate-950' : 'translate-x-0 bg-cyan-400'
                }`}
              />
            </button>
          </div>
        </div>

        <main className="flex-1 w-full max-w-7xl mx-auto px-3 sm:px-6 py-4 sm:py-8 pointer-events-auto">
          {children}
        </main>
      </div>
    </div>
  );
};

export default MainLayout;
