import React, { useState } from 'react';
import { BloodDonor, BloodRequest, BloodGroup } from '../types';
import {
  Droplet,
  Heart,
  Award,
  CheckCircle2,
  XCircle,
  MapPin,
  Clock,
  Zap,
  Navigation,
  ShieldCheck,
  Check,
  X,
  PhoneCall,
  Star,
  Activity,
  AlertTriangle,
} from 'lucide-react';

interface BloodDonorModuleProps {
  donors: BloodDonor[];
  currentDonorId: string;
  incomingRequests: BloodRequest[];
  onToggleAvailability: (donorId: string) => void;
  onAcceptRequest: (requestId: string, donorId: string) => void;
  onRejectRequest: (requestId: string) => void;
  onUpdateDonorProfile: (updated: Partial<BloodDonor>) => void;
}

export const BloodDonorModule: React.FC<BloodDonorModuleProps> = ({
  donors,
  currentDonorId,
  incomingRequests,
  onToggleAvailability,
  onAcceptRequest,
  onRejectRequest,
  onUpdateDonorProfile,
}) => {
  const donor = donors.find((d) => d.id === currentDonorId) || donors[0];

  const [activeTab, setActiveTab] = useState<'incoming' | 'profile' | 'history' | 'badges'>('incoming');

  // Days since last donation calculation
  const lastDate = new Date(donor.lastDonationDate);
  const now = new Date();
  const diffTime = Math.abs(now.getTime() - lastDate.getTime());
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  const isEligibleDays = diffDays >= 56;

  // Active accepted request for this donor
  const activeAcceptedReq = incomingRequests.find((r) => r.matchedDonorId === donor.id);

  return (
    <div className="space-y-6">
      {/* Donor Header & Quick Stats Card */}
      <div className="bg-gradient-to-r from-red-950 via-slate-900 to-slate-900 border border-red-900/40 rounded-2xl p-6 shadow-2xl space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-red-600 to-rose-600 border-2 border-white/20 text-white flex items-center justify-center font-black text-xl shadow-xl shadow-red-950/50 shrink-0">
              {donor.bloodGroup}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-bold text-white">{donor.name}</h2>
                <span className="bg-emerald-950 text-emerald-300 border border-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3 text-emerald-400" /> ID Verified
                </span>
              </div>
              <p className="text-xs text-slate-300 flex items-center gap-2 mt-1">
                <span>{donor.age} yrs • {donor.gender} • {donor.weightKg} kg</span>
                <span>•</span>
                <span className="flex items-center gap-1 text-amber-400 font-bold">
                  <Star className="w-3.5 h-3.5 fill-amber-400" /> {donor.rating} Rating
                </span>
              </p>
            </div>
          </div>

          {/* Availability Toggle Switch */}
          <div className="flex items-center gap-3 bg-slate-900/80 border border-slate-800 px-4 py-3 rounded-2xl shrink-0">
            <div>
              <p className="text-xs font-bold text-white">Live Emergency Availability</p>
              <p className="text-[10px] text-slate-400">
                {donor.isAvailable ? 'Receiving emergency GPS pings' : 'Paused / Offline'}
              </p>
            </div>
            <button
              onClick={() => onToggleAvailability(donor.id)}
              className={`w-14 h-8 rounded-full transition-colors p-1 relative flex items-center ${
                donor.isAvailable ? 'bg-emerald-500 justify-end' : 'bg-slate-700 justify-start'
              }`}
            >
              <span className="w-6 h-6 rounded-full bg-white shadow-md transform transition"></span>
            </button>
          </div>
        </div>

        {/* Quick Metrics Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
          <div className="bg-slate-900/80 border border-slate-800 p-3 rounded-xl">
            <p className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">Total Donations</p>
            <p className="text-xl font-black text-red-400 mt-0.5">{donor.totalDonations} Times</p>
          </div>

          <div className="bg-slate-900/80 border border-slate-800 p-3 rounded-xl">
            <p className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">Lives Saved Impact</p>
            <p className="text-xl font-black text-emerald-400 mt-0.5">{donor.livesSaved} Lives</p>
          </div>

          <div className="bg-slate-900/80 border border-slate-800 p-3 rounded-xl">
            <p className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">Last Donation</p>
            <p className="text-sm font-bold text-slate-200 mt-1">{donor.lastDonationDate}</p>
            <p className="text-[10px] text-slate-400">({diffDays} days ago)</p>
          </div>

          <div className="bg-slate-900/80 border border-slate-800 p-3 rounded-xl">
            <p className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">Eligibility Status</p>
            <div className="flex items-center gap-1 mt-1">
              {isEligibleDays ? (
                <span className="text-emerald-400 font-bold text-xs flex items-center gap-1">
                  <CheckCircle2 className="w-4 h-4" /> Eligible
                </span>
              ) : (
                <span className="text-amber-400 font-bold text-xs flex items-center gap-1">
                  <Clock className="w-4 h-4" /> Wait {56 - diffDays} days
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
        <button
          onClick={() => setActiveTab('incoming')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
            activeTab === 'incoming'
              ? 'bg-red-600 text-white shadow-lg shadow-red-950/40'
              : 'bg-slate-900 text-slate-300 hover:bg-slate-800'
          }`}
        >
          <Zap className="w-4 h-4 text-amber-400" /> Incoming Requests ({incomingRequests.filter((r) => r.status === 'Pending' || r.matchedDonorId === donor.id).length})
        </button>

        <button
          onClick={() => setActiveTab('badges')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
            activeTab === 'badges'
              ? 'bg-amber-600 text-white shadow-lg shadow-amber-950/40'
              : 'bg-slate-900 text-slate-300 hover:bg-slate-800'
          }`}
        >
          <Award className="w-4 h-4 text-amber-300" /> Achievements ({donor.badges.length})
        </button>

        <button
          onClick={() => setActiveTab('profile')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
            activeTab === 'profile'
              ? 'bg-slate-700 text-white shadow'
              : 'bg-slate-900 text-slate-300 hover:bg-slate-800'
          }`}
        >
          <ShieldCheck className="w-4 h-4 text-slate-400" /> Medical Profile
        </button>
      </div>

      {/* Tab 1: Incoming Emergency Pings & Active Navigation */}
      {activeTab === 'incoming' && (
        <div className="space-y-6">
          {/* Active En-Route Banner if accepted */}
          {activeAcceptedReq && (
            <div className="bg-gradient-to-r from-emerald-950 via-slate-900 to-slate-900 border-2 border-emerald-500/80 rounded-2xl p-5 shadow-2xl space-y-4 animate-pulse">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-bold">
                    <Navigation className="w-5 h-5 animate-spin" />
                  </div>
                  <div>
                    <span className="bg-emerald-500 text-slate-950 text-[10px] font-extrabold uppercase px-2 py-0.5 rounded">
                      En Route Active Run
                    </span>
                    <h3 className="text-base font-bold text-white mt-1">
                      Dispatch for {activeAcceptedReq.patientName} ({activeAcceptedReq.unitsRequired} Units {activeAcceptedReq.bloodGroup})
                    </h3>
                  </div>
                </div>

                <a
                  href={`tel:${activeAcceptedReq.contactNumber}`}
                  className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs px-4 py-2.5 rounded-xl flex items-center gap-1.5 shadow"
                >
                  <PhoneCall className="w-4 h-4" /> Call ER Desk
                </a>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs bg-slate-900/80 p-3 rounded-xl border border-emerald-900/60 text-slate-300">
                <div>
                  <span className="text-slate-400">Destination Hospital:</span>
                  <p className="font-bold text-white">{activeAcceptedReq.hospitalName}</p>
                </div>
                <div>
                  <span className="text-slate-400">Estimated Travel ETA:</span>
                  <p className="font-bold text-emerald-400">{activeAcceptedReq.etaMinutes || 12} Minutes</p>
                </div>
                <div>
                  <span className="text-slate-400">Hospital Phone:</span>
                  <p className="font-bold text-white">{activeAcceptedReq.contactNumber}</p>
                </div>
              </div>
            </div>
          )}

          {/* List of Incoming Pings */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-red-500" /> Emergency Transfusion Requests Nearby
            </h3>

            {incomingRequests.length === 0 ? (
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center text-slate-400 text-sm">
                No active emergency pings in your area at this moment. Stay available!
              </div>
            ) : (
              incomingRequests.map((req) => (
                <div
                  key={req.id}
                  className="bg-slate-900 border border-slate-800 hover:border-red-500/50 rounded-2xl p-5 space-y-4 shadow-xl transition"
                >
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-xl bg-red-600 text-white flex items-center justify-center font-extrabold text-base shadow">
                        {req.bloodGroup}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="font-bold text-white text-base">{req.patientName}</h4>
                          <span className="bg-red-950 text-red-400 border border-red-800 text-[10px] font-bold px-2 py-0.5 rounded">
                            {req.priority === 'P1_CRITICAL' ? 'P1 Emergency' : 'High Priority'}
                          </span>
                        </div>
                        <p className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
                          <MapPin className="w-3.5 h-3.5 text-rose-400" /> {req.hospitalName} • {req.unitsRequired} Units Needed
                        </p>
                      </div>
                    </div>

                    {/* One Click Accept / Reject */}
                    {req.matchedDonorId === donor.id ? (
                      <span className="bg-emerald-950 text-emerald-300 border border-emerald-800 font-bold text-xs px-3 py-1.5 rounded-xl flex items-center gap-1">
                        <Check className="w-4 h-4 text-emerald-400" /> Accepted & Matched
                      </span>
                    ) : (
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          onClick={() => onRejectRequest(req.id)}
                          className="bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-xs px-3.5 py-2 rounded-xl transition flex items-center gap-1"
                        >
                          <X className="w-4 h-4 text-slate-400" /> Decline
                        </button>
                        <button
                          onClick={() => onAcceptRequest(req.id, donor.id)}
                          className="bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white font-bold text-xs px-4 py-2 rounded-xl shadow-lg shadow-red-900/40 transition flex items-center gap-1.5"
                        >
                          <Zap className="w-4 h-4 text-amber-300" /> Accept & Respond
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="bg-slate-800/60 p-3 rounded-xl text-xs text-slate-300 space-y-1 border border-slate-700/50">
                    <p className="font-semibold text-slate-200">Medical Notes:</p>
                    <p className="text-slate-400">{req.medicalReason}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Tab 2: Achievement Badges */}
      {activeTab === 'badges' && (
        <div className="space-y-4">
          <h3 className="text-sm font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
            <Award className="w-4 h-4 text-amber-400" /> Donor Achievement Badges
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {donor.badges.map((badge) => (
              <div
                key={badge.id}
                className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-2 relative overflow-hidden shadow-xl hover:border-amber-500/50 transition"
              >
                <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/40 text-amber-400 flex items-center justify-center">
                  <Award className="w-6 h-6" />
                </div>
                <h4 className="font-bold text-white text-base">{badge.title}</h4>
                <p className="text-xs text-slate-400 leading-relaxed">{badge.description}</p>
                <p className="text-[10px] text-amber-400 font-semibold pt-2 border-t border-slate-800">
                  Unlocked: {badge.unlockedAt}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 3: Medical Profile */}
      {activeTab === 'profile' && (
        <div className="max-w-2xl mx-auto bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-5 shadow-xl">
          <h3 className="text-base font-bold text-white border-b border-slate-800 pb-3 flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-400" /> Donor Medical Eligibility Profile
          </h3>

          <div className="space-y-3 text-xs">
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-slate-800/60 p-3 rounded-xl border border-slate-700">
                <span className="text-slate-400">Weight Standard:</span>
                <p className="font-bold text-white text-sm mt-0.5">{donor.weightKg} kg (Required &gt;= 50kg)</p>
              </div>
              <div className="bg-slate-800/60 p-3 rounded-xl border border-slate-700">
                <span className="text-slate-400">Age Eligibility:</span>
                <p className="font-bold text-white text-sm mt-0.5">{donor.age} yrs (18 - 65 yrs)</p>
              </div>
            </div>

            <div className="bg-emerald-950/60 border border-emerald-800/80 p-4 rounded-xl text-emerald-300 space-y-1">
              <p className="font-bold text-sm flex items-center gap-1.5 text-emerald-400">
                <CheckCircle2 className="w-4 h-4" /> Medical Health Status Verified
              </p>
              <p className="text-xs text-emerald-200/80">
                No history of blood-borne infections. Hemoglobin level tested &gt; 12.5 g/dL. Safe for emergency whole blood or plasma collection.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
