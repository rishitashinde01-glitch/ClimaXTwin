/**
 * alertEngine.js — ClimaXTwin
 * Centralized client-side evaluation, color codes, status badges, and trend analysis
 * for the 9 Environmental Sensor Cards:
 * 1. Ambient Temperature (°C)
 * 2. Relative Humidity (%)
 * 3. Atmospheric Pressure (hPa)
 * 4. Ambient Light (lux)
 * 5. Rain Status (Rain / No Rain / Unknown)
 * 6. Soil Moisture (%)
 * 7. Soil Condition (Dry / Moderate / Moist)
 * 8. Probe Temperature DS18B20 (°C)
 * 9. Irrigation Advisory (Recommended / Monitor / Not Required)
 */

export const STATUS_TYPES = {
  ALERT: 'ALERT',
  MODERATE: 'MODERATE',
  ALL_GOOD: 'ALL GOOD',
  NO_DATA: 'NO DATA'
};

export const STATUS_STYLES = {
  ALERT: {
    label: 'ALERT',
    colorText: 'text-red-400',
    colorBorder: 'border-red-500/40',
    colorBg: 'bg-red-500/10',
    colorLed: 'bg-red-500 shadow-[0_0_8px_#ef4444]',
    colorBadge: 'bg-red-500/15 text-red-400 border-red-500/40',
    sparklineStroke: '#ef4444',
    glowClass: 'hover:border-red-400 hover:shadow-[0_0_20px_rgba(239,68,68,0.3)]'
  },
  MODERATE: {
    label: 'MODERATE',
    colorText: 'text-sky-400',
    colorBorder: 'border-sky-500/40',
    colorBg: 'bg-sky-500/10',
    colorLed: 'bg-sky-400 shadow-[0_0_8px_#38bdf8]',
    colorBadge: 'bg-sky-500/15 text-sky-400 border-sky-500/40',
    sparklineStroke: '#38bdf8',
    glowClass: 'hover:border-sky-400 hover:shadow-[0_0_20px_rgba(56,189,248,0.25)]'
  },
  ALL_GOOD: {
    label: 'ALL GOOD',
    colorText: 'text-emerald-400',
    colorBorder: 'border-emerald-500/30',
    colorBg: 'bg-emerald-500/10',
    colorLed: 'bg-emerald-400 shadow-[0_0_8px_#10b981]',
    colorBadge: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
    sparklineStroke: '#10b981',
    glowClass: 'hover:border-emerald-400 hover:shadow-[0_0_20px_rgba(16,185,129,0.25)]'
  },
  NO_DATA: {
    label: 'NO DATA',
    colorText: 'text-slate-400',
    colorBorder: 'border-slate-800',
    colorBg: 'bg-slate-900/40',
    colorLed: 'bg-slate-600',
    colorBadge: 'bg-slate-800 text-slate-400 border-slate-700',
    sparklineStroke: '#64748b',
    glowClass: 'hover:border-slate-700 hover:shadow-[0_0_15px_rgba(100,116,139,0.2)]'
  }
};

export const DEFAULT_THRESHOLDS = {
  ambient_temperature: {
    safeMin: 18.0,
    safeMax: 28.0,
    modLow: 10.0,
    modHigh: 35.0,
    unit: '°C',
    name: 'Ambient Temperature'
  },
  relative_humidity: {
    safeMin: 40.0,
    safeMax: 70.0,
    modLow: 30.0,
    modHigh: 80.0,
    unit: '%',
    name: 'Relative Humidity'
  },
  atmospheric_pressure: {
    safeMin: 1005.0,
    safeMax: 1025.0,
    modLow: 995.0,
    modHigh: 1035.0,
    unit: 'hPa',
    name: 'Atmospheric Pressure'
  },
  ambient_light: {
    safeMin: 200.0,
    safeMax: 25000.0,
    modLow: 50.0,
    modHigh: 50000.0,
    unit: 'lux',
    name: 'Ambient Light'
  },
  soil_moisture: {
    safeMin: 40.0,
    safeMax: 70.0,
    modLow: 25.0,
    modHigh: 85.0,
    unit: '%',
    name: 'Soil Moisture'
  },
  probe_temperature: {
    safeMin: 15.0,
    safeMax: 26.0,
    modLow: 8.0,
    modHigh: 32.0,
    unit: '°C',
    name: 'Probe Temperature (DS18B20)'
  }
};

export const getCustomThresholds = () => {
  try {
    const raw = localStorage.getItem('climatetwin_thresholds');
    if (raw) {
      return { ...DEFAULT_THRESHOLDS, ...JSON.parse(raw) };
    }
  } catch (e) {
    // fallback
  }
  return DEFAULT_THRESHOLDS;
};

export const saveCustomThresholds = (thresholds) => {
  try {
    localStorage.setItem('climatetwin_thresholds', JSON.stringify(thresholds));
  } catch (e) {
    // ignore
  }
};

/**
 * Calculates trend direction from series data
 */
export const calculateTrend = (data = []) => {
  if (!data || data.length < 2) {
    return { symbol: '→', text: 'Stable', class: 'text-slate-400' };
  }
  const first = data[0];
  const last = data[data.length - 1];
  const diff = last - first;
  const pctChange = first !== 0 ? (diff / Math.abs(first)) * 100 : 0;

  if (pctChange > 2.0) {
    return { symbol: '↗', text: `+${diff.toFixed(1)} Rising`, class: 'text-rose-400' };
  } else if (pctChange < -2.0) {
    return { symbol: '↘', text: `${diff.toFixed(1)} Falling`, class: 'text-sky-400' };
  } else {
    return { symbol: '→', text: 'Steady', class: 'text-slate-400' };
  }
};

/**
 * Evaluate single numeric reading
 */
export const evaluateNumericReading = (key, rawValue, isOffline = false) => {
  const cfg = getCustomThresholds()[key] || DEFAULT_THRESHOLDS[key];
  if (isOffline || rawValue == null || isNaN(Number(rawValue))) {
    return {
      status: STATUS_TYPES.NO_DATA,
      style: STATUS_STYLES.NO_DATA,
      reason: `${cfg?.name || key} reading unavailable or offline`,
      thresholdStr: 'Configured Safe Limits'
    };
  }

  const val = Number(rawValue);

  if (val > cfg.modHigh || val < cfg.modLow) {
    return {
      status: STATUS_TYPES.ALERT,
      style: STATUS_STYLES.ALERT,
      reason: val > cfg.modHigh ? `Exceeded maximum alert threshold (${val} ${cfg.unit} > ${cfg.modHigh} ${cfg.unit})` : `Dropped below critical alert limit (${val} ${cfg.unit} < ${cfg.modLow} ${cfg.unit})`,
      thresholdStr: val > cfg.modHigh ? `> ${cfg.modHigh} ${cfg.unit}` : `< ${cfg.modLow} ${cfg.unit}`
    };
  }

  if ((val >= cfg.safeMax && val <= cfg.modHigh) || (val >= cfg.modLow && val < cfg.safeMin)) {
    return {
      status: STATUS_TYPES.MODERATE,
      style: STATUS_STYLES.MODERATE,
      reason: `Operating in moderate monitoring range (${val} ${cfg.unit})`,
      thresholdStr: `${cfg.safeMin} – ${cfg.safeMax} ${cfg.unit} (Safe)`
    };
  }

  return {
    status: STATUS_TYPES.ALL_GOOD,
    style: STATUS_STYLES.ALL_GOOD,
    reason: `Optimal nominal operating conditions`,
    thresholdStr: `${cfg.safeMin} – ${cfg.safeMax} ${cfg.unit}`
  };
};

/**
 * Evaluate Rain Sensor
 */
export const evaluateRain = (rainDetected, rainStatus, isOffline = false) => {
  if (isOffline || (rainDetected == null && !rainStatus)) {
    return {
      display: 'Unknown',
      status: STATUS_TYPES.NO_DATA,
      style: STATUS_STYLES.NO_DATA,
      reason: 'Rain sensor plate not transmitting'
    };
  }

  const str = String(rainStatus || '').toUpperCase();
  if (str.includes('HEAVY')) {
    return {
      display: 'Heavy Rain',
      status: STATUS_TYPES.ALERT,
      style: STATUS_STYLES.ALERT,
      reason: 'Torrential downpour detected; inundation risk'
    };
  }
  if (rainDetected === true || str.includes('RAIN')) {
    return {
      display: 'Rain Detected',
      status: STATUS_TYPES.MODERATE,
      style: STATUS_STYLES.MODERATE,
      reason: 'Active precipitation currently in progress'
    };
  }
  return {
    display: 'No Rain',
    status: STATUS_TYPES.ALL_GOOD,
    style: STATUS_STYLES.ALL_GOOD,
    reason: 'Dry conditions detected on sensor plate'
  };
};

/**
 * Evaluate Soil Condition
 */
export const evaluateSoilCondition = (moisturePct, isOffline = false) => {
  if (isOffline || moisturePct == null || isNaN(Number(moisturePct))) {
    return {
      display: 'Unknown',
      status: STATUS_TYPES.NO_DATA,
      style: STATUS_STYLES.NO_DATA,
      reason: 'Soil sensor not transmitting'
    };
  }

  const val = Number(moisturePct);
  if (val < 25.0) {
    return {
      display: 'Dry',
      status: STATUS_TYPES.ALERT,
      style: STATUS_STYLES.ALERT,
      reason: `Moisture critically low (${val.toFixed(1)}%); drought stress`
    };
  } else if (val >= 25.0 && val < 40.0) {
    return {
      display: 'Moderate',
      status: STATUS_TYPES.MODERATE,
      style: STATUS_STYLES.MODERATE,
      reason: `Moisture depleting (${val.toFixed(1)}%); monitor moisture level`
    };
  } else if (val >= 40.0 && val <= 75.0) {
    return {
      display: 'Moist',
      status: STATUS_TYPES.ALL_GOOD,
      style: STATUS_STYLES.ALL_GOOD,
      reason: `Optimal crop root hydration (${val.toFixed(1)}%)`
    };
  } else {
    return {
      display: 'Waterlogged',
      status: STATUS_TYPES.ALERT,
      style: STATUS_STYLES.ALERT,
      reason: `Excess saturation (${val.toFixed(1)}%); potential root rot`
    };
  }
};

/**
 * Evaluate Irrigation Advisory
 */
export const evaluateIrrigation = (moisturePct, tempVal, isRain = false, isOffline = false) => {
  if (isOffline || moisturePct == null || isNaN(Number(moisturePct))) {
    return {
      display: 'No Data',
      status: STATUS_TYPES.NO_DATA,
      style: STATUS_STYLES.NO_DATA,
      reason: 'Insufficient soil moisture telemetry'
    };
  }

  if (isRain) {
    return {
      display: 'Not Required',
      status: STATUS_TYPES.ALL_GOOD,
      style: STATUS_STYLES.ALL_GOOD,
      reason: 'Natural precipitation active; irrigation automated override'
    };
  }

  const val = Number(moisturePct);
  if (val < 25.0) {
    return {
      display: 'Recommended',
      status: STATUS_TYPES.ALERT,
      style: STATUS_STYLES.ALERT,
      reason: `Soil moisture at ${val.toFixed(1)}% is below threshold (<25%)`
    };
  } else if (val >= 25.0 && val < 40.0) {
    const isHot = tempVal != null && Number(tempVal) > 32.0;
    return {
      display: 'Monitor',
      status: STATUS_TYPES.MODERATE,
      style: STATUS_STYLES.MODERATE,
      reason: isHot ? `Moisture at ${val.toFixed(1)}% with elevated heat (${Number(tempVal).toFixed(1)}°C)` : `Moisture at ${val.toFixed(1)}% approaching replenishment point`
    };
  } else {
    return {
      display: 'Not Required',
      status: STATUS_TYPES.ALL_GOOD,
      style: STATUS_STYLES.ALL_GOOD,
      reason: `Soil moisture at ${val.toFixed(1)}% is optimal for crop growth`
    };
  }
};
