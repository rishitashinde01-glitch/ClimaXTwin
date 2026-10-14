import api from './api';

export const climateService = {
  async getCurrentClimate() {
    const response = await api.get('/climate/current');
    return response.data;
  },

  async getClimateHistory() {
    const response = await api.get('/climate/history');
    return response.data;
  },

  async getClimateSummary(period = '24h') {
    const response = await api.get('/climate/summary', { params: { period } });
    return response.data;
  }
};


export default climateService;
