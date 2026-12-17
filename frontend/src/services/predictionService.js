import api from './api';

export const predictionService = {
  async getPredictions() {
    const response = await api.get('/predictions');
    return response.data;
  }
};

export default predictionService;
