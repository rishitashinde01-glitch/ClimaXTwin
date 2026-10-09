/**
 * HardwarePage.jsx — ClimaXTwin
 * Displays ESP32 sensor node status, latest readings, and system architecture.
 * Route: /hardware
 * Preserves existing futuristic ClimaXTwin design system.
 */

import React, { useState } from "react";
import MainLayout from "../../layouts/MainLayout";
import { useSensor, useSensorHistory } from "../../hooks/useSensor";

/* ─────────────────── HARDWARE MANIFEST ─────────────────── */
const SENSOR_MANIFEST = [
  {
    id: "dht11",
    name: "DHT11",
    fullName: "DHT11 Temperature & Humidity Sensor",
    icon: "🌡️",
    measures: ["Temperature (°C)", "Relative Humidity (%)"],
    interface: "Digital (GPIO 4)",
    dataKeys: ["temperature", "humidity"],
    units: { temperature: "°C", humidity: "%" },
    color: "text-orange-400",
    glow: "bg-orange-500/10",
    border: "border-orange-500/30",
  },
  {
    id: "mq135",
    name: "MQ-135",
    fullName: "MQ-135 Air Quality Sensor",
    icon: "🌫️",
    measures: ["Air Quality Index (AQI)", "Gas concentration"],
    interface: "Analog (GPIO 34 / ADC)",
    dataKeys: ["air_quality_index"],
    units: { air_quality_index: "ppm" },
    color: "text-purple-400",
    glow: "bg-purple-500/10",
    border: "border-purple-500/30",
  },
  {
    id: "pms5003",
    name: "PMS5003",
    fullName: "PMS5003 Particulate Sensor",
    icon: "💨",
    measures: ["PM2.5 (µg/m³)", "PM10 (µg/m³)"],
    interface: "UART (RX GPIO 16, TX GPIO 17)",
    dataKeys: ["pm25", "pm10"],
    units: { pm25: "µg/m³", pm10: "µg/m³" },
    color: "text-sky-400",
    glow: "bg-sky-500/10",
    border: "border-sky-500/30",
  },
  {
    id: "soil",
    name: "Soil Moisture",
    fullName: "Capacitive Soil Moisture Sensor",
    icon: "🌱",
    measures: ["Soil moisture content (%)"],
    interface: "Analog (GPIO 35 / ADC)",
    dataKeys: ["soil_moisture"],
    units: { soil_moisture: "%" },
    color: "text-green-400",
    glow: "bg-green-500/10",
    border: "border-green-500/30",
  },
  {
    id: "rain",
    name: "Rain Gauge",
    fullName: "Tipping Bucket Rain Gauge",
    icon: "🌧️",
    measures: ["Rainfall rate (mm/h)", "Precipitation pulses"],
    interface: "Digital Interrupt (GPIO 5)",
    dataKeys: ["rainfall"],
    units: { rainfall: "mm/h" },
    color: "text-blue-400",
    glow: "bg-blue-500/10",
    border: "border-blue-500/30",
  },
];

const SYSTEM_ARCH = [
  { id: "esp32", label: "ESP32 MCU", icon: "⚡", desc: "Main microcontroller, Wi-Fi enabled, reads all sensors" },
  { id: "backend", label: "FastAPI Backend", icon: "🖥️", desc: "Receives HTTP telemetry, persists to DB, runs AI/ML" },
  { id: "db", label: "Database", icon: "🗄️", desc: "SQLite (dev) / Supabase PostgreSQL (prod)" },
  { id: "ml", label: "AI/ML Engine", icon: "🤖", desc: "Climate prediction, anomaly detection" },
  { id: "twin", label: "3D Digital Twin", icon: "🌐", desc: "Real-time Three.js visualization of sensor data" },
];

/* ─────────────────── SUB-COMPONENTS ─────────────────── */

function ModeBadge({ mode }) {
  const isReal = mode === "real";
  return (
    <div
      className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-mono font-bold tracking-widest uppercase border ${
        isReal
          ? "bg-emerald-500/10 border-emerald-500/40 text-emerald-400"
          : "bg-amber-500/10 border-amber-500/40 text-amber-400"
      }`}
    >
      <span
        className={`w-2 h-2 rounded-full animate-pulse ${
          isReal ? "bg-emerald-400" : "bg-amber-400"
        }`}
      />
      {isReal ? "REAL SENSOR MODE" : "SIMULATION MODE"}
    </div>
  );
}

function StatusDot({ status }) {
  const color =
    status === "online" || status === "active"
      ? "bg-emerald-400"
      : status === "simulated"
      ? "bg-amber-400"
      : "bg-red-400";
  return (
    <span
      className={`inline-block w-2.5 h-2.5 rounded-full ${color} ${
        status === "online" || status === "simulated" ? "animate-pulse" : ""
      }`}
    />
  );
}

function SensorCard({ sensor, latestData }) {
  const reading = latestData
    ? Object.values(latestData)[0] // first device's data
    : null;

  return (
    <div
      className={`relative glass-panel rounded-2xl p-5 flex flex-col gap-4 border ${sensor.border} overflow-hidden transition-all duration-300 hover:scale-[1.01] hover:shadow-lg`}
    >
      {/* corner glow */}
      <div
        className={`absolute -top-8 -right-8 w-24 h-24 rounded-full blur-2xl ${sensor.glow}`}
      />

      <div className="flex items-center gap-3 z-10">
        <span className="text-3xl">{sensor.icon}</span>
        <div>
          <div className={`font-bold text-base ${sensor.color}`}>
            {sensor.name}
          </div>
          <div className="text-slate-400 text-xs">{sensor.fullName}</div>
        </div>
      </div>

      <div className="z-10 space-y-1">
        <div className="text-slate-500 text-xs font-mono tracking-widest uppercase">
          Measures
        </div>
        {sensor.measures.map((m) => (
          <div key={m} className="text-slate-300 text-sm">
            • {m}
          </div>
        ))}
      </div>

      <div className="z-10">
        <div className="text-slate-500 text-xs font-mono tracking-widest uppercase mb-1">
          Interface
        </div>
        <div className="text-slate-400 text-xs font-mono">{sensor.interface}</div>
      </div>

      {/* Live readings */}
      <div className="z-10 border-t border-slate-700/50 pt-3 space-y-2">
        <div className="text-slate-500 text-xs font-mono tracking-widest uppercase">
          Latest Reading
        </div>
        {sensor.dataKeys.map((key) => {
          const val = reading?.[key];
          return (
            <div key={key} className="flex justify-between items-center">
              <span className="text-slate-400 text-xs capitalize">
                {key.replace(/_/g, " ")}
              </span>
              <span className={`text-sm font-bold ${sensor.color}`}>
                {val != null ? `${val} ${sensor.units[key] || ""}` : "—"}
              </span>
            </div>
          );
        })}
        {reading?.timestamp && (
          <div className="text-slate-600 text-xs text-right font-mono">
            {new Date(reading.timestamp).toLocaleTimeString()}
          </div>
        )}
      </div>
    </div>
  );
}

function DeviceCard({ device }) {
  const isOnline = device.status === "online";
  return (
    <div className="glass-panel rounded-xl p-4 flex items-center justify-between border border-slate-700/40 hover:border-cyan-500/30 transition-all duration-300">
      <div className="flex items-center gap-3">
        <StatusDot status={device.status} />
        <div>
          <div className="text-slate-200 text-sm font-mono font-semibold">
            {device.device_code}
          </div>
          <div className="text-slate-500 text-xs">{device.device_type}</div>
        </div>
      </div>
      <div className="text-right">
        <div
          className={`text-xs font-mono font-bold uppercase ${
            isOnline ? "text-emerald-400" : "text-red-400"
          }`}
        >
          {device.status}
        </div>
        {device.last_seen && (
          <div className="text-slate-600 text-xs">
            {new Date(device.last_seen).toLocaleTimeString()}
          </div>
        )}
      </div>
    </div>
  );
}

function ArchNode({ node, isLast }) {
  return (
    <div className="flex flex-col items-center gap-1">
      <div className="glass-panel rounded-xl p-4 flex flex-col items-center gap-2 w-32 border border-cyan-500/20 hover:border-cyan-400/40 transition-all duration-300">
        <span className="text-2xl">{node.icon}</span>
        <span className="text-cyan-400 text-xs font-mono font-bold text-center leading-tight">
          {node.label}
        </span>
      </div>
      {!isLast && (
        <div className="text-slate-600 text-xl font-mono">↓</div>
      )}
    </div>
  );
}

/* ─────────────────── MAIN PAGE ─────────────────── */

export default function HardwarePage() {
  const { status, latest, devices, loading, error } = useSensor();
  const { history } = useSensorHistory(null, 10);
  const [activeTab, setActiveTab] = useState("sensors");

  const mode = status?.mode || "simulation";

  return (
    <MainLayout>
      {/* Header */}
      <div className="mb-10 mt-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-5xl font-bold text-slate-100 tracking-tight">
            Hardware{" "}
            <span className="text-cyan-400">Control</span>
          </h1>
          <p className="text-slate-400 text-lg font-light tracking-wide mt-2 max-w-2xl">
            IoT sensor telemetry, device health, and ESP32 integration status
          </p>
        </div>
        <ModeBadge mode={mode} />
      </div>

      {/* Status bar */}
      {status && (
        <div className="grid grid-cols-3 sm:grid-cols-5 gap-4 mb-10">
          {[
            { label: "Total Devices", value: status.total_devices, color: "text-cyan-400" },
            { label: "Online", value: status.online_devices, color: "text-emerald-400" },
            { label: "Offline", value: status.offline_devices, color: "text-red-400" },
            { label: "Poll Interval", value: `${status.sensor_poll_interval_ms / 1000}s`, color: "text-slate-300" },
            { label: "Offline Timeout", value: `${status.sensor_offline_timeout_ms / 1000}s`, color: "text-slate-300" },
          ].map((s) => (
            <div key={s.label} className="glass-panel rounded-xl p-3 text-center border border-slate-700/40">
              <div className={`text-2xl font-bold ${s.color}`}>{s.value}</div>
              <div className="text-slate-500 text-xs font-mono mt-1">{s.label}</div>
            </div>
          ))}
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-2 mb-8 border-b border-slate-700/50 pb-0">
        {[
          { id: "sensors", label: "Sensors" },
          { id: "devices", label: "Devices" },
          { id: "architecture", label: "Architecture" },
          { id: "history", label: "History" },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-5 py-2.5 text-sm font-mono tracking-widest uppercase transition-all duration-200 border-b-2 -mb-px ${
              activeTab === tab.id
                ? "text-cyan-400 border-cyan-400"
                : "text-slate-500 border-transparent hover:text-slate-300"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Loading / error */}
      {loading && (
        <div className="text-cyan-500 font-mono tracking-widest animate-pulse py-8">
          CONNECTING TO SENSOR ARRAY...
        </div>
      )}
      {error && (
        <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4 text-red-400 text-sm font-mono mb-6">
          ⚠ SENSOR API ERROR: {error}
        </div>
      )}

      {/* ── Tab: SENSORS ── */}
      {activeTab === "sensors" && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {SENSOR_MANIFEST.map((sensor) => (
            <SensorCard key={sensor.id} sensor={sensor} latestData={latest} />
          ))}
        </div>
      )}

      {/* ── Tab: DEVICES ── */}
      {activeTab === "devices" && (
        <div className="space-y-3">
          {devices.length === 0 && !loading && (
            <div className="text-slate-500 font-mono py-6 text-center">
              No devices registered yet.{" "}
              {mode === "simulation" ? "POST to /api/sensors/telemetry to register a device." : "Connect your ESP32."}
            </div>
          )}
          {devices.map((d) => (
            <DeviceCard key={d.device_code} device={d} />
          ))}
        </div>
      )}

      {/* ── Tab: ARCHITECTURE ── */}
      {activeTab === "architecture" && (
        <div className="flex flex-col items-center gap-0 py-6">
          <div className="mb-6 text-slate-400 text-sm font-mono tracking-widest">DATA FLOW PIPELINE</div>
          <div className="flex flex-col items-center gap-0">
            {/* Sensors row */}
            <div className="flex flex-wrap justify-center gap-4 mb-2">
              {SENSOR_MANIFEST.map((s) => (
                <div
                  key={s.id}
                  className={`glass-panel rounded-xl px-4 py-2 text-center border ${s.border}`}
                >
                  <span className="text-xl">{s.icon}</span>
                  <div className={`text-xs font-mono ${s.color}`}>{s.name}</div>
                </div>
              ))}
            </div>
            <div className="text-slate-600 text-xl font-mono">↓</div>
            {/* Architecture chain */}
            {SYSTEM_ARCH.map((node, i) => (
              <ArchNode key={node.id} node={node} isLast={i === SYSTEM_ARCH.length - 1} />
            ))}
          </div>
        </div>
      )}

      {/* ── Tab: HISTORY ── */}
      {activeTab === "history" && (
        <div className="overflow-x-auto">
          <table className="w-full text-sm font-mono">
            <thead>
              <tr className="text-slate-500 text-xs uppercase tracking-widest border-b border-slate-700/50">
                {["Device", "Timestamp", "Temp °C", "Humidity %", "PM2.5", "PM10", "Soil %", "Rain", "Source"].map(
                  (h) => (
                    <th key={h} className="text-left py-3 px-2">
                      {h}
                    </th>
                  )
                )}
              </tr>
            </thead>
            <tbody>
              {history.length === 0 && (
                <tr>
                  <td colSpan={9} className="py-6 text-center text-slate-500">
                    No history yet. POST telemetry to populate.
                  </td>
                </tr>
              )}
              {history.map((row, i) => (
                <tr
                  key={i}
                  className="border-b border-slate-700/30 hover:bg-slate-800/30 transition-colors"
                >
                  <td className="py-2 px-2 text-cyan-400">{row.device_code}</td>
                  <td className="py-2 px-2 text-slate-400">
                    {row.timestamp ? new Date(row.timestamp).toLocaleTimeString() : "—"}
                  </td>
                  <td className="py-2 px-2 text-orange-400">{row.temperature ?? "—"}</td>
                  <td className="py-2 px-2 text-blue-400">{row.humidity ?? "—"}</td>
                  <td className="py-2 px-2 text-sky-400">{row.pm25 ?? "—"}</td>
                  <td className="py-2 px-2 text-sky-300">{row.pm10 ?? "—"}</td>
                  <td className="py-2 px-2 text-green-400">{row.soil_moisture ?? "—"}</td>
                  <td className="py-2 px-2 text-blue-300">{row.rainfall ?? "—"}</td>
                  <td className="py-2 px-2">
                    <span
                      className={`px-2 py-0.5 rounded text-xs ${
                        row.source === "simulation"
                          ? "bg-amber-500/10 text-amber-400"
                          : "bg-emerald-500/10 text-emerald-400"
                      }`}
                    >
                      {row.source || "—"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </MainLayout>
  );
}
