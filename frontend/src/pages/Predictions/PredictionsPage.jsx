import React, { useEffect, useState } from 'react';
import MainLayout from '../../layouts/MainLayout';
import predictionService from '../../services/predictionService';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

const PredictionCard = ({ title, value, detail, color }) => (
  <div className="glass-panel p-6 rounded-2xl relative overflow-hidden group">
    <div className={`absolute top-0 right-0 w-32 h-32 opacity-10 bg-gradient-to-bl from-${color}-500 to-transparent rounded-full -mr-10 -mt-10 blur-xl transition-all group-hover:scale-150`}></div>
    <div className="text-slate-400 font-mono tracking-widest text-xs uppercase mb-2">{title}</div>
    <div className={`text-4xl font-bold mb-1 ${color ? `text-${color}-400 text-glow-${color}` : 'text-slate-200'}`}>
      {value ?? '—'}
    </div>
    <div className="text-slate-500 text-sm font-light">{detail}</div>
  </div>
);

const PredictionsPage = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [runningJob, setRunningJob] = useState(false);
  const [jobStatus, setJobStatus] = useState(null);
  const [error, setError] = useState(null);

  const fetchPredictions = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await predictionService.getPredictions();
      setData(res);
    } catch (err) {
      setError(err?.message || 'Failed to fetch predictions from ML backend.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPredictions();
  }, []);

  const handleRunJob = async () => {
    setRunningJob(true);
    setJobStatus(null);
    try {
      const res = await predictionService.runPredictions();
      setJobStatus(`ML Job ${res.job_id} Completed: Risk Level ${res.risk_level}`);
      await fetchPredictions();
    } catch (err) {
      setJobStatus('Failed to trigger ML inference job.');
    } finally {
      setRunningJob(false);
    }
  };

  const trajectory = data?.forecast_trajectory || [];

  return (
    <MainLayout hideEarth={true}>
      <div className="mb-8 mt-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-4xl font-bold text-slate-100 mb-2 tracking-tight">
            AI Forecasting <span className="text-cyan-400">Core</span>
          </h1>
          <p className="text-slate-400 font-light tracking-wide max-w-lg">
            Advanced machine learning trajectory models based on current planetary telemetry.
          </p>
        </div>

        <button
          onClick={handleRunJob}
          disabled={runningJob}
          className="bg-gradient-to-r from-purple-600 to-cyan-600 hover:from-purple-500 hover:to-cyan-500 text-slate-100 px-5 py-2.5 rounded-xl font-mono text-xs uppercase tracking-wider font-bold shadow-[0_0_15px_rgba(168,85,247,0.3)] transition-all disabled:opacity-50"
        >
          {runningJob ? 'Running ML Inference...' : '⚡ Trigger ML Model Run'}
        </button>
      </div>

      {jobStatus && (
        <div className="bg-purple-500/10 border border-purple-500/30 text-purple-300 rounded-xl p-3 mb-6 font-mono text-xs">
          ✅ {jobStatus}
        </div>
      )}

      {error && (
        <div className="bg-red-500/10 border border-red-500/30 text-red-400 rounded-xl p-4 mb-6 font-mono text-xs">
          ⚠️ {error}
        </div>
      )}

      {/* Model Metadata Bar */}
      {data && (
        <div className="glass-panel rounded-2xl p-4 mb-6 border border-purple-500/20 flex flex-wrap justify-between items-center text-xs font-mono text-slate-300 gap-3">
          <div>
            <span className="text-slate-500 uppercase">Model Used:</span>{' '}
            <span className="text-cyan-400 font-bold">{data.model_used}</span>
          </div>
          <div>
            <span className="text-slate-500 uppercase">Period:</span>{' '}
            <span className="text-purple-400 font-bold">{data.prediction_period}</span>
          </div>
          <div>
            <span className="text-slate-500 uppercase">Calculated Confidence:</span>{' '}
            <span className="text-emerald-400 font-bold">{Math.round((data.confidence_score || 0.9) * 100)}%</span>
          </div>
          <div>
            <span className="text-slate-500 uppercase">Timestamp:</span>{' '}
            <span className="text-slate-400">{data.timestamp ? new Date(data.timestamp).toLocaleTimeString() : 'Live'}</span>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <PredictionCard
          title="Peak Temp Forecast"
          value={data?.peak_temp_forecast ? `${data.peak_temp_forecast}°C` : '31.5°C'}
          detail={`Confidence: ${Math.round((data?.confidence_score || 0.9) * 100)}%`}
          color="orange"
        />
        <PredictionCard
          title="Precipitation Probability"
          value={data?.precipitation_probability ? `${data.precipitation_probability}%` : '25%'}
          detail="Expected horizon: 24h"
          color="blue"
        />
        <PredictionCard
          title="Extreme Event Risk"
          value={data?.risk_level || 'LOW'}
          detail={`Anomaly prob: ${Math.round((data?.anomaly_probability || 0.05) * 100)}%`}
          color={data?.risk_level === 'CRITICAL' ? 'red' : 'cyan'}
        />
      </div>

      <div className="glass-panel rounded-2xl p-8 mb-8 relative">
        <h2 className="text-lg font-mono text-cyan-400 uppercase tracking-widest mb-6">
          48-Hour Forecast Trajectory Analysis
        </h2>
        {loading ? (
          <div className="text-cyan-500 font-mono tracking-widest animate-pulse py-12 text-center">
            COMPUTING TIME-SERIES INFERENCE...
          </div>
        ) : (
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trajectory}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                <XAxis dataKey="time" stroke="#475569" tick={{ fill: '#64748b', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis stroke="#475569" tick={{ fill: '#64748b', fontSize: 12 }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.95)', borderColor: '#06b6d4', borderRadius: '8px' }}
                  itemStyle={{ color: '#e2e8f0' }}
                />
                <Legend />
                <Line type="monotone" dataKey="temp" stroke="#0ea5e9" strokeWidth={3} dot={{ r: 4, fill: '#0ea5e9' }} activeDot={{ r: 6 }} name="Predicted Temp (°C)" />
                <Line type="monotone" dataKey="rain" stroke="#8b5cf6" strokeWidth={3} dot={{ r: 4, fill: '#8b5cf6' }} name="Rainfall Prob (%)" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </MainLayout>
  );
};

export default PredictionsPage;
