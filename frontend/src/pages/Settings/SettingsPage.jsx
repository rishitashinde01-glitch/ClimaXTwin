import React from 'react';
import MainLayout from '../../layouts/MainLayout';
import { useAuthContext } from '../../context/AuthContext';

const SettingsPage = () => {
  const { user } = useAuthContext();

  return (
    <MainLayout>
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-cyan-400 tracking-wider uppercase text-glow-cyan mb-1 flex items-center gap-3">
          <span>⚙️</span> System Config & Preferences
        </h1>
        <p className="text-slate-400 text-sm font-mono tracking-wide">
          Account identity, node parameters, and digital twin system settings
        </p>
      </div>

      <div className="glass-panel border border-emerald-500/30 rounded-2xl p-6 max-w-xl space-y-6 shadow-[0_0_30px_rgba(6,182,212,0.1)]">
        <div className="flex items-center gap-4 p-4 rounded-xl bg-slate-950/60 border border-cyan-500/30">
          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-cyan-500/20 to-emerald-500/20 border border-emerald-400/40 flex items-center justify-center text-2xl">
            👤
          </div>
          <div>
            <div className="text-emerald-400 text-xs font-mono font-bold uppercase tracking-widest">
              Active Operator
            </div>
            <div className="text-slate-200 font-semibold text-lg">{user?.email || 'N/A'}</div>
            <div className="text-slate-400 font-mono text-xs mt-0.5">ID: {user?.id || 'N/A'}</div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="p-4 rounded-xl bg-slate-950/50 border border-cyan-500/20">
            <div className="text-xs font-mono text-slate-400 uppercase">3D Engine</div>
            <div className="text-cyan-400 font-bold text-sm mt-1 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
              Three.js R160 (60 FPS)
            </div>
          </div>
          <div className="p-4 rounded-xl bg-slate-950/50 border border-cyan-500/20">
            <div className="text-xs font-mono text-slate-400 uppercase">ISRO Satellite Orbit</div>
            <div className="text-emerald-400 font-bold text-sm mt-1">
              Active (EO-Twin Track)
            </div>
          </div>
        </div>

        <hr className="border-slate-800" />

        <div className="p-4 rounded-xl bg-slate-950/40 border border-slate-800 text-slate-400 text-xs space-y-2 font-mono">
          <div className="flex items-center justify-between text-slate-300 font-semibold">
            <span>📡 REAL-TIME TELEMETRY PROTOCOL</span>
            <span className="text-emerald-400">HTTP REST / MQTT</span>
          </div>
          <p>
            Additional settings (notification thresholds, MQTT broker credentials, location management)
            are synchronized with the FastAPI backend service.
          </p>
        </div>
      </div>
    </MainLayout>
  );
};

export default SettingsPage;
