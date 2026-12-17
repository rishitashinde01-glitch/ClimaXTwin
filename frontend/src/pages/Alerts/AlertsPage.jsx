import React, { useEffect, useState } from 'react';
import MainLayout from '../../layouts/MainLayout';
import notificationService from '../../services/notificationService';

export const AlertsPage = () => {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState('all');

  const fetchAlerts = () => {
    setLoading(true);
    notificationService.getNotifications()
      .then(setAlerts)
      .catch(err => setError(err?.response?.data?.detail || err?.userFriendlyMessage || err?.message || 'Failed to connect to notification API'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchAlerts();
  }, []);

  const handleMarkRead = async (id) => {
    setError(null);
    try {
      await notificationService.markAsRead(id);
      setAlerts((prev) => prev.map((a) => a.id === id ? { ...a, is_read: true } : a));
    } catch (err) {
      setError(err?.response?.data?.detail || err?.userFriendlyMessage || err?.message || 'Failed to mark notification as read.');
    }
  };

  const handleDismiss = async (id) => {
    setError(null);
    try {
      await notificationService.dismiss(id);
      setAlerts((prev) => prev.filter((a) => a.id !== id));
    } catch (err) {
      setError(err?.response?.data?.detail || err?.userFriendlyMessage || err?.message || 'Failed to dismiss notification.');
    }
  };

  const filteredAlerts = alerts.filter(a => {
    if (filter === 'alert') return a.status_code === 'ALERT' && !a.is_resolved;
    if (filter === 'moderate') return a.status_code === 'MODERATE' && !a.is_resolved;
    if (filter === 'resolved') return a.is_resolved || a.status_code === 'ALL GOOD';
    return true;
  });

  return (
    <MainLayout>
      <div className="mb-6 mt-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-4xl font-bold text-slate-100 mb-2 tracking-tight">
            Climate <span className="text-cyan-400">Alerts &amp; Signal Center</span>
          </h1>
          <p className="text-slate-400 font-light tracking-wide max-w-xl text-sm">
            Centralized environmental hazard signals, threshold advisories, and historical event log.
          </p>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-2 bg-slate-900/80 p-1.5 rounded-xl border border-slate-800 text-xs font-mono">
          {[
            { id: 'all', label: 'All Signals' },
            { id: 'alert', label: '🔴 Alerts' },
            { id: 'moderate', label: '🔵 Moderate' },
            { id: 'resolved', label: '🟢 Resolved' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setFilter(tab.id)}
              className={`px-3 py-1 rounded-lg transition ${
                filter === tab.id
                  ? 'bg-cyan-500/25 text-cyan-300 border border-cyan-400/40 font-bold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/30 text-red-400 rounded-xl p-4 mb-6 font-mono text-xs flex items-center gap-2">
          <span>⚠️</span> {error}
        </div>
      )}

      {loading ? (
        <div className="text-cyan-500 font-mono tracking-widest animate-pulse py-16 text-center text-xs">
          FETCHING CLIMATE SENSOR ALERT LOGS...
        </div>
      ) : (
        <div className="space-y-4">
          {filteredAlerts.length === 0 && (
            <div className="glass-panel p-12 text-center text-slate-500 font-mono text-xs">
              <span className="text-2xl block mb-2">🌿</span>
              No active alerts logged for this filter category.
            </div>
          )}

          {filteredAlerts.map((alert) => {
            const isAlert = alert.status_code === 'ALERT' && !alert.is_resolved;
            const isModerate = alert.status_code === 'MODERATE' && !alert.is_resolved;
            const isResolved = alert.is_resolved || alert.status_code === 'ALL GOOD';

            const borderClass = isAlert
              ? 'border-l-4 border-l-red-500 border-red-500/30 bg-red-500/5'
              : isModerate
              ? 'border-l-4 border-l-sky-500 border-sky-500/30 bg-sky-500/5'
              : 'border-l-4 border-l-emerald-500 border-emerald-500/30 bg-emerald-500/5';

            return (
              <div
                key={alert.id}
                className={`glass-panel border rounded-2xl p-5 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 transition-all ${
                  alert.is_read ? 'opacity-70 border-slate-800' : borderClass
                }`}
              >
                <div>
                  <div className="flex items-center gap-3 mb-1 flex-wrap">
                    <span className="font-bold text-base font-mono uppercase tracking-wider text-slate-100">
                      {alert.title}
                    </span>
                    <span
                      className={`text-[10px] font-mono font-bold tracking-widest uppercase px-2 py-0.5 rounded border ${
                        isAlert
                          ? 'bg-red-500/20 text-red-400 border-red-500/40'
                          : isModerate
                          ? 'bg-sky-500/20 text-sky-400 border-sky-500/40'
                          : 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40'
                      }`}
                    >
                      [{isResolved ? 'RESOLVED' : alert.status_code || 'INFO'}]
                    </span>
                    {!alert.is_read && (
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-500/40">
                        NEW
                      </span>
                    )}
                  </div>

                  <div className="text-slate-300 text-sm font-light mt-1 font-mono leading-relaxed">
                    {alert.message}
                  </div>

                  <div className="text-slate-500 text-xs font-mono mt-2 flex items-center gap-4 flex-wrap">
                    <span>🕒 {alert.sent_at ? new Date(alert.sent_at).toLocaleString() : 'Just now'}</span>
                    <span>CHANNEL: {alert.alert_type}</span>
                    {alert.threshold && <span>THRESHOLD: {alert.threshold}</span>}
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end md:self-auto flex-wrap">
                  {!alert.is_read && (
                    <button
                      onClick={() => handleMarkRead(alert.id)}
                      className="text-xs px-3 py-1.5 rounded-xl text-cyan-400 hover:text-slate-950 hover:bg-cyan-400 border border-cyan-500/40 transition-all font-mono uppercase font-bold whitespace-nowrap"
                    >
                      Mark Read
                    </button>
                  )}
                  <button
                    onClick={() => handleDismiss(alert.id)}
                    className="text-xs px-3 py-1.5 rounded-xl text-slate-400 hover:text-rose-300 hover:bg-rose-500/10 border border-slate-700 transition-all font-mono uppercase whitespace-nowrap"
                    title="Dismiss alert from active list (preserved in database)"
                  >
                    Dismiss
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </MainLayout>
  );
};

export default AlertsPage;
