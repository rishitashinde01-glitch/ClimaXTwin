import api from './api';

const isroService = {
  /**
   * Fetches filterable catalogue of verified ISRO Earth observation and climate datasets.
   * @param {Object} params - { region, climate_category, satellite_mission, file_format, source_portal, search }
   */
  getCatalogue: async (params = {}) => {
    const res = await api.get('/isro/catalogue', { params });
    return res.data;
  },

  /**
   * Fetches detailed metadata for a single dataset by ID.
   */
  getCatalogueItem: async (datasetId) => {
    const res = await api.get(`/isro/catalogue/${datasetId}`);
    return res.data;
  },

  /**
   * Queries historical ISRO observations for the 7 target regions.
   * @param {Object} params - { region_name, climate_category, parameter_name, satellite, start_date, end_date, limit }
   */
  getObservations: async (params = {}) => {
    const res = await api.get('/isro/observations', { params });
    return res.data;
  },

  /**
   * Retrieves verified historical cyclones, flood events, and reports.
   * @param {Object} params - { event_type, region }
   */
  getDisasters: async (params = {}) => {
    const res = await api.get('/isro/disasters', { params });
    return res.data;
  },

  /**
   * Retrieves the 7 pre-configured target regions with coordinates and river basins.
   */
  getTargetRegions: async () => {
    const res = await api.get('/isro/regions');
    return res.data;
  },

  /**
   * Returns connection and access authorization status across MOSDAC, Bhoonidhi, VEDAS, and Bhuvan.
   */
  getSourceStatus: async () => {
    const res = await api.get('/isro/status');
    return res.data;
  },

  /**
   * Triggers automated sync and ingestion workflow.
   */
  triggerIngest: async (payload = {}) => {
    const res = await api.post('/isro/ingest', payload);
    return res.data;
  },

  /**
   * Compiles an official ClimaXTwin ISRO Earth Observation Research Summary PDF.
   */
  generateReport: async (regionName = null) => {
    const res = await api.post('/isro/reports/generate', null, {
      params: regionName ? { region_name: regionName } : {}
    });
    return res.data;
  },

  /**
   * Builds direct URL for downloading a compiled research PDF.
   */
  getReportDownloadUrl: (filename) => {
    const base = api.defaults.baseURL || 'http://localhost:8000/api';
    return `${base}/isro/reports/${filename}`;
  }
};

export default isroService;
