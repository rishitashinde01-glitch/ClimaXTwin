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

  async getNasaClimateData(lat = 28.6139, lon = 77.2090, start = '20260101', end = '20260107', city = null, region = null) {
    const params = { lat, lon, start, end };
    if (city) params.city = city;
    if (region) params.region = region;
    const response = await api.get('/weather/nasa', { params });
    return response.data;
  }
};

export default weatherService;
