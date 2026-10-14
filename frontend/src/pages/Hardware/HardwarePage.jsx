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
    id: "bme280",
    name: "BME280",
    fullName: "Environmental Sensor (Temp, Humidity, Pressure)",
    icon: "🌡️",
    measures: ["Ambient Temperature (°C)", "Relative Humidity (%)", "Atmospheric Pressure (hPa)"],
    interface: "I2C (SDA GPIO 8, SCL GPIO 9)",
    dataKeys: ["bme280_temperature", "bme280_humidity", "bme280_pressure"],
    units: { bme280_temperature: "°C", bme280_humidity: "%", bme280_pressure: "hPa" },
    color: "text-orange-400",
    glow: "bg-orange-500/10",
    border: "border-orange-500/30",
  },
  {
    id: "bh1750",
    name: "BH1750 / GY-30",
    fullName: "Ambient Light Sensor",
    icon: "☀️",
    measures: ["Ambient Illumination (lux)"],
    interface: "I2C (SDA GPIO 8, SCL GPIO 9)",
    dataKeys: ["bh1750_illuminance"],
    units: { bh1750_illuminance: "lux" },
    color: "text-amber-400",
    glow: "bg-amber-500/10",
    border: "border-amber-500/30",
  },
  {
    id: "yl83",
    name: "YL-83 / LM393",
    fullName: "Raindrop Sensing Board & Module",
    icon: "🌧️",
    measures: ["Rain Detected (Yes/No)", "Rain Sensor Raw ADC", "Rain Status"],
    interface: "Analog (GPIO 4 / ADC1_CH3) & Digital (GPIO 5)",
    dataKeys: ["yl83_rain_detected", "yl83_rain_raw", "yl83_rain_status"],
    units: { yl83_rain_detected: "", yl83_rain_raw: "ADC", yl83_rain_status: "" },
    color: "text-blue-400",
    glow: "bg-blue-500/10",
    border: "border-blue-500/30",
  },
  {
    id: "soil",
    name: "Capacitive Soil Moisture v1.2",
    fullName: "Soil Moisture Sensor Probe",
    icon: "🌱",
    measures: ["Soil Moisture (%)", "Raw ADC Reading", "Soil Condition"],
    interface: "Analog (GPIO 6 / ADC1_CH5)",
    dataKeys: ["soil_moisture_percent", "soil_moisture_raw", "soil_condition"],
    units: { soil_moisture_percent: "%", soil_moisture_raw: "ADC", soil_condition: "" },
    color: "text-emerald-400",
    glow: "bg-emerald-500/10",
    border: "border-emerald-500/30",
  },
  {
    id: "ds18b20",
    name: "DS18B20",
    fullName: "Waterproof Temperature Probe (1m Stainless)",
    icon: "🧊",
    measures: ["Probe Temperature (°C)"],
    interface: "OneWire (GPIO 7, 4.7kΩ Pull-up)",
    dataKeys: ["ds18b20_temperature"],
    units: { ds18b20_temperature: "°C" },
    color: "text-cyan-400",
    glow: "bg-cyan-500/10",
    border: "border-cyan-500/30",
  },
  {
    id: "ph",
    name: "E-201-C + pH-4502C",
    fullName: "Analog Liquid pH Sensor Kit",
    icon: "🧪",
    measures: ["pH Value", "pH Sensor Status", "Calibration Status"],
    interface: "Analog (GPIO 1 / ADC1_CH0, via Divider)",
    dataKeys: ["ph_value", "ph_status", "ph_calibration_status"],
    units: { ph_value: "pH", ph_status: "", ph_calibration_status: "" },
    color: "text-purple-400",
    glow: "bg-purple-500/10",
    border: "border-purple-500/30",
  },
  {
    id: "tds",
    name: "Analog TDS Kit",
    fullName: "Total Dissolved Solids Water Probe",
    icon: "💧",
    measures: ["TDS (ppm)", "TDS Sensor Status", "Calibration Status"],
    interface: "Analog (GPIO 2 / ADC1_CH1, via Divider)",
    dataKeys: ["tds_ppm", "tds_status", "tds_calibration_status"],
    units: { tds_ppm: "ppm", tds_status: "", tds_calibration_status: "" },
    color: "text-sky-400",
    glow: "bg-sky-500/10",
    border: "border-sky-500/30",
  },
  {
    id: "turbidity",
    name: "Analog Turbidity Kit",
    fullName: "Optical Water Turbidity Sensor",
    icon: "🌊",
    measures: ["Turbidity Raw ADC", "Turbidity (NTU when calibrated)", "Water Clarity Status"],
    interface: "Analog (GPIO 3 / ADC1_CH2, via Divider)",
    dataKeys: ["turbidity_ntu", "turbidity_raw", "water_clarity_status"],
    units: { turbidity_ntu: "NTU", turbidity_raw: "ADC", water_clarity_status: "" },
    color: "text-indigo-400",
    glow: "bg-indigo-500/10",
    border: "border-indigo-500/30",
  },
];

const SYSTEM_HARDWARE = [
  {
    title: "Primary Microcontroller",
    name: "ESP32-S3 DevKit (WROOM-1, N16R8)",
    details: "16MB Flash, 8MB PSRAM, Wi-Fi 4 + BLE 5, Dual USB-C, PCB Trace Antenna",
    icon: "⚡",
    status: "Active Controller",
  },
  {
    title: "Display Interface",
    name: "Configurable I2C Display Module",
    details: "Primary: 16x2 Character LCD (PCF8574 I2C) | Option B: 0.96\" SSD1306 OLED",
    icon: "📺",
    status: "Configurable Firmware",
  },
  {
    title: "3-Level Alert Beacon",
    name: "Tri-Color Physical Status LEDs",
    details: "Green (Normal - GPIO 10) | Yellow (Warning - GPIO 11) | Red (Critical - GPIO 12)",
    icon: "🚨",
    status: "Hardware Alarms Active",
  },
  {
    title: "Electrical Protection Inventory",
    name: "Resistors & Voltage Dividers",
    details: "1x 4.7kΩ (DS18B20 OneWire Pull-up) | 3x 220Ω (LED Resistors) | 2x 1kΩ & 2x 2kΩ (5V->3.3V ADC Voltage Dividers)",
    icon: "🔌",
    status: "3.3V Logic Safe",
  },
];

const SYSTEM_ARCH = [
  { id: "esp32", label: "ESP32-S3 Node", icon: "⚡", desc: "Reads 8 sensor modules, displays status on LCD/OLED, controls 3-level LED beacon" },
  { id: "backend", label: "FastAPI Telemetry Service", icon: "🖥️", desc: "Ingests JSON payloads, evaluates thresholds, logs sensor health" },
  { id: "db", label: "PostgreSQL / Supabase", icon: "🗄️", desc: "Stores time-series sensor readings, device status, and alert logs" },
  { id: "ml", label: "AI Climate Engine", icon: "🤖", desc: "Microclimate trends, water quality index, and irrigation recommendations" },
  { id: "twin", label: "3D Digital Twin", icon: "🌐", desc: "Real-time Three.js visualization of physical environmental twin" },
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
      {isReal ? "REAL SENSOR MODE (ESP32-S3)" : "SIMULATION MODE"}
    </div>
  );
}

function StatusDot({ status }) {
  const color =
    status === "online" || status === "active"
      ? "bg-emerald-400"
      : status === "simulated" || status === "warning"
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
  const reading = latestData ? Object.values(latestData)[0] : null;

  return (
    <div
      className={`relative glass-panel rounded-2xl p-5 flex flex-col gap-4 border ${sensor.border} overflow-hidden transition-all duration-300 hover:scale-[1.01] hover:shadow-lg`}
    >
      {/* corner glow */}
      <div className={`absolute -top-8 -right-8 w-24 h-24 rounded-full blur-2xl ${sensor.glow}`} />

      <div className="flex items-center justify-between z-10">
        <div className="flex items-center gap-3">
          <span className="text-3xl">{sensor.icon}</span>
          <div>
            <div className={`font-bold text-base ${sensor.color}`}>{sensor.name}</div>
            <div className="text-slate-400 text-xs">{sensor.fullName}</div>
          </div>
        </div>
        <span className="text-xs font-mono px-2 py-1 rounded bg-slate-900/80 border border-slate-700 text-slate-300">
          {reading ? (reading.bme280_temperature != null || reading.ph_value != null ? "Connected" : "Simulated") : "Standby"}
        </span>
      </div>

      <div className="z-10 space-y-1">
        <div className="text-slate-500 text-xs font-mono tracking-widest uppercase">Measures</div>
        {sensor.measures.map((m) => (
          <div key={m} className="text-slate-300 text-sm">
            • {m}
          </div>
        ))}
      </div>

      <div className="z-10">
        <div className="text-slate-500 text-xs font-mono tracking-widest uppercase mb-1">
          Hardware Interface
        </div>
        <div className="text-slate-400 text-xs font-mono bg-slate-950/60 p-2 rounded border border-slate-800">
          {sensor.interface}
        </div>
      </div>

      {/* Live readings */}
      <div className="z-10 border-t border-slate-700/50 pt-3 space-y-2">
        <div className="text-slate-500 text-xs font-mono tracking-widest uppercase flex items-center justify-between">
          <span>Latest Reading</span>
          {reading?.timestamp && (
            <span className="text-slate-600 text-[10px] lowercase font-sans">
              {new Date(reading.timestamp).toLocaleTimeString()}
            </span>
          )}
        </div>
        {sensor.dataKeys.map((key) => {
          const rawVal = reading?.[key];
          let formattedVal = rawVal;
          if (rawVal === true) formattedVal = "Yes";
          if (rawVal === false) formattedVal = "No";

          return (
            <div key={key} className="flex justify-between items-center text-xs">
              <span className="text-slate-400 capitalize">
                {key.replace(/_/g, " ")}
              </span>
              <span className={`font-mono font-bold ${sensor.color}`}>
                {formattedVal != null && formattedVal !== ""
                  ? `${formattedVal} ${sensor.units[key] || ""}`
                  : "—"}
              </span>
            </div>
          );
        })}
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
      <div className="glass-panel rounded-xl p-4 flex flex-col items-center gap-2 w-48 border border-cyan-500/20 hover:border-cyan-400/40 transition-all duration-300 text-center">
        <span className="text-2xl">{node.icon}</span>
        <span className="text-cyan-400 text-xs font-mono font-bold leading-tight">
          {node.label}
        </span>
        <span className="text-[10px] text-slate-400 font-sans leading-tight">
          {node.desc}
        </span>
      </div>
      {!isLast && <div className="text-slate-600 text-xl font-mono">↓</div>}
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
            Hardware <span className="text-cyan-400">Node Control</span>
          </h1>
          <p className="text-slate-400 text-lg font-light tracking-wide mt-2 max-w-2xl">
            ESP32-S3 IoT Sensor Array, 3-Level LED Beacon, Water & Soil Probes Overview
          </p>
        </div>
        <ModeBadge mode={mode} />
      </div>

      {/* Status bar */}
      {status && (
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 mb-10">
          {[
            { label: "Total Devices", value: status.total_devices, color: "text-cyan-400" },
            { label: "Online", value: status.online_devices, color: "text-emerald-400" },
            { label: "Offline", value: status.offline_devices, color: "text-red-400" },
            { label: "Active Sensors", value: "8 Modules", color: "text-amber-400" },
            { label: "MCU Board", value: "ESP32-S3 DevKit", color: "text-purple-400" },
          ].map((s) => (
            <div key={s.label} className="glass-panel rounded-xl p-3 text-center border border-slate-700/40">
              <div className={`text-2xl font-bold ${s.color}`}>{s.value}</div>
              <div className="text-slate-500 text-xs font-mono mt-1">{s.label}</div>
            </div>
          ))}
        </div>
      )}

      {/* Hardware inventory section */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 mb-8">
        {SYSTEM_HARDWARE.map((hw) => (
          <div key={hw.title} className="glass-panel border border-slate-700/50 rounded-xl p-4 flex gap-3">
            <span className="text-3xl">{hw.icon}</span>
            <div>
              <div className="text-xs font-mono text-cyan-400 uppercase font-bold">{hw.title}</div>
              <div className="text-slate-200 text-sm font-semibold mt-0.5">{hw.name}</div>
              <div className="text-slate-400 text-xs mt-1 leading-snug">{hw.details}</div>
              <div className="mt-2 text-[10px] font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded inline-block">
                {hw.status}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-8 border-b border-slate-700/50 pb-0 overflow-x-auto">
        {[
          { id: "sensors", label: "8 Finalized Sensors" },
          { id: "devices", label: "ESP32 Devices" },
          { id: "architecture", label: "System Architecture" },
          { id: "history", label: "Telemetry History" },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-5 py-2.5 text-sm font-mono tracking-widest uppercase transition-all duration-200 border-b-2 -mb-px whitespace-nowrap ${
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
          CONNECTING TO ESP32-S3 SENSOR ARRAY...
        </div>
      )}
      {error && (
        <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4 text-red-400 text-sm font-mono mb-6">
          ⚠ SENSOR API ERROR: {error}
        </div>
      )}

      {/* ── Tab: SENSORS ── */}
      {activeTab === "sensors" && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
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
              {mode === "simulation" ? "POST to /api/sensors/telemetry to register a device." : "Connect your ESP32-S3."}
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
          <div className="mb-6 text-slate-400 text-sm font-mono tracking-widest">ESP32-S3 TELEMETRY PIPELINE</div>
          <div className="flex flex-col items-center gap-0">
            {/* Sensors row */}
            <div className="flex flex-wrap justify-center gap-3 mb-4 max-w-4xl">
              {SENSOR_MANIFEST.map((s) => (
                <div
                  key={s.id}
                  className={`glass-panel rounded-xl px-3 py-2 text-center border ${s.border}`}
                >
                  <span className="text-lg">{s.icon}</span>
                  <div className={`text-xs font-mono ${s.color}`}>{s.name}</div>
                </div>
              ))}
            </div>
            <div className="text-slate-600 text-xl font-mono mb-2">↓</div>
            {/* Architecture chain */}
            {SYSTEM_ARCH.map((node, i) => (
              <ArchNode key={node.id} node={node} isLast={i === SYSTEM_ARCH.length - 1} />
            ))}
          </div>
        </div>
      )}

      {/* ── Tab: HISTORY ── */}
      {activeTab === "history" && (
        <div className="overflow-x-auto glass-panel p-4 rounded-xl border border-slate-700/40">
          <table className="w-full text-xs font-mono">
            <thead>
              <tr className="text-slate-500 uppercase tracking-widest border-b border-slate-700/50">
                <th className="text-left py-3 px-2">Device</th>
                <th className="text-left py-3 px-2">Time</th>
                <th className="text-left py-3 px-2">BME Temp (°C)</th>
                <th className="text-left py-3 px-2">Humidity (%)</th>
                <th className="text-left py-3 px-2">Press (hPa)</th>
                <th className="text-left py-3 px-2">Light (lux)</th>
                <th className="text-left py-3 px-2">Rain</th>
                <th className="text-left py-3 px-2">Soil (%)</th>
                <th className="text-left py-3 px-2">Probe Temp (°C)</th>
                <th className="text-left py-3 px-2">pH</th>
                <th className="text-left py-3 px-2">TDS (ppm)</th>
                <th className="text-left py-3 px-2">Turbidity</th>
                <th className="text-left py-3 px-2">LED Alert</th>
              </tr>
            </thead>
            <tbody>
              {history.length === 0 && (
                <tr>
                  <td colSpan={13} className="py-6 text-center text-slate-500">
                    No history recorded yet. Ingest ESP32 telemetry to populate rows.
                  </td>
                </tr>
              )}
              {history.map((row, i) => (
                <tr
                  key={i}
                  className="border-b border-slate-700/30 hover:bg-slate-800/30 transition-colors"
                >
                  <td className="py-2 px-2 text-cyan-400 font-bold">{row.device_code}</td>
                  <td className="py-2 px-2 text-slate-400">
                    {row.timestamp ? new Date(row.timestamp).toLocaleTimeString() : "—"}
                  </td>
                  <td className="py-2 px-2 text-orange-400">{row.bme280_temperature ?? "—"}</td>
                  <td className="py-2 px-2 text-blue-400">{row.bme280_humidity ?? "—"}</td>
                  <td className="py-2 px-2 text-indigo-300">{row.bme280_pressure ?? "—"}</td>
                  <td className="py-2 px-2 text-amber-400">{row.bh1750_illuminance ?? "—"}</td>
                  <td className="py-2 px-2 text-sky-400">{row.yl83_rain_detected ? "RAIN" : "CLEAR"}</td>
                  <td className="py-2 px-2 text-emerald-400">{row.soil_moisture_percent != null ? `${row.soil_moisture_percent}%` : "—"}</td>
                  <td className="py-2 px-2 text-cyan-300">{row.ds18b20_temperature ?? "—"}</td>
                  <td className="py-2 px-2 text-purple-400">{row.ph_value ?? "—"}</td>
                  <td className="py-2 px-2 text-sky-300">{row.tds_ppm ?? "—"}</td>
                  <td className="py-2 px-2 text-indigo-400">{row.turbidity_ntu ?? row.turbidity_raw ?? "—"}</td>
                  <td className="py-2 px-2">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        row.led_status === "GREEN"
                          ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                          : row.led_status === "YELLOW"
                          ? "bg-amber-500/20 text-amber-400 border border-amber-500/30"
                          : "bg-red-500/20 text-red-400 border border-red-500/30"
                      }`}
                    >
                      {row.led_status || "GREEN"}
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

