import React, { useState, useEffect } from 'react';
import api from '../../services/api';

const ServerStatusBadge = () => {
  const [isOnline, setIsOnline] = useState(true);
  const [checking, setChecking] = useState(false);

  const checkHealth = async () => {
    setChecking(true);
    try {
      const response = await api.get('/health', { timeout: 5000 });
      if (response.data && (response.data.status === 'healthy' || response.status === 200)) {
        setIsOnline(true);
      } else {
        setIsOnline(false);
      }
    } catch (err) {
      setIsOnline(false);
    } finally {
      setChecking(false);
    }
  };

  useEffect(() => {
    checkHealth();
    const interval = setInterval(checkHealth, 15000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div
      onClick={checkHealth}
      className={`cursor-pointer inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] sm:text-xs font-mono font-bold tracking-wider border transition-all ${
        isOnline
          ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400 shadow-[0_0_10px_rgba(16,185,129,0.15)]'
          : 'bg-red-500/10 border-red-500/30 text-red-400 shadow-[0_0_10px_rgba(239,68,68,0.2)] animate-pulse'
      }`}
      title={isOnline ? 'Production Backend API is connected' : 'Click to retry connection to server'}
    >
      <span className={`w-2 h-2 rounded-full ${isOnline ? 'bg-emerald-400 animate-pulse' : 'bg-red-500'}`} />
      <span>{checking ? 'Checking...' : isOnline ? '🟢 Server Online' : '🔴 Server Offline'}</span>
    </div>
  );
};

export default ServerStatusBadge;
