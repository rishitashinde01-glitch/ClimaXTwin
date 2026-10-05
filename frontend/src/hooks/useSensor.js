/**
 * useSensor.js — ClimaXTwin
 * React hook that polls sensor API and returns latest readings, status, history.
 * Poll interval from VITE_SENSOR_POLL_INTERVAL (ms) or defaults to 5000.
 */
import { useState, useEffect, useCallback } from "react";
import sensorService from "../services/sensorService";

const POLL_INTERVAL = parseInt(import.meta.env.VITE_SENSOR_POLL_INTERVAL || "5000");

export function useSensor() {
  const [status, setStatus] = useState(null);
  const [latest, setLatest] = useState(null);
  const [devices, setDevices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetch = useCallback(async () => {
    try {
      const [statusData, latestData, deviceList] = await Promise.all([
        sensorService.getStatus(),
        sensorService.getLatest(),
        sensorService.listDevices(),
      ]);
      setStatus(statusData);
      setLatest(latestData);
      setDevices(deviceList);
      setError(null);
    } catch (err) {
      setError(err?.response?.data?.detail || err.message || "Sensor API unreachable");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetch();
    const id = setInterval(fetch, POLL_INTERVAL);
    return () => clearInterval(id);
  }, [fetch]);

  return { status, latest, devices, loading, error };
}

export function useSensorHistory(deviceCode = null, limit = 100) {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    sensorService
      .getHistory(deviceCode, limit)
      .then((data) => { setHistory(data); setLoading(false); })
      .catch((err) => { setError(err.message); setLoading(false); });
  }, [deviceCode, limit]);

  return { history, loading, error };
}
