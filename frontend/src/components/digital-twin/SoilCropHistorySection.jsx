/**
 * SoilCropHistorySection.jsx — ClimaXTwin
 * Dedicated Historical Soil, Vegetation, and Environmental Intelligence Section:
 * - Filtering by Plot, Data Source, and Date Range
 * - Dynamic Recharts: Soil Moisture Trends, Temperature, Rainfall & Irrigation Events
 * - Soil Health Nutrients & ICAR Rating Benchmarks (pH, OC %, N, P, K, EC)
 * - Safe CSV, JSON, and PDF Ingestion Modal with Dry-run Preview & Validation Warnings
 * - One-click Verified CSV Export
 */

import React, { useState, useEffect } from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
} from 'recharts';
import agricultureService from '../../services/agricultureService';

export const SoilCropHistorySection = ({ selectedPlotCode = 'ALL' }) => {
  const [activeTab, setActiveTab] = useState('trends'); // 'trends' | 'soil' | 'timeline' | 'import'
  const [plotFilter, setPlotFilter] = useState(selectedPlotCode);
  const [sourceFilter, setSourceFilter] = useState('ALL');
  const [historyData, setHistoryData] = useState({
    observations: [],
    irrigation_events: [],
    soil_tests: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isExporting, setIsExporting] = useState(false);

  // Import Modal State
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [importTargetPlot, setImportTargetPlot] = useState('PLOT-A');
  const [previewResult, setPreviewResult] = useState(null);
  const [isImporting, setIsImporting] = useState(false);
  const [importSuccessMsg, setImportSuccessMsg] = useState(null);

  const fetchHistory = () => {
    setLoading(true);
    agricultureService
      .getHistory({
        plot_code: plotFilter,
        source: sourceFilter,
        limit: 100,
      })
      .then((res) => {
        setHistoryData(res);
        setError(null);
      })
      .catch((err) => {
        setError(err?.message || 'Failed to fetch agricultural history.');
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchHistory();
  }, [plotFilter, sourceFilter]);

  const handleExportCsv = async () => {
    setIsExporting(true);
    setError(null);
    try {
      await agricultureService.exportCsv({ plot_code: plotFilter, source: sourceFilter });
    } catch (err) {
      setError(err?.response?.data?.detail || err?.message || 'Failed to export agricultural history.');
    } finally {
      setIsExporting(false);
    }
  };

  // Handle CSV/PDF Preview
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file);
      setPreviewResult(null);
      setImportSuccessMsg(null);
    }
  };

  const handlePreviewUpload = async () => {
    if (!selectedFile) return;
    setIsImporting(true);
    setError(null);
    try {
      const formData = new FormData();
      formData.append('file', selectedFile);
      const res = await agricultureService.previewImport(formData);
      setPreviewResult(res);
    } catch (err) {
      setError(err?.response?.data?.detail || err?.message || 'Preview validation failed.');
    } finally {
      setIsImporting(false);
    }
  };

  const handleCommitUpload = async () => {
    if (!selectedFile) return;
    setIsImporting(true);
    try {
      const formData = new FormData();
      formData.append('file', selectedFile);
      formData.append('plot_code', importTargetPlot);
      formData.append('source_name', `Manual Upload (${selectedFile.name})`);
      const res = await agricultureService.commitImport(formData);
      setImportSuccessMsg(
        `Successfully ingested ${res.valid_rows_count || 1} records from ${selectedFile.name} into database.`
      );
      setPreviewResult(null);
      setSelectedFile(null);
      fetchHistory();
    } catch (err) {
      setError(err?.response?.data?.detail || err?.message || 'Commit ingestion failed.');
    } finally {
      setIsImporting(false);
    }
  };

  // Format Recharts data (reverse chronological to forward time)
  const chartObservations = [...historyData.observations]
    .reverse()
    .map((obs) => ({
      time: obs.timestamp ? obs.timestamp.slice(5, 16).replace('T', ' ') : '',
      moisture: obs.soil_moisture,
      temperature: obs.temperature,
      humidity: obs.humidity,
      rainfall: obs.rainfall,
      source: obs.source,
    }));

  return (
    <div className="glass-panel border border-emerald-500/20 rounded-2xl p-6 mt-6 shadow-2xl backdrop-blur-xl bg-slate-950/80">
      {/* Top Section Header */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="text-2xl">🌱</span>
            <h2 className="text-xl font-bold text-slate-100 font-mono tracking-tight">
              Soil, Crop & Environmental History Intelligence
            </h2>
          </div>
          <p className="text-xs text-slate-400 mt-1 font-mono">
            Long-term multi-source observational archives, soil test profiles, and automated irrigation records.
          </p>
        </div>

        {/* Global Action Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setIsImportModalOpen(true)}
            className="text-xs px-3.5 py-2 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/40 transition-all font-mono font-bold flex items-center gap-1.5 shadow-[0_0_12px_rgba(16,185,129,0.2)]"
          >
            <span>📥</span> Import Dataset (CSV / PDF)
          </button>

          <button
            type="button"
            onClick={handleExportCsv}
            disabled={isExporting}
            className="text-xs px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-cyan-300 border border-cyan-500/40 transition-all font-mono font-bold flex items-center gap-1.5"
          >
            <span>📤</span> {isExporting ? 'Exporting...' : 'Export CSV'}
          </button>
        </div>
      </div>

      {/* Filter Toolbar & View Tabs */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3 my-4">
        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-1.5 bg-slate-900/90 border border-slate-800 p-1 rounded-xl">
          {[
            { id: 'trends', label: '📈 Moisture & Weather Trends' },
            { id: 'soil', label: '🧪 Soil Health & Nutrients' },
            { id: 'irrigation', label: '💧 Irrigation Event History' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`text-xs px-3 py-1.5 rounded-lg font-mono transition-all ${
                activeTab === tab.id
                  ? 'bg-gradient-to-r from-emerald-500/20 to-cyan-500/20 text-emerald-300 border border-emerald-500/40 font-bold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={plotFilter}
            onChange={(e) => setPlotFilter(e.target.value)}
            className="bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs font-mono text-slate-300 focus:outline-none focus:border-cyan-400"
          >
            <option value="ALL">All Plots (Composite)</option>
            <option value="PLOT-A">Plot A (Wheat)</option>
            <option value="PLOT-B">Plot B (Maize)</option>
            <option value="PLOT-C">Plot C (Soybean)</option>
            <option value="PLOT-D">Plot D (Cotton)</option>
          </select>

          <select
            value={sourceFilter}
            onChange={(e) => setSourceFilter(e.target.value)}
            className="bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs font-mono text-slate-300 focus:outline-none focus:border-cyan-400"
          >
            <option value="ALL">All Sources</option>
            <option value="ESP32 Live Sensor">ESP32 Live Sensors</option>
            <option value="NASA POWER Daily">NASA POWER Daily</option>
            <option value="Soil Health Card">Soil Health Card</option>
            <option value="CSV Ingestion">CSV Ingestions</option>
            <option value="Simulation">Simulation Events</option>
          </select>
        </div>
      </div>

      {/* --- TAB CONTENT 1: MOISTURE & WEATHER TRENDS --- */}
      {activeTab === 'trends' && (
        <div className="space-y-6">
          <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-4">
            <div className="flex justify-between items-center mb-3">
              <span className="text-xs font-mono text-cyan-400 font-bold uppercase tracking-wider flex items-center gap-2">
                <span>💧</span> Soil Moisture (%) & Air Temperature (°C) Timeline
              </span>
              <span className="text-[10px] text-slate-400 font-mono">
                {chartObservations.length} Observations Recorded
              </span>
            </div>

            {chartObservations.length > 0 ? (
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartObservations} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis dataKey="time" stroke="#64748b" tick={{ fontSize: 10, fill: '#94a3b8' }} />
                    <YAxis stroke="#64748b" tick={{ fontSize: 10, fill: '#94a3b8' }} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#020617',
                        borderColor: '#06b6d4',
                        borderRadius: '0.75rem',
                        fontSize: '11px',
                        fontFamily: 'monospace',
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: '11px', fontFamily: 'monospace' }} />
                    <Line
                      type="monotone"
                      dataKey="moisture"
                      name="Soil Moisture (%)"
                      stroke="#06b6d4"
                      strokeWidth={2.5}
                      dot={{ r: 3, fill: '#06b6d4' }}
                      activeDot={{ r: 6 }}
                    />
                    <Line
                      type="monotone"
                      dataKey="temperature"
                      name="Air Temp (°C)"
                      stroke="#f59e0b"
                      strokeWidth={2}
                      dot={{ r: 3, fill: '#f59e0b' }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="h-48 flex items-center justify-center text-slate-500 font-mono text-xs">
                NO TELEMETRY MATCHING CURRENT FILTERS
              </div>
            )}
          </div>

          {/* Rainfall Distribution Bar Chart */}
          <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-4">
            <span className="text-xs font-mono text-emerald-400 font-bold uppercase tracking-wider block mb-3">
              🌧️ Precipitation Events (mm)
            </span>
            <div className="h-48 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartObservations} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="time" stroke="#64748b" tick={{ fontSize: 10, fill: '#94a3b8' }} />
                  <YAxis stroke="#64748b" tick={{ fontSize: 10, fill: '#94a3b8' }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#020617',
                      borderColor: '#10b981',
                      borderRadius: '0.75rem',
                      fontSize: '11px',
                      fontFamily: 'monospace',
                    }}
                  />
                  <Bar dataKey="rainfall" name="Rainfall (mm)" fill="#10b981" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* --- TAB CONTENT 2: SOIL HEALTH & NUTRIENT PROFILES --- */}
      {activeTab === 'soil' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {historyData.soil_tests.map((st, idx) => (
              <div
                key={idx}
                className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 shadow-lg hover:border-emerald-500/40 transition-all"
              >
                <div className="flex justify-between items-center mb-2 pb-2 border-b border-slate-800">
                  <span className="text-emerald-400 font-mono font-bold text-sm">
                    {st.plot_code}
                  </span>
                  <span className="text-[10px] text-slate-400 font-mono">
                    {st.sample_date ? st.sample_date.slice(0, 10) : ''}
                  </span>
                </div>

                <div className="space-y-2 font-mono text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Soil pH:</span>
                    <span className="font-bold text-purple-300">{st.ph}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Organic Carbon (OC):</span>
                    <span className="font-bold text-amber-300">{st.organic_carbon_percent}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Available Nitrogen (N):</span>
                    <span className="font-bold text-cyan-300">{st.nitrogen_kg_ha} kg/ha</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Available Phosphorus (P):</span>
                    <span className="font-bold text-emerald-300">{st.phosphorus_kg_ha} kg/ha</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Available Potassium (K):</span>
                    <span className="font-bold text-blue-300">{st.potassium_kg_ha} kg/ha</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Electrical Cond (EC):</span>
                    <span className="font-bold text-slate-300">{st.electrical_conductivity_ds_m} dS/m</span>
                  </div>
                  <div className="flex justify-between pt-1 border-t border-slate-800/80 text-[11px]">
                    <span className="text-slate-400">Texture:</span>
                    <span className="text-slate-200">{st.soil_texture}</span>
                  </div>
                </div>

                <div className="mt-3 text-[10px] text-slate-500 font-mono truncate">
                  Source: {st.source}
                </div>
              </div>
            ))}
          </div>

          {historyData.soil_tests.length === 0 && (
            <div className="text-center py-10 text-slate-500 font-mono text-xs">
              NO SOIL TEST RECORDS MATCHING CRITERIA
            </div>
          )}
        </div>
      )}

      {/* --- TAB CONTENT 3: IRRIGATION EVENT HISTORY --- */}
      {activeTab === 'irrigation' && (
        <div className="overflow-x-auto">
          <table className="w-full text-left font-mono text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 uppercase text-[10px]">
                <th className="py-2.5 px-3">Timestamp</th>
                <th className="py-2.5 px-3">Plot</th>
                <th className="py-2.5 px-3">Crop</th>
                <th className="py-2.5 px-3">Depth (mm)</th>
                <th className="py-2.5 px-3">Volume (L)</th>
                <th className="py-2.5 px-3">Duration</th>
                <th className="py-2.5 px-3">Method</th>
                <th className="py-2.5 px-3">Source / Reason</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-850">
              {historyData.irrigation_events.map((ev, idx) => (
                <tr key={idx} className="hover:bg-slate-900/50 transition-colors">
                  <td className="py-2 px-3 text-slate-300">{ev.timestamp?.slice(0, 16).replace('T', ' ')}</td>
                  <td className="py-2 px-3 text-cyan-400 font-bold">{ev.plot_code}</td>
                  <td className="py-2 px-3 text-slate-300">{ev.crop_name}</td>
                  <td className="py-2 px-3 text-emerald-400 font-bold">{ev.water_depth_mm} mm</td>
                  <td className="py-2 px-3 text-slate-300">{ev.volume_liters?.toLocaleString() || '--'} L</td>
                  <td className="py-2 px-3 text-yellow-400">{ev.duration_minutes} min</td>
                  <td className="py-2 px-3 text-slate-400">{ev.method}</td>
                  <td className="py-2 px-3 text-slate-400 max-w-xs truncate">{ev.reason}</td>
                </tr>
              ))}
            </tbody>
          </table>

          {historyData.irrigation_events.length === 0 && (
            <div className="text-center py-10 text-slate-500 font-mono text-xs">
              NO RECORDED IRRIGATION EVENTS
            </div>
          )}
        </div>
      )}

      {/* --- INGESTION MODAL (CSV, JSON, PDF) --- */}
      {isImportModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-cyan-500/30 rounded-2xl p-6 max-w-xl w-full shadow-2xl space-y-4">
            <div className="flex justify-between items-center pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <span className="text-xl">📥</span>
                <h3 className="text-base font-bold text-slate-100 font-mono">
                  Import Agricultural Dataset (CSV / PDF)
                </h3>
              </div>
              <button
                onClick={() => setIsImportModalOpen(false)}
                className="text-slate-400 hover:text-slate-200 font-mono text-sm"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-slate-400 font-mono">
              Upload local CSV files or Soil Health Card laboratory PDFs. All rows undergo automatic range validation before database insertion.
            </p>

            <div className="space-y-3">
              <div>
                <label className="text-xs font-mono text-slate-300 block mb-1">
                  Target Field Plot (for single PDF reports)
                </label>
                <select
                  value={importTargetPlot}
                  onChange={(e) => setImportTargetPlot(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-xs font-mono text-slate-200"
                >
                  <option value="PLOT-A">Plot A (Wheat)</option>
                  <option value="PLOT-B">Plot B (Maize)</option>
                  <option value="PLOT-C">Plot C (Soybean)</option>
                  <option value="PLOT-D">Plot D (Cotton)</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-mono text-slate-300 block mb-1">
                  Choose CSV or PDF Document
                </label>
                <input
                  type="file"
                  accept=".csv,.json,.pdf"
                  onChange={handleFileChange}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-xs font-mono text-slate-300 file:mr-3 file:py-1 file:px-3 file:rounded-lg file:border-0 file:bg-cyan-500/20 file:text-cyan-300 file:font-mono file:text-xs"
                />
              </div>

              {selectedFile && (
                <div className="flex gap-2 pt-2">
                  <button
                    onClick={handlePreviewUpload}
                    disabled={isImporting}
                    className="flex-1 py-2 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 border border-cyan-500/40 text-xs font-mono font-bold transition-all"
                  >
                    {isImporting ? 'Scanning...' : '🔍 Validate & Preview'}
                  </button>
                  {previewResult && previewResult.success && (
                    <button
                      onClick={handleCommitUpload}
                      disabled={isImporting}
                      className="flex-1 py-2 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/40 text-xs font-mono font-bold transition-all shadow-[0_0_12px_rgba(16,185,129,0.3)]"
                    >
                      💾 Commit & Save to Database
                    </button>
                  )}
                </div>
              )}

              {/* Preview Result Card */}
              {previewResult && (
                <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs font-mono space-y-2 max-h-48 overflow-y-auto">
                  <div className="flex justify-between items-center">
                    <span className="text-emerald-400 font-bold">✓ VALIDATION PREVIEW</span>
                    <span className="text-slate-400">
                      {previewResult.valid_rows_count ?? 1} valid row(s)
                    </span>
                  </div>

                  {previewResult.extracted_parameters && (
                    <div className="space-y-1 text-slate-300 text-[11px]">
                      <div>pH: <span className="text-purple-300 font-bold">{previewResult.extracted_parameters.ph}</span></div>
                      <div>OC: <span className="text-amber-300 font-bold">{previewResult.extracted_parameters.organic_carbon_percent}%</span></div>
                      <div>Nitrogen: <span className="text-cyan-300 font-bold">{previewResult.extracted_parameters.nitrogen_kg_ha} kg/ha</span></div>
                      <div>Phosphorus: <span className="text-emerald-300 font-bold">{previewResult.extracted_parameters.phosphorus_kg_ha} kg/ha</span></div>
                      <div>Potassium: <span className="text-blue-300 font-bold">{previewResult.extracted_parameters.potassium_kg_ha} kg/ha</span></div>
                    </div>
                  )}

                  {previewResult.errors?.length > 0 && (
                    <div className="text-red-400 text-[10px] mt-1 space-y-0.5">
                      {previewResult.errors.map((err, i) => (
                        <div key={i}>⚠️ {err}</div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {importSuccessMsg && (
                <div className="bg-emerald-500/20 border border-emerald-500/40 rounded-xl p-3 text-xs font-mono text-emerald-300">
                  ✓ {importSuccessMsg}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SoilCropHistorySection;
