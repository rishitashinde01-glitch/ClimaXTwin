import React, { useState } from 'react';
import NotificationCentreModal from './NotificationCentreModal';

export const NotificationBar = ({ summary, notifications = [], onRefresh }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  const activeAlerts = summary?.active_alerts_count || 0;
  const moderateAlerts = summary?.moderate_count || 0;
  const unreadCount = summary?.unread_count || 0;
  const topAlert = summary?.top_alert || '[ALL GOOD] All environmental sensors operating within nominal safe ranges.';

  // Determine bar theme
  let barTheme = {
    border: 'border-emerald-500/30',
    bg: 'bg-emerald-950/20',
    tagBg: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
    tagText: 'ALL GOOD',
    led: 'bg-emerald-400',
    pulse: false
  };

  if (activeAlerts > 0) {
    barTheme = {
      border: 'border-red-500/40 shadow-[0_0_20px_rgba(239,68,68,0.2)]',
      bg: 'bg-red-950/25',
      tagBg: 'bg-red-500/20 text-red-300 border-red-500/40',
      tagText: `${activeAlerts} ACTIVE ALERT${activeAlerts > 1 ? 'S' : ''}`,
      led: 'bg-red-500',
      pulse: true
    };
  } else if (moderateAlerts > 0) {
    barTheme = {
      border: 'border-sky-500/40 shadow-[0_0_15px_rgba(56,189,248,0.15)]',
      bg: 'bg-sky-950/25',
      tagBg: 'bg-sky-500/20 text-sky-300 border-sky-500/40',
      tagText: `${moderateAlerts} MODERATE ADVISORY`,
      led: 'bg-sky-400',
      pulse: false
    };
  }

  return (
    <>
      <div 
        onClick={() => setIsModalOpen(true)}
        className={`glass-panel border ${barTheme.border} ${barTheme.bg} rounded-2xl p-3 sm:p-4 mb-6 cursor-pointer transition-all duration-300 hover:scale-[1.005] hover:shadow-lg flex flex-col md:flex-row items-start md:items-center justify-between gap-3 relative overflow-hidden`}
      >
        <div className="flex items-center gap-3 flex-1 min-w-0">
          {/* Bell & LED Signal */}
          <div className="relative flex-shrink-0">
            <div className="w-9 h-9 rounded-xl bg-slate-900/90 border border-slate-700/80 flex items-center justify-center text-lg shadow-inner">
              🔔
            </div>
            <span className={`absolute -top-1 -right-1 w-3 h-3 rounded-full ${barTheme.led} ${barTheme.pulse ? 'animate-ping' : ''}`} />
            <span className={`absolute -top-1 -right-1 w-3 h-3 rounded-full ${barTheme.led}`} />
          </div>

          {/* Alert Message */}
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 flex-wrap mb-0.5">
              <span className={`text-[10px] font-mono font-bold tracking-widest uppercase px-2 py-0.5 rounded border ${barTheme.tagBg}`}>
                {barTheme.tagText}
              </span>
              {unreadCount > 0 && (
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/40">
                  {unreadCount} UNREAD
                </span>
              )}
              <span className="text-[11px] font-mono text-slate-400 hidden sm:inline">
                Live Sensor Telemetry Signal Broker
              </span>
            </div>

            <div className="text-xs sm:text-sm font-mono text-slate-200 truncate">
              {topAlert}
            </div>
          </div>
        </div>

        {/* Action Button */}
        <div className="flex items-center gap-2 self-end md:self-auto flex-shrink-0">
          <span className="text-xs font-mono text-cyan-400 hover:text-cyan-300 flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-950/60 border border-cyan-500/30 transition shadow-sm">
            <span>Notification Centre</span>
            <span className="text-sm">➔</span>
          </span>
        </div>
      </div>

      {/* Modal Drawer */}
      <NotificationCentreModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        notifications={notifications}
        onUpdate={onRefresh}
      />
    </>
  );
};

export default NotificationBar;
