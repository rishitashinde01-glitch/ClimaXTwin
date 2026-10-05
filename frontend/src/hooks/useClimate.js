import { useState, useEffect } from 'react';
import climateService from '../services/climateService';

export const useClimate = () => {
  const [current, setCurrent] = useState(null);
  const [history, setHistory] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [cur, hist, sum] = await Promise.all([
          climateService.getCurrentClimate(),
          climateService.getClimateHistory(),
          climateService.getClimateSummary()
        ]);
        setCurrent(cur);
        setHistory(hist);
        setSummary(sum);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, []);

  return { current, history, summary, loading, error };
};
