import React, { useState, useEffect } from 'react';
import MainLayout from '../../layouts/MainLayout';
import { useAuthContext } from '../../context/AuthContext';
import { DEFAULT_THRESHOLDS, getCustomThresholds, saveCustomThresholds } from '../../utils/alertEngine';

export const SettingsPage = () => {
  const { user } = useAuthContext();
  const [thresholds, setThresholds] = useState(DEFAULT_THRESHOLDS);
  const [savedSuccess, setSavedSuccess] = useState(false);

  useEffect(() => {
    setThresholds(getCustomThresholds());
  }, []);

  const handleChange = (key, field, val) => {
    setThresholds(prev => ({
      ...prev,
      [key]: {
        ...prev[key],
        [field]: parseFloat(val) || 0
      }
    }));
  };

  const handleSave = (e) => {
    e.preventDefault();
    saveCustomThresholds(thresholds);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  const handleReset = () => {
    setThresholds(DEFAULT_THRESHOLDS);
    saveCustomThresholds(DEFAULT_THRESHOLDS);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  return (
    <MainLayout>
      <div className="mb-8 mt-6">
        <h1 className="text-3xl font-extrabold text-cyan-400 tracking-wider uppercase text-glow-cyan mb-1 flex items-center gap-3">
          <span>⚙️</span> System Config &amp; Alert Thresholds
        </h1>
        <p className="text-slate-400 text-sm font-mono tracking-wide">
          Operator credentials, 3D digital-twin settings, and configurable environmental sensor safety thresholds
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 max-w-5xl">
        {/* Left Column: Operator Identity & System Engine */}
        <div className="space-y-6">
          <div className="glass-panel border border-emerald-500/30 rounded-2xl p-6 space-y-6 shadow-[0_0_30px_rgba(6,182,212,0.1)]">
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
                Environmental alerts and notifications use the 4-tier color standard:
                <span className="text-red-400 font-bold ml-1">🔴 ALERT</span>,
                <span className="text-sky-400 font-bold ml-1">🔵 MODERATE</span>,
                <span className="text-emerald-400 font-bold ml-1">🟢 ALL GOOD</span>, and
                <span className="text-slate-400 font-bold ml-1">⚪ NO DATA</span>.
              </p>
            </div>
          </div>
        </div>

        {/* Right Column: Configurable Sensor Thresholds */}
        <div className="glass-panel border border-cyan-500/30 rounded-2xl p-6 shadow-[0_0_30px_rgba(6,182,212,0.1)] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-4">
              <div className="flex items-center gap-2">
                <span className="text-lg">🎯</span>
                <h2 className="text-base font-bold text-slate-100 font-mono tracking-wider uppercase">
                  Configurable Sensor Thresholds
                </h2>
              </div>
              <span className="text-[10px] font-mono text-cyan-400 bg-cyan-950 px-2 py-0.5 rounded border border-cyan-800">
                Live Dynamic Sync
              </span>
            </div>

            <form onSubmit={handleSave} className="space-y-4 text-xs font-mono">
              {/* 1. Ambient Temperature */}
              <div className="p-3 rounded-xl bg-slate-950/50 border border-slate-800 space-y-2">
                <div className="text-slate-200 font-bold flex items-center justify-between">
                  <span>🌡️ Ambient Temperature (°C)</span>
                  <span className="text-cyan-400">Default: 18°C – 28°C (Safe)</span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="text-[10px] text-slate-400 block uppercase">Safe Min (°C)</label>
                    <input
                      type="number"
                      step="0.5"
                      value={thresholds.ambient_temperature?.safeMin ?? 18}
                      onChange={(e) => handleChange('ambient_temperature', 'safeMin', e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2 py-1 text-slate-100 focus:border-cyan-400 outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-400 block uppercase">Safe Max (°C)</label>
                    <input
                      type="number"
                      step="0.5"
                      value={thresholds.ambient_temperature?.safeMax ?? 28}
                      onChange={(e) => handleChange('ambient_temperature', 'safeMax', e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2 py-1 text-slate-100 focus:border-cyan-400 outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-rose-400 block uppercase">Alert High (°C)</label>
                    <input
                      type="number"
                      step="0.5"
                      value={thresholds.ambient_temperature?.modHigh ?? 35}
                      onChange={(e) => handleChange('ambient_temperature', 'modHigh', e.target.value)}
                      className="w-full bg-slate-900 border border-rose-500/40 rounded-lg px-2 py-1 text-rose-300 focus:border-rose-400 outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* 2. Relative Humidity */}
              <div className="p-3 rounded-xl bg-slate-950/50 border border-slate-800 space-y-2">
                <div className="text-slate-200 font-bold flex items-center justify-between">
                  <span>💧 Relative Humidity (%)</span>
                  <span className="text-sky-400">Default: 40% – 70% (Safe)</span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[10px] text-slate-400 block uppercase">Safe Min (%)</label>
                    <input
                      type="number"
                      step="1"
                      value={thresholds.relative_humidity?.safeMin ?? 40}
                      onChange={(e) => handleChange('relative_humidity', 'safeMin', e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2 py-1 text-slate-100 focus:border-cyan-400 outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-400 block uppercase">Safe Max (%)</label>
                    <input
                      type="number"
                      step="1"
                      value={thresholds.relative_humidity?.safeMax ?? 70}
                      onChange={(e) => handleChange('relative_humidity', 'safeMax', e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2 py-1 text-slate-100 focus:border-cyan-400 outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* 3. Soil Moisture */}
              <div className="p-3 rounded-xl bg-slate-950/50 border border-slate-800 space-y-2">
                <div className="text-slate-200 font-bold flex items-center justify-between">
                  <span>🌱 Soil Moisture (%)</span>
                  <span className="text-emerald-400">Alert: &lt;25% (Drought)</span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[10px] text-rose-400 block uppercase">Drought Alert Limit (%)</label>
                    <input
                      type="number"
                      step="1"
                      value={thresholds.soil_moisture?.modLow ?? 25}
                      onChange={(e) => handleChange('soil_moisture', 'modLow', e.target.value)}
                      className="w-full bg-slate-900 border border-rose-500/40 rounded-lg px-2 py-1 text-rose-300 focus:border-rose-400 outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-emerald-400 block uppercase">Optimal Safe Min (%)</label>
                    <input
                      type="number"
                      step="1"
                      value={thresholds.soil_moisture?.safeMin ?? 40}
                      onChange={(e) => handleChange('soil_moisture', 'safeMin', e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2 py-1 text-slate-100 focus:border-cyan-400 outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-between pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={handleReset}
                  className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-slate-200 border border-slate-700 transition"
                >
                  Reset Defaults
                </button>

                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-500 hover:from-cyan-400 hover:to-emerald-400 text-slate-950 font-bold shadow-md transition"
                >
                  Save Configuration
                </button>
              </div>

              {savedSuccess && (
                <div className="text-[11px] text-emerald-400 font-bold text-center animate-fadeIn">
                  ✓ Threshold configuration successfully saved &amp; synchronized!
                </div>
              )}
            </form>
          </div>
        </div>
      </div>
    </MainLayout>
  );
};

export default SettingsPage;
