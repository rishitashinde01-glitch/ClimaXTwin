import api from './api';

export const predictionService = {
  async getPredictions() {
    const response = await api.get('/predictions');
    return response.data;
  },

  async runPredictions() {
    const response = await api.post('/predictions/run');
    return response.data;
  }
};

export default predictionService;
