/**
 * Format ISO timestamp to human-readable local date/time.
 */
export const formatTimestamp = (isoString) => {
  if (!isoString) return 'N/A';
  return new Date(isoString).toLocaleString();
};

/**
 * Map AQI value to a human-readable label.
 */
export const getAQILabel = (aqi) => {
  if (aqi <= 50) return { label: 'Good', color: 'text-emerald-400' };
  if (aqi <= 100) return { label: 'Moderate', color: 'text-yellow-400' };
  if (aqi <= 150) return { label: 'Unhealthy (Sensitive)', color: 'text-orange-400' };
  if (aqi <= 200) return { label: 'Unhealthy', color: 'text-red-400' };
  return { label: 'Hazardous', color: 'text-purple-400' };
};

/**
 * Map temperature value to risk label.
 */
export const getTemperatureRisk = (temp) => {
  if (temp < 10) return { label: 'Cold', color: 'text-blue-400' };
  if (temp <= 35) return { label: 'Normal', color: 'text-emerald-400' };
  if (temp <= 42) return { label: 'High', color: 'text-orange-400' };
  return { label: 'Extreme', color: 'text-red-500' };
};
