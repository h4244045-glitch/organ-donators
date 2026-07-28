import React, { useState } from 'react';
import {
  Hospital,
  BloodRequest,
  OrganRequest,
  BloodDonor,
  BroadcastAlert,
  BloodGroup,
  EmergencyPriority,
} from '../types';
import { InteractiveMap } from './InteractiveMap';
import {
  Activity,
  Droplet,
  Heart,
  Radio,
  Sparkles,
  Users,
  CheckCircle2,
  Clock,
  Building2,
  PlusCircle,
  PhoneCall,
  Navigation,
  Zap,
} from 'lucide-react';

interface HospitalDashboardProps {
  hospital: Hospital;
  bloodRequests: BloodRequest[];
  organRequests: OrganRequest[];
  donors: BloodDonor[];
  broadcasts: BroadcastAlert[];
  onTriggerBroadcast: (alert: Partial<BroadcastAlert>) => void;
  onUpdateBloodStock: (hospitalId: string, group: BloodGroup, delta: number) => void;
  onAssignDonorToRequest: (requestId: string, donorId: string) => void;
}

export const HospitalDashboard: React.FC<HospitalDashboardProps> = ({
  hospital,
  bloodRequests,
  organRequests,
  donors,
  broadcasts,
  onTriggerBroadcast,
  onUpdateBloodStock,
  onAssignDonorToRequest,
}) => {
  const [activeTab, setActiveTab] = useState<'icu' | 'stock' | 'broadcast' | 'organs' | 'ai_matcher'>('icu');

  // AI Donor Matcher state
  const [selectedReqForAi, setSelectedReqForAi] = useState<BloodRequest>(bloodRequests[0]);
  const [aiMatching, setAiMatching] = useState(false);
  const [aiMatches, setAiMatches] = useState<any[]>([]);

  // Emergency Broadcast Form State
  const [broadcastForm, setBroadcastForm] = useState({
    title: 'CRITICAL NEED: O- Blood Required Immediately',
    message: 'Trauma ICU patient in surgery. Current hospital O- stock at critical level.',
    bloodGroupNeeded: 'O-' as BloodGroup,
    priority: 'P1_CRITICAL' as EmergencyPriority,
    targetRadiusKm: 15,
  });

  const handleRunAiMatcher = async (req: BloodRequest) => {
    setSelectedReqForAi(req);
    setAiMatching(true);
    try {
      const res = await fetch('/api/ai/match-donors', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bloodGroup: req.bloodGroup,
          priority: req.priority,
          location: req.location,
          donors: donors,
        }),
      });
      const data = await res.json();
      if (data.success && data.matches) {
        setAiMatches(data.matches);
      }
    } catch {
      // Handle fallback
    } finally {
      setAiMatching(false);
    }
  };

  const handleBroadcastSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onTriggerBroadcast({
      senderHospital: hospital.name,
      ...broadcastForm,
    });
    alert('P1 Emergency Broadcast sent to all registered donors in ' + broadcastForm.targetRadiusKm + 'km radius!');
  };

  const bloodGroups: BloodGroup[] = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

  return (
    <div className="space-y-6">
      {/* Hospital Header Banner */}
      <div className="bg-gradient-to-r from-blue-950 via-slate-900 to-slate-900 border border-blue-900/50 rounded-2xl p-6 shadow-2xl space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-blue-600 border-2 border-white/20 text-white flex items-center justify-center font-black text-xl shadow-xl shadow-blue-950/50 shrink-0">
              <Activity className="w-7 h-7" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-bold text-white">{hospital.name}</h2>
                <span className="bg-emerald-950 text-emerald-300 border border-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded">
                  Level-1 Trauma Center
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-1">
                {hospital.address} • ICU Beds: <strong className="text-blue-400">{hospital.icuBedsAvailable} Available</strong> / {hospital.totalIcuBeds} Total
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveTab('broadcast')}
              className="bg-red-600 hover:bg-red-500 text-white font-bold text-xs px-4 py-2.5 rounded-xl shadow-lg shadow-red-900/40 transition flex items-center gap-2 animate-pulse"
            >
              <Radio className="w-4 h-4" /> Trigger P1 Emergency Broadcast
            </button>
          </div>
        </div>

        {/* Navigation Pills */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-800/80">
          <button
            onClick={() => setActiveTab('icu')}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition flex items-center gap-1.5 ${
              activeTab === 'icu' ? 'bg-blue-600 text-white shadow-lg' : 'bg-slate-800 text-slate-300'
            }`}
          >
            <Activity className="w-4 h-4 text-blue-300" /> ICU Transfusion Queue ({bloodRequests.length})
          </button>

          <button
            onClick={() => setActiveTab('stock')}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition flex items-center gap-1.5 ${
              activeTab === 'stock' ? 'bg-blue-600 text-white shadow-lg' : 'bg-slate-800 text-slate-300'
            }`}
          >
            <Droplet className="w-4 h-4 text-red-400" /> Hospital Blood Stock
          </button>

          <button
            onClick={() => setActiveTab('ai_matcher')}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition flex items-center gap-1.5 ${
              activeTab === 'ai_matcher' ? 'bg-purple-600 text-white shadow-lg' : 'bg-slate-800 text-slate-300'
            }`}
          >
            <Sparkles className="w-4 h-4 text-purple-300" /> AI Clinical Donor Matcher
          </button>

          <button
            onClick={() => setActiveTab('organs')}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition flex items-center gap-1.5 ${
              activeTab === 'organs' ? 'bg-rose-600 text-white shadow-lg' : 'bg-slate-800 text-slate-300'
            }`}
          >
            <Heart className="w-4 h-4 text-rose-300" /> Organ Waiting List ({organRequests.length})
          </button>

          <button
            onClick={() => setActiveTab('broadcast')}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition flex items-center gap-1.5 ${
              activeTab === 'broadcast' ? 'bg-red-600 text-white shadow-lg' : 'bg-slate-800 text-slate-300'
            }`}
          >
            <Radio className="w-4 h-4 text-red-300" /> Broadcast System
          </button>
        </div>
      </div>

      {/* Tab 1: ICU Transfusion Queue */}
      {activeTab === 'icu' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 space-y-4">
            <h3 className="text-sm font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
              <Clock className="w-4 h-4 text-blue-400" /> Patient Transfusion Requests
            </h3>

            {bloodRequests.map((req) => (
              <div
                key={req.id}
                className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3 hover:border-blue-500/50 transition shadow-xl"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-red-600 text-white font-extrabold flex items-center justify-center text-sm shadow">
                      {req.bloodGroup}
                    </div>
                    <div>
                      <h4 className="font-bold text-white text-base">{req.patientName} ({req.patientAge}y)</h4>
                      <p className="text-xs text-slate-400">{req.unitsRequired} Units Required • Contact: {req.contactNumber}</p>
                    </div>
                  </div>

                  <span
                    className={`text-[10px] font-bold uppercase px-2.5 py-1 rounded-md border ${
                      req.priority === 'P1_CRITICAL'
                        ? 'bg-red-950 text-red-400 border-red-800 animate-pulse'
                        : 'bg-amber-950 text-amber-400 border-amber-800'
                    }`}
                  >
                    {req.priority === 'P1_CRITICAL' ? 'P1 Emergency' : 'High Urgency'}
                  </span>
                </div>

                <p className="text-xs text-slate-300 bg-slate-800/60 p-2.5 rounded-xl border border-slate-700/50">
                  {req.medicalReason}
                </p>

                <div className="flex items-center justify-between pt-2 border-t border-slate-800 text-xs">
                  <span className="text-slate-400">
                    Status: <strong className="text-white">{req.status}</strong>
                  </span>
                  <button
                    onClick={() => handleRunAiMatcher(req)}
                    className="bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs px-3 py-1.5 rounded-lg transition flex items-center gap-1"
                  >
                    <Sparkles className="w-3.5 h-3.5" /> Run AI Matcher
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="lg:col-span-6 space-y-4">
            <h3 className="text-sm font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
              <Activity className="w-4 h-4 text-emerald-400" /> Live Donor Radar Map
            </h3>
            <InteractiveMap
              hospitals={[hospital]}
              bloodBanks={[]}
              donors={donors}
              activeRequests={bloodRequests}
            />
          </div>
        </div>
      )}

      {/* Tab 2: Hospital Blood Stock Management */}
      {activeTab === 'stock' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-6">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div>
              <h3 className="text-base font-bold text-white">Emergency Blood Inventory Tanks</h3>
              <p className="text-xs text-slate-400">Real-time unit levels available in hospital blood bank vault.</p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {bloodGroups.map((bg) => {
              const count = hospital.bloodStock[bg] || 0;
              const isLow = count < 5;
              return (
                <div
                  key={bg}
                  className={`p-4 rounded-2xl border transition space-y-3 ${
                    isLow
                      ? 'bg-red-950/40 border-red-800/80'
                      : 'bg-slate-800/60 border-slate-700/60'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-black text-xl text-white">{bg}</span>
                    {isLow && (
                      <span className="bg-red-600 text-white text-[9px] font-extrabold px-1.5 py-0.5 rounded">
                        LOW
                      </span>
                    )}
                  </div>

                  <div>
                    <p className="text-2xl font-black text-red-400">{count} Units</p>
                    <p className="text-[10px] text-slate-400">({count * 450} mL blood available)</p>
                  </div>

                  <div className="flex items-center gap-2 pt-2 border-t border-slate-700/50">
                    <button
                      onClick={() => onUpdateBloodStock(hospital.id, bg, 1)}
                      className="flex-1 bg-slate-700 hover:bg-slate-600 text-white font-bold text-xs py-1 rounded-lg"
                    >
                      + Add
                    </button>
                    <button
                      onClick={() => onUpdateBloodStock(hospital.id, bg, -1)}
                      className="flex-1 bg-slate-700 hover:bg-slate-600 text-white font-bold text-xs py-1 rounded-lg"
                    >
                      - Use
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Tab 3: AI Clinical Donor Matcher */}
      {activeTab === 'ai_matcher' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-purple-600/20 text-purple-400 border border-purple-500/40 flex items-center justify-center">
                <Sparkles className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-white text-base">Gemini AI Donor Clinical Scoring</h3>
                <p className="text-xs text-slate-400">
                  Scores donors on blood group compatibility, GPS distance, last donation date, and health status.
                </p>
              </div>
            </div>

            <button
              onClick={() => handleRunAiMatcher(selectedReqForAi)}
              disabled={aiMatching}
              className="bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs px-4 py-2.5 rounded-xl shadow-lg transition flex items-center gap-2"
            >
              {aiMatching ? <Sparkles className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              Evaluate Active Donors
            </button>
          </div>

          {/* AI Matches Result List */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
              AI Match Breakdown for Patient {selectedReqForAi.patientName} ({selectedReqForAi.bloodGroup})
            </h4>

            {aiMatches.length === 0 ? (
              <div className="p-8 text-center text-slate-400 text-xs bg-slate-800/40 rounded-xl border border-slate-700">
                Click &quot;Evaluate Active Donors&quot; to run server-side Gemini AI compatibility analysis.
              </div>
            ) : (
              aiMatches.map((match: any, idx: number) => {
                const targetDonor = donors.find((d) => d.id === match.donorId) || donors[idx];
                return (
                  <div
                    key={idx}
                    className="bg-slate-800/80 border border-slate-700/80 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-xl bg-purple-950 border border-purple-700 text-purple-300 font-black text-sm flex items-center justify-center">
                        {match.matchScore}%
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h5 className="font-bold text-white text-sm">{targetDonor?.name}</h5>
                          <span className="bg-red-600 text-white text-[10px] font-extrabold px-1.5 py-0.5 rounded">
                            {targetDonor?.bloodGroup}
                          </span>
                        </div>
                        <p className="text-xs text-slate-300 mt-0.5">{match.compatibilityReason}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <span className="text-xs text-emerald-400 font-semibold flex items-center gap-1">
                        <Navigation className="w-3.5 h-3.5" /> ETA {match.estimatedArrivalMins} mins
                      </span>
                      <button
                        onClick={() => onAssignDonorToRequest(selectedReqForAi.id, targetDonor.id)}
                        className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs px-3.5 py-2 rounded-xl shadow transition"
                      >
                        Assign & Dispatch
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* Tab 4: Broadcast System */}
      {activeTab === 'broadcast' && (
        <div className="max-w-xl mx-auto bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-5">
          <div className="border-b border-slate-800 pb-3 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-red-600/20 text-red-500 border border-red-500/40 flex items-center justify-center">
              <Radio className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Trigger Emergency Broadcast Ping</h3>
              <p className="text-xs text-slate-400">
                Pushes high-priority alert to donor smartphones within target GPS radius.
              </p>
            </div>
          </div>

          <form onSubmit={handleBroadcastSubmit} className="space-y-4 text-xs">
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Broadcast Title</label>
              <input
                type="text"
                required
                value={broadcastForm.title}
                onChange={(e) => setBroadcastForm({ ...broadcastForm, title: e.target.value })}
                className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl px-3.5 py-2.5 focus:border-red-500 focus:outline-none font-bold"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Blood Group Needed</label>
                <select
                  value={broadcastForm.bloodGroupNeeded}
                  onChange={(e) => setBroadcastForm({ ...broadcastForm, bloodGroupNeeded: e.target.value as BloodGroup })}
                  className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl px-3.5 py-2.5 focus:border-red-500 focus:outline-none font-bold text-red-400"
                >
                  {bloodGroups.map((bg) => (
                    <option key={bg} value={bg}>
                      {bg}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">GPS Target Radius (KM)</label>
                <input
                  type="number"
                  min="5"
                  max="50"
                  value={broadcastForm.targetRadiusKm}
                  onChange={(e) => setBroadcastForm({ ...broadcastForm, targetRadiusKm: Number(e.target.value) })}
                  className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl px-3.5 py-2.5 focus:border-red-500 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-slate-300 font-semibold mb-1">Alert Message</label>
              <textarea
                rows={3}
                required
                value={broadcastForm.message}
                onChange={(e) => setBroadcastForm({ ...broadcastForm, message: e.target.value })}
                className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl px-3.5 py-2.5 focus:border-red-500 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-red-600 hover:bg-red-500 text-white font-bold text-sm py-3 rounded-xl shadow-lg shadow-red-900/40 transition flex items-center justify-center gap-2"
            >
              <Radio className="w-5 h-5" /> Push Emergency Alert To All Donors
            </button>
          </form>
        </div>
      )}

      {/* Tab 5: Organ Waiting List */}
      {activeTab === 'organs' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-4">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Heart className="w-5 h-5 text-rose-500" /> Hospital Organ Transplant Waiting List
          </h3>

          <div className="space-y-3">
            {organRequests.map((req) => (
              <div
                key={req.id}
                className="bg-slate-800/80 border border-slate-700 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="bg-rose-600 text-white font-bold px-2 py-0.5 rounded">
                      {req.organType}
                    </span>
                    <span className="font-bold text-white text-sm">{req.patientName}</span>
                    <span className="text-slate-400">({req.bloodGroup})</span>
                  </div>
                  <p className="text-slate-300 mt-1">
                    Tissue Match: {req.tissueTypeMatch || 'HLA testing in progress'} • Waiting {req.waitingDays} Days
                  </p>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <span className="bg-rose-950 text-rose-300 border border-rose-800 font-bold px-2.5 py-1 rounded">
                    Urgency: {req.urgencyScore}/100
                  </span>
                  <button className="bg-slate-700 hover:bg-slate-600 text-white font-semibold px-3 py-1.5 rounded-lg">
                    Manage Case
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
