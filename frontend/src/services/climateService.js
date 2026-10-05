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

  async getClimateSummary() {
    const response = await api.get('/climate/summary');
    return response.data;
  }
};

export default climateService;
