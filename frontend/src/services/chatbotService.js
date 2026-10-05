import api from './api';

export const chatbotService = {
  async sendMessage(message) {
    const response = await api.post('/chatbot/message', { message });
    return response.data;
  },

  async getHistory() {
    const response = await api.get('/chatbot/history');
    return response.data;
  }
};

export default chatbotService;
