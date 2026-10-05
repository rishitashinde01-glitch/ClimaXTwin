/**
 * sensorService.js — ClimaXTwin
 * Frontend service for sensor API endpoints.
 * Polls GET /sensors/latest, /sensors/status, /sensors/history.
 */
import api from "./api";

const sensorService = {
  /** GET /sensors/status — mode, device list, online/offline */
  getStatus: () => api.get("/sensors/status").then((r) => r.data),

  /** GET /sensors/latest — most recent reading per device */
  getLatest: () => api.get("/sensors/latest").then((r) => r.data),

  /** GET /sensors/history — optionally filtered by device_code */
  getHistory: (deviceCode = null, limit = 100) => {
    const params = { limit };
    if (deviceCode) params.device_code = deviceCode;
    return api.get("/sensors/history", { params }).then((r) => r.data);
  },

  /** GET /sensors/:deviceCode */
  getDevice: (deviceCode) =>
    api.get(`/sensors/${deviceCode}`).then((r) => r.data),

  /** GET /sensors — list all devices */
  listDevices: () => api.get("/sensors").then((r) => r.data),

  /** GET /sensors/simulate — get a sample simulation payload (no persist) */
  getSimulated: (deviceCode = "SIM-ESP32-001") =>
    api.get("/sensors/simulate", { params: { device_code: deviceCode } }).then((r) => r.data),

  /** POST /sensors/telemetry — send real/simulated telemetry */
  postTelemetry: (payload) => api.post("/sensors/telemetry", payload).then((r) => r.data),
};

export default sensorService;
