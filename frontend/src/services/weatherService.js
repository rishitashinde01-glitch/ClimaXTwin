import api from './api';

export const weatherService = {
  async getCurrentWeather(lat = 28.6139, lon = 77.2090) {
    const response = await api.get('/weather/current', { params: { lat, lon } });
    return response.data;
  },

  async getWeatherForecast(lat = 28.6139, lon = 77.2090) {
    const response = await api.get('/weather/forecast', { params: { lat, lon } });
    return response.data;
  },

  async getNasaClimateData(lat = 28.6139, lon = 77.2090, start = '20260101', end = '20260107') {
    const response = await api.get('/weather/nasa', {
      params: { lat, lon, start, end }
    });
    return response.data;
  }
};

export default weatherService;
