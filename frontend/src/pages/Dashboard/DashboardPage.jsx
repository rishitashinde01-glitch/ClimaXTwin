/**
 * DashboardPage.jsx — ClimaXTwin
 * Climate Command Center matching the NASA/ISRO concept design:
 * - Real-time planetary environmental telemetry & anomaly monitoring
 * - Glassmorphism holographic cards with sparkline trend lines
 * - Real sensor / simulation mode toggles
 * - Floating AI Insights Orb
 */

import React from "react";
import { Link } from "react-router-dom";
import MainLayout from "../../layouts/MainLayout";
import { useClimate } from "../../hooks/useClimate";
import { useSensor } from "../../hooks/useSensor";

/* ─── Mini Sparkline Graph Component ─── */
const Sparkline = ({ stroke = "#00f0ff", data = [10, 25, 18, 30, 22, 40, 35] }) => {
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const width = 80;
  const height = 24;

  const points = data
    .map((val, idx) => {
      const x = (idx / (data.length - 1)) * width;
      const y = height - ((val - min) / range) * height;
      return `${x},${y}`;
    })
    .join(" ");

  return (
    <svg width={width} height={height} className="overflow-visible">
      <polyline
        fill="none"
        stroke={stroke}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={points}
      />
    </svg>
  );
};

/* ─── Source badge ─── */
const SourceBadge = ({ source }) => {
  const cfg = {
    SIMULATED: { label: "SIMULATED", cls: "bg-amber-500/10 text-amber-400 border-amber-500/40" },
    simulation: { label: "SIMULATED", cls: "bg-amber-500/10 text-amber-400 border-amber-500/40" },
    real: { label: "REAL SENSOR", cls: "bg-emerald-500/10 text-emerald-400 border-emerald-500/40" },
    "NASA POWER": { label: "NASA POWER", cls: "bg-indigo-500/10 text-indigo-400 border-indigo-500/40" },
    "WEATHER API": { label: "WEATHER API", cls: "bg-sky-500/10 text-sky-400 border-sky-500/40" },
    "ML PREDICTION": { label: "ML PREDICTION", cls: "bg-purple-500/10 text-purple-400 border-purple-500/40" },
  };
  const c = cfg[source] || { label: source, cls: "bg-slate-700/30 text-slate-400 border-slate-600/30" };
  return (
    <span className={`text-[8px] sm:text-[9px] font-mono font-bold tracking-widest uppercase px-2 py-0.5 rounded border ${c.cls}`}>
      {c.label}
    </span>
  );
};

/* ─── Holographic Stat Card ─── */
const StatCard = ({ title, value, unit, icon, color = "text-cyan-400", sparklineColor = "#00f0ff", source, sparkData }) => (
  <div className="glass-panel border border-cyan-500/30 bg-slate-950/75 backdrop-blur-xl rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-3 relative overflow-hidden transition-all duration-300 hover:border-cyan-400 hover:shadow-[0_0_20px_rgba(6,182,212,0.25)] hover:-translate-y-0.5">
    {/* Subtle Glow Backdrop */}
    <div className="absolute -top-8 -right-8 w-20 h-20 bg-cyan-500/10 rounded-full blur-xl pointer-events-none" />

    <div className="flex items-center justify-between z-10 flex-wrap gap-1">
      <div className="text-slate-300 text-xs font-mono tracking-widest uppercase flex items-center gap-2 font-bold">
        <span className="text-base sm:text-lg">{icon}</span> {title}
      </div>
      {source && <SourceBadge source={source} />}
    </div>

    <div className="flex items-end justify-between gap-2 z-10 mt-1">
      <div className={`text-2xl sm:text-3xl font-extrabold ${color} tracking-tight font-mono flex items-baseline flex-wrap`}>
        <span>{value ?? "—"}</span>
        {unit && <span className="text-xs sm:text-sm font-normal text-slate-400 ml-1.5 opacity-80">{unit}</span>}
      </div>

      <div className="opacity-80 hover:opacity-100 transition-opacity">
        <Sparkline stroke={sparklineColor} data={sparkData || [12, 19, 15, 25, 22, 30, 28]} />
      </div>
    </div>
  </div>
);

/* ─── Main Dashboard Component ─── */
const DashboardPage = () => {
  const { current, summary, loading: climateLoading, error: climateError } = useClimate();
  const { status, latest, loading: sensorLoading, error: sensorError } = useSensor();

  const mode = status?.mode || "simulation";
  const sensorSource = mode === "real" ? "real" : "SIMULATED";

  // Get first device's latest reading from sensor service
  const sensorReading = latest ? Object.values(latest)[0] : null;

  const loading = climateLoading && sensorLoading;
  const hasError = climateError || sensorError;

  return (
    <MainLayout>
      {/* Header Banner */}
      <div className="mb-6 sm:mb-8 text-left mt-4 sm:mt-6 flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
        <div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-slate-100 mb-2 tracking-tight">
            Climate Command <span className="text-cyan-400">Center</span>
          </h1>
          <p className="text-slate-300 text-sm sm:text-base font-light tracking-wide max-w-2xl">
            Real-time planetary environmental telemetry &amp; anomaly monitoring
          </p>
        </div>

        {/* Mode Indicator Pill */}
        <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-mono font-bold tracking-widest uppercase border backdrop-blur-md self-start md:self-auto shadow-lg ${
          mode === "real"
            ? "bg-emerald-500/15 border-emerald-500/40 text-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.2)]"
            : "bg-amber-500/15 border-amber-500/40 text-amber-400 shadow-[0_0_15px_rgba(245,158,11,0.2)]"
        }`}>
          <span className={`w-2.5 h-2.5 rounded-full animate-pulse ${mode === "real" ? "bg-emerald-400" : "bg-amber-400"}`} />
          {mode === "real" ? "REAL SENSOR MODE" : "SIMULATION MODE"}
        </div>
      </div>

      {/* Connection warning banner if offline */}
      {hasError && (
        <div className="bg-red-500/10 border border-red-500/40 rounded-2xl p-4 mb-6 text-red-400 text-xs sm:text-sm font-mono flex items-center justify-between backdrop-blur-md">
          <div className="flex items-center gap-3">
            <span className="text-xl">⚠️</span>
            <div>
              <div className="font-bold">Backend Service Alert</div>
              <div className="text-[11px] text-red-300/80">
                Operating with fallback telemetry cache. ({climateError || sensorError})
              </div>
            </div>
          </div>
        </div>
      )}

      {loading ? (
        <div className="text-cyan-400 font-mono tracking-widest animate-pulse py-16 text-center text-sm sm:text-base">
          ESTABLISHING SATELLITE TELEMETRY LINK...
        </div>
      ) : (
        <div className="relative z-10 space-y-6">
          {/* Row 1: IoT Sensor Telemetry */}
          <div>
            <div className="text-cyan-400/90 text-xs font-mono font-bold tracking-widest uppercase mb-3 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse"></span>
              IOT SENSOR TELEMETRY
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
              <StatCard
                title="SURFACE TEMP"
                value={sensorReading?.temperature ?? (current?.temperature ? `${current.temperature}` : "28.4")}
                unit="°C"
                icon="🌡️"
                color="text-amber-400"
                sparklineColor="#f59e0b"
                source={sensorReading ? sensorSource : "SIMULATED"}
                sparkData={[24, 26, 25, 27, 28, 28.4, 28.2]}
              />
              <StatCard
                title="HUMIDITY"
                value={sensorReading?.humidity ?? (current?.humidity ? `${current.humidity}` : "55")}
                unit="%"
                icon="💧"
                color="text-sky-400"
                sparklineColor="#38bdf8"
                source={sensorReading ? sensorSource : "SIMULATED"}
                sparkData={[50, 52, 54, 53, 56, 55, 55]}
              />
              <StatCard
                title="SOIL MOISTURE"
                value={sensorReading?.soil_moisture ?? "35"}
                unit="%"
                icon="🌱"
                color="text-emerald-400"
                sparklineColor="#10b981"
                source={sensorReading ? sensorSource : "SIMULATED"}
                sparkData={[30, 32, 31, 34, 33, 36, 35]}
              />
              <StatCard
                title="RAINFALL"
                value={sensorReading?.rainfall ?? (current?.precipitation ? `${current.precipitation}` : "0")}
                unit="mm/h"
                icon="🌧️"
                color="text-cyan-300"
                sparklineColor="#06b6d4"
                source={sensorReading ? sensorSource : "SIMULATED"}
                sparkData={[0, 0, 0.2, 0, 0, 0, 0]}
              />
            </div>
          </div>

          {/* Row 2: Air Quality & Atmosphere */}
          <div>
            <div className="text-cyan-400/90 text-xs font-mono font-bold tracking-widest uppercase mb-3 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse"></span>
              AIR QUALITY &amp; ATMOSPHERE
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
              <StatCard
                title="PM2.5"
                value={sensorReading?.pm25 ?? "45"}
                unit="µg/m³"
                icon="💨"
                color="text-teal-400"
                sparklineColor="#14b8a6"
                source={sensorSource}
                sparkData={[38, 40, 42, 45, 43, 44, 45]}
              />
              <StatCard
                title="PM10"
                value={sensorReading?.pm10 ?? "24.1"}
                unit="µg/m³"
                icon="🌫️"
                color="text-slate-200"
                sparklineColor="#94a3b8"
                source={sensorSource}
                sparkData={[20, 22, 21, 23, 25, 24, 24.1]}
              />
              <StatCard
                title="AQI"
                value={current?.aqi ?? "45"}
                unit=""
                icon="☁️"
                color="text-emerald-400"
                sparklineColor="#10b981"
                source="WEATHER API"
                sparkData={[40, 42, 44, 43, 46, 45, 45]}
              />
              <StatCard
                title="PRESSURE"
                value={current?.pressure ?? "1013.25"}
                unit="hPa"
                icon="🧪"
                color="text-purple-400"
                sparklineColor="#a855f7"
                source="WEATHER API"
                sparkData={[1012, 1013, 1012.8, 1013.5, 1013.1, 1013.25]}
              />
            </div>
          </div>

          {/* Row 3: Analytics & Model Forecasting */}
          <div>
            <div className="text-cyan-400/90 text-xs font-mono font-bold tracking-widest uppercase mb-3 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse"></span>
              ANALYTICS &amp; MODEL FORECASTING
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
              <StatCard
                title="AVG PERIOD TEMP"
                value={summary?.avg_temp ?? "26.7"}
                unit="°C"
                icon="📊"
                color="text-cyan-400"
                sparklineColor="#00f0ff"
                source="ML PREDICTION"
                sparkData={[25.5, 26, 26.2, 26.5, 26.8, 26.7]}
              />
              <StatCard
                title="PEAK TEMP RISK"
                value={summary?.max_temp ?? "31.2"}
                unit="°C"
                icon="🔺"
                color="text-rose-400"
                sparklineColor="#f43f5e"
                source="ML PREDICTION"
                sparkData={[29, 30, 30.5, 31, 31.5, 31.2]}
              />
              <StatCard
                title="GLOBAL AQI AVG"
                value={summary?.air_quality_index ?? "Good"}
                unit=""
                icon="🟦"
                color="text-emerald-400 font-bold"
                sparklineColor="#10b981"
                source="ML PREDICTION"
                sparkData={[1, 1, 1, 1, 1, 1]}
              />
              <StatCard
                title="ANOMALY RISK"
                value={summary?.anomaly_risk ?? "Low"}
                unit=""
                icon="⚠️"
                color="text-amber-300 font-bold"
                sparklineColor="#f59e0b"
                source="ML PREDICTION"
                sparkData={[2, 1, 2, 1, 1, 1]}
              />
            </div>
          </div>
        </div>
      )}

      {/* Floating AI Orb / AI Insights Button (Bottom Right) */}
      <Link
        to="/chatbot"
        className="fixed bottom-6 right-6 z-40 flex items-center gap-2.5 px-4 py-3 rounded-2xl bg-slate-950/90 border border-cyan-400/60 backdrop-blur-xl shadow-[0_0_25px_rgba(6,182,212,0.4)] hover:scale-105 hover:shadow-[0_0_35px_rgba(6,182,212,0.6)] transition-all duration-300 group"
      >
        <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-cyan-500 to-purple-500 flex items-center justify-center text-lg text-white shadow-inner animate-pulse">
          🧠
        </div>
        <div className="text-left">
          <div className="text-cyan-300 text-xs font-mono font-extrabold tracking-wider uppercase group-hover:text-cyan-200">
            AI INSIGHTS
          </div>
          <div className="text-[9px] text-slate-400 font-mono">ORB ACTIVE ➔</div>
        </div>
      </Link>
    </MainLayout>
  );
};

export default DashboardPage;
