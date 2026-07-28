import React, { useState } from 'react';
import {
  UserRole,
  AppNotification,
  BroadcastAlert,
} from '../types';
import {
  HeartPulse,
  Bell,
  MapPin,
  Volume2,
  VolumeX,
  AlertTriangle,
  User,
  Droplet,
  Building2,
  ShieldCheck,
  Zap,
  Activity,
  Heart,
  PlusCircle,
  X,
  Check,
} from 'lucide-react';

interface HeaderProps {
  currentRole: UserRole;
  onRoleChange: (role: UserRole) => void;
  notifications: AppNotification[];
  broadcasts: BroadcastAlert[];
  onOpenEmergencyModal: () => void;
  onMarkNotificationRead: (id: string) => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentRole,
  onRoleChange,
  notifications,
  broadcasts,
  onOpenEmergencyModal,
  onMarkNotificationRead,
  soundEnabled,
  onToggleSound,
}) => {
  const [showNotifMenu, setShowNotifMenu] = useState(false);
  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const activeCriticalBroadcasts = broadcasts.filter((b) => b.priority === 'P1_CRITICAL');

  const roleLabels: { role: UserRole; label: string; icon: React.ReactNode; color: string }[] = [
    { role: 'patient', label: 'Patient / Requester', icon: <User className="w-4 h-4" />, color: 'bg-rose-500' },
    { role: 'blood_donor', label: 'Blood Donor', icon: <Droplet className="w-4 h-4" />, color: 'bg-red-600' },
    { role: 'organ_donor', label: 'Organ Donor', icon: <Heart className="w-4 h-4" />, color: 'bg-emerald-600' },
    { role: 'hospital', label: 'Hospital ER', icon: <Activity className="w-4 h-4" />, color: 'bg-blue-600' },
    { role: 'blood_bank', label: 'Blood Bank', icon: <Building2 className="w-4 h-4" />, color: 'bg-purple-600' },
    { role: 'admin', label: 'Admin Panel', icon: <ShieldCheck className="w-4 h-4" />, color: 'bg-slate-800' },
  ];

  return (
    <header className="sticky top-0 z-50 bg-slate-900 text-white shadow-xl border-b border-slate-800">
      {/* Critical Emergency Ticker */}
      {activeCriticalBroadcasts.length > 0 && (
        <div className="bg-red-600 text-white text-xs sm:text-sm font-semibold px-4 py-2 flex items-center justify-between gap-3 animate-pulse">
          <div className="flex items-center gap-2 overflow-hidden">
            <span className="bg-white text-red-700 text-[10px] uppercase font-extrabold px-2 py-0.5 rounded tracking-wider flex items-center gap-1 shrink-0">
              <AlertTriangle className="w-3 h-3" /> P1 EMERGENCY
            </span>
            <p className="truncate">
              {activeCriticalBroadcasts[0].senderHospital}: {activeCriticalBroadcasts[0].title}
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={onToggleSound}
              className="p-1 hover:bg-red-700 rounded transition text-red-100"
              title={soundEnabled ? 'Mute Alert Sound' : 'Enable Alert Sound'}
            >
              {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>
            <button
              onClick={onOpenEmergencyModal}
              className="bg-white text-red-700 hover:bg-red-50 text-xs px-2.5 py-1 rounded font-bold shadow-sm transition flex items-center gap-1"
            >
              <Zap className="w-3 h-3" /> RESPOND
            </button>
          </div>
        </div>
      )}

      {/* Main Nav Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          {/* Logo & Title */}
          <div className="flex items-center gap-3 shrink-0">
            <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-tr from-red-600 to-rose-500 shadow-lg shadow-red-900/30">
              <HeartPulse className="w-6 h-6 text-white animate-pulse" />
              <span className="absolute -top-1 -right-1 flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
              </span>
            </div>
            <div>
              <h1 className="font-bold text-lg sm:text-xl tracking-tight text-white flex items-center gap-2">
                Blood & Organ
                <span className="bg-gradient-to-r from-red-400 to-rose-300 bg-clip-text text-transparent font-extrabold">
                  Emergency Network
                </span>
              </h1>
              <p className="text-[11px] text-slate-400 hidden sm:flex items-center gap-1.5 font-medium">
                <span className="inline-block w-2 h-2 rounded-full bg-emerald-500"></span>
                Real-Time AI GPS Dispatch Network • Active
              </p>
            </div>
          </div>

          {/* Quick Actions & Controls */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Location Status */}
            <div className="hidden lg:flex items-center gap-1.5 text-xs bg-slate-800/80 border border-slate-700/60 text-slate-300 px-3 py-1.5 rounded-lg">
              <MapPin className="w-3.5 h-3.5 text-rose-400" />
              <span>Central District (GPS Active)</span>
            </div>

            {/* Emergency SOS Button */}
            <button
              onClick={onOpenEmergencyModal}
              className="bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white font-bold text-xs sm:text-sm px-3.5 py-2 rounded-xl shadow-lg shadow-red-900/40 hover:shadow-red-900/60 transition flex items-center gap-1.5 border border-red-500/30"
            >
              <PlusCircle className="w-4 h-4" />
              <span className="hidden xs:inline">Request</span> Emergency Blood/Organ
            </button>

            {/* Notifications Menu */}
            <div className="relative">
              <button
                onClick={() => setShowNotifMenu(!showNotifMenu)}
                className="relative p-2.5 bg-slate-800 hover:bg-slate-700 rounded-xl text-slate-300 hover:text-white transition border border-slate-700/60"
                aria-label="Notifications"
              >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center animate-bounce shadow">
                    {unreadCount}
                  </span>
                )}
              </button>

              {/* Notification Dropdown */}
              {showNotifMenu && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl z-50 overflow-hidden text-slate-100">
                  <div className="p-3.5 bg-slate-800/90 border-b border-slate-700/60 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Bell className="w-4 h-4 text-rose-400" />
                      <span className="font-semibold text-sm">Emergency Notifications</span>
                    </div>
                    <button
                      onClick={() => setShowNotifMenu(false)}
                      className="text-slate-400 hover:text-white p-1 rounded-lg"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="max-h-80 overflow-y-auto divide-y divide-slate-800">
                    {notifications.length === 0 ? (
                      <div className="p-6 text-center text-slate-400 text-sm">No new alerts at this time.</div>
                    ) : (
                      notifications.map((n) => (
                        <div
                          key={n.id}
                          className={`p-3.5 hover:bg-slate-800/50 transition flex gap-3 items-start ${
                            !n.isRead ? 'bg-slate-800/30 border-l-2 border-red-500' : ''
                          }`}
                        >
                          <div className="shrink-0 mt-0.5">
                            {n.priority === 'high' ? (
                              <AlertTriangle className="w-4 h-4 text-red-400" />
                            ) : (
                              <Activity className="w-4 h-4 text-blue-400" />
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-2">
                              <h4 className="font-semibold text-xs text-white truncate">{n.title}</h4>
                              <span className="text-[10px] text-slate-400 whitespace-nowrap">{n.timestamp}</span>
                            </div>
                            <p className="text-xs text-slate-300 mt-1 leading-snug">{n.message}</p>
                          </div>
                          {!n.isRead && (
                            <button
                              onClick={() => onMarkNotificationRead(n.id)}
                              className="text-slate-400 hover:text-emerald-400 p-1"
                              title="Mark as read"
                            >
                              <Check className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Role Switcher Pills Bar */}
        <div className="pb-3 pt-1 overflow-x-auto no-scrollbar flex items-center gap-2 border-t border-slate-800/80">
          <span className="text-xs text-slate-400 font-medium px-1 shrink-0 uppercase tracking-wider text-[10px]">
            Switch Module View:
          </span>
          <div className="flex items-center gap-1.5 shrink-0">
            {roleLabels.map((item) => {
              const isActive = currentRole === item.role;
              return (
                <button
                  key={item.role}
                  onClick={() => onRoleChange(item.role)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition flex items-center gap-1.5 border whitespace-nowrap ${
                    isActive
                      ? `${item.color} text-white border-transparent shadow-md`
                      : 'bg-slate-800/70 hover:bg-slate-800 text-slate-300 border-slate-700/70 hover:text-white'
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </header>
  );
};
