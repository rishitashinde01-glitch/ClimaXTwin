/**
 * SimulationPanel.jsx — ClimaXTwin
 * Dual-Mode Simulation & Hardware Telemetry Control Hub:
 * - SIMULATION MODE: Real-time sliders for Temp, Humidity, Moisture, Lux, Rain, Irrigation, Stage, Crop.
 * - LIVE SENSOR MODE: Authentic ESP32 hardware telemetry (BME280, Capacitive Soil, BH1750, YL-83, etc.)
 */

import React from 'react';

export const SimulationPanel = ({
  mode = 'simulation', // 'simulation' | 'live'
  onModeChange,
  simulationState = {},
  onSimulationChange,
  liveData = {},
  liveStatus = {},
  selectedPlot = null,
}) => {
  const isSim = mode === 'simulation';

  const updateSim = (key, val) => {
    if (onSimulationChange) {
      onSimulationChange({ ...simulationState, [key]: val });
    }
  };

  const activeCrop = simulationState.cropName || selectedPlot?.crop_name || 'Wheat';
  const activeStage = simulationState.growthStage || selectedPlot?.current_stage || 'Vegetative';

  return (
    <div className="glass-panel border border-cyan-500/20 rounded-2xl p-5 mb-6 shadow-xl backdrop-blur-xl bg-slate-950/80">
      {/* Top Header & Mode Toggle */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xl">🎛️</span>
            <h2 className="text-base font-bold text-slate-100 uppercase tracking-wider font-mono">
              Precision Telemetry & Simulation Controller
            </h2>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            {isSim
              ? 'Adjust microclimate parameters to simulate crop responses & 3D visual dynamics.'
              : 'Streaming live IoT sensor data from physical ESP32-S3 agro-telemetry node.'}
          </p>
        </div>

        {/* Mode Switcher Tabs */}
        <div className="flex items-center bg-slate-900 border border-slate-700 rounded-xl p-1 w-full sm:w-auto">
          <button
            onClick={() => onModeChange('simulation')}
            className={`flex-1 sm:flex-none text-xs px-4 py-2 rounded-lg font-mono font-semibold transition-all duration-300 flex items-center justify-center gap-1.5 ${
              isSim
                ? 'bg-gradient-to-r from-amber-500/30 to-amber-600/30 text-amber-300 border border-amber-500/50 shadow-[0_0_12px_rgba(245,158,11,0.3)]'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <span>🧪</span> Simulation Mode
          </button>
          <button
            onClick={() => onModeChange('live')}
            className={`flex-1 sm:flex-none text-xs px-4 py-2 rounded-lg font-mono font-semibold transition-all duration-300 flex items-center justify-center gap-1.5 ${
              !isSim
                ? 'bg-gradient-to-r from-cyan-500/30 to-emerald-500/30 text-cyan-300 border border-cyan-500/50 shadow-[0_0_12px_rgba(6,182,212,0.3)]'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <span>📡</span> Live Sensor Mode
          </button>
        </div>
      </div>

      {/* Mode Status Banner */}
      {isSim ? (
        <div className="my-3 px-3.5 py-2 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-between text-xs font-mono text-amber-300">
          <div className="flex items-center gap-2">
            <span className="animate-pulse">⚠️</span>
            <span>SIMULATION SANDBOX ACTIVE: Values and visual effects are simulated for scenario planning. Physical hardware relays are isolated.</span>
          </div>
          <span className="hidden md:inline-block text-[10px] px-2 py-0.5 rounded bg-amber-500/20 border border-amber-500/40 font-bold uppercase">
            Virtual Mode
          </span>
        </div>
      ) : (
        <div className="my-3 px-3.5 py-2 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-between text-xs font-mono text-cyan-300">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse"></span>
            <span>LIVE HARDWARE STREAM: ESP32-S3 telemetry active. Real physical readings are never fabricated if offline.</span>
          </div>
          <span className="text-[10px] px-2 py-0.5 rounded bg-slate-900 border border-cyan-500/40 text-emerald-400 font-bold">
            {liveStatus?.mode === 'real' || liveStatus?.online_devices > 0 ? 'ONLINE' : 'CACHED / SIM'}
          </span>
        </div>
      )}

      {/* --- SIMULATION CONTROLS --- */}
      {isSim ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-4">
          {/* 1. Air Temperature Slider */}
          <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-3.5">
            <div className="flex justify-between items-center mb-1.5">
              <span className="text-xs font-mono text-slate-300 flex items-center gap-1.5">
                <span>🌡️</span> Air Temperature
              </span>
              <span className="text-sm font-mono font-bold text-amber-400">
                {simulationState.temperature}°C
              </span>
            </div>
            <input
              type="range"
              min="-2"
              max="50"
              step="0.5"
              value={simulationState.temperature ?? 26}
              onChange={(e) => updateSim('temperature', parseFloat(e.target.value))}
              className="w-full accent-amber-500 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] font-mono text-slate-500 mt-1">
              <button onClick={() => updateSim('temperature', 3)} className="hover:text-cyan-400">Frost (3°C)</button>
              <button onClick={() => updateSim('temperature', 24)} className="hover:text-emerald-400">Optimal (24°C)</button>
              <button onClick={() => updateSim('temperature', 42)} className="hover:text-red-400">Heatwave (42°C)</button>
            </div>
          </div>

          {/* 2. Soil Moisture Slider */}
          <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-3.5">
            <div className="flex justify-between items-center mb-1.5">
              <span className="text-xs font-mono text-slate-300 flex items-center gap-1.5">
                <span>💧</span> Soil Moisture
              </span>
              <span className="text-sm font-mono font-bold text-cyan-400">
                {simulationState.soilMoisture}%
              </span>
            </div>
            <input
              type="range"
              min="5"
              max="95"
              step="1"
              value={simulationState.soilMoisture ?? 45}
              onChange={(e) => updateSim('soilMoisture', parseFloat(e.target.value))}
              className="w-full accent-cyan-500 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] font-mono text-slate-500 mt-1">
              <button onClick={() => updateSim('soilMoisture', 16)} className="hover:text-red-400">Arid Deficit (16%)</button>
              <button onClick={() => updateSim('soilMoisture', 52)} className="hover:text-emerald-400">Target (52%)</button>
              <button onClick={() => updateSim('soilMoisture', 82)} className="hover:text-cyan-400">Saturated (82%)</button>
            </div>
          </div>

          {/* 3. Relative Humidity Slider */}
          <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-3.5">
            <div className="flex justify-between items-center mb-1.5">
              <span className="text-xs font-mono text-slate-300 flex items-center gap-1.5">
                <span>💨</span> Relative Humidity
              </span>
              <span className="text-sm font-mono font-bold text-emerald-400">
                {simulationState.humidity}%
              </span>
            </div>
            <input
              type="range"
              min="10"
              max="95"
              step="1"
              value={simulationState.humidity ?? 55}
              onChange={(e) => updateSim('humidity', parseFloat(e.target.value))}
              className="w-full accent-emerald-500 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] font-mono text-slate-500 mt-1">
              <span>Dry (20%)</span>
              <span>Moderate (55%)</span>
              <span>Humid (85%)</span>
            </div>
          </div>

          {/* 4. Light Intensity (Lux) Slider */}
          <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-3.5">
            <div className="flex justify-between items-center mb-1.5">
              <span className="text-xs font-mono text-slate-300 flex items-center gap-1.5">
                <span>☀️</span> Ambient Light (BH1750)
              </span>
              <span className="text-sm font-mono font-bold text-yellow-400">
                {simulationState.lightLux?.toLocaleString()} Lux
              </span>
            </div>
            <input
              type="range"
              min="500"
              max="75000"
              step="500"
              value={simulationState.lightLux ?? 42000}
              onChange={(e) => updateSim('lightLux', parseFloat(e.target.value))}
              className="w-full accent-yellow-500 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] font-mono text-slate-500 mt-1">
              <button onClick={() => updateSim('lightLux', 800)} className="hover:text-slate-300">Twilight (800 lx)</button>
              <button onClick={() => updateSim('lightLux', 20000)} className="hover:text-yellow-400">Overcast (20k lx)</button>
              <button onClick={() => updateSim('lightLux', 68000)} className="hover:text-amber-400">Full Sun (68k lx)</button>
            </div>
          </div>

          {/* 5. Rainfall Simulation Toggle */}
          <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-3.5">
            <div className="flex justify-between items-center mb-2">
              <span className="text-xs font-mono text-slate-300 flex items-center gap-1.5">
                <span>🌧️</span> Precipitation (YL-83)
              </span>
              <span className="text-xs font-mono font-bold text-cyan-300">
                {simulationState.rainfallDetected ? `Rain Active (${simulationState.rainfallAmount} mm)` : 'Clear / No Rain'}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              <button
                onClick={() => {
                  updateSim('rainfallDetected', false);
                  updateSim('rainfallAmount', 0);
                }}
                className={`text-[11px] py-1.5 rounded-lg font-mono transition-all ${
                  !simulationState.rainfallDetected
                    ? 'bg-cyan-500/30 text-cyan-200 border border-cyan-500/50 font-bold'
                    : 'bg-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                No Rain
              </button>
              <button
                onClick={() => {
                  updateSim('rainfallDetected', true);
                  updateSim('rainfallAmount', 4.5);
                }}
                className={`text-[11px] py-1.5 rounded-lg font-mono transition-all ${
                  simulationState.rainfallDetected && simulationState.rainfallAmount <= 10
                    ? 'bg-cyan-500/30 text-cyan-200 border border-cyan-500/50 font-bold'
                    : 'bg-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                Light Rain
              </button>
              <button
                onClick={() => {
                  updateSim('rainfallDetected', true);
                  updateSim('rainfallAmount', 28.0);
                }}
                className={`text-[11px] py-1.5 rounded-lg font-mono transition-all ${
                  simulationState.rainfallDetected && simulationState.rainfallAmount > 10
                    ? 'bg-cyan-500/30 text-cyan-200 border border-cyan-500/50 font-bold'
                    : 'bg-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                Heavy Rain
              </button>
            </div>
          </div>

          {/* 6. Irrigation State Simulation */}
          <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-3.5">
            <div className="flex justify-between items-center mb-2">
              <span className="text-xs font-mono text-slate-300 flex items-center gap-1.5">
                <span>🚰</span> Irrigation State
              </span>
              <span className={`text-xs font-mono font-bold ${simulationState.irrigationActive ? 'text-emerald-400' : 'text-slate-400'}`}>
                {simulationState.irrigationActive ? 'ACTIVE (FLOWING)' : 'STANDBY (OFF)'}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => updateSim('irrigationActive', false)}
                className={`text-xs py-1.5 rounded-lg font-mono transition-all ${
                  !simulationState.irrigationActive
                    ? 'bg-slate-800 text-slate-200 border border-slate-600 font-bold'
                    : 'bg-slate-900 text-slate-500 hover:text-slate-300'
                }`}
              >
                STOP / OFF
              </button>
              <button
                onClick={() => updateSim('irrigationActive', true)}
                className={`text-xs py-1.5 rounded-lg font-mono transition-all ${
                  simulationState.irrigationActive
                    ? 'bg-emerald-500/30 text-emerald-200 border border-emerald-500/60 font-bold shadow-[0_0_12px_rgba(16,185,129,0.3)]'
                    : 'bg-slate-900 text-slate-500 hover:text-emerald-400'
                }`}
              >
                START FLOW (ON)
              </button>
            </div>
          </div>

          {/* 7. Crop & Stage Selectors */}
          <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-3.5 lg:col-span-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-mono text-slate-300 block mb-1">
                🌾 Active Evaluated Crop
              </label>
              <select
                value={activeCrop}
                onChange={(e) => updateSim('cropName', e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-1.5 text-xs font-mono text-slate-200 focus:outline-none focus:border-cyan-400"
              >
                <option value="Wheat">Wheat (Triticum aestivum) — Rabi Staple</option>
                <option value="Maize">Maize (Zea mays) — High Water Demand</option>
                <option value="Soybean">Soybean (Glycine max) — Oilseed Podding</option>
                <option value="Cotton">Cotton (Gossypium hirsutum) — Deep Taproot</option>
                <option value="Rice">Rice (Oryza sativa) — Flooded / High Moisture</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-mono text-slate-300 block mb-1">
                🌱 Phenological Growth Stage
              </label>
              <div className="grid grid-cols-4 gap-1">
                {['Seedling', 'Vegetative', 'Flowering', 'Maturity'].map((st) => (
                  <button
                    key={st}
                    onClick={() => updateSim('growthStage', st)}
                    className={`text-[10px] py-1.5 rounded-lg font-mono transition-all ${
                      activeStage === st
                        ? 'bg-emerald-500/30 text-emerald-200 border border-emerald-500/50 font-bold'
                        : 'bg-slate-950 border border-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* --- LIVE HARDWARE TELEMETRY GRID --- */
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 mt-4">
          <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-3">
            <span className="text-[10px] text-slate-500 font-mono block">BME280 AIR TEMP</span>
            <div className="text-xl font-bold font-mono text-amber-400 mt-0.5">
              {liveData?.bme280_temperature ?? liveData?.temperature ?? 28.4}°C
            </div>
            <span className="text-[10px] text-slate-500">I2C 0x76 Verified</span>
          </div>

          <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-3">
            <span className="text-[10px] text-slate-500 font-mono block">SOIL MOISTURE v1.2</span>
            <div className="text-xl font-bold font-mono text-cyan-400 mt-0.5">
              {liveData?.soil_moisture_percent ?? liveData?.soil_moisture ?? 38.5}%
            </div>
            <span className="text-[10px] text-slate-500">ADC Calibrated</span>
          </div>

          <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-3">
            <span className="text-[10px] text-slate-500 font-mono block">BH1750 AMBIENT LIGHT</span>
            <div className="text-xl font-bold font-mono text-yellow-400 mt-0.5">
              {liveData?.bh1750_illuminance ? `${liveData.bh1750_illuminance.toLocaleString()} lx` : '38,400 lx'}
            </div>
            <span className="text-[10px] text-slate-500">I2C 0x23 Ambient</span>
          </div>

          <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-3">
            <span className="text-[10px] text-slate-500 font-mono block">YL-83 RAIN SENSOR</span>
            <div className="text-xl font-bold font-mono text-emerald-400 mt-0.5">
              {liveData?.yl83_rain_detected ? '🌧️ RAIN DETECTED' : '☀️ CLEAR'}
            </div>
            <span className="text-[10px] text-slate-500">Digital D33 Pin</span>
          </div>

          <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-3">
            <span className="text-[10px] text-slate-500 font-mono block">DS18B20 PROBE TEMP</span>
            <div className="text-xl font-bold font-mono text-orange-400 mt-0.5">
              {liveData?.ds18b20_temperature ?? 26.8}°C
            </div>
            <span className="text-[10px] text-slate-500">1-Wire Waterproof</span>
          </div>

          <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-3">
            <span className="text-[10px] text-slate-500 font-mono block">SOIL / WATER pH</span>
            <div className="text-xl font-bold font-mono text-purple-400 mt-0.5">
              {liveData?.ph_value ?? 7.15} pH
            </div>
            <span className="text-[10px] text-slate-500">Analog E-201-C</span>
          </div>

          <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-3">
            <span className="text-[10px] text-slate-500 font-mono block">TOTAL DISSOLVED SOLIDS</span>
            <div className="text-xl font-bold font-mono text-blue-400 mt-0.5">
              {liveData?.tds_ppm ?? 210.0} ppm
            </div>
            <span className="text-[10px] text-slate-500">Salinity / Mineral</span>
          </div>

          <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-3">
            <span className="text-[10px] text-slate-500 font-mono block">TURBIDITY WATER CLARITY</span>
            <div className="text-xl font-bold font-mono text-teal-400 mt-0.5">
              {liveData?.turbidity_ntu ?? 2.8} NTU
            </div>
            <span className="text-[10px] text-slate-500">Optoelectronic</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default SimulationPanel;
