/**
 * DigitalTwinPage.jsx — ClimaXTwin (Climate X Twin)
 * Interactive 3D Microclimate Digital Twin & Historical Environmental Soil Intelligence Hub.
 * Integrates:
 * - 3D Environmental Field Canvas, Simulation vs Real Sensor Modes,
 *   Dynamic Hydrological Flow & Rain FX, Transparent Irrigation Advisory, Satellite Layer.
 * - Historical Soil & Climate Telemetry, Recharts, ISRIC SoilGrids, Safe CSV/PDF Ingestion & CSV Export.
 */

import React, { useState, useEffect } from 'react';
import MainLayout from '../../layouts/MainLayout';
import agricultureService from '../../services/agricultureService';
import sensorService from '../../services/sensorService';
import Farm3DScene from '../../components/digital-twin/Farm3DScene';
import SimulationPanel from '../../components/digital-twin/SimulationPanel';
import IrrigationAdvisoryCard from '../../components/digital-twin/IrrigationAdvisoryCard';
import SatelliteLayerPanel from '../../components/digital-twin/SatelliteLayerPanel';
import SoilCropHistorySection from '../../components/digital-twin/SoilCropHistorySection';

export const DigitalTwinPage = () => {
  // Plots & Selection State
  const [plots, setPlots] = useState([]);
  const [selectedPlot, setSelectedPlot] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Operational Mode: 'simulation' | 'live'
  const [mode, setMode] = useState('simulation');

  // Simulation State
  const [simulationState, setSimulationState] = useState({
    cropName: 'Wheat',
    growthStage: 'Vegetative',
    temperature: 26.0,
    humidity: 58.0,
    soilMoisture: 42.0,
    lightLux: 42000,
    rainfallDetected: false,
    rainfallAmount: 0.0,
    irrigationActive: false,
  });

  // Dynamic Advisory State (evaluated in real-time)
  const [simulatedAdvisory, setSimulatedAdvisory] = useState(null);

  // Live Hardware Telemetry State
  const [liveData, setLiveData] = useState({});
  const [liveStatus, setLiveStatus] = useState({});

  // Satellite Layer State
  const [isSatelliteLayerVisible, setIsSatelliteLayerVisible] = useState(false);

  // Load Initial Farm Topology & Plots
  useEffect(() => {
    agricultureService
      .getPlots()
      .then((data) => {
        setPlots(data);
        if (data?.length > 0) {
          const initial = data[0];
          setSelectedPlot(initial);
          setSimulationState((prev) => ({
            ...prev,
            cropName: initial.crop_name,
            growthStage: initial.current_stage,
            soilMoisture: initial.telemetry?.soil_moisture ?? 42.0,
          }));
        }
      })
      .catch((err) => setError(err?.response?.data?.detail || err?.userFriendlyMessage || err?.message || 'Failed to load agricultural farm topology.'))
      .finally(() => setLoading(false));
  }, []);

  // Poll Live Telemetry if in Live Mode
  useEffect(() => {
    if (mode !== 'live') return;

    const pollLive = () => {
      Promise.all([
        sensorService.getLatest().catch(() => ({})),
        sensorService.getStatus().catch(() => ({})),
      ]).then(([latest, status]) => {
        setLiveStatus(status);
        // Find first active hardware device or fallback
        const devKey = Object.keys(latest)[0];
        if (devKey && latest[devKey]) {
          setLiveData(latest[devKey]);
        }
      });
    };

    pollLive();
    const timer = setInterval(pollLive, 5000);
    return () => clearInterval(timer);
  }, [mode]);

  // Recalculate Advisory whenever Simulation or Selection Changes
  useEffect(() => {
    if (!selectedPlot) return;

    if (mode === 'simulation') {
      agricultureService
        .simulateAdvisory({
          crop_name: simulationState.cropName || selectedPlot.crop_name,
          growth_stage: simulationState.growthStage || selectedPlot.current_stage,
          soil_moisture: simulationState.soilMoisture,
          temperature: simulationState.temperature,
          humidity: simulationState.humidity,
          light_lux: simulationState.lightLux,
          rainfall_detected: simulationState.rainfallDetected,
          rainfall_amount_mm: simulationState.rainfallAmount,
          irrigation_state: simulationState.irrigationActive,
          area_hectares: selectedPlot.area_hectares || 2.5,
        })
        .then((advisory) => setSimulatedAdvisory(advisory))
        .catch(() => {});
    } else {
      // In Live mode, evaluate using live readings
      const liveMoist = liveData?.soil_moisture_percent ?? liveData?.soil_moisture ?? 40.0;
      const liveTemp = liveData?.bme280_temperature ?? liveData?.temperature ?? 26.0;
      const liveHum = liveData?.bme280_humidity ?? liveData?.humidity ?? 60.0;
      const liveRain = liveData?.yl83_rain_detected ?? false;

      agricultureService
        .simulateAdvisory({
          crop_name: selectedPlot.crop_name,
          growth_stage: selectedPlot.current_stage,
          soil_moisture: liveMoist,
          temperature: liveTemp,
          humidity: liveHum,
          light_lux: liveData?.bh1750_illuminance || 35000,
          rainfall_detected: liveRain,
          rainfall_amount_mm: liveRain ? 6.0 : 0.0,
          area_hectares: selectedPlot.area_hectares || 2.5,
        })
        .then((advisory) => setSimulatedAdvisory(advisory))
        .catch(() => {});
    }
  }, [simulationState, selectedPlot, mode, liveData]);

  // Handle Plot Selection
  const handleSelectPlot = (plot) => {
    setSelectedPlot(plot);
    setSimulationState((prev) => ({
      ...prev,
      cropName: plot.crop_name,
      growthStage: plot.current_stage,
      soilMoisture: plot.telemetry?.soil_moisture ?? prev.soilMoisture,
    }));
  };

  return (
    <MainLayout>
      {/* Page Title & Status Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-6 mt-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 font-mono font-bold tracking-widest uppercase">
              CLIMAXTWIN PRECISION CLIMATE-TWIN
            </span>
            <span className="text-xs text-slate-500 font-mono">• 3D Microclimate & Soil Intelligence</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-100 tracking-tight">
            Interactive <span className="text-cyan-400">3D Climate Digital Twin</span>
          </h1>
          <p className="text-slate-400 font-light text-xs sm:text-sm mt-1 max-w-2xl leading-relaxed">
            Multi-sector 3D spatial field mesh, phenological vegetation & soil moisture modeling, transparent hydrological advisories, and verifiable climate intelligence.
          </p>
        </div>

        {/* Quick Sector Selector Strip */}
        <div className="flex items-center gap-1.5 mt-4 md:mt-0 overflow-x-auto w-full md:w-auto p-1 bg-slate-900/80 border border-slate-800 rounded-2xl">
          {plots.map((p) => {
            const isSel = selectedPlot?.plot_code === p.plot_code;
            return (
              <button
                key={p.plot_code}
                onClick={() => handleSelectPlot(p)}
                className={`text-xs px-3 py-1.5 rounded-xl font-mono transition-all whitespace-nowrap flex items-center gap-1.5 ${
                  isSel
                    ? 'bg-gradient-to-r from-cyan-500/30 to-emerald-500/30 text-cyan-200 border border-cyan-400 font-bold shadow-[0_0_12px_rgba(6,182,212,0.3)]'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                }`}
              >
                <span className="w-2 h-2 rounded-full bg-emerald-400" />
                <span>{p.plot_code}</span>
                <span className="text-[10px] text-slate-500">({p.crop_name})</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 3D Precision Farm Scene */}
      <div className="mb-6">
        <Farm3DScene
          plots={plots}
          selectedPlot={selectedPlot}
          onSelectPlot={handleSelectPlot}
          simulationState={simulationState}
          isSimulationMode={mode === 'simulation'}
          liveReadings={liveData}
        />
      </div>

      {/* Dual-Mode Simulation & Hardware Controller */}
      <SimulationPanel
        mode={mode}
        onModeChange={(m) => setMode(m)}
        simulationState={simulationState}
        onSimulationChange={(st) => setSimulationState(st)}
        liveData={liveData}
        liveStatus={liveStatus}
        selectedPlot={selectedPlot}
      />

      {/* Transparent Irrigation Advisory & Crop Demand Card */}
      <div className="mb-6">
        <IrrigationAdvisoryCard
          advisory={simulatedAdvisory || selectedPlot?.advisory}
          selectedPlot={selectedPlot}
          isSimulationMode={mode === 'simulation'}
        />
      </div>

      {/* Satellite / Remote-Sensing Observation Layer */}
      <SatelliteLayerPanel
        isVisible={isSatelliteLayerVisible}
        onToggle={() => setIsSatelliteLayerVisible((prev) => !prev)}
      />

      {/* Soil, Crop & Environmental History Intelligence Section */}
      <SoilCropHistorySection selectedPlotCode={selectedPlot?.plot_code || 'ALL'} />
    </MainLayout>
  );
};

export default DigitalTwinPage;
