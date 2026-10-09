import React, { useState, useEffect } from 'react';
import MainLayout from '../../layouts/MainLayout';
import weatherService from '../../services/weatherService';
import { useClimate } from '../../hooks/useClimate';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

const LOCATION_PRESETS = [
  { label: 'New Delhi (Default)', lat: 28.6139, lon: 77.2090 },
  { label: 'London', lat: 51.5074, lon: -0.1278 },
  { label: 'Tokyo', lat: 35.6762, lon: 139.6503 },
  { label: 'New York', lat: 40.7128, lon: -74.0060 },
  { label: 'Sydney', lat: -33.8688, lon: 151.2093 }
];

const PARAMETERS = [
  { key: 'temperature', label: 'Temperature (°C)', color: '#f97316' },
  { key: 'humidity', label: 'Humidity (%)', color: '#38bdf8' },
  { key: 'precipitation', label: 'Precipitation (mm)', color: '#06b6d4' },
  { key: 'wind', label: 'Wind Speed (m/s)', color: '#10b981' },
  { key: 'pressure', label: 'Pressure (kPa)', color: '#a855f7' },
  { key: 'solar_radiation', label: 'Solar Radiation (kW/m²)', color: '#eab308' }
];

const ClimatePage = () => {
  const { history, loading: historyLoading } = useClimate();
  const [lat, setLat] = useState(28.6139);
  const [lon, setLon] = useState(77.2090);
  const [startDate, setStartDate] = useState('2026-01-01');
  const [endDate, setEndDate] = useState('2026-01-07');
  const [selectedParam, setSelectedParam] = useState('temperature');
  const [nasaData, setNasaData] = useState([]);
  const [nasaSource, setNasaSource] = useState('NASA POWER API');
  const [nasaLoading, setNasaLoading] = useState(true);
  const [nasaError, setNasaError] = useState(null);

  const fetchNasaTelemetry = async () => {
    setNasaLoading(true);
    setNasaError(null);
    try {
      const sDate = startDate.replace(/-/g, '');
      const eDate = endDate.replace(/-/g, '');
      const res = await weatherService.getNasaClimateData(lat, lon, sDate, eDate);
      if (res && res.series) {
        setNasaData(res.series);
        setNasaSource(res.source || 'NASA POWER API');
      }
    } catch (err) {
      setNasaError('Failed to fetch NASA POWER dataset.');
    } finally {
      setNasaLoading(false);
    }
  };

  useEffect(() => {
    fetchNasaTelemetry();
  }, [lat, lon, startDate, endDate]);

  const activeParamObj = PARAMETERS.find(p => p.key === selectedParam) || PARAMETERS[0];

  return (
    <MainLayout>
      <div className="mb-6 mt-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-4xl font-bold text-slate-100 mb-2 tracking-tight">
              Climate <span className="text-cyan-400">Telemetry & NASA POWER</span>
            </h1>
            <p className="text-slate-400 font-light tracking-wide max-w-xl">
              Satellite observations, historical trends & NASA POWER meteorological telemetry.
            </p>
          </div>
          <span className="px-3 py-1 rounded-full text-xs font-mono font-bold tracking-widest uppercase bg-indigo-500/10 text-indigo-400 border border-indigo-500/30">
            🛰️ {nasaSource}
          </span>
        </div>
      </div>

      {/* NASA POWER Interactive Selector Panel */}
      <div className="glass-panel border border-cyan-500/20 rounded-2xl p-6 mb-8">
        <h2 className="text-xs font-mono uppercase tracking-widest text-cyan-400 mb-4 flex items-center gap-2">
          <span>🛰️</span> NASA POWER Telemetry Query Controls
        </h2>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <div>
            <label className="text-slate-400 text-xs font-mono uppercase block mb-1">Preset Location</label>
            <select
              onChange={(e) => {
                const preset = LOCATION_PRESETS.find(p => p.label === e.target.value);
                if (preset) {
                  setLat(preset.lat);
                  setLon(preset.lon);
                }
              }}
              className="w-full bg-slate-950/80 border border-slate-700 rounded-xl px-3 py-2 text-slate-200 text-xs font-mono focus:border-cyan-400 outline-none"
            >
              {LOCATION_PRESETS.map(p => (
                <option key={p.label} value={p.label}>{p.label}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-slate-400 text-xs font-mono uppercase block mb-1">Latitude</label>
            <input
              type="number"
              step="0.0001"
              value={lat}
              onChange={(e) => setLat(parseFloat(e.target.value) || 0)}
              className="w-full bg-slate-950/80 border border-slate-700 rounded-xl px-3 py-2 text-slate-200 text-xs font-mono focus:border-cyan-400 outline-none"
            />
          </div>

          <div>
            <label className="text-slate-400 text-xs font-mono uppercase block mb-1">Longitude</label>
            <input
              type="number"
              step="0.0001"
              value={lon}
              onChange={(e) => setLon(parseFloat(e.target.value) || 0)}
              className="w-full bg-slate-950/80 border border-slate-700 rounded-xl px-3 py-2 text-slate-200 text-xs font-mono focus:border-cyan-400 outline-none"
            />
          </div>

          <div>
            <label className="text-slate-400 text-xs font-mono uppercase block mb-1">Start Date</label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full bg-slate-950/80 border border-slate-700 rounded-xl px-3 py-2 text-slate-200 text-xs font-mono focus:border-cyan-400 outline-none"
            />
          </div>

          <div>
            <label className="text-slate-400 text-xs font-mono uppercase block mb-1">End Date</label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full bg-slate-950/80 border border-slate-700 rounded-xl px-3 py-2 text-slate-200 text-xs font-mono focus:border-cyan-400 outline-none"
            />
          </div>
        </div>

        {/* Parameter Tabs */}
        <div className="mt-5 flex flex-wrap gap-2 pt-4 border-t border-slate-800">
          <span className="text-slate-400 text-xs font-mono uppercase self-center mr-2">Parameter:</span>
          {PARAMETERS.map(p => (
            <button
              key={p.key}
              onClick={() => setSelectedParam(p.key)}
              className={`text-xs px-3 py-1.5 rounded-lg font-mono transition-all ${
                selectedParam === p.key
                  ? 'bg-cyan-500/30 text-cyan-300 border border-cyan-400/50 shadow-[0_0_10px_rgba(6,182,212,0.3)]'
                  : 'text-slate-400 hover:text-cyan-300 hover:bg-slate-800'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* NASA POWER Chart Panel */}
      <div className="glass-panel border border-cyan-500/20 rounded-2xl p-6 mb-8">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-lg font-semibold text-slate-200">
            NASA POWER Satellite Trajectory ({activeParamObj.label})
          </h2>
          <span className="text-xs text-slate-400 font-mono">
            Lat: {lat}, Lon: {lon}
          </span>
        </div>

        {nasaLoading ? (
          <div className="text-cyan-500 font-mono tracking-widest animate-pulse py-12 text-center">
            FETCHING NASA SATELLITE TELEMETRY...
          </div>
        ) : nasaError ? (
          <div className="text-red-400 font-mono py-8 text-center">{nasaError}</div>
        ) : (
          <ResponsiveContainer width="100%" height={340}>
            <LineChart data={nasaData} margin={{ top: 5, right: 30, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="date" tick={{ fill: '#94a3b8', fontSize: 12 }} />
              <YAxis tick={{ fill: '#94a3b8', fontSize: 12 }} domain={['auto', 'auto']} />
              <Tooltip contentStyle={{ background: 'rgba(15, 23, 42, 0.95)', border: '1px solid #06b6d4', borderRadius: '8px' }} />
              <Legend />
              <Line
                type="monotone"
                dataKey={selectedParam}
                stroke={activeParamObj.color}
                strokeWidth={3}
                dot={{ r: 4, fill: activeParamObj.color }}
                activeDot={{ r: 6 }}
                name={activeParamObj.label}
                connectNulls={true}
              />
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* Sensor DB History Chart Panel */}
      <div className="glass-panel border border-slate-700/50 rounded-2xl p-6">
        <h2 className="text-lg font-semibold text-slate-200 mb-4">Database Telemetry History</h2>
        {historyLoading ? (
          <div className="text-slate-500 font-mono py-6">Loading database history...</div>
        ) : (
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={history} margin={{ top: 5, right: 30, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis dataKey="timestamp" tick={{ fill: '#94a3b8', fontSize: 12 }} />
              <YAxis tick={{ fill: '#94a3b8', fontSize: 12 }} />
              <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: '8px' }} />
              <Legend />
              <Line type="monotone" dataKey="temperature" stroke="#f97316" strokeWidth={2} dot={false} name="Temp (°C)" />
              <Line type="monotone" dataKey="humidity" stroke="#38bdf8" strokeWidth={2} dot={false} name="Humidity (%)" />
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>
    </MainLayout>
  );
};

export default ClimatePage;
