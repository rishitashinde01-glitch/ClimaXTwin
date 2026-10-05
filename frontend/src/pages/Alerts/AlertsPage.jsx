import React, { useEffect, useState } from 'react';
import MainLayout from '../../layouts/MainLayout';
import notificationService from '../../services/notificationService';

const severityColor = {
  info: 'text-blue-400 border-blue-500/30 bg-blue-500/5',
  warning: 'text-yellow-400 border-yellow-500/30 bg-yellow-500/5',
  critical: 'text-red-400 border-red-500/30 bg-red-500/5'
};

const AlertsPage = () => {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchAlerts = () => {
    setLoading(true);
    notificationService.getNotifications()
      .then(setAlerts)
      .catch(err => setError(err?.message || 'Failed to connect to notification API'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchAlerts();
  }, []);

  const handleMarkRead = async (id) => {
    try {
      await notificationService.markAsRead(id);
      setAlerts((prev) => prev.map((a) => a.id === id ? { ...a, is_read: true } : a));
    } catch (e) {
      // update state locally
      setAlerts((prev) => prev.map((a) => a.id === id ? { ...a, is_read: true } : a));
    }
  };

  return (
    <MainLayout>
      <div className="mb-8 mt-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-4xl font-bold text-slate-100 mb-2 tracking-tight">
            Climate <span className="text-cyan-400">Alerts & Notifications</span>
          </h1>
          <p className="text-slate-400 font-light tracking-wide max-w-xl">
            Real-time threshold breaches, environmental anomalies, and system notifications.
          </p>
        </div>
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/30 text-red-400 rounded-xl p-4 mb-6 font-mono text-xs">
          ⚠️ {error}
        </div>
      )}

      {loading ? (
        <div className="text-cyan-500 font-mono tracking-widest animate-pulse py-12 text-center">
          FETCHING CLIMATE ALERTS...
        </div>
      ) : (
        <div className="space-y-4">
          {alerts.length === 0 && (
            <div className="glass-panel p-8 text-center text-slate-500 font-mono">
              No active alerts logged in database.
            </div>
          )}

          {alerts.map((alert) => {
            const sevStyle = severityColor[alert.severity] || 'text-slate-200 border-slate-700 bg-slate-900';
            return (
              <div
                key={alert.id}
                className={`glass-panel border rounded-2xl p-5 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 transition-all ${
                  alert.is_read ? 'opacity-50 border-slate-800' : sevStyle
                }`}
              >
                <div>
                  <div className="flex items-center gap-3 mb-1">
                    <span className="font-bold text-base font-mono uppercase tracking-wider">{alert.title}</span>
                    <span className={`text-[10px] font-mono font-bold tracking-widest uppercase px-2 py-0.5 rounded border ${
                      alert.severity === 'critical' ? 'bg-red-500/20 text-red-400 border-red-500/40' :
                      alert.severity === 'warning' ? 'bg-amber-500/20 text-amber-400 border-amber-500/40' :
                      'bg-blue-500/20 text-blue-400 border-blue-500/40'
                    }`}>
                      {alert.severity}
                    </span>
                  </div>
                  <div className="text-slate-300 text-sm font-light mt-1">{alert.message}</div>
                  <div className="text-slate-500 text-xs font-mono mt-2 flex items-center gap-4">
                    <span>🕒 {alert.sent_at ? new Date(alert.sent_at).toLocaleString() : 'Just now'}</span>
                    <span>TYPE: {alert.alert_type}</span>
                  </div>
                </div>

                {!alert.is_read && (
                  <button
                    onClick={() => handleMarkRead(alert.id)}
                    className="text-xs px-4 py-2 rounded-xl text-cyan-400 hover:text-slate-950 hover:bg-cyan-400 border border-cyan-500/40 transition-all font-mono uppercase font-bold whitespace-nowrap self-end md:self-auto"
                  >
                    Mark Read
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </MainLayout>
  );
};

export default AlertsPage;
