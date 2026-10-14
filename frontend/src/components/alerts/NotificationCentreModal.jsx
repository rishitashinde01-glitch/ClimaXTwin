import React, { useState } from 'react';
import notificationService from '../../services/notificationService';

export const NotificationCentreModal = ({ isOpen, onClose, notifications = [], onUpdate }) => {
  const [filter, setFilter] = useState('all'); // all, alert, moderate, resolved

  if (!isOpen) return null;

  const handleMarkRead = async (id) => {
    try {
      await notificationService.markAsRead(id);
      if (onUpdate) onUpdate();
    } catch (e) {
      if (onUpdate) onUpdate();
    }
  };

  const handleDismiss = async (id) => {
    try {
      await notificationService.dismiss(id);
      if (onUpdate) onUpdate();
    } catch (e) {
      if (onUpdate) onUpdate();
    }
  };

  const filteredNotifs = notifications.filter(n => {
    if (n.is_dismissed) return false;
    if (filter === 'alert') return n.status_code === 'ALERT' && !n.is_resolved;
    if (filter === 'moderate') return n.status_code === 'MODERATE' && !n.is_resolved;
    if (filter === 'resolved') return n.is_resolved || n.status_code === 'ALL GOOD';
    return true;
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-md animate-fadeIn">
      <div 
        className="glass-panel border border-cyan-500/30 rounded-2xl w-full max-w-2xl bg-slate-950/95 shadow-[0_0_50px_rgba(6,182,212,0.25)] flex flex-col max-h-[85vh] overflow-hidden"
      >
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-cyan-500/20 border border-cyan-400/40 flex items-center justify-center text-lg text-cyan-300">
              🔔
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-slate-100 flex items-center gap-2">
                <span>Climate Notification Centre</span>
                <span className="text-xs px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 font-mono">
                  {notifications.filter(n => !n.is_dismissed).length}
                </span>
              </h2>
              <p className="text-xs text-slate-400 font-mono">
                Real-time sensor threshold signals, anomalies, and resolved events
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-slate-900 border border-slate-700 text-slate-400 hover:text-slate-200 hover:bg-slate-800 flex items-center justify-center transition"
          >
            ✕
          </button>
        </div>

        {/* Filter Bar */}
        <div className="px-4 sm:px-5 py-3 border-b border-slate-800/80 bg-slate-900/40 flex flex-wrap gap-2 items-center justify-between text-xs font-mono">
          <div className="flex gap-1.5">
            {[
              { id: 'all', label: 'All' },
              { id: 'alert', label: '🔴 Alerts' },
              { id: 'moderate', label: '🔵 Moderate' },
              { id: 'resolved', label: '🟢 Resolved' }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setFilter(tab.id)}
                className={`px-2.5 py-1 rounded-lg transition ${
                  filter === tab.id
                    ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 font-bold'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <span className="text-[11px] text-slate-500 hidden sm:inline">
            Historical alerts preserved in DB
          </span>
        </div>

        {/* Notifications Scroll List */}
        <div className="p-4 sm:p-5 overflow-y-auto space-y-3 flex-1 no-scrollbar">
          {filteredNotifs.length === 0 ? (
            <div className="py-12 text-center text-slate-500 font-mono text-xs">
              <span className="text-2xl block mb-2">🌿</span>
              No active notifications matching this view.
            </div>
          ) : (
            filteredNotifs.map(notif => {
              const isAlert = notif.status_code === 'ALERT' && !notif.is_resolved;
              const isModerate = notif.status_code === 'MODERATE' && !notif.is_resolved;
              const isResolved = notif.is_resolved || notif.status_code === 'ALL GOOD';

              const borderClass = isAlert
                ? 'border-l-4 border-l-red-500 border-red-500/30 bg-red-500/5'
                : isModerate
                ? 'border-l-4 border-l-sky-500 border-sky-500/30 bg-sky-500/5'
                : 'border-l-4 border-l-emerald-500 border-emerald-500/30 bg-emerald-500/5';

              return (
                <div
                  key={notif.id}
                  className={`glass-panel rounded-xl p-3.5 transition border ${borderClass} ${
                    notif.is_read ? 'opacity-70' : 'opacity-100 shadow-md'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row justify-between sm:items-start gap-2">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1 flex-wrap">
                        <span
                          className={`text-[10px] font-mono font-bold tracking-wider px-2 py-0.5 rounded border uppercase ${
                            isAlert
                              ? 'bg-red-500/20 text-red-400 border-red-500/40'
                              : isModerate
                              ? 'bg-sky-500/20 text-sky-400 border-sky-500/40'
                              : 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40'
                          }`}
                        >
                          [{isResolved ? 'RESOLVED' : notif.status_code || 'INFO'}]
                        </span>
                        <span className="font-semibold text-slate-200 text-xs sm:text-sm">
                          {notif.title}
                        </span>
                        {!notif.is_read && (
                          <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-ping" />
                        )}
                      </div>

                      <div className="text-slate-300 text-xs font-mono leading-relaxed mt-1">
                        {notif.message}
                      </div>

                      <div className="flex items-center gap-3 text-[10px] font-mono text-slate-500 mt-2 flex-wrap">
                        <span>🕒 {notif.sent_at ? new Date(notif.sent_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }) : 'Recent'}</span>
                        {notif.threshold && <span>Threshold: {notif.threshold}</span>}
                        {notif.sensor_key && <span className="uppercase text-slate-400">{notif.sensor_key}</span>}
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-1.5 self-end sm:self-start mt-2 sm:mt-0">
                      {!notif.is_read && (
                        <button
                          onClick={() => handleMarkRead(notif.id)}
                          className="px-2.5 py-1 text-[10px] font-mono rounded-lg bg-cyan-500/10 text-cyan-300 hover:bg-cyan-500/20 border border-cyan-500/30 transition"
                          title="Mark notification as read"
                        >
                          Mark Read
                        </button>
                      )}
                      <button
                        onClick={() => handleDismiss(notif.id)}
                        className="px-2 py-1 text-[10px] font-mono rounded-lg bg-slate-900 text-slate-400 hover:text-rose-300 hover:bg-rose-500/10 border border-slate-800 transition"
                        title="Dismiss from current list"
                      >
                        Dismiss
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="p-3 sm:p-4 border-t border-slate-800 bg-slate-950/80 flex items-center justify-between text-xs font-mono text-slate-400">
          <span>🔔 ClimaXTwin Alert Signal Broker</span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700 transition"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default NotificationCentreModal;
