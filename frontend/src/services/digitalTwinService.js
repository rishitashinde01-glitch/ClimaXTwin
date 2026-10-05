import api from './api';

export const digitalTwinService = {
  async getState() {
    const response = await api.get('/digital-twin/state');
    return response.data;
  },

  async getHistory() {
    const response = await api.get('/digital-twin/history');
    return response.data;
  }
};

export default digitalTwinService;
