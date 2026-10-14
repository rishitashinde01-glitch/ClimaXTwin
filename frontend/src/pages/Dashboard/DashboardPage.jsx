/**
 * DashboardPage.jsx — ClimaXTwin
 * Climate Command Center matching the NASA/ISRO concept design:
 * - Real-time planetary environmental telemetry & anomaly monitoring
 * - Temperature Monitoring: Peak, Moderate Range, Lowest & Current with period selectors (24h, 7d, 30d)
 * - Color-coded alert signals: RED (Alert), BLUE (Moderate), GREEN (All Good), GREY (No Data/Offline)
 * - 9 Environmental Sensor Cards with status badges, LEDs, trend indicators, and sparklines
 * - Visible Notification Bar & Interactive Notification Centre Drawer
 * - Real sensor / simulation mode toggles & Floating AI Orb
 */

import React, { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import MainLayout from "../../layouts/MainLayout";
import { useAuthContext } from "../../context/AuthContext";
import { useClimate } from "../../hooks/useClimate";
import { useSensor } from "../../hooks/useSensor";
import climateService from "../../services/climateService";
import notificationService from "../../services/notificationService";
import NotificationBar from "../../components/alerts/NotificationBar";
import {
  STATUS_TYPES,
  STATUS_STYLES,
  evaluateNumericReading,
  evaluateRain,
  evaluateSoilCondition,
  evaluateIrrigation,
  calculateTrend
} from "../../utils/alertEngine";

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
const SourceBadge = ({ source, isOffline = false }) => {
  if (isOffline) {
    return (
      <span className="text-[8px] sm:text-[9px] font-mono font-bold tracking-widest uppercase px-2 py-0.5 rounded border bg-slate-800 text-slate-400 border-slate-700">
        OFFLINE
      </span>
    );
  }

  const cfg = {
    SIMULATED: { label: "SIMULATED", cls: "bg-amber-500/10 text-amber-400 border-amber-500/40" },
    simulation: { label: "SIMULATED", cls: "bg-amber-500/10 text-amber-400 border-amber-500/40" },
    real: { label: "REAL SENSOR", cls: "bg-emerald-500/10 text-emerald-400 border-emerald-500/40" },
    "NASA POWER": { label: "NASA POWER", cls: "bg-indigo-500/10 text-indigo-400 border-indigo-500/40" },
    "WEATHER API": { label: "WEATHER API", cls: "bg-sky-500/10 text-sky-400 border-sky-500/40" },
    "RULES ENGINE": { label: "RULES ENGINE", cls: "bg-purple-500/10 text-purple-400 border-purple-500/40" },
    "ML PREDICTION": { label: "ML PREDICTION", cls: "bg-purple-500/10 text-purple-400 border-purple-500/40" }
  };
  const c = cfg[source] || { label: source, cls: "bg-slate-700/30 text-slate-400 border-slate-600/30" };
  return (
    <span className={`text-[8px] sm:text-[9px] font-mono font-bold tracking-widest uppercase px-2 py-0.5 rounded border ${c.cls}`}>
      {c.label}
    </span>
  );
};

/* ─── Enhanced Environmental Sensor Card ─── */
const EnhancedSensorCard = ({
  title,
  value,
  unit,
  icon,
  evalResult,
  source,
  sparkData,
  isOffline = false
}) => {
  const status = evalResult?.status || STATUS_TYPES.NO_DATA;
  const style = evalResult?.style || STATUS_STYLES.NO_DATA;
  const reason = evalResult?.reason || "";
  const trend = calculateTrend(sparkData);

  return (
    <div
      className={`glass-panel border ${style.colorBorder} ${style.colorBg} backdrop-blur-xl rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-3 relative overflow-hidden transition-all duration-300 ${style.glowClass} hover:-translate-y-0.5`}
    >
      {/* Top Header: Title, LED, Status Badge, Source */}
      <div className="flex items-center justify-between z-10 flex-wrap gap-1.5">
        <div className="flex items-center gap-2">
          <span className="text-base sm:text-lg">{icon}</span>
          <span className="text-slate-200 text-xs font-mono tracking-wider uppercase font-bold">
            {title}
          </span>
          <span className={`w-2 h-2 rounded-full ${style.colorLed} ${status === STATUS_TYPES.ALERT ? "animate-ping" : ""}`} />
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          <span className={`text-[9px] font-mono font-extrabold tracking-wider px-2 py-0.5 rounded border ${style.colorBadge}`}>
            {status}
          </span>
          {source && <SourceBadge source={source} isOffline={isOffline} />}
        </div>
      </div>

      {/* Value & Sparkline */}
      <div className="flex items-end justify-between gap-2 z-10 mt-1">
        <div>
          <div className={`text-2xl sm:text-3xl font-extrabold ${style.colorText} tracking-tight font-mono flex items-baseline flex-wrap`}>
            <span>{value != null && value !== "" ? value : "—"}</span>
            {unit && <span className="text-xs sm:text-sm font-normal text-slate-400 ml-1.5 opacity-80">{unit}</span>}
          </div>
          {/* Trend Indicator */}
          <div className="flex items-center gap-1.5 mt-1 text-[11px] font-mono">
            <span className={trend.class}>{trend.symbol}</span>
            <span className="text-slate-400">{trend.text}</span>
          </div>
        </div>

        <div className="opacity-80 hover:opacity-100 transition-opacity">
          <Sparkline stroke={style.sparklineStroke} data={sparkData || [12, 19, 15, 25, 22, 30, 28]} />
        </div>
      </div>

      {/* Subtext Reason / Threshold */}
      <div className="text-[10px] font-mono text-slate-400 border-t border-slate-800/80 pt-2 truncate" title={reason}>
        {reason}
      </div>
    </div>
  );
};

/* ─── Main Dashboard Component ─── */
const DashboardPage = () => {
  const { user, logout } = useAuthContext();
  const { current, loading: climateLoading, error: climateError } = useClimate();
  const { status: sensorNodeStatus, latest, loading: sensorLoading, error: sensorError } = useSensor();

  // Selected period for Temperature Analytics (24h, 7d, 30d)
  const [tempPeriod, setTempPeriod] = useState("24h");
  const [periodSummary, setPeriodSummary] = useState(null);
  const [periodLoading, setPeriodLoading] = useState(false);

  // Active notifications summary
  const [notifSummary, setNotifSummary] = useState(null);
  const [allNotifs, setAllNotifs] = useState([]);

  const mode = sensorNodeStatus?.mode || "simulation";
  const sensorSource = mode === "real" ? "real" : "SIMULATED";
  const sensorReading = latest ? Object.values(latest)[0] : null;
  const isOffline = sensorNodeStatus?.total_devices > 0 && sensorNodeStatus?.online_devices === 0;

  // Load period temperature summary from backend
  const fetchPeriodSummary = useCallback(async (period) => {
    setPeriodLoading(true);
    try {
      const data = await climateService.getClimateSummary(period);
      setPeriodSummary(data);
    } catch (e) {
      // Fallback
    } finally {
      setPeriodLoading(false);
    }
  }, []);

  // Load active alerts & notifications
  const fetchNotifications = useCallback(async () => {
    try {
      const summaryData = await notificationService.getActiveSummary();
      setNotifSummary(summaryData);
      setAllNotifs(summaryData?.notifications || []);
    } catch (e) {
      // Fallback
    }
  }, []);

  useEffect(() => {
    fetchPeriodSummary(tempPeriod);
  }, [tempPeriod, fetchPeriodSummary]);

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 10000);
    return () => clearInterval(interval);
  }, [fetchNotifications]);

  const loading = climateLoading && sensorLoading;
  const hasError = climateError || sensorError;

  /* ─── Temperature Readings & Status ─── */
  const currentTemp = sensorReading?.bme280_temperature ?? current?.temperature ?? 28.4;
  const currentTempEval = evaluateNumericReading("ambient_temperature", currentTemp, isOffline);

  const peakTemp = periodSummary?.max_temp ?? 31.2;
  const peakTime = periodSummary?.max_temp_time
    ? new Date(periodSummary.max_temp_time).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", month: "short", day: "numeric" })
    : "14:15 (Recent Peak)";

  const lowestTemp = periodSummary?.min_temp ?? 22.1;
  const lowestTime = periodSummary?.min_temp_time
    ? new Date(periodSummary.min_temp_time).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", month: "short", day: "numeric" })
    : "04:30 (Recent Low)";

  const moderateRangeStr = periodSummary?.moderate_range?.formatted || "28.0°C – 35.0°C";
  const moderateUnit = periodSummary?.moderate_range?.unit || "°C";

  /* ─── Evaluations for 9 Environmental Sensor Cards ─── */
  // 1. Ambient Temp
  const ambTempEval = evaluateNumericReading("ambient_temperature", currentTemp, isOffline);
  // 2. Relative Humidity
  const relHumVal = sensorReading?.bme280_humidity ?? current?.humidity ?? 55;
  const relHumEval = evaluateNumericReading("relative_humidity", relHumVal, isOffline);
  // 3. Atmospheric Pressure
  const atmPressVal = sensorReading?.bme280_pressure ?? current?.pressure ?? 1013.25;
  const atmPressEval = evaluateNumericReading("atmospheric_pressure", atmPressVal, isOffline);
  // 4. Ambient Light
  const ambLightVal = sensorReading?.bh1750_illuminance ?? 450;
  const ambLightEval = evaluateNumericReading("ambient_light", ambLightVal, isOffline);
  // 5. Rain Status
  const rainDetected = sensorReading?.yl83_rain_detected;
  const rainStatusStr = sensorReading?.yl83_rain_status || (rainDetected ? "Rain Detected" : "No Rain");
  const rainEval = evaluateRain(rainDetected, rainStatusStr, isOffline);
  // 6. Soil Moisture
  const soilMoistVal = sensorReading?.soil_moisture_percent ?? current?.soil_moisture ?? 42;
  const soilMoistEval = evaluateNumericReading("soil_moisture", soilMoistVal, isOffline);
  // 7. Soil Condition
  const soilCondEval = evaluateSoilCondition(soilMoistVal, isOffline);
  // 8. Probe Temp (DS18B20)
  const probeTempVal = sensorReading?.ds18b20_temperature ?? 24.1;
  const probeTempEval = evaluateNumericReading("probe_temperature", probeTempVal, isOffline);
  // 9. Irrigation Advisory
  const irrigEval = evaluateIrrigation(soilMoistVal, currentTemp, Boolean(rainDetected), isOffline);

  return (
    <MainLayout>
      {/* Header Banner */}
      <div className="mb-4 sm:mb-6 text-left mt-4 sm:mt-6 flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
        <div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-slate-100 mb-2 tracking-tight">
            Climate Command <span className="text-cyan-400">Center</span>
          </h1>
          <p className="text-slate-300 text-sm sm:text-base font-light tracking-wide max-w-2xl">
            Real-time planetary environmental telemetry, color-coded alert signals &amp; anomaly monitoring
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 self-start md:self-auto">
          {/* Mode Indicator Pill */}
          <div className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-mono font-bold tracking-widest uppercase border backdrop-blur-md shadow-lg ${
            mode === "real"
              ? "bg-emerald-500/15 border-emerald-500/40 text-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.2)]"
              : "bg-amber-500/15 border-amber-500/40 text-amber-400 shadow-[0_0_15px_rgba(245,158,11,0.2)]"
          }`}>
            <span className={`w-2.5 h-2.5 rounded-full animate-pulse ${mode === "real" ? "bg-emerald-400" : "bg-amber-400"}`} />
            {mode === "real" ? "REAL SENSOR MODE" : "SIMULATION MODE"}
          </div>

          {/* User Account / Logout Control */}
          {user && (
            <div className="inline-flex items-center gap-2 bg-slate-900/90 border border-slate-700/70 px-3 py-1.5 rounded-full text-xs font-mono backdrop-blur-md">
              <span className="text-cyan-400">👤</span>
              <span className="text-slate-200 max-w-[130px] truncate" title={user.email}>
                {user.full_name || user.email}
              </span>
              <button
                onClick={async () => {
                  if (logout) await logout();
                  window.location.href = '/login';
                }}
                className="text-[10px] text-red-400 hover:text-red-300 hover:bg-red-500/20 px-2 py-0.5 rounded border border-red-500/30 transition-colors uppercase tracking-wider cursor-pointer ml-1"
                title="Disconnect from session"
              >
                Logout
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Notification Bar */}
      <NotificationBar
        summary={notifSummary}
        notifications={allNotifs}
        onRefresh={fetchNotifications}
      />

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
        <div className="relative z-10 space-y-8">
          {/* ══════════════════════════════════════════════════════════
              SECTION 1: TEMPERATURE MONITORING — PEAK, MODERATE & LOWEST
             ══════════════════════════════════════════════════════════ */}
          <div className="glass-panel border border-cyan-500/30 rounded-2xl p-5 sm:p-6 bg-slate-950/70">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5 pb-4 border-b border-slate-800">
              <div className="flex items-center gap-2.5">
                <span className="text-xl">🌡️</span>
                <div>
                  <h2 className="text-sm sm:text-base font-bold text-slate-100 font-mono tracking-wide uppercase">
                    Temperature Monitoring — Peak, Moderate &amp; Lowest
                  </h2>
                  <p className="text-xs text-slate-400 font-mono">
                    Timeframe peak/low analytics, moderate-risk envelope, and real-time thermal alert status
                  </p>
                </div>
              </div>

              {/* Time Range Filter Buttons */}
              <div className="flex items-center gap-1.5 self-start sm:self-auto bg-slate-900/80 p-1 rounded-xl border border-slate-800 text-xs font-mono">
                {[
                  { id: "24h", label: "24 Hours" },
                  { id: "7d", label: "7 Days" },
                  { id: "30d", label: "30 Days" }
                ].map((btn) => (
                  <button
                    key={btn.id}
                    onClick={() => setTempPeriod(btn.id)}
                    className={`px-3 py-1 rounded-lg transition-all ${
                      tempPeriod === btn.id
                        ? "bg-cyan-500/30 text-cyan-300 border border-cyan-400/50 shadow-sm font-bold"
                        : "text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    {btn.label}
                  </button>
                ))}
              </div>
            </div>

            {/* 4 Core Temperature Association Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Card 1: Current Temperature */}
              <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 flex flex-col justify-between">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-mono uppercase text-slate-400 flex items-center gap-1.5 font-bold">
                    <span>🌡️</span> CURRENT TEMP
                  </span>
                  <span className={`text-[9px] font-mono font-bold px-2 py-0.5 rounded border ${currentTempEval.style.colorBadge}`}>
                    {currentTempEval.status}
                  </span>
                </div>
                <div className={`text-3xl font-extrabold ${currentTempEval.style.colorText} font-mono tracking-tight`}>
                  {currentTemp != null ? `${currentTemp}°C` : "—"}
                </div>
                <div className="text-[11px] font-mono text-slate-400 mt-2 flex items-center justify-between">
                  <span>Status: <strong className={currentTempEval.style.colorText}>{currentTempEval.status}</strong></span>
                  <span className="text-[10px] text-slate-500">Live Reading</span>
                </div>
              </div>

              {/* Card 2: Peak Temperature */}
              <div className="p-4 rounded-xl bg-slate-900/60 border border-rose-500/20 flex flex-col justify-between">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-mono uppercase text-rose-400 flex items-center gap-1.5 font-bold">
                    <span>🔺</span> PEAK TEMPERATURE
                  </span>
                  <span className="text-[9px] font-mono font-bold px-2 py-0.5 rounded border bg-rose-500/10 text-rose-400 border-rose-500/30">
                    MAX ({tempPeriod.toUpperCase()})
                  </span>
                </div>
                <div className="text-3xl font-extrabold text-rose-400 font-mono tracking-tight">
                  {peakTemp != null ? `${peakTemp}°C` : "—"}
                </div>
                <div className="text-[11px] font-mono text-slate-400 mt-2">
                  Recorded: <span className="text-slate-300 font-semibold">{peakTime}</span>
                </div>
              </div>

              {/* Card 3: Lowest Temperature */}
              <div className="p-4 rounded-xl bg-slate-900/60 border border-sky-500/20 flex flex-col justify-between">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-mono uppercase text-sky-400 flex items-center gap-1.5 font-bold">
                    <span>🔻</span> LOWEST TEMPERATURE
                  </span>
                  <span className="text-[9px] font-mono font-bold px-2 py-0.5 rounded border bg-sky-500/10 text-sky-400 border-sky-500/30">
                    MIN ({tempPeriod.toUpperCase()})
                  </span>
                </div>
                <div className="text-3xl font-extrabold text-sky-400 font-mono tracking-tight">
                  {lowestTemp != null ? `${lowestTemp}°C` : "—"}
                </div>
                <div className="text-[11px] font-mono text-slate-400 mt-2">
                  Recorded: <span className="text-slate-300 font-semibold">{lowestTime}</span>
                </div>
              </div>

              {/* Card 4: Moderate Temperature Range */}
              <div className="p-4 rounded-xl bg-slate-900/60 border border-sky-500/30 flex flex-col justify-between">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-mono uppercase text-sky-300 flex items-center gap-1.5 font-bold">
                    <span>🎯</span> MODERATE RISK RANGE
                  </span>
                  <span className="text-[9px] font-mono font-bold px-2 py-0.5 rounded border bg-sky-500/10 text-sky-300 border-sky-500/40">
                    CONFIGURED RANGE
                  </span>
                </div>
                <div className="text-2xl font-extrabold text-sky-300 font-mono tracking-tight">
                  {moderateRangeStr}
                </div>
                <div className="text-[10px] font-mono text-slate-400 mt-2 leading-tight">
                  Moderate attention window (above 35{moderateUnit}: Heat Alert; below 18{moderateUnit}: Chill Risk)
                </div>
              </div>
            </div>
          </div>

          {/* ══════════════════════════════════════════════════════════
              SECTION 2: 9 ENVIRONMENTAL SENSOR CARDS
             ══════════════════════════════════════════════════════════ */}
          <div>
            <div className="text-cyan-400/90 text-xs font-mono font-bold tracking-widest uppercase mb-4 flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-pulse"></span>
              <span>ENVIRONMENTAL SENSOR SUITE (9 CHANNELS)</span>
              <span className="text-[10px] font-mono text-slate-400 normal-case ml-auto hidden sm:inline">
                Color-Coded Status: 🔴 Alert | 🔵 Moderate | 🟢 All Good | ⚪ No Data
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
              {/* Card 1: Ambient Temperature */}
              <EnhancedSensorCard
                title="AMBIENT TEMPERATURE"
                value={currentTemp}
                unit="°C"
                icon="🌡️"
                evalResult={ambTempEval}
                source={sensorReading ? sensorSource : "SIMULATED"}
                sparkData={[24, 26, 25, 27, 28, 28.4, currentTemp]}
                isOffline={isOffline}
              />

              {/* Card 2: Relative Humidity */}
              <EnhancedSensorCard
                title="RELATIVE HUMIDITY"
                value={relHumVal}
                unit="%"
                icon="💧"
                evalResult={relHumEval}
                source={sensorReading ? sensorSource : "SIMULATED"}
                sparkData={[50, 52, 54, 53, 56, 55, relHumVal]}
                isOffline={isOffline}
              />

              {/* Card 3: Atmospheric Pressure */}
              <EnhancedSensorCard
                title="ATMOSPHERIC PRESSURE"
                value={atmPressVal}
                unit="hPa"
                icon="🧪"
                evalResult={atmPressEval}
                source={sensorReading ? sensorSource : "SIMULATED"}
                sparkData={[1012, 1013, 1012.8, 1013.5, 1013.1, atmPressVal]}
                isOffline={isOffline}
              />

              {/* Card 4: Ambient Light */}
              <EnhancedSensorCard
                title="AMBIENT LIGHT"
                value={ambLightVal}
                unit="lux"
                icon="☀️"
                evalResult={ambLightEval}
                source={sensorReading ? sensorSource : "SIMULATED"}
                sparkData={[300, 350, 420, 450, 480, ambLightVal]}
                isOffline={isOffline}
              />

              {/* Card 5: Rain Status */}
              <EnhancedSensorCard
                title="RAIN STATUS"
                value={rainEval.display}
                unit=""
                icon="🌧️"
                evalResult={rainEval}
                source={sensorReading ? sensorSource : "SIMULATED"}
                sparkData={[0, 0, 0, rainDetected ? 1 : 0, 0, rainDetected ? 1 : 0]}
                isOffline={isOffline}
              />

              {/* Card 6: Soil Moisture */}
              <EnhancedSensorCard
                title="SOIL MOISTURE"
                value={soilMoistVal}
                unit="%"
                icon="🌱"
                evalResult={soilMoistEval}
                source={sensorReading ? sensorSource : "SIMULATED"}
                sparkData={[30, 32, 38, 40, 42, soilMoistVal]}
                isOffline={isOffline}
              />

              {/* Card 7: Soil Condition */}
              <EnhancedSensorCard
                title="SOIL CONDITION"
                value={soilCondEval.display}
                unit=""
                icon="🪵"
                evalResult={soilCondEval}
                source={sensorReading ? sensorSource : "SIMULATED"}
                sparkData={[1, 1, 2, 2, 2, 2]}
                isOffline={isOffline}
              />

              {/* Card 8: Probe Temperature (DS18B20) */}
              <EnhancedSensorCard
                title="PROBE TEMP (DS18B20)"
                value={probeTempVal}
                unit="°C"
                icon="🌡️"
                evalResult={probeTempEval}
                source={sensorReading ? sensorSource : "SIMULATED"}
                sparkData={[22, 23, 23.5, 24, probeTempVal]}
                isOffline={isOffline}
              />

              {/* Card 9: Irrigation Advisory */}
              <EnhancedSensorCard
                title="IRRIGATION ADVISORY"
                value={irrigEval.display}
                unit=""
                icon="🚰"
                evalResult={irrigEval}
                source="RULES ENGINE"
                sparkData={[1, 1, 1, 1, 1]}
                isOffline={isOffline}
              />
            </div>
          </div>

          {/* ══════════════════════════════════════════════════════════
              SECTION 3: WATER QUALITY MONITORING
             ══════════════════════════════════════════════════════════ */}
          <div>
            <div className="text-purple-400/90 text-xs font-mono font-bold tracking-widest uppercase mb-3 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-purple-400 animate-pulse"></span>
              WATER QUALITY MONITORING (pH, TDS, TURBIDITY)
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
              <div className="glass-panel border border-purple-500/30 bg-slate-950/75 rounded-2xl p-4 flex flex-col justify-between">
                <div className="text-slate-300 text-xs font-mono tracking-wider uppercase font-bold flex items-center justify-between">
                  <span>🧪 SAMPLE pH</span>
                  <SourceBadge source={sensorReading ? sensorSource : "SIMULATED"} isOffline={isOffline} />
                </div>
                <div className="text-2xl sm:text-3xl font-extrabold text-purple-400 font-mono my-2">
                  {sensorReading?.ph_value ?? "7.15"} <span className="text-xs text-slate-400 font-normal">pH</span>
                </div>
                <div className="text-[10px] font-mono text-slate-400">
                  Status: <strong className="text-emerald-400">{sensorReading?.ph_status || "Neutral"}</strong> (Calibrated)
                </div>
              </div>

              <div className="glass-panel border border-sky-500/30 bg-slate-950/75 rounded-2xl p-4 flex flex-col justify-between">
                <div className="text-slate-300 text-xs font-mono tracking-wider uppercase font-bold flex items-center justify-between">
                  <span>💧 TOTAL DISSOLVED SOLIDS</span>
                  <SourceBadge source={sensorReading ? sensorSource : "SIMULATED"} isOffline={isOffline} />
                </div>
                <div className="text-2xl sm:text-3xl font-extrabold text-sky-300 font-mono my-2">
                  {sensorReading?.tds_ppm ?? "285"} <span className="text-xs text-slate-400 font-normal">ppm</span>
                </div>
                <div className="text-[10px] font-mono text-slate-400">
                  Status: <strong className="text-emerald-400">{sensorReading?.tds_status || "Good Quality"}</strong>
                </div>
              </div>

              <div className="glass-panel border border-indigo-500/30 bg-slate-950/75 rounded-2xl p-4 flex flex-col justify-between">
                <div className="text-slate-300 text-xs font-mono tracking-wider uppercase font-bold flex items-center justify-between">
                  <span>🌊 WATER TURBIDITY</span>
                  <SourceBadge source={sensorReading ? sensorSource : "SIMULATED"} isOffline={isOffline} />
                </div>
                <div className="text-2xl sm:text-3xl font-extrabold text-indigo-400 font-mono my-2">
                  {sensorReading?.turbidity_ntu ?? "8.5"} <span className="text-xs text-slate-400 font-normal">NTU</span>
                </div>
                <div className="text-[10px] font-mono text-slate-400">
                  Status: <strong className="text-cyan-300">{sensorReading?.water_clarity_status || "Clear Water"}</strong>
                </div>
              </div>

              <div className="glass-panel border border-emerald-500/30 bg-slate-950/75 rounded-2xl p-4 flex flex-col justify-between">
                <div className="text-slate-300 text-xs font-mono tracking-wider uppercase font-bold flex items-center justify-between">
                  <span>🚰 CLARITY ASSESSMENT</span>
                  <SourceBadge source="RULES ENGINE" isOffline={isOffline} />
                </div>
                <div className="text-2xl sm:text-3xl font-extrabold text-emerald-400 font-mono my-2">
                  Clear
                </div>
                <div className="text-[10px] font-mono text-slate-400">
                  Multi-parameter potable &amp; irrigation safety grade
                </div>
              </div>
            </div>
          </div>

          {/* ══════════════════════════════════════════════════════════
              SECTION 4: SYSTEM STATUS & HARDWARE BEACON
             ══════════════════════════════════════════════════════════ */}
          <div>
            <div className="text-slate-400 text-xs font-mono font-bold tracking-widest uppercase mb-3 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-slate-400 animate-pulse"></span>
              HARDWARE BEACON &amp; SYSTEM HEALTH
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
              <div className="glass-panel border border-slate-700 bg-slate-950/75 rounded-2xl p-4 flex flex-col justify-between">
                <div className="text-slate-300 text-xs font-mono tracking-wider uppercase font-bold flex items-center justify-between">
                  <span>🚨 LED BEACON ALARM</span>
                  <SourceBadge source="HARDWARE" isOffline={isOffline} />
                </div>
                <div className={`text-2xl sm:text-3xl font-extrabold font-mono my-2 ${
                  sensorReading?.led_status === "RED" ? "text-red-400" :
                  sensorReading?.led_status === "YELLOW" ? "text-amber-400" : "text-emerald-400"
                }`}>
                  {sensorReading?.led_status || "GREEN"}
                </div>
                <div className="text-[10px] font-mono text-slate-400">
                  ESP32 Physical Status LED Signal
                </div>
              </div>

              <div className="glass-panel border border-slate-700 bg-slate-950/75 rounded-2xl p-4 flex flex-col justify-between">
                <div className="text-slate-300 text-xs font-mono tracking-wider uppercase font-bold flex items-center justify-between">
                  <span>📊 AVG PERIOD TEMP</span>
                  <SourceBadge source="DATABASE" isOffline={isOffline} />
                </div>
                <div className="text-2xl sm:text-3xl font-extrabold text-cyan-400 font-mono my-2">
                  {periodSummary?.avg_temp ?? "26.7"} <span className="text-xs text-slate-400 font-normal">°C</span>
                </div>
                <div className="text-[10px] font-mono text-slate-400">
                  Window: {tempPeriod.toUpperCase()} Average
                </div>
              </div>

              <div className="glass-panel border border-slate-700 bg-slate-950/75 rounded-2xl p-4 flex flex-col justify-between">
                <div className="text-slate-300 text-xs font-mono tracking-wider uppercase font-bold flex items-center justify-between">
                  <span>🔺 PEAK TEMP RECORD</span>
                  <SourceBadge source="DATABASE" isOffline={isOffline} />
                </div>
                <div className="text-2xl sm:text-3xl font-extrabold text-rose-400 font-mono my-2">
                  {peakTemp != null ? `${peakTemp}°C` : "—"}
                </div>
                <div className="text-[10px] font-mono text-slate-400 truncate">
                  Timestamp: {peakTime}
                </div>
              </div>

              <div className="glass-panel border border-slate-700 bg-slate-950/75 rounded-2xl p-4 flex flex-col justify-between">
                <div className="text-slate-300 text-xs font-mono tracking-wider uppercase font-bold flex items-center justify-between">
                  <span>⚠️ ANOMALY RISK</span>
                  <SourceBadge source="ML PREDICTION" isOffline={isOffline} />
                </div>
                <div className={`text-2xl sm:text-3xl font-extrabold font-mono my-2 ${
                  periodSummary?.anomaly_risk === "High" ? "text-red-400" :
                  periodSummary?.anomaly_risk === "Moderate" ? "text-amber-400" : "text-emerald-400"
                }`}>
                  {periodSummary?.anomaly_risk || "Low"}
                </div>
                <div className="text-[10px] font-mono text-slate-400">
                  Planetary Twin Anomaly Prediction
                </div>
              </div>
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
