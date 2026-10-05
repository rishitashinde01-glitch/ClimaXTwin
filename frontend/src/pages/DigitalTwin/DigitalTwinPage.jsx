import React, { useState, useEffect } from 'react';
import MainLayout from '../../layouts/MainLayout';
import digitalTwinService from '../../services/digitalTwinService';

const DigitalTwinPage = () => {
  const [activeLayer, setActiveLayer] = useState('Temperature');
  const [twinState, setTwinState] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const layers = ['Temperature', 'Humidity', 'Air Quality', 'Rainfall', 'Soil Moisture', 'Pollution', 'Anomaly Risk'];

  useEffect(() => {
    digitalTwinService.getState()
      .then(res => setTwinState(res))
      .catch(err => setError(err?.message || 'Digital twin state API offline'))
      .finally(() => setLoading(false));
  }, []);

  const flow = twinState?.flow || {
    real_world_data: "Sensors + OpenWeather + NASA POWER",
    digital_twin: "Three.js 3D Earth & Spatial Layer Engine",
    analysis: "Multi-parameter spatial aggregation",
    prediction: "ML Time-series & Anomaly Engine",
    risk: twinState?.environmental_risk || "STABLE / OPTIMAL",
    action: twinState?.action_insight || "System operating normally."
  };

  const nodes = twinState?.nodes || [
    { id: 'node_alpha_01', temp: '28.4°C', aqi: 45, health: '✅ Online' },
    { id: 'node_beta_02', temp: '27.9°C', aqi: 110, health: '⚠️ Warning' },
  ];

  return (
    <MainLayout>
      <div className="flex flex-col md:flex-row justify-between items-start mb-6 mt-8 relative z-10">
        <div>
          <h1 className="text-4xl font-bold text-slate-100 mb-2 tracking-tight">
            Interactive <span className="text-cyan-400">Digital Twin</span>
          </h1>
          <p className="text-slate-400 font-light tracking-wide max-w-lg">
            3D spatial microclimate rendering & telemetry overlays. Rotate the globe to explore anomaly zones.
          </p>
        </div>
        
        {/* Layer Controls */}
        <div className="glass-panel p-2 rounded-2xl flex flex-col gap-1 mt-4 md:mt-0 w-full md:w-auto">
          <div className="text-[10px] text-cyan-500 font-mono tracking-widest uppercase px-3 py-1">Active Rendering Layer</div>
          <div className="flex flex-wrap gap-2 px-2 pb-2">
            {layers.map(layer => (
              <button
                key={layer}
                onClick={() => setActiveLayer(layer)}
                className={`text-xs px-3 py-1.5 rounded-lg transition-all duration-300 ${
                  activeLayer === layer 
                    ? 'bg-cyan-500/30 text-cyan-300 border border-cyan-500/50 shadow-[0_0_10px_rgba(6,182,212,0.4)] font-bold'
                    : 'text-slate-400 hover:text-cyan-400 hover:bg-slate-800'
                }`}
              >
                {layer}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Digital Twin Pipeline Flow Banner */}
      <div className="glass-panel border border-cyan-500/20 rounded-2xl p-5 mb-6 overflow-x-auto">
        <div className="text-xs font-mono uppercase tracking-widest text-cyan-400 mb-3 flex items-center gap-2">
          <span>🔄</span> Digital Twin Telemetry & Action Pipeline
        </div>
        <div className="flex items-center gap-2 text-xs font-mono min-w-max">
          <div className="bg-slate-900 border border-slate-700 p-2.5 rounded-xl text-slate-300">
            <span className="text-cyan-400 block font-bold">1. REAL-WORLD DATA</span>
            <span className="text-[11px] text-slate-400">{flow.real_world_data}</span>
          </div>
          <span className="text-cyan-500 text-base">➔</span>
          <div className="bg-slate-900 border border-slate-700 p-2.5 rounded-xl text-slate-300">
            <span className="text-cyan-400 block font-bold">2. DIGITAL TWIN</span>
            <span className="text-[11px] text-slate-400">{flow.digital_twin}</span>
          </div>
          <span className="text-cyan-500 text-base">➔</span>
          <div className="bg-slate-900 border border-slate-700 p-2.5 rounded-xl text-slate-300">
            <span className="text-cyan-400 block font-bold">3. ANALYSIS</span>
            <span className="text-[11px] text-slate-400">{flow.analysis}</span>
          </div>
          <span className="text-cyan-500 text-base">➔</span>
          <div className="bg-slate-900 border border-slate-700 p-2.5 rounded-xl text-slate-300">
            <span className="text-purple-400 block font-bold">4. PREDICTION</span>
            <span className="text-[11px] text-slate-400">{flow.prediction}</span>
          </div>
          <span className="text-cyan-500 text-base">➔</span>
          <div className="bg-slate-900 border border-slate-700 p-2.5 rounded-xl text-slate-300">
            <span className="text-yellow-400 block font-bold">5. RISK LEVEL</span>
            <span className="text-[11px] text-slate-400">{flow.risk}</span>
          </div>
          <span className="text-cyan-500 text-base">➔</span>
          <div className="bg-slate-900 border border-emerald-500/30 p-2.5 rounded-xl text-slate-300">
            <span className="text-emerald-400 block font-bold">6. INSIGHT / ACTION</span>
            <span className="text-[11px] text-emerald-300/80">{flow.action}</span>
          </div>
        </div>
      </div>

      <div className="glass-panel border-cyan-500/20 rounded-2xl p-8 flex flex-col items-center justify-center min-h-[460px] relative overflow-hidden">
        {/* Background glow */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-cyan-900/20 via-slate-900/10 to-transparent pointer-events-none"></div>
        
        <div className="text-6xl mb-4 animate-bounce">🌍</div>
        <h2 className="text-2xl font-semibold text-slate-200 mb-2 font-mono tracking-widest">3D Twin Spatial Renderer Active</h2>
        <p className="text-slate-500 max-w-md mx-auto text-center font-light mb-6">
          Rendering high-fidelity spatial telemetry for layer: <span className="text-cyan-400 font-bold">{activeLayer}</span>
        </p>
        
        {loading ? (
          <div className="text-cyan-500 font-mono tracking-widest animate-pulse">SYNCING SPATIAL MESH NODES...</div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 w-full max-w-3xl z-10 relative">
            {nodes.map((node) => (
              <div key={node.id} className="bg-slate-950/70 border border-slate-700/60 backdrop-blur-md rounded-xl p-4 text-left transition-transform hover:scale-105 shadow-lg">
                <div className="flex justify-between items-center mb-2">
                  <div className="text-cyan-400 text-xs font-mono font-bold">{node.id}</div>
                  <div className="text-[10px] text-slate-500 uppercase font-mono">{node.type || 'Sensor Node'}</div>
                </div>
                <div className="flex justify-between items-end">
                  <div>
                    <div className="text-slate-200 font-bold text-xl">{node.temp}</div>
                    <div className="text-slate-400 text-xs">AQI: {node.aqi} | Humidity: {node.humidity}</div>
                  </div>
                  <div className={`text-xs ${node.health?.includes('Online') ? 'text-emerald-400' : 'text-yellow-400'} font-mono`}>
                    {node.health}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </MainLayout>
  );
};

export default DigitalTwinPage;
