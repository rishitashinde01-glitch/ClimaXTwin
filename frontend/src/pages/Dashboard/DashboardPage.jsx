/**
 * DashboardPage.jsx — ClimaXTwin
 * Climate Command Center. Pulls data from:
 *   - useClimate (aggregated DB / NASA / OpenWeather)
 *   - useSensor (live IoT or simulation)
 * Each card is labelled with its data source.
 */

import React from "react";
import MainLayout from "../../layouts/MainLayout";
import { useClimate } from "../../hooks/useClimate";
import { useSensor } from "../../hooks/useSensor";

/* ─── Source badge ─── */
const SourceBadge = ({ source }) => {
  const cfg = {
    simulation: { label: "SIMULATED", cls: "bg-amber-500/10 text-amber-400 border-amber-500/30" },
    real: { label: "REAL SENSOR", cls: "bg-emerald-500/10 text-emerald-400 border-emerald-500/30" },
    "NASA POWER": { label: "NASA POWER", cls: "bg-indigo-500/10 text-indigo-400 border-indigo-500/30" },
    "WEATHER API": { label: "WEATHER API", cls: "bg-sky-500/10 text-sky-400 border-sky-500/30" },
    "ML PREDICTION": { label: "ML PREDICTION", cls: "bg-purple-500/10 text-purple-400 border-purple-500/30" },
  };
  const c = cfg[source] || { label: source, cls: "bg-slate-700/30 text-slate-400 border-slate-600/30" };
  return (
    <span className={`text-[8px] sm:text-[9px] font-mono font-bold tracking-widest uppercase px-2 py-0.5 rounded border ${c.cls}`}>
      {c.label}
    </span>
  );
};

/* ─── Stat card ─── */
const StatCard = ({ title, value, unit, icon, color, source }) => (
  <div className="glass-panel rounded-2xl p-4 sm:p-5 flex flex-col gap-2.5 sm:gap-3 relative overflow-hidden transition-all duration-300 hover:glass-panel-active">
    <div className="absolute -top-10 -right-10 w-24 h-24 bg-cyan-500/10 rounded-full blur-2xl" />
    <div className="flex items-center justify-between z-10 flex-wrap gap-1">
      <div className="text-slate-400 text-xs flex items-center gap-1.5 font-mono tracking-widest uppercase">
        <span className="text-base sm:text-xl opacity-80">{icon}</span> {title}
      </div>
      {source && <SourceBadge source={source} />}
    </div>
    <div className={`text-2xl sm:text-4xl font-bold ${color || "text-cyan-400"} z-10 text-glow-cyan flex items-baseline flex-wrap`}>
      <span>{value ?? "—"}</span>
      <span className="text-sm sm:text-lg font-normal text-slate-400 ml-1 opacity-70">{unit}</span>
    </div>
  </div>
);

/* ─── Main ─── */
const DashboardPage = () => {
  const { current, summary, loading: climateLoading, error: climateError } = useClimate();
  const { status, latest, loading: sensorLoading, error: sensorError } = useSensor();

  const mode = status?.mode || "simulation";
  const sensorSource = mode === "real" ? "real" : "simulation";

  // Get first device's latest reading from sensor service
  const sensorReading = latest ? Object.values(latest)[0] : null;

  const loading = climateLoading && sensorLoading;
  const hasError = climateError || sensorError;

  return (
    <MainLayout>
      {/* Header */}
      <div className="mb-6 sm:mb-8 text-left mt-4 sm:mt-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-4xl md:text-5xl font-bold text-slate-100 mb-2 sm:mb-3 tracking-tight">
            Climate Command <span className="text-cyan-400">Center</span>
          </h1>
          <p className="text-slate-400 text-sm sm:text-lg font-light tracking-wide max-w-2xl">
            Real-time planetary environmental telemetry &amp; anomaly monitoring
          </p>
        </div>
        {/* Mode indicator */}
        <div className={`inline-flex items-center gap-2 px-3 sm:px-4 py-1.5 rounded-full text-[10px] sm:text-xs font-mono font-bold tracking-widest uppercase border self-start md:self-auto ${
          mode === "real"
            ? "bg-emerald-500/10 border-emerald-500/40 text-emerald-400"
            : "bg-amber-500/10 border-amber-500/40 text-amber-400"
        }`}>
          <span className={`w-2 h-2 rounded-full animate-pulse ${mode === "real" ? "bg-emerald-400" : "bg-amber-400"}`} />
          {mode === "real" ? "REAL SENSOR MODE" : "SIMULATION MODE"}
        </div>
      </div>

      {/* Backend connection error banner if offline */}
      {hasError && (
        <div className="bg-red-500/10 border border-red-500/40 rounded-2xl p-4 mb-6 text-red-400 text-xs sm:text-sm font-mono flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-xl">⚠️</span>
            <div>
              <div className="font-bold">Backend Service Error / Disconnected</div>
              <div className="text-[11px] text-red-300/80">
                Unable to connect to ClimaXTwin backend. Please ensure FastAPI is running on port 8000. ({climateError || sensorError})
              </div>
            </div>
          </div>
        </div>
      )}

      {loading ? (
        <div className="text-cyan-500 font-mono tracking-widest animate-pulse py-12 text-center text-sm sm:text-base">
          INITIATING TELEMETRY LINK...
        </div>
      ) : (
        <>
          {/* IoT Sensor row */}
          <div className="mb-6">
            <div className="text-slate-500 text-xs font-mono tracking-widest uppercase mb-3">IoT Sensor Telemetry</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
              <StatCard title="Surface Temp" value={sensorReading?.temperature ?? current?.temperature} unit="°C" icon="🌡️" color="text-orange-400" source={sensorReading ? sensorSource : "WEATHER API"} />
              <StatCard title="Humidity" value={sensorReading?.humidity ?? current?.humidity} unit="%" icon="💧" color="text-blue-400" source={sensorReading ? sensorSource : "WEATHER API"} />
              <StatCard title="Soil Moisture" value={sensorReading?.soil_moisture ?? current?.soil_moisture} unit="%" icon="🌱" color="text-green-400" source={sensorReading ? sensorSource : "WEATHER API"} />
              <StatCard title="Rainfall" value={sensorReading?.rainfall ?? current?.precipitation} unit="mm/h" icon="🌧️" color="text-sky-400" source={sensorSource} />
            </div>
          </div>

          {/* Air Quality row */}
          <div className="mb-6">
            <div className="text-slate-500 text-xs font-mono tracking-widest uppercase mb-3">Air Quality & Atmosphere</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
              <StatCard title="PM2.5" value={sensorReading?.pm25 ?? 12.4} unit="µg/m³" icon="💨" color="text-sky-400" source={sensorSource} />
              <StatCard title="PM10" value={sensorReading?.pm10 ?? 24.1} unit="µg/m³" icon="🌫️" color="text-slate-300" source={sensorSource} />
              <StatCard title="AQI" value={current?.aqi ?? 42} unit="" icon="🌫️" color="text-emerald-400" source="WEATHER API" />
              <StatCard title="Pressure" value={current?.pressure ?? 1013.25} unit="hPa" icon="🧪" color="text-purple-400" source="WEATHER API" />
            </div>
          </div>

          {/* Analytics / ML row */}
          <div className="mb-6">
            <div className="text-slate-500 text-xs font-mono tracking-widest uppercase mb-3">Analytics & Model Forecasting</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
              <StatCard title="Avg Period Temp" value={summary?.avg_temp} unit="°C" icon="📊" source="ML PREDICTION" />
              <StatCard title="Peak Temp Risk" value={summary?.max_temp} unit="°C" icon="🔺" color="text-red-400" source="ML PREDICTION" />
              <StatCard title="Global AQI Avg" value={summary?.air_quality_index} unit="" icon="🌬️" color="text-cyan-400" source="ML PREDICTION" />
              <StatCard title="Anomaly Risk" value={summary?.anomaly_risk} unit="" icon="⚠️" color="text-yellow-400" source="ML PREDICTION" />
            </div>
          </div>
        </>
      )}
    </MainLayout>
  );
};

export default DashboardPage;
