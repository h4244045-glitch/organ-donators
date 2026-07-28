import React from 'react';
import { Hospital, BloodBank, BloodDonor, BloodRequest } from '../types';
import { Building2, Droplet, MapPin, Activity, Navigation } from 'lucide-react';

interface InteractiveMapProps {
  hospitals: Hospital[];
  bloodBanks: BloodBank[];
  donors: BloodDonor[];
  activeRequests: BloodRequest[];
  selectedRequestId?: string;
  onSelectMarker?: (type: 'hospital' | 'blood_bank' | 'donor' | 'request', item: any) => void;
}

export const InteractiveMap: React.FC<InteractiveMapProps> = ({
  hospitals,
  bloodBanks,
  donors,
  activeRequests,
  selectedRequestId,
  onSelectMarker,
}) => {
  const selectedReq = activeRequests.find((r) => r.id === selectedRequestId);

  return (
    <div className="relative w-full h-[380px] sm:h-[450px] bg-slate-950 rounded-2xl border border-slate-800 overflow-hidden shadow-inner flex flex-col">
      {/* Map Header Overlay */}
      <div className="absolute top-3 left-3 z-10 bg-slate-900/90 backdrop-blur-md px-3 py-2 rounded-xl border border-slate-700/80 text-xs text-slate-200 shadow-lg flex items-center gap-3">
        <div className="flex items-center gap-1">
          <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-ping"></span>
          <span className="font-semibold text-white">Live Emergency Radar</span>
        </div>
        <div className="hidden sm:flex items-center gap-3 border-l border-slate-700 pl-3 text-[11px] text-slate-300">
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-blue-500"></span> Hospital
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-purple-500"></span> Blood Bank
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-emerald-500"></span> Available Donor
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-red-500"></span> Critical Request
          </span>
        </div>
      </div>

      {/* Grid Canvas Representation */}
      <div className="relative flex-1 w-full h-full bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:20px_20px] bg-slate-950 flex items-center justify-center p-6 overflow-hidden">
        {/* Animated Radar Pulse Circle */}
        <div className="absolute w-[320px] h-[320px] rounded-full border border-red-500/10 animate-ping pointer-events-none"></div>
        <div className="absolute w-[500px] h-[500px] rounded-full border border-blue-500/10 pointer-events-none"></div>

        {/* Route Line if request selected */}
        {selectedReq && selectedReq.matchedDonorName && (
          <svg className="absolute inset-0 w-full h-full pointer-events-none z-0">
            <line
              x1="30%"
              y1="40%"
              x2="70%"
              y2="60%"
              stroke="#ef4444"
              strokeWidth="3"
              strokeDasharray="8 6"
              className="animate-pulse"
            />
          </svg>
        )}

        {/* Map Marker Placement Nodes (Simulated Geo Coordinates Layout) */}
        <div className="relative w-full max-w-2xl h-full flex items-center justify-center">
          {/* Hospitals */}
          {hospitals.map((h, idx) => {
            const positions = [
              { top: '22%', left: '25%' },
              { top: '65%', left: '75%' },
              { top: '35%', left: '80%' },
            ];
            const pos = positions[idx % positions.length];
            return (
              <button
                key={h.id}
                onClick={() => onSelectMarker?.('hospital', h)}
                style={{ top: pos.top, left: pos.left }}
                className="absolute transform -translate-x-1/2 -translate-y-1/2 group z-20"
                title={`${h.name} (${h.icuBedsAvailable} ICU Beds)`}
              >
                <div className="w-9 h-9 rounded-xl bg-blue-600 border-2 border-white text-white flex items-center justify-center shadow-lg hover:scale-110 transition cursor-pointer">
                  <Activity className="w-5 h-5" />
                </div>
                <div className="absolute top-10 left-1/2 transform -translate-x-1/2 hidden group-hover:block bg-slate-900 border border-slate-700 text-white text-[11px] px-2.5 py-1 rounded-md shadow-xl whitespace-nowrap z-30">
                  <p className="font-bold">{h.name}</p>
                  <p className="text-blue-400">ICU Beds: {h.icuBedsAvailable}/{h.totalIcuBeds}</p>
                </div>
              </button>
            );
          })}

          {/* Blood Banks */}
          {bloodBanks.map((bb, idx) => {
            const positions = [
              { top: '70%', left: '30%' },
              { top: '25%', left: '60%' },
            ];
            const pos = positions[idx % positions.length];
            return (
              <button
                key={bb.id}
                onClick={() => onSelectMarker?.('blood_bank', bb)}
                style={{ top: pos.top, left: pos.left }}
                className="absolute transform -translate-x-1/2 -translate-y-1/2 group z-20"
                title={bb.name}
              >
                <div className="w-8 h-8 rounded-xl bg-purple-600 border-2 border-white text-white flex items-center justify-center shadow-lg hover:scale-110 transition cursor-pointer">
                  <Building2 className="w-4 h-4" />
                </div>
                <div className="absolute top-9 left-1/2 transform -translate-x-1/2 hidden group-hover:block bg-slate-900 border border-slate-700 text-white text-[11px] px-2.5 py-1 rounded-md shadow-xl whitespace-nowrap z-30">
                  <p className="font-bold">{bb.name}</p>
                  <p className="text-purple-400">24/7 Blood Stock Vault</p>
                </div>
              </button>
            );
          })}

          {/* Donors */}
          {donors.map((d, idx) => {
            const positions = [
              { top: '40%', left: '30%' },
              { top: '30%', left: '45%' },
              { top: '75%', left: '55%' },
              { top: '55%', left: '20%' },
            ];
            const pos = positions[idx % positions.length];
            return (
              <button
                key={d.id}
                onClick={() => onSelectMarker?.('donor', d)}
                style={{ top: pos.top, left: pos.left }}
                className="absolute transform -translate-x-1/2 -translate-y-1/2 group z-20"
                title={`${d.name} (${d.bloodGroup})`}
              >
                <div
                  className={`w-7 h-7 rounded-full border-2 border-white flex items-center justify-center font-bold text-[10px] text-white shadow-md hover:scale-125 transition ${
                    d.isAvailable ? 'bg-emerald-500' : 'bg-slate-600'
                  }`}
                >
                  {d.bloodGroup}
                </div>
                <div className="absolute top-8 left-1/2 transform -translate-x-1/2 hidden group-hover:block bg-slate-900 border border-slate-700 text-white text-[11px] px-2 py-1 rounded-md shadow-xl whitespace-nowrap z-30">
                  <p className="font-bold">{d.name} ({d.bloodGroup})</p>
                  <p className={d.isAvailable ? 'text-emerald-400' : 'text-slate-400'}>
                    {d.isAvailable ? 'Available Now' : 'Busy'}
                  </p>
                </div>
              </button>
            );
          })}

          {/* Emergency Requests */}
          {activeRequests.map((r, idx) => {
            const positions = [
              { top: '40%', left: '70%' },
              { top: '60%', left: '40%' },
              { top: '18%', left: '35%' },
            ];
            const pos = positions[idx % positions.length];
            return (
              <button
                key={r.id}
                onClick={() => onSelectMarker?.('request', r)}
                style={{ top: pos.top, left: pos.left }}
                className="absolute transform -translate-x-1/2 -translate-y-1/2 group z-30"
              >
                <div className="relative">
                  <span className="absolute -inset-1 rounded-full bg-red-600 animate-ping opacity-75"></span>
                  <div className="relative w-10 h-10 rounded-full bg-red-600 border-2 border-white text-white flex items-center justify-center font-extrabold text-xs shadow-xl hover:scale-110 transition">
                    <Droplet className="w-5 h-5 fill-white text-red-600" />
                  </div>
                </div>
                <div className="absolute top-11 left-1/2 transform -translate-x-1/2 bg-slate-900 border border-red-500 text-white text-[11px] px-3 py-1.5 rounded-lg shadow-2xl whitespace-nowrap z-40">
                  <p className="font-bold text-red-400 flex items-center gap-1">
                    <MapPin className="w-3 h-3" /> {r.patientName} ({r.bloodGroup})
                  </p>
                  <p className="text-slate-300 text-[10px]">Hospital: {r.hospitalName}</p>
                  {r.etaMinutes && (
                    <p className="text-emerald-400 font-semibold text-[10px] flex items-center gap-1">
                      <Navigation className="w-3 h-3" /> Donor ETA: {r.etaMinutes} mins
                    </p>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Request Status Route Banner */}
      {selectedReq && (
        <div className="bg-slate-900 border-t border-slate-800 p-3 text-xs text-slate-200 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse"></span>
            <div>
              <span className="font-bold text-white">Active Dispatch for {selectedReq.patientName}</span>
              <span className="text-slate-400 ml-2">[{selectedReq.bloodGroup} • {selectedReq.unitsRequired} Units]</span>
            </div>
          </div>
          {selectedReq.matchedDonorName ? (
            <div className="bg-emerald-950 text-emerald-300 border border-emerald-800 px-3 py-1 rounded-lg font-semibold flex items-center gap-1.5">
              <Navigation className="w-3.5 h-3.5 text-emerald-400 animate-spin" />
              Donor {selectedReq.matchedDonorName} is En Route (ETA {selectedReq.etaMinutes} mins)
            </div>
          ) : (
            <div className="bg-amber-950 text-amber-300 border border-amber-800 px-3 py-1 rounded-lg font-semibold">
              Searching Nearby AI Matched Donors...
            </div>
          )}
        </div>
      )}
    </div>
  );
};
