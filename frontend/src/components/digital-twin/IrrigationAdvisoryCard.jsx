/**
 * IrrigationAdvisoryCard.jsx — ClimaXTwin
 * Transparent Precision Agronomic Irrigation Recommendation Engine Card.
 * Displays calculated deficit, required water depth (mm) & volume (Liters),
 * stage-specific crop thresholds, and hardware safety interlocks.
 */

import React from 'react';

export const IrrigationAdvisoryCard = ({
  advisory = null,
  selectedPlot = null,
  isSimulationMode = true,
}) => {
  if (!advisory) {
    return (
      <div className="glass-panel border border-slate-800 rounded-2xl p-6 text-center text-slate-500 font-mono text-xs">
        SELECT AN AGRICULTURAL PLOT TO VIEW ADVISORY
      </div>
    );
  }

  const { status_color = 'Green', status_label, status_reason, thresholds, recommendation, hardware_safety } = advisory;

  const statusBg = {
    Green: 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300',
    Amber: 'bg-yellow-500/15 border-yellow-500/40 text-yellow-300',
    Red: 'bg-red-500/15 border-red-500/40 text-red-300',
    Grey: 'bg-slate-500/15 border-slate-500/40 text-slate-300',
  }[status_color] || 'bg-slate-500/15 border-slate-500/40 text-slate-300';

  const badgeColor = {
    Green: 'bg-emerald-500',
    Amber: 'bg-yellow-500',
    Red: 'bg-red-500',
    Grey: 'bg-slate-500',
  }[status_color] || 'bg-slate-500';

  return (
    <div className="glass-panel border border-cyan-500/20 rounded-2xl p-6 shadow-xl backdrop-blur-xl bg-slate-950/80">
      {/* Card Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-5 pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xl">🌱</span>
            <h3 className="text-base font-bold text-slate-100 font-mono tracking-wide">
              {selectedPlot?.plot_code || 'PLOT-A'}: {advisory.crop} ({advisory.growth_stage} Stage)
            </h3>
          </div>
          <p className="text-xs text-slate-400 mt-0.5 font-mono">
            Variety: <span className="text-slate-300">{advisory.variety}</span> | Area: <span className="text-slate-300">{selectedPlot?.area_hectares || 2.5} ha</span> | Soil: <span className="text-slate-300">{selectedPlot?.soil_type || 'Clay Loam'}</span>
          </p>
        </div>

        {/* Status Badge */}
        <div className={`px-3 py-1.5 rounded-xl border text-xs font-mono font-bold flex items-center gap-2 ${statusBg}`}>
          <span className={`w-2.5 h-2.5 rounded-full ${badgeColor} animate-pulse`} />
          <span>{status_label}</span>
        </div>
      </div>

      {/* Advisory Status Detail */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-3.5 mb-5 text-xs text-slate-300 font-mono leading-relaxed">
        <span className="text-cyan-400 font-bold block mb-1">DIAGNOSTIC OBSERVATION:</span>
        {status_reason}
      </div>

      {/* Primary Recommendation Metric Display */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-5">
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3.5">
          <span className="text-[10px] text-slate-400 font-mono uppercase block">Target Moisture Band</span>
          <div className="text-xl font-bold font-mono text-cyan-400 mt-1">
            {thresholds?.min_moisture}% – {thresholds?.max_moisture}%
          </div>
          <span className="text-[10px] text-slate-500 font-mono">Optimum: {thresholds?.opt_moisture}%</span>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3.5">
          <span className="text-[10px] text-slate-400 font-mono uppercase block">Recommended Depth</span>
          <div className="text-xl font-bold font-mono text-emerald-400 mt-1">
            {recommendation?.water_depth_mm > 0 ? `${recommendation.water_depth_mm} mm` : '0.0 mm'}
          </div>
          <span className="text-[10px] text-slate-500 font-mono">
            {recommendation?.volume_liters > 0 ? `~${recommendation.volume_liters.toLocaleString()} L` : 'Adequate moisture'}
          </span>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3.5">
          <span className="text-[10px] text-slate-400 font-mono uppercase block">Estimated Runtime</span>
          <div className="text-xl font-bold font-mono text-yellow-400 mt-1">
            {recommendation?.estimated_runtime_minutes > 0 ? `${recommendation.estimated_runtime_minutes} min` : '0 min'}
          </div>
          <span className="text-[10px] text-slate-500 font-mono">Drip line rate @ 3.2 mm/hr</span>
        </div>
      </div>

      {/* Recommendation Details Text */}
      <div className="bg-gradient-to-r from-emerald-500/10 to-cyan-500/10 border border-emerald-500/30 rounded-xl p-4 mb-4">
        <div className="flex items-center gap-2 text-emerald-300 font-mono font-bold text-xs mb-1.5 uppercase">
          <span>💧</span> {recommendation?.headline}
        </div>
        <p className="text-xs text-slate-300 font-mono leading-relaxed">
          {recommendation?.details}
        </p>
        <div className="text-[10px] text-slate-400 font-mono mt-2 pt-2 border-t border-slate-800/80">
          {recommendation?.assumptions}
        </div>
      </div>

      {/* Hardware Safety Interlock Notice */}
      <div className="bg-slate-950 border border-red-500/30 rounded-xl p-3 flex items-start gap-3 text-xs font-mono">
        <span className="text-red-400 text-base">🛡️</span>
        <div>
          <span className="text-red-300 font-bold block mb-0.5">HARDWARE SAFETY INTERLOCK:</span>
          <span className="text-slate-400 text-[11px] leading-relaxed">
            {hardware_safety?.message || 'Simulation mode operates in a virtual sandbox. Physical pumps and valves remain electrically isolated.'}
          </span>
        </div>
      </div>
    </div>
  );
};

export default IrrigationAdvisoryCard;
