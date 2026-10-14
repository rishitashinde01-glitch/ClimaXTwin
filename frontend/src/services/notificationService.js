import api from './api';

export const notificationService = {
  async getNotifications() {
    const response = await api.get('/notifications');
    return response.data;
  },

  async getActiveSummary() {
    const response = await api.get('/notifications/active');
    return response.data;
  },

  async markAsRead(id) {
    const response = await api.patch(`/notifications/${id}/read`);
    return response.data;
  },

  async dismiss(id) {
    const response = await api.post(`/notifications/${id}/dismiss`);
    return response.data;
  }
};


export default notificationService;
