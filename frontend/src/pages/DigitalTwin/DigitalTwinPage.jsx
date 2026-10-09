import React, { useState, useEffect } from 'react';
import MainLayout from '../../layouts/MainLayout';
import digitalTwinService from '../../services/digitalTwinService';
import FarmDigitalTwin from '../../components/digital-twin/FarmDigitalTwin';

const DigitalTwinPage = () => {
  const [activeLayer, setActiveLayer] = useState('Temperature');
  const [twinState, setTwinState] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedNode, setSelectedNode] = useState(null);

  const layers = ['Temperature', 'Humidity', 'Air Quality', 'Rainfall', 'Soil Moisture', 'Pollution', 'Anomaly Risk'];

  useEffect(() => {
    digitalTwinService.getState()
      .then(res => {
        setTwinState(res);
        if (res?.nodes?.length) {
          setSelectedNode(res.nodes[0]);
        }
      })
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
    { id: 'node_alpha_01', temp: '28.4°C', humidity: '55%', soil_moisture: '35%', aqi: 45, health: '✅ Online' },
    { id: 'node_beta_02', temp: '27.9°C', humidity: '58%', soil_moisture: '42%', aqi: 110, health: '⚠️ Warning' },
    { id: 'node_gamma_03', temp: '29.1°C', humidity: '50%', soil_moisture: '28%', aqi: 38, health: '✅ Online' }
  ];

  return (
    <MainLayout>
      <div className="flex flex-col md:flex-row justify-between items-start mb-6 mt-8 relative z-10">
        <div>
          <h1 className="text-4xl font-bold text-slate-100 mb-2 tracking-tight">
            Interactive <span className="text-cyan-400">Digital Twin</span>
          </h1>
          <p className="text-slate-400 font-light tracking-wide max-w-lg">
            3D spatial microclimate rendering & telemetry overlays. Rotate and interact with the field mesh to inspect live sensor nodes.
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
          <div className="bg-slate-900/80 border border-slate-700 p-2.5 rounded-xl text-slate-300">
            <span className="text-cyan-400 block font-bold">1. REAL-WORLD DATA</span>
            <span className="text-[11px] text-slate-400">{flow.real_world_data}</span>
          </div>
          <span className="text-cyan-500 text-base">➔</span>
          <div className="bg-slate-900/80 border border-slate-700 p-2.5 rounded-xl text-slate-300">
            <span className="text-cyan-400 block font-bold">2. DIGITAL TWIN</span>
            <span className="text-[11px] text-slate-400">{flow.digital_twin}</span>
          </div>
          <span className="text-cyan-500 text-base">➔</span>
          <div className="bg-slate-900/80 border border-slate-700 p-2.5 rounded-xl text-slate-300">
            <span className="text-cyan-400 block font-bold">3. ANALYSIS</span>
            <span className="text-[11px] text-slate-400">{flow.analysis}</span>
          </div>
          <span className="text-cyan-500 text-base">➔</span>
          <div className="bg-slate-900/80 border border-slate-700 p-2.5 rounded-xl text-slate-300">
            <span className="text-purple-400 block font-bold">4. PREDICTION</span>
            <span className="text-[11px] text-slate-400">{flow.prediction}</span>
          </div>
          <span className="text-cyan-500 text-base">➔</span>
          <div className="bg-slate-900/80 border border-slate-700 p-2.5 rounded-xl text-slate-300">
            <span className="text-yellow-400 block font-bold">5. RISK LEVEL</span>
            <span className="text-[11px] text-slate-400">{flow.risk}</span>
          </div>
          <span className="text-cyan-500 text-base">➔</span>
          <div className="bg-slate-900/80 border border-emerald-500/30 p-2.5 rounded-xl text-slate-300">
            <span className="text-emerald-400 block font-bold">6. INSIGHT / ACTION</span>
            <span className="text-[11px] text-emerald-300/80">{flow.action}</span>
          </div>
        </div>
      </div>

      {/* 3D Precision Digital Twin Canvas */}
      <div className="mb-6">
        <FarmDigitalTwin
          nodes={nodes}
          selectedNode={selectedNode}
          onSelectNode={(node) => setSelectedNode(node)}
          activeLayer={activeLayer}
        />
      </div>

      {/* Selected Sensor Telemetry Info Panel & Grid */}
      <div className="glass-panel border-cyan-500/20 rounded-2xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
          <div>
            <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-pulse"></span>
              Field Sensor Mesh Nodes
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">Click any node below or directly on the 3D model to view live telemetry.</p>
          </div>
          {selectedNode && (
            <div className="bg-cyan-500/10 border border-cyan-500/40 rounded-xl px-4 py-2 flex items-center gap-4 text-xs font-mono">
              <span className="text-cyan-300 font-bold">Selected: {selectedNode.id}</span>
              <span className="text-slate-400">Temp: {selectedNode.temp}</span>
              <span className="text-slate-400">AQI: {selectedNode.aqi}</span>
              <span className={`px-2 py-0.5 rounded text-[10px] ${selectedNode.health?.includes('Online') ? 'bg-emerald-500/20 text-emerald-300' : 'bg-yellow-500/20 text-yellow-300'}`}>
                {selectedNode.health}
              </span>
            </div>
          )}
        </div>

        {loading ? (
          <div className="text-cyan-500 font-mono tracking-widest animate-pulse text-center py-6">SYNCING SPATIAL MESH NODES...</div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {nodes.map((node) => {
              const isSelected = selectedNode?.id === node.id;
              return (
                <div
                  key={node.id}
                  onClick={() => setSelectedNode(node)}
                  className={`cursor-pointer bg-slate-950/70 border backdrop-blur-md rounded-xl p-4 transition-all duration-300 ${
                    isSelected
                      ? 'border-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.3)] bg-slate-900/90 scale-[1.02]'
                      : 'border-slate-800 hover:border-slate-700 hover:bg-slate-900/50'
                  }`}
                >
                  <div className="flex justify-between items-center mb-2">
                    <div className="text-cyan-400 text-xs font-mono font-bold">{node.id}</div>
                    <div className="text-[10px] text-slate-500 uppercase font-mono">{node.type || 'Sensor Node'}</div>
                  </div>
                  <div className="flex justify-between items-end">
                    <div>
                      <div className="text-slate-200 font-bold text-xl">{node.temp}</div>
                      <div className="text-slate-400 text-xs mt-1">AQI: {node.aqi} {node.humidity && `| Hum: ${node.humidity}`}</div>
                    </div>
                    <div className={`text-xs ${node.health?.includes('Online') ? 'text-emerald-400' : 'text-yellow-400'} font-mono font-bold`}>
                      {node.health}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </MainLayout>
  );
};

export default DigitalTwinPage;
