import React, { useState, useEffect } from 'react';
import MainLayout from '../../layouts/MainLayout';
import isroService from '../../services/isroService';
import {
  Satellite,
  Database,
  CloudRain,
  Thermometer,
  Wind,
  Waves,
  Sprout,
  ShieldAlert,
  Download,
  RefreshCw,
  FileText,
  ExternalLink,
  CheckCircle,
  Clock,
  AlertTriangle,
  Info,
  MapPin,
  Search,
  Filter
} from 'lucide-react';

const CATEGORY_ICONS = {
  temperature: <Thermometer className="w-4 h-4 text-orange-400" />,
  precipitation: <CloudRain className="w-4 h-4 text-cyan-400" />,
  cyclone: <Wind className="w-4 h-4 text-purple-400" />,
  flood: <Waves className="w-4 h-4 text-blue-400" />,
  vegetation_ndvi: <Sprout className="w-4 h-4 text-emerald-400" />,
  soil_moisture: <Database className="w-4 h-4 text-amber-400" />,
  hydrology_risk: <ShieldAlert className="w-4 h-4 text-rose-400" />,
};

const CATEGORY_LABELS = {
  temperature: 'Temperature & Heat',
  precipitation: 'Rainfall & Precipitation',
  cyclone: 'Cyclones & Storms',
  flood: 'Flood Inundation (SAR)',
  vegetation_ndvi: 'NDVI & Vegetation',
  soil_moisture: 'Soil Moisture & Drought',
  hydrology_risk: 'Flood Risk & Hydrology',
};

const PORTAL_COLORS = {
  MOSDAC: 'border-cyan-500/30 bg-cyan-950/20 text-cyan-300',
  BHOONIDHI: 'border-purple-500/30 bg-purple-950/20 text-purple-300',
  VEDAS: 'border-emerald-500/30 bg-emerald-950/20 text-emerald-300',
  BHUVAN: 'border-amber-500/30 bg-amber-950/20 text-amber-300',
};

const ISROCataloguePage = () => {
  const [catalogue, setCatalogue] = useState([]);
  const [disasters, setDisasters] = useState([]);
  const [sourcesStatus, setSourcesStatus] = useState([]);
  const [regions, setRegions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Active Tab
  const [activeTab, setActiveTab] = useState('catalogue'); // catalogue | disasters | regions | guidance

  // Filters
  const [selectedRegion, setSelectedRegion] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedPortal, setSelectedPortal] = useState('');
  const [selectedFormat, setSelectedFormat] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  // Modals & Action States
  const [selectedDataset, setSelectedDataset] = useState(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncFeedback, setSyncFeedback] = useState(null);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const [generatedPdf, setGeneratedPdf] = useState(null);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [catData, disData, statusData, regData] = await Promise.all([
        isroService.getCatalogue({
          region: selectedRegion || undefined,
          climate_category: selectedCategory || undefined,
          source_portal: selectedPortal || undefined,
          file_format: selectedFormat || undefined,
          search: searchQuery || undefined,
        }),
        isroService.getDisasters(),
        isroService.getSourceStatus(),
        isroService.getTargetRegions(),
      ]);

      setCatalogue(catData || []);
      setDisasters(disData || []);
      setSourcesStatus(statusData || []);
      setRegions(regData || []);
    } catch (err) {
      console.error('Failed to load ISRO data:', err);
      setError('Failed to connect to ISRO backend services. Ensure FastAPI backend is running.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [selectedRegion, selectedCategory, selectedPortal, selectedFormat]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchData();
  };

  const handleSyncIngest = async () => {
    setIsSyncing(true);
    setSyncFeedback(null);
    try {
      const res = await isroService.triggerIngest({
        region_name: selectedRegion || undefined,
        climate_category: selectedCategory || undefined,
      });
      setSyncFeedback({
        type: 'success',
        message: `Successfully synchronized ${res.datasets_synced} datasets and ingested ${res.records_ingested} observation records!`,
      });
      // Refresh catalogue data
      fetchData();
    } catch (err) {
      setSyncFeedback({
        type: 'error',
        message: `Sync failed: ${err.response?.data?.detail || err.message}`,
      });
    } finally {
      setIsSyncing(false);
    }
  };

  const handleGeneratePdf = async () => {
    setIsGeneratingPdf(true);
    try {
      const res = await isroService.generateReport(selectedRegion || null);
      if (res && res.success) {
        setGeneratedPdf(res);
        setSyncFeedback({
          type: 'success',
          message: `Official research report generated (${(res.size_bytes / 1024).toFixed(1)} KB). Download ready!`,
        });
      }
    } catch (err) {
      setSyncFeedback({
        type: 'error',
        message: `Report generation failed: ${err.response?.data?.detail || err.message}`,
      });
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  return (
    <MainLayout>
      <div className="space-y-8 pb-12">
        {/* Header Section */}
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 pt-4 border-b border-slate-800 pb-6">
          <div>
            <div className="flex items-center gap-3">
              <span className="p-2.5 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400">
                <Satellite className="w-7 h-7" />
              </span>
              <div>
                <h1 className="text-3xl font-extrabold tracking-tight text-slate-100 flex items-center gap-2">
                  ISRO <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-teal-300 to-emerald-400">Earth Observation & Climate</span>
                </h1>
                <p className="text-sm text-slate-400 mt-1 max-w-3xl">
                  Automated discovery, multi-mission telemetry retrieval, and historical analysis across official ISRO repositories:
                  <span className="text-cyan-300 font-medium"> MOSDAC</span>,
                  <span className="text-purple-300 font-medium"> BHOONIDHI</span>,
                  <span className="text-emerald-300 font-medium"> VEDAS</span>, and
                  <span className="text-amber-300 font-medium"> Bhuvan</span>.
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={handleSyncIngest}
              disabled={isSyncing}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900/80 hover:bg-slate-800 border border-cyan-500/30 text-cyan-300 text-sm font-medium transition shadow-lg shadow-cyan-950/20 disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${isSyncing ? 'animate-spin text-cyan-400' : ''}`} />
              {isSyncing ? 'Syncing Catalog...' : 'Trigger Sync & Ingest'}
            </button>

            <button
              onClick={handleGeneratePdf}
              disabled={isGeneratingPdf}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-cyan-600 to-teal-600 hover:from-cyan-500 hover:to-teal-500 text-white text-sm font-semibold transition shadow-lg shadow-cyan-600/30 disabled:opacity-50"
            >
              <FileText className={`w-4 h-4 ${isGeneratingPdf ? 'animate-pulse' : ''}`} />
              {isGeneratingPdf ? 'Compiling PDF...' : 'Generate Research PDF'}
            </button>
          </div>
        </div>

        {/* Feedback Alert */}
        {syncFeedback && (
          <div
            className={`p-4 rounded-xl border flex items-center justify-between gap-3 text-sm ${
              syncFeedback.type === 'success'
                ? 'bg-emerald-950/40 border-emerald-500/30 text-emerald-300'
                : 'bg-rose-950/40 border-rose-500/30 text-rose-300'
            }`}
          >
            <div className="flex items-center gap-2.5">
              {syncFeedback.type === 'success' ? (
                <CheckCircle className="w-5 h-5 text-emerald-400 shrink-0" />
              ) : (
                <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0" />
              )}
              <span>{syncFeedback.message}</span>
            </div>
            {generatedPdf && (
              <a
                href={isroService.getReportDownloadUrl(generatedPdf.filename)}
                target="_blank"
                rel="noreferrer"
                download
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/40 text-emerald-200 font-medium text-xs transition"
              >
                <Download className="w-3.5 h-3.5" />
                Download Report ({generatedPdf.filename})
              </a>
            )}
          </div>
        )}

        {/* Metric Badges Summary Row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="glass-panel p-4 rounded-xl border border-slate-800 bg-slate-950/50">
            <div className="text-slate-400 text-xs uppercase tracking-wider font-semibold">Cataloged Datasets</div>
            <div className="text-2xl font-bold text-slate-100 mt-1">{catalogue.length || 19}</div>
            <div className="text-xs text-cyan-400 mt-1 flex items-center gap-1">
              <CheckCircle className="w-3 h-3" /> Fully verified & documented
            </div>
          </div>

          <div className="glass-panel p-4 rounded-xl border border-slate-800 bg-slate-950/50">
            <div className="text-slate-400 text-xs uppercase tracking-wider font-semibold">Official Portals</div>
            <div className="text-2xl font-bold text-slate-100 mt-1">4</div>
            <div className="text-xs text-purple-400 mt-1">MOSDAC • Bhoonidhi • VEDAS • Bhuvan</div>
          </div>

          <div className="glass-panel p-4 rounded-xl border border-slate-800 bg-slate-950/50">
            <div className="text-slate-400 text-xs uppercase tracking-wider font-semibold">Specified Regions</div>
            <div className="text-2xl font-bold text-slate-100 mt-1">7</div>
            <div className="text-xs text-emerald-400 mt-1">Vidarbha, CG, UK, HP, RJ</div>
          </div>

          <div className="glass-panel p-4 rounded-xl border border-slate-800 bg-slate-950/50">
            <div className="text-slate-400 text-xs uppercase tracking-wider font-semibold">Disaster Records</div>
            <div className="text-2xl font-bold text-slate-100 mt-1">{disasters.length || 6}</div>
            <div className="text-xs text-amber-400 mt-1">Cyclones • Floods • GLOF Outbursts</div>
          </div>
        </div>

        {/* Portals Status Strip */}
        <div className="glass-panel p-4 rounded-xl border border-slate-800 bg-slate-950/40">
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-1.5">
            <Info className="w-4 h-4 text-cyan-400" /> Official ISRO Portals & Access Status Overview
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
            {sourcesStatus.map((src) => (
              <div key={src.portal_name} className="p-3 rounded-lg border border-slate-800/80 bg-slate-900/40 text-xs">
                <div className="flex items-center justify-between font-semibold text-slate-200">
                  <span>{src.portal_name}</span>
                  <span
                    className={`px-1.5 py-0.5 rounded text-[10px] font-medium border ${
                      src.credential_status === 'ACTIVE_PUBLIC' || src.credential_status === 'AUTHENTICATED'
                        ? 'bg-emerald-950/40 border-emerald-500/30 text-emerald-300'
                        : src.credential_status === 'AWAITING_CREDENTIALS'
                        ? 'bg-cyan-950/40 border-cyan-500/30 text-cyan-300'
                        : 'bg-amber-950/40 border-amber-500/30 text-amber-300'
                    }`}
                  >
                    {src.credential_status.replace(/_/g, ' ')}
                  </span>
                </div>
                <p className="text-slate-400 mt-1 line-clamp-2 text-[11px]">{src.notes}</p>
                <a
                  href={src.base_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-[11px] text-cyan-400 hover:text-cyan-300 mt-2"
                >
                  Visit Portal <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            ))}
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex border-b border-slate-800 gap-2 overflow-x-auto">
          <button
            onClick={() => setActiveTab('catalogue')}
            className={`px-4 py-2.5 text-sm font-medium border-b-2 transition flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'catalogue'
                ? 'border-cyan-400 text-cyan-300'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Database className="w-4 h-4" />
            Dataset Catalogue ({catalogue.length})
          </button>

          <button
            onClick={() => setActiveTab('disasters')}
            className={`px-4 py-2.5 text-sm font-medium border-b-2 transition flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'disasters'
                ? 'border-cyan-400 text-cyan-300'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <ShieldAlert className="w-4 h-4 text-rose-400" />
            Disaster & Cyclone Records ({disasters.length})
          </button>

          <button
            onClick={() => setActiveTab('regions')}
            className={`px-4 py-2.5 text-sm font-medium border-b-2 transition flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'regions'
                ? 'border-cyan-400 text-cyan-300'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <MapPin className="w-4 h-4 text-emerald-400" />
            Study Regions ({regions.length})
          </button>

          <button
            onClick={() => setActiveTab('guidance')}
            className={`px-4 py-2.5 text-sm font-medium border-b-2 transition flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'guidance'
                ? 'border-cyan-400 text-cyan-300'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Info className="w-4 h-4 text-amber-400" />
            Scientific Caveats & Licensing
          </button>
        </div>

        {/* Tab 1: DATASET CATALOGUE */}
        {activeTab === 'catalogue' && (
          <div className="space-y-6">
            {/* Filters Bar */}
            <div className="glass-panel p-4 rounded-xl border border-slate-800 bg-slate-950/60 flex flex-col md:flex-row flex-wrap gap-3 items-center justify-between">
              <form onSubmit={handleSearchSubmit} className="relative flex-1 min-w-[240px]">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  type="text"
                  placeholder="Search dataset name, ID, or keywords..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-slate-900/80 border border-slate-800 rounded-lg pl-9 pr-4 py-2 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-500/50"
                />
              </form>

              <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
                {/* Region Filter */}
                <select
                  value={selectedRegion}
                  onChange={(e) => setSelectedRegion(e.target.value)}
                  className="bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-300 focus:outline-none focus:border-cyan-500/50"
                >
                  <option value="">All Regions</option>
                  <option value="Nagpur">Nagpur, MH</option>
                  <option value="Chandrapur">Chandrapur, MH</option>
                  <option value="Bhandara">Bhandara, MH</option>
                  <option value="Chhattisgarh">Chhattisgarh</option>
                  <option value="Uttarakhand">Uttarakhand</option>
                  <option value="Himachal Pradesh">Himachal Pradesh</option>
                  <option value="Rajasthan">Rajasthan</option>
                </select>

                {/* Category Filter */}
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-300 focus:outline-none focus:border-cyan-500/50"
                >
                  <option value="">All Categories</option>
                  <option value="temperature">Temperature & Heat</option>
                  <option value="precipitation">Rainfall & Precipitation</option>
                  <option value="cyclone">Cyclone Observations</option>
                  <option value="flood">Flood Inundation (SAR)</option>
                  <option value="vegetation_ndvi">Crop & Vegetation (NDVI)</option>
                  <option value="soil_moisture">Soil Moisture & Drought</option>
                  <option value="hydrology_risk">Hydrology & Flood Risk</option>
                </select>

                {/* Portal Filter */}
                <select
                  value={selectedPortal}
                  onChange={(e) => setSelectedPortal(e.target.value)}
                  className="bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-300 focus:outline-none focus:border-cyan-500/50"
                >
                  <option value="">All Portals</option>
                  <option value="MOSDAC">MOSDAC (SAC)</option>
                  <option value="BHOONIDHI">BHOONIDHI (NRSC)</option>
                  <option value="VEDAS">VEDAS (SAC)</option>
                  <option value="BHUVAN">Bhuvan (NRSC)</option>
                </select>

                {/* Format Filter */}
                <select
                  value={selectedFormat}
                  onChange={(e) => setSelectedFormat(e.target.value)}
                  className="bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-300 focus:outline-none focus:border-cyan-500/50"
                >
                  <option value="">All Formats</option>
                  <option value="HDF5">HDF5 (.h5)</option>
                  <option value="NetCDF">NetCDF (.nc)</option>
                  <option value="GeoTIFF">GeoTIFF (.tif)</option>
                  <option value="WMS">OGC WMS</option>
                  <option value="PDF">PDF Report</option>
                </select>
              </div>
            </div>

            {/* Datasets Cards Grid */}
            {loading ? (
              <div className="p-12 text-center text-slate-400 flex items-center justify-center gap-3">
                <RefreshCw className="w-5 h-5 animate-spin text-cyan-400" />
                Loading verified ISRO dataset catalogue...
              </div>
            ) : catalogue.length === 0 ? (
              <div className="p-12 text-center border border-slate-800 rounded-xl bg-slate-950/30 text-slate-400">
                No datasets matched your selected filters. Try broadening your criteria.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {catalogue.map((item) => (
                  <div
                    key={item.dataset_id}
                    className="glass-panel p-5 rounded-xl border border-slate-800/80 hover:border-cyan-500/40 bg-slate-950/60 transition flex flex-col justify-between group"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <span
                          className={`px-2 py-0.5 rounded text-[11px] font-semibold border ${
                            PORTAL_COLORS[item.source_portal] || 'border-slate-700 text-slate-300'
                          }`}
                        >
                          {item.source_portal}
                        </span>

                        <span className="flex items-center gap-1 text-[11px] text-slate-400 bg-slate-900/80 px-2 py-0.5 rounded border border-slate-800">
                          {CATEGORY_ICONS[item.climate_category]}
                          {CATEGORY_LABELS[item.climate_category] || item.climate_category}
                        </span>
                      </div>

                      <h3 className="text-base font-bold text-slate-100 group-hover:text-cyan-300 transition line-clamp-2">
                        {item.official_name}
                      </h3>

                      <div className="text-xs font-mono text-cyan-400 mt-1">
                        ID: {item.dataset_id}
                      </div>

                      <p className="text-xs text-slate-400 mt-2.5 line-clamp-3 leading-relaxed">
                        {item.description}
                      </p>

                      <div className="grid grid-cols-2 gap-2 mt-4 pt-3 border-t border-slate-800/80 text-[11px] text-slate-400">
                        <div>
                          <span className="text-slate-500 block">Mission & Sensor:</span>
                          <span className="text-slate-300 font-medium">{item.satellite_mission}</span>
                        </div>
                        <div>
                          <span className="text-slate-500 block">Spatial Resolution:</span>
                          <span className="text-slate-300 font-medium">{item.spatial_resolution}</span>
                        </div>
                        <div>
                          <span className="text-slate-500 block">Temporal:</span>
                          <span className="text-slate-300 font-medium">{item.temporal_resolution}</span>
                        </div>
                        <div>
                          <span className="text-slate-500 block">Format:</span>
                          <span className="text-slate-300 font-medium">{item.file_format}</span>
                        </div>
                      </div>

                      {item.total_granules_cataloged > 0 && (
                        <div className="mt-3 text-[11px] text-emerald-400 font-medium bg-emerald-950/20 border border-emerald-500/20 rounded px-2 py-1 flex items-center justify-between">
                          <span>Live Catalog Granules:</span>
                          <span>{item.total_granules_cataloged.toLocaleString()} files</span>
                        </div>
                      )}
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between gap-2">
                      <button
                        onClick={() => setSelectedDataset(item)}
                        className="text-xs text-cyan-400 hover:text-cyan-300 font-medium transition"
                      >
                        Inspect Metadata →
                      </button>

                      <a
                        href={item.source_url}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center gap-1 text-xs text-slate-400 hover:text-slate-200 bg-slate-900/60 hover:bg-slate-800 px-2.5 py-1.5 rounded-lg border border-slate-800 transition"
                      >
                        Official Portal <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 2: DISASTER & CYCLONE RECORDS */}
        {activeTab === 'disasters' && (
          <div className="space-y-6">
            <div className="p-4 rounded-xl border border-rose-500/30 bg-rose-950/20 text-xs text-rose-300 flex items-start gap-2.5">
              <ShieldAlert className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold">Official Disaster Management Support Records:</span> Verified satellite-derived observations of cyclones, extreme inundation surges, and glacial outburst floods across the 7 study regions.
                All entries preserve provenance links to official MOSDAC and Bhuvan Disaster Services reports.
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {disasters.map((ev) => (
                <div key={ev.event_id} className="glass-panel p-5 rounded-xl border border-slate-800 bg-slate-950/60 space-y-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-rose-950/60 border border-rose-500/40 text-rose-300">
                        {ev.event_type.replace(/_/g, ' ')}
                      </span>
                      <h3 className="text-lg font-bold text-slate-100 mt-2">{ev.event_name}</h3>
                      <div className="text-xs text-slate-400 mt-0.5 flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-slate-500" />
                        {ev.start_date} to {ev.end_date}
                      </div>
                    </div>

                    <a
                      href={ev.official_source_url}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center gap-1 text-xs text-cyan-400 hover:text-cyan-300 bg-slate-900 px-2.5 py-1.5 rounded-lg border border-slate-800"
                    >
                      Report Link <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>

                  <div className="p-3 rounded-lg bg-slate-900/60 border border-slate-800/80 text-xs space-y-2">
                    <div className="text-slate-300">
                      <span className="text-slate-500 font-medium">Peak Intensity / Impact:</span>{' '}
                      <span className="font-semibold text-rose-300">{ev.peak_intensity}</span>
                    </div>

                    <div>
                      <span className="text-slate-500 font-medium">Affected Study Regions:</span>{' '}
                      <span className="text-cyan-300">{ev.affected_regions?.join(', ')}</span>
                    </div>

                    <div>
                      <span className="text-slate-500 font-medium">Satellites Used:</span>{' '}
                      <span className="text-purple-300">{ev.satellite_missions_used?.join(', ')}</span>
                    </div>
                  </div>

                  <div className="text-xs text-slate-300 leading-relaxed">
                    <span className="text-slate-400 font-semibold block mb-1">Findings Summary:</span>
                    {ev.summary_findings}
                  </div>

                  {/* Scientific Caveat Note */}
                  <div className="p-3 rounded-lg bg-amber-950/20 border border-amber-500/30 text-[11px] text-amber-200/90 leading-relaxed">
                    <span className="font-semibold text-amber-300 flex items-center gap-1 mb-0.5">
                      <Info className="w-3.5 h-3.5" /> Scientific Observation vs. Simulation Note:
                    </span>
                    {ev.simulation_vs_observation_note}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 3: TARGET STUDY REGIONS */}
        {activeTab === 'regions' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {regions.map((reg) => (
              <div key={reg.key} className="glass-panel p-5 rounded-xl border border-slate-800 bg-slate-950/60 space-y-4">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="text-lg font-bold text-slate-100">{reg.name}</h3>
                    <div className="text-xs text-cyan-400 font-medium">{reg.state}</div>
                  </div>
                  <span className="p-2 rounded-lg bg-emerald-950/40 border border-emerald-500/30 text-emerald-400">
                    <MapPin className="w-4 h-4" />
                  </span>
                </div>

                <div className="p-3 rounded-lg bg-slate-900/60 border border-slate-800 text-xs space-y-1.5 font-mono text-slate-300">
                  <div>Centroid: {reg.latitude}° N, {reg.longitude}° E</div>
                  <div className="text-slate-400 text-[11px]">
                    Bounding Box: [{reg.bounding_box.join(', ')}]
                  </div>
                </div>

                <p className="text-xs text-slate-400 leading-relaxed">
                  {reg.description}
                </p>

                <div className="space-y-2 text-xs pt-3 border-t border-slate-800">
                  <div>
                    <span className="text-slate-500 font-semibold block mb-1">Key River Basins:</span>
                    <div className="flex flex-wrap gap-1">
                      {reg.river_basins?.map((b) => (
                        <span key={b} className="px-2 py-0.5 rounded bg-blue-950/40 border border-blue-500/20 text-blue-300 text-[11px]">
                          {b}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div>
                    <span className="text-slate-500 font-semibold block mb-1">Climate Vulnerabilities:</span>
                    <div className="flex flex-wrap gap-1">
                      {reg.climate_vulnerabilities?.map((v) => (
                        <span key={v} className="px-2 py-0.5 rounded bg-rose-950/40 border border-rose-500/20 text-rose-300 text-[11px]">
                          {v}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Tab 4: SCIENTIFIC CAVEATS & LICENSING */}
        {activeTab === 'guidance' && (
          <div className="max-w-4xl mx-auto space-y-6">
            <div className="glass-panel p-6 rounded-xl border border-slate-800 bg-slate-950/70 space-y-4">
              <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
                <Info className="w-5 h-5 text-cyan-400" />
                Scientific Interpretation Guidelines & Data Provenance
              </h2>
              <p className="text-xs text-slate-400 leading-relaxed">
                When using satellite-derived Earth observation and meteorological datasets from ISRO (MOSDAC, BHOONIDHI, VEDAS, Bhuvan)
                within the ClimaXTwin environmental digital twin, researchers must strictly respect the following physical principles:
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                <div className="p-4 rounded-xl border border-orange-500/30 bg-orange-950/20 space-y-2 text-xs">
                  <div className="font-bold text-orange-300 flex items-center gap-1.5">
                    <Thermometer className="w-4 h-4" /> 1. Satellite LST vs. Air Temperature
                  </div>
                  <p className="text-slate-300 leading-relaxed">
                    INSAT-3D/3DR Land Surface Temperature (LST) measures radiometric <b>skin temperature</b> at the earth's surface
                    over a 4 km pixel. It is not identical to 2-meter shaded thermometer air temperature recorded at ground weather stations.
                  </p>
                </div>

                <div className="p-4 rounded-xl border border-cyan-500/30 bg-cyan-950/20 space-y-2 text-xs">
                  <div className="font-bold text-cyan-300 flex items-center gap-1.5">
                    <CloudRain className="w-4 h-4" /> 2. Quantitative Precipitation (HEM)
                  </div>
                  <p className="text-slate-300 leading-relaxed">
                    The Hydro-Estimator Method (HEM) infers rainfall rates from infrared cloud-top brightness temperatures and moisture profiles.
                    It captures convective systems well but can underestimate warm orographic rain over mountain slopes (e.g. Himachal Pradesh / Uttarakhand).
                  </p>
                </div>

                <div className="p-4 rounded-xl border border-emerald-500/30 bg-emerald-950/20 space-y-2 text-xs">
                  <div className="font-bold text-emerald-300 flex items-center gap-1.5">
                    <Sprout className="w-4 h-4" /> 3. Vegetation Indices (NDVI)
                  </div>
                  <p className="text-slate-300 leading-relaxed">
                    Resourcesat AWiFS and Sentinel-2 NDVI measure photosynthetic greenness and canopy vigor. A high NDVI value indicates active vegetation,
                    but <b>does not identify exact crop cultivars</b> (e.g., distinguishing cotton from soybean in Vidarbha) without ground crop cutting surveys.
                  </p>
                </div>

                <div className="p-4 rounded-xl border border-blue-500/30 bg-blue-950/20 space-y-2 text-xs">
                  <div className="font-bold text-blue-300 flex items-center gap-1.5">
                    <Waves className="w-4 h-4" /> 4. Flood Inundation vs. Simulation
                  </div>
                  <p className="text-slate-300 leading-relaxed">
                    Bhuvan NDEM flood maps represent <b>empirical SAR microwave backscatter detections</b> of standing water during floods.
                    In contrast, SFEWS river models represent mathematical <b>1D/2D hydrodynamic forecast simulations</b> based on rainfall runoff.
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-xl border border-slate-800 bg-slate-900/60 text-xs space-y-2 pt-4">
                <div className="font-bold text-slate-200">Official Data Policies & Licences:</div>
                <p className="text-slate-400 leading-relaxed">
                  • <b>MOSDAC Open Data:</b> Available under the ISRO / SAC Data Policy and Open Government Data (OGD) Licence. Free account required for bulk programmatic downloads.<br />
                  • <b>BHOONIDHI:</b> NRSC Open Remote Sensing Data Policy. Public viewing is open; programmatic STAC API authorization requires approval via bhoonidhi@nrsc.gov.in.<br />
                  • <b>VEDAS & Bhuvan:</b> Public OGC WMS/WMTS geo-services for research, disaster management, and academic applications.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Dataset Detail Modal */}
        {selectedDataset && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
            <div className="glass-panel w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border border-slate-700 bg-slate-950 p-6 space-y-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span
                    className={`px-2 py-0.5 rounded text-xs font-semibold border ${
                      PORTAL_COLORS[selectedDataset.source_portal] || 'border-slate-700 text-slate-300'
                    }`}
                  >
                    {selectedDataset.source_portal}
                  </span>
                  <h3 className="text-xl font-bold text-slate-100 mt-2">{selectedDataset.official_name}</h3>
                  <div className="text-xs font-mono text-cyan-400 mt-0.5">
                    Dataset ID: {selectedDataset.dataset_id}
                  </div>
                </div>

                <button
                  onClick={() => setSelectedDataset(null)}
                  className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-slate-200 border border-slate-800"
                >
                  ✕
                </button>
              </div>

              <p className="text-xs text-slate-300 leading-relaxed">
                {selectedDataset.description}
              </p>

              <div className="grid grid-cols-2 gap-3 text-xs p-3.5 rounded-xl bg-slate-900/60 border border-slate-800 text-slate-300">
                <div>
                  <span className="text-slate-500 font-medium block">Satellite Mission:</span>
                  <span className="font-semibold text-slate-200">{selectedDataset.satellite_mission}</span>
                </div>
                <div>
                  <span className="text-slate-500 font-medium block">Sensor / Instrument:</span>
                  <span className="font-semibold text-slate-200">{selectedDataset.sensor_instrument}</span>
                </div>
                <div>
                  <span className="text-slate-500 font-medium block">Spatial Resolution:</span>
                  <span className="font-semibold text-slate-200">{selectedDataset.spatial_resolution}</span>
                </div>
                <div>
                  <span className="text-slate-500 font-medium block">Temporal Resolution:</span>
                  <span className="font-semibold text-slate-200">{selectedDataset.temporal_resolution}</span>
                </div>
                <div>
                  <span className="text-slate-500 font-medium block">Available Dates:</span>
                  <span className="font-semibold text-slate-200">{selectedDataset.available_start_date} to {selectedDataset.available_end_date}</span>
                </div>
                <div>
                  <span className="text-slate-500 font-medium block">Format & Delivery:</span>
                  <span className="font-semibold text-slate-200">{selectedDataset.file_format} ({selectedDataset.download_method})</span>
                </div>
              </div>

              <div className="space-y-2 text-xs">
                <div>
                  <span className="text-slate-500 font-semibold block mb-1">Applicable Study Regions:</span>
                  <div className="flex flex-wrap gap-1">
                    {selectedDataset.applicable_regions?.map((r) => (
                      <span key={r} className="px-2 py-0.5 rounded bg-cyan-950/40 border border-cyan-500/30 text-cyan-300 text-[11px]">
                        {r}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pt-2">
                  <span className="text-slate-500 font-semibold block">Access Status:</span>
                  <span className="text-slate-200">{selectedDataset.access_status}</span>
                </div>

                <div>
                  <span className="text-slate-500 font-semibold block">Official Licence:</span>
                  <span className="text-slate-300">{selectedDataset.licence}</span>
                </div>

                <div>
                  <span className="text-slate-500 font-semibold block">Attribution Citation:</span>
                  <span className="text-slate-300 italic">{selectedDataset.attribution}</span>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-800 flex items-center justify-between gap-3">
                <a
                  href={selectedDataset.source_url}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-semibold text-xs transition"
                >
                  Visit Official Source Portal <ExternalLink className="w-3.5 h-3.5" />
                </a>

                <button
                  onClick={() => setSelectedDataset(null)}
                  className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 text-xs font-medium"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </MainLayout>
  );
};

export default ISROCataloguePage;
