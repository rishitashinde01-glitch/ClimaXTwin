/**
 * MainLayout.jsx — ClimaXTwin Command Center
 * Features exact 4-layer background structure:
 * - z-index 0: /assets/space/climaxtwin-dashboard-reference.png (Full-screen Space Image)
 * - z-index 1: Dark Transparent Overlay (rgba(2, 6, 23, 0.45))
 * - z-index 2: Dashboard Content & Telemetry Cards
 * - z-index 3: Navigation Header & Controls
 * All background and overlay layers use pointer-events: none.
 */

import React, { useState } from 'react';
import Navbar from './Navbar';

const MainLayout = ({ children, hideEarth = false }) => {
  const [isPerformanceMode, setIsPerformanceMode] = useState(false);

  return (
    <div className="min-h-screen text-slate-100 relative overflow-x-hidden bg-[#020617]">
      {/* z-index 0 = space image layer */}
      {!hideEarth && (
        <div
          className="fixed inset-0 pointer-events-none bg-cover bg-center bg-no-repeat"
          style={{
            zIndex: 0,
            backgroundImage: `url('/assets/space/climaxtwin-dashboard-reference.png')`
          }}
        />
      )}

      {/* z-index 1 = dark transparent overlay */}
      {!hideEarth && (
        <div
          className="fixed inset-0 pointer-events-none"
          style={{
            zIndex: 1,
            backgroundColor: 'rgba(2, 6, 23, 0.45)',
            backdropFilter: 'blur(2px)',
            WebkitBackdropFilter: 'blur(2px)'
          }}
        />
      )}

      {/* Main App Stack */}
      <div className="flex flex-col min-h-screen relative">
        {/* z-index 3 = navigation/header and interactive controls */}
        <header className="relative pointer-events-auto" style={{ zIndex: 3 }}>
          <Navbar />
          {/* Performance Mode Toggle */}
          <div className="absolute top-4 sm:top-5 right-4 sm:right-6 flex items-center gap-2 bg-slate-950/85 border border-emerald-500/35 px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-full backdrop-blur-md shadow-[0_0_15px_rgba(16,185,129,0.2)]">
            <span className="text-[9px] sm:text-[10px] text-emerald-400 font-mono font-bold tracking-widest uppercase">
              ⚡ ECO 3D
            </span>
            <button
              onClick={() => setIsPerformanceMode(!isPerformanceMode)}
              className={`w-8 sm:w-9 h-3.5 sm:h-4 rounded-full p-0.5 transition-colors ${
                isPerformanceMode ? 'bg-emerald-500' : 'bg-slate-800 border border-cyan-500/40'
              }`}
              title="Toggle Eco/High Performance Mode"
            >
              <div
                className={`w-2.5 sm:w-3 h-2.5 sm:h-3 rounded-full transition-transform ${
                  isPerformanceMode ? 'translate-x-4 sm:translate-x-5 bg-slate-950' : 'translate-x-0 bg-cyan-400'
                }`}
              />
            </button>
          </div>
        </header>

        {/* z-index 2 = existing dashboard content */}
        <main className="flex-1 w-full max-w-7xl mx-auto px-3 sm:px-6 py-4 sm:py-8 relative pointer-events-auto" style={{ zIndex: 2 }}>
          {children}
        </main>
      </div>
    </div>
  );
};

export default MainLayout;
