import api from './api';

export const verificationService = {
  async checkReading(readingData) {
    const response = await api.post('/verification/check', readingData);
    return response.data;
  },

  async getAuditStatus() {
    const response = await api.get('/verification/status');
    return response.data;
  }
};

export default verificationService;
