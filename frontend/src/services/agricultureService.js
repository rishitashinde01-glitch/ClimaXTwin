import api from './api';

export const agricultureService = {
  async getPlots() {
    const response = await api.get('/agriculture/plots');
    return response.data;
  },

  async getPlotDetails(plotCode) {
    const response = await api.get(`/agriculture/plots/${plotCode}`);
    return response.data;
  },

  async simulateAdvisory(payload) {
    const response = await api.post('/agriculture/simulate-advisory', payload);
    return response.data;
  },

  async getCropProfiles() {
    const response = await api.get('/agriculture/crop-profiles');
    return response.data;
  },

  async getSoilGrids(lat = 21.1458, lon = 79.0882) {
    const response = await api.get('/agriculture/soilgrids', {
      params: { latitude: lat, longitude: lon }
    });
    return response.data;
  },

  async getHistory(params = {}) {
    const response = await api.get('/agriculture/history', { params });
    return response.data;
  },

  async previewImport(formData) {
    const response = await api.post('/agriculture/import/preview', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return response.data;
  },

  async commitImport(formData) {
    const response = await api.post('/agriculture/import/commit', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return response.data;
  },

  async exportCsv(params = {}) {
    const response = await api.get('/agriculture/export/csv', {
      params,
      responseType: 'blob'
    });
    const url = URL.createObjectURL(response.data);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'climaxtwin_environmental_history.csv';
    link.click();
    URL.revokeObjectURL(url);
  }
};

export default agricultureService;
