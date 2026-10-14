import React, { useState, useEffect } from 'react';
import MainLayout from '../../layouts/MainLayout';
import weatherService from '../../services/weatherService';
import isroService from '../../services/isroService';
import { useClimate } from '../../hooks/useClimate';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

const LOCATION_GROUPS = [
  {
    category: 'National Capital Territory',
    locations: [
      {
        id: 'delhi',
        city: 'New Delhi',
        stateOrRegion: 'National Capital Territory (Delhi)',
        state: 'Delhi (NCT)',
        classification: 'National Capital Territory',
        isRegionOnly: false,
        lat: 28.6139,
        lon: 77.2090,
        badge: 'National Capital',
        badgeColor: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/30'
      }
    ]
  },
  {
    category: 'Eastern Maharashtra (Region)',
    note: 'Eastern Maharashtra (Vidarbha) is a geographic and administrative division in Maharashtra State, not a separate state.',
    locations: [
      {
        id: 'nagpur',
        city: 'Nagpur',
        stateOrRegion: 'Eastern Maharashtra',
        state: 'Maharashtra',
        classification: 'Region (Eastern Maharashtra)',
        isRegionOnly: true,
        lat: 21.1458,
        lon: 79.0882,
        badge: 'Region (Maharashtra)',
        badgeColor: 'bg-amber-500/10 text-amber-300 border-amber-500/30'
      },
      {
        id: 'chandrapur',
        city: 'Chandrapur',
        stateOrRegion: 'Eastern Maharashtra',
        state: 'Maharashtra',
        classification: 'Region (Eastern Maharashtra)',
        isRegionOnly: true,
        lat: 19.9615,
        lon: 79.2961,
        badge: 'Region (Maharashtra)',
        badgeColor: 'bg-amber-500/10 text-amber-300 border-amber-500/30'
      },
      {
        id: 'bhandara',
        city: 'Bhandara',
        stateOrRegion: 'Eastern Maharashtra',
        state: 'Maharashtra',
        classification: 'Region (Eastern Maharashtra)',
        isRegionOnly: true,
        lat: 21.1714,
        lon: 79.6548,
        badge: 'Region (Maharashtra)',
        badgeColor: 'bg-amber-500/10 text-amber-300 border-amber-500/30'
      }
    ]
  },
  {
    category: 'Other States & Regions',
    locations: [
      {
        id: 'raipur',
        city: 'Raipur',
        stateOrRegion: 'Chhattisgarh',
        state: 'Chhattisgarh',
        classification: 'State (Representative City)',
        isRegionOnly: false,
        lat: 21.2514,
        lon: 81.6296,
        badge: 'State: Chhattisgarh',
        badgeColor: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30'
      },
      {
        id: 'dehradun',
        city: 'Dehradun',
        stateOrRegion: 'Uttarakhand',
        state: 'Uttarakhand',
        classification: 'State (Representative City)',
        isRegionOnly: false,
        lat: 30.3165,
        lon: 78.0322,
        badge: 'State: Uttarakhand',
        badgeColor: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30'
      },
      {
        id: 'shimla',
        city: 'Shimla',
        stateOrRegion: 'Himachal Pradesh',
        state: 'Himachal Pradesh',
        classification: 'State (Representative City)',
        isRegionOnly: false,
        lat: 31.1048,
        lon: 77.1734,
        badge: 'State: Himachal Pradesh',
        badgeColor: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30'
      },
      {
        id: 'jaipur',
        city: 'Jaipur',
        stateOrRegion: 'Rajasthan',
        state: 'Rajasthan',
        classification: 'State (Representative City)',
        isRegionOnly: false,
        lat: 26.9124,
        lon: 75.7873,
        badge: 'State: Rajasthan',
        badgeColor: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30'
      }
    ]
  },
  {
    category: 'International Reference Presets',
    locations: [
      {
        id: 'london',
        city: 'London',
        stateOrRegion: 'United Kingdom',
        state: 'UK',
        classification: 'International Reference',
        isRegionOnly: false,
        lat: 51.5074,
        lon: -0.1278,
        badge: 'International',
        badgeColor: 'bg-slate-500/10 text-slate-300 border-slate-500/30'
      },
      {
        id: 'tokyo',
        city: 'Tokyo',
        stateOrRegion: 'Japan',
        state: 'Japan',
        classification: 'International Reference',
        isRegionOnly: false,
        lat: 35.6762,
        lon: 139.6503,
        badge: 'International',
        badgeColor: 'bg-slate-500/10 text-slate-300 border-slate-500/30'
      },
      {
        id: 'new_york',
        city: 'New York',
        stateOrRegion: 'United States',
        state: 'USA',
        classification: 'International Reference',
        isRegionOnly: false,
        lat: 40.7128,
        lon: -74.0060,
        badge: 'International',
        badgeColor: 'bg-slate-500/10 text-slate-300 border-slate-500/30'
      },
      {
        id: 'sydney',
        city: 'Sydney',
        stateOrRegion: 'Australia',
        state: 'Australia',
        classification: 'International Reference',
        isRegionOnly: false,
        lat: -33.8688,
        lon: 151.2093,
        badge: 'International',
        badgeColor: 'bg-slate-500/10 text-slate-300 border-slate-500/30'
      }
    ]
  }
];

const ALL_LOCATIONS = LOCATION_GROUPS.flatMap(g => g.locations);

const PARAMETERS = [
  { key: 'temperature', nasaCode: 'T2M', label: 'Temperature (2m)', unit: '°C', color: '#f97316', desc: 'Temperature at 2 Meters' },
  { key: 'humidity', nasaCode: 'RH2M', label: 'Relative Humidity', unit: '%', color: '#38bdf8', desc: 'Relative Humidity at 2 Meters' },
  { key: 'precipitation', nasaCode: 'PRECTOTCORR', label: 'Precipitation', unit: 'mm/day', color: '#06b6d4', desc: 'Precipitation Corrected' },
  { key: 'wind', nasaCode: 'WS10M', label: 'Wind Speed (10m)', unit: 'm/s', color: '#10b981', desc: 'Wind Speed at 10 Meters' },
  { key: 'pressure', nasaCode: 'PS', label: 'Surface Pressure', unit: 'kPa', color: '#a855f7', desc: 'Surface Pressure' },
  { key: 'solar_radiation', nasaCode: 'ALLSKY_SFC_SW_DWN', label: 'Solar Insolation', unit: 'kW-hr/m²/day', color: '#eab308', desc: 'All Sky Insolation Incident on Horizontal Surface' }
];

const ClimatePage = () => {
  const { history, loading: historyLoading } = useClimate();
  const [selectedLocId, setSelectedLocId] = useState('delhi');
  const [lat, setLat] = useState(28.6139);
  const [lon, setLon] = useState(77.2090);
  const [startDate, setStartDate] = useState('2024-01-01');
  const [endDate, setEndDate] = useState('2024-01-03');
  const [selectedParam, setSelectedParam] = useState('temperature');
  const [nasaData, setNasaData] = useState([]);
  const [nasaSource, setNasaSource] = useState('NASA POWER API v2.0');
  const [nasaLoading, setNasaLoading] = useState(true);
  const [nasaError, setNasaError] = useState(null);

  const selectedLoc = ALL_LOCATIONS.find(l => l.id === selectedLocId) || {
    id: 'custom',
    city: 'Custom Coordinates',
    stateOrRegion: 'User Specified',
    state: 'N/A',
    classification: 'Custom Coordinate Entry',
    isRegionOnly: false,
    lat,
    lon,
    badge: 'Custom Location',
    badgeColor: 'bg-slate-700/40 text-slate-300 border-slate-600'
  };

  const handleLocationSelect = (locId) => {
    const loc = ALL_LOCATIONS.find(l => l.id === locId);
    if (loc) {
      setSelectedLocId(loc.id);
      setLat(loc.lat);
      setLon(loc.lon);
    }
  };

  const fetchNasaTelemetry = async () => {
    setNasaLoading(true);
    setNasaError(null);
    try {
      const sDate = startDate.replace(/-/g, '');
      const eDate = endDate.replace(/-/g, '');
      const res = await weatherService.getNasaClimateData(
        lat,
        lon,
        sDate,
        eDate,
        selectedLoc.city,
        selectedLoc.stateOrRegion
      );
      if (res && res.series && res.series.length > 0) {
        setNasaData(res.series);
        setNasaSource(res.source || 'NASA POWER Daily API v2.0');
      } else if (res && res.status === 'error') {
        setNasaError(res.message || 'NASA POWER API returned an error.');
        setNasaData([]);
      } else {
        setNasaData([]);
        setNasaError('No observations returned for this coordinate and date range.');
      }
    } catch (err) {
      setNasaError('Failed to fetch NASA POWER dataset. Check network connectivity or date range.');
      setNasaData([]);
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
            <p className="text-slate-400 font-light tracking-wide max-w-2xl text-sm">
              Official NASA POWER historical meteorological reanalysis (MERRA-2) and satellite-derived climate telemetry across Indian regions.
            </p>
          </div>
          <span className="px-3 py-1 rounded-full text-xs font-mono font-bold tracking-widest uppercase bg-indigo-500/10 text-indigo-400 border border-indigo-500/30">
            🛰️ {nasaSource}
          </span>
        </div>
      </div>

      {/* NASA POWER Interactive Selector Panel */}
      <div className="glass-panel border border-cyan-500/20 rounded-2xl p-6 mb-8">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 mb-4">
          <h2 className="text-xs font-mono uppercase tracking-widest text-cyan-400 flex items-center gap-2">
            <span>🛰️</span> NASA POWER Telemetry Query Controls
          </h2>
          <span className="text-[11px] font-mono text-slate-400">
            API: Temporal Daily Point (CERES/MERRA-2)
          </span>
        </div>

        {/* Quick Regional Selector Chips */}
        <div className="mb-5 pb-4 border-b border-slate-800">
          <div className="text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-2">
            Quick Select Regional Study Locations:
          </div>
          <div className="flex flex-wrap gap-2 items-center">
            {ALL_LOCATIONS.filter(l => l.stateOrRegion !== 'United Kingdom' && l.stateOrRegion !== 'Japan' && l.stateOrRegion !== 'United States' && l.stateOrRegion !== 'Australia').map(loc => (
              <button
                key={loc.id}
                onClick={() => handleLocationSelect(loc.id)}
                className={`text-xs px-2.5 py-1 rounded-lg font-mono transition-all flex items-center gap-1.5 ${
                  selectedLocId === loc.id
                    ? 'bg-cyan-500/30 text-cyan-300 border border-cyan-400/50 shadow-[0_0_8px_rgba(6,182,212,0.3)]'
                    : 'bg-slate-900/60 text-slate-400 border border-slate-800 hover:text-slate-200 hover:border-slate-700'
                }`}
              >
                <span className="font-semibold">{loc.city}</span>
                <span className="text-[10px] opacity-75">
                  ({loc.isRegionOnly ? 'Eastern MH' : loc.state.replace(' (Representative City)', '')})
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <div>
            <label className="text-slate-400 text-xs font-mono uppercase block mb-1">Preset Location</label>
            <select
              value={selectedLocId}
              onChange={(e) => handleLocationSelect(e.target.value)}
              className="w-full bg-slate-950/80 border border-slate-700 rounded-xl px-3 py-2 text-slate-200 text-xs font-mono focus:border-cyan-400 outline-none"
            >
              {LOCATION_GROUPS.map(group => (
                <optgroup key={group.category} label={group.category}>
                  {group.locations.map(loc => (
                    <option key={loc.id} value={loc.id}>
                      {loc.city} — {loc.stateOrRegion} {loc.isRegionOnly ? '(Region)' : ''}
                    </option>
                  ))}
                </optgroup>
              ))}
              {selectedLocId === 'custom' && (
                <option value="custom">Custom Coordinates ({lat.toFixed(2)}, {lon.toFixed(2)})</option>
              )}
            </select>
          </div>

          <div>
            <label className="text-slate-400 text-xs font-mono uppercase block mb-1">Latitude (°N)</label>
            <input
              type="number"
              step="0.0001"
              value={lat}
              onChange={(e) => {
                setLat(parseFloat(e.target.value) || 0);
                setSelectedLocId('custom');
              }}
              className="w-full bg-slate-950/80 border border-slate-700 rounded-xl px-3 py-2 text-slate-200 text-xs font-mono focus:border-cyan-400 outline-none"
            />
          </div>

          <div>
            <label className="text-slate-400 text-xs font-mono uppercase block mb-1">Longitude (°E)</label>
            <input
              type="number"
              step="0.0001"
              value={lon}
              onChange={(e) => {
                setLon(parseFloat(e.target.value) || 0);
                setSelectedLocId('custom');
              }}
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
              className={`text-xs px-3 py-1.5 rounded-lg font-mono transition-all flex items-center gap-1.5 ${
                selectedParam === p.key
                  ? 'bg-cyan-500/30 text-cyan-300 border border-cyan-400/50 shadow-[0_0_10px_rgba(6,182,212,0.3)]'
                  : 'text-slate-400 hover:text-cyan-300 hover:bg-slate-800'
              }`}
            >
              <span>{p.label}</span>
              <span className="text-[10px] opacity-75 font-mono">[{p.nasaCode}]</span>
            </button>
          ))}
        </div>
      </div>

      {/* Selected Location & Provenance Metadata Summary Card */}
      <div className="glass-panel border border-slate-800 rounded-2xl p-4 mb-6 bg-slate-950/40">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <div className="text-[11px] font-mono uppercase text-slate-500">Selected City</div>
            <div className="text-lg font-bold text-slate-100 flex items-center gap-2">
              <span>{selectedLoc.city}</span>
              <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full border ${selectedLoc.badgeColor}`}>
                {selectedLoc.badge}
              </span>
            </div>
          </div>

          <div>
            <div className="text-[11px] font-mono uppercase text-slate-500">State / Region Classification</div>
            <div className="text-sm font-semibold text-slate-200">
              {selectedLoc.stateOrRegion}
            </div>
            {selectedLoc.isRegionOnly ? (
              <div className="text-[11px] text-amber-400/90 font-mono mt-0.5">
                ★ Region in Maharashtra state (Vidarbha division)
              </div>
            ) : (
              <div className="text-[11px] text-slate-400 font-mono mt-0.5">
                {selectedLoc.classification}
              </div>
            )}
          </div>

          <div>
            <div className="text-[11px] font-mono uppercase text-slate-500">Verified Coordinates</div>
            <div className="text-sm font-mono text-cyan-400 font-medium">
              {lat >= 0 ? `${lat.toFixed(4)}° N` : `${Math.abs(lat).toFixed(4)}° S`},{' '}
              {lon >= 0 ? `${lon.toFixed(4)}° E` : `${Math.abs(lon).toFixed(4)}° W`}
            </div>
            <div className="text-[11px] text-slate-500 font-mono">
              Observation: {startDate} to {endDate}
            </div>
          </div>

          <div>
            <div className="text-[11px] font-mono uppercase text-slate-500">Active NASA Parameter</div>
            <div className="text-sm font-semibold text-slate-200 flex items-center gap-1.5">
              <span>{activeParamObj.label}</span>
              <span className="text-xs font-mono text-cyan-400 font-bold">({activeParamObj.unit})</span>
            </div>
            <div className="text-[11px] text-slate-400 font-mono">
              Code: {activeParamObj.nasaCode} • {activeParamObj.desc}
            </div>
          </div>
        </div>
      </div>

      {/* Historical Observation & Reanalysis Distinction Notice */}
      <div className="p-3.5 rounded-xl bg-slate-900/80 border border-cyan-500/30 flex items-start gap-3 mb-6">
        <span className="text-cyan-400 text-lg mt-0.5">ℹ️</span>
        <div className="text-xs text-slate-300">
          <div className="font-semibold text-cyan-300 mb-0.5 flex items-center gap-2">
            <span>Historical Satellite Observation & Reanalysis Estimate (NASA POWER)</span>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-700/50">
              Not Live Forecast
            </span>
          </div>
          <div className="text-slate-400 leading-relaxed">
            Data is retrieved from the official NASA Langley Research Center POWER daily API (MERRA-2 assimilation model and CERES satellite observations).
            This represents <strong className="text-slate-200 font-medium">verified historical climate reanalysis estimates</strong>.
            It is <strong className="text-amber-300 font-semibold">not live sensor weather or short-term weather forecasts</strong>.
          </div>
        </div>
      </div>

      {/* NASA POWER Chart Panel */}
      <div className="glass-panel border border-cyan-500/20 rounded-2xl p-6 mb-8">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 mb-6">
          <div>
            <h2 className="text-lg font-semibold text-slate-200">
              NASA POWER Climate Trajectory — {selectedLoc.city}
            </h2>
            <p className="text-xs text-slate-400 font-mono">
              Parameter: {activeParamObj.desc} ({activeParamObj.nasaCode}) in {activeParamObj.unit}
            </p>
          </div>
          <span className="text-xs text-slate-400 font-mono bg-slate-900/80 px-2.5 py-1 rounded-lg border border-slate-800">
            {lat.toFixed(4)}° N, {lon.toFixed(4)}° E
          </span>
        </div>

        {nasaLoading ? (
          <div className="text-cyan-500 font-mono tracking-widest animate-pulse py-16 text-center text-xs">
            FETCHING NASA SATELLITE TELEMETRY FOR {selectedLoc.city.toUpperCase()}...
          </div>
        ) : nasaError ? (
          <div className="py-12 text-center">
            <div className="text-red-400 font-mono text-sm mb-3">⚠️ {nasaError}</div>
            <p className="text-xs text-slate-400 mb-4 max-w-md mx-auto">
              NASA POWER daily data is published with a 2-3 day latency. Dates beyond recent availability or invalid ranges return empty data.
            </p>
            <button
              onClick={() => {
                setStartDate('2024-01-01');
                setEndDate('2024-01-03');
              }}
              className="text-xs font-mono bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 px-3 py-1.5 rounded-lg hover:bg-cyan-500/30"
            >
              Reset to Verified Test Range (2024-01-01 to 2024-01-03)
            </button>
          </div>
        ) : nasaData.length === 0 ? (
          <div className="py-12 text-center text-slate-400 font-mono text-xs">
            No observation data points returned for this location and date window.
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={340}>
            <LineChart data={nasaData} margin={{ top: 5, right: 30, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="date" tick={{ fill: '#94a3b8', fontSize: 12 }} />
              <YAxis tick={{ fill: '#94a3b8', fontSize: 12 }} domain={['auto', 'auto']} />
              <Tooltip
                contentStyle={{ background: 'rgba(15, 23, 42, 0.95)', border: '1px solid #06b6d4', borderRadius: '8px' }}
                labelFormatter={(date) => `Date: ${date}`}
                formatter={(val) => [`${val} ${activeParamObj.unit}`, activeParamObj.label]}
              />
              <Legend />
              <Line
                type="monotone"
                dataKey={selectedParam}
                stroke={activeParamObj.color}
                strokeWidth={3}
                dot={{ r: 4, fill: activeParamObj.color }}
                activeDot={{ r: 6 }}
                name={`${activeParamObj.label} (${activeParamObj.unit})`}
                connectNulls={true}
              />
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* ISRO Earth Observation Telemetry Panel */}
      <ISROTelemetrySection />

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

// Embedded ISRO Telemetry Component
const ISRO_PARAMETERS = [
  { key: 'LST_CELSIUS', label: 'Land Surface Temp (°C)', color: '#f97316', unit: '°C', satellite: 'INSAT-3DR Imager L2B' },
  { key: 'HEM_RAIN_MM', label: 'Daily Rain (HEM mm)', color: '#06b6d4', unit: 'mm/day', satellite: 'INSAT-3DR Level-3B' },
  { key: 'NDVI_INDEX', label: 'Vegetation Index (NDVI)', color: '#10b981', unit: 'Index', satellite: 'Resourcesat-2A AWiFS' },
  { key: 'SOIL_WATER_DEFICIT_INDEX', label: 'Soil Water Deficit (%)', color: '#f59e0b', unit: '%', satellite: 'SCATSAT-1 / VEDAS' },
];

const ISRO_REGIONS = [
  'Nagpur, Maharashtra',
  'Chandrapur, Maharashtra',
  'Bhandara, Maharashtra',
  'Chhattisgarh',
  'Uttarakhand',
  'Himachal Pradesh',
  'Rajasthan'
];

const ISROTelemetrySection = () => {
  const [selectedRegion, setSelectedRegion] = useState('Nagpur, Maharashtra');
  const [selectedParam, setSelectedParam] = useState('LST_CELSIUS');
  const [obsData, setObsData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchObs = async () => {
      setLoading(true);
      try {
        const data = await isroService.getObservations({
          region_name: selectedRegion,
          parameter_name: selectedParam,
          limit: 30
        }) || [];
        // Sort chronologically for chart
        data.sort((a, b) => new Date(a.observation_date) - new Date(b.observation_date));
        setObsData(data);
      } catch (err) {
        console.error('Failed to load ISRO observations:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchObs();
  }, [selectedRegion, selectedParam]);

  const activeParamObj = ISRO_PARAMETERS.find(p => p.key === selectedParam) || ISRO_PARAMETERS[0];

  return (
    <div className="glass-panel border border-emerald-500/20 rounded-2xl p-6 mb-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 mb-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xl">🛰️</span>
            <h2 className="text-xl font-bold text-slate-100">
              ISRO Satellite Earth Observations <span className="text-emerald-400">({selectedRegion.split(',')[0]})</span>
            </h2>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Historical environmental retrievals from MOSDAC (INSAT-3DR/3D), VEDAS (AWiFS NDVI, SWDI), and Bhuvan.
          </p>
        </div>

        <span className="px-3 py-1 rounded-full text-xs font-mono font-semibold bg-emerald-500/10 text-emerald-300 border border-emerald-500/30">
          Mission: {activeParamObj.satellite}
        </span>
      </div>

      {/* Control selectors */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
        <div>
          <label className="text-slate-400 text-xs font-mono uppercase block mb-1">Target Study Region</label>
          <select
            value={selectedRegion}
            onChange={(e) => setSelectedRegion(e.target.value)}
            className="w-full bg-slate-950/80 border border-slate-700 rounded-xl px-3 py-2 text-slate-200 text-xs font-mono focus:border-emerald-400 outline-none"
          >
            {ISRO_REGIONS.map(r => (
              <option key={r} value={r}>{r}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="text-slate-400 text-xs font-mono uppercase block mb-1">Parameter</label>
          <div className="flex flex-wrap gap-1.5">
            {ISRO_PARAMETERS.map(p => (
              <button
                key={p.key}
                onClick={() => setSelectedParam(p.key)}
                className={`text-xs px-2.5 py-1.5 rounded-lg font-mono transition ${
                  selectedParam === p.key
                    ? 'bg-emerald-500/30 text-emerald-300 border border-emerald-400/50'
                    : 'text-slate-400 hover:text-emerald-300 hover:bg-slate-800'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Chart */}
      {loading ? (
        <div className="text-emerald-500 font-mono tracking-widest animate-pulse py-12 text-center text-xs">
          FETCHING ISRO SATELLITE RETRIEVALS...
        </div>
      ) : obsData.length === 0 ? (
        <div className="text-slate-400 font-mono py-8 text-center text-xs">
          No observations recorded for {selectedRegion}.
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={obsData} margin={{ top: 5, right: 30, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
            <XAxis dataKey="observation_date" tick={{ fill: '#94a3b8', fontSize: 12 }} />
            <YAxis tick={{ fill: '#94a3b8', fontSize: 12 }} domain={['auto', 'auto']} />
            <Tooltip contentStyle={{ background: 'rgba(15, 23, 42, 0.95)', border: '1px solid #10b981', borderRadius: '8px' }} />
            <Legend />
            <Line
              type="monotone"
              dataKey="value"
              stroke={activeParamObj.color}
              strokeWidth={3}
              dot={{ r: 4, fill: activeParamObj.color }}
              activeDot={{ r: 6 }}
              name={`${activeParamObj.label} (${activeParamObj.unit})`}
            />
          </LineChart>
        </ResponsiveContainer>
      )}

      {/* Scientific Limitation Callout */}
      <div className="mt-4 p-3 rounded-xl bg-slate-900/60 border border-slate-800 text-[11px] text-slate-400 flex items-center justify-between">
        <span>
          ℹ️ <b>Provenance:</b> Satellite areal pixel estimates (INSAT-3DR/Resourcesat). Values represent radiometric retrievals, not point ground stations.
        </span>
        <a href="/isro" className="text-emerald-400 hover:underline font-medium ml-2 whitespace-nowrap">
          Explore Full ISRO Catalogue →
        </a>
      </div>
    </div>
  );
};

export default ClimatePage;
