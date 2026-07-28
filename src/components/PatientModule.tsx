import React, { useState } from 'react';
import {
  BloodRequest,
  OrganRequest,
  Hospital,
  BloodBank,
  BloodGroup,
  OrganType,
  EmergencyPriority,
  MedicalDocument,
} from '../types';
import { InteractiveMap } from './InteractiveMap';
import {
  PlusCircle,
  Clock,
  MapPin,
  CheckCircle2,
  FileText,
  AlertTriangle,
  Building2,
  PhoneCall,
  Search,
  Sparkles,
  Upload,
  Heart,
  Droplet,
  Navigation,
  FileCheck,
} from 'lucide-react';

interface PatientModuleProps {
  bloodRequests: BloodRequest[];
  organRequests: OrganRequest[];
  hospitals: Hospital[];
  bloodBanks: BloodBank[];
  documents: MedicalDocument[];
  onCreateBloodRequest: (req: Partial<BloodRequest>) => void;
  onCreateOrganRequest: (req: Partial<OrganRequest>) => void;
  onUploadDocument: (docName: string, docType: any) => void;
}

export const PatientModule: React.FC<PatientModuleProps> = ({
  bloodRequests,
  organRequests,
  hospitals,
  bloodBanks,
  documents,
  onCreateBloodRequest,
  onCreateOrganRequest,
  onUploadDocument,
}) => {
  const [activeTab, setActiveTab] = useState<'requests' | 'new_blood' | 'new_organ' | 'facilities' | 'docs'>('requests');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRequestId, setSelectedRequestId] = useState<string | undefined>(bloodRequests[0]?.id);

  // AI Facility Finder State
  const [aiFinding, setAiFinding] = useState(false);
  const [aiRecommendation, setAiRecommendation] = useState<any>(null);

  // Form State for Blood Request
  const [bloodForm, setBloodForm] = useState({
    patientName: '',
    patientAge: 30,
    patientGender: 'Male',
    bloodGroup: 'O-' as BloodGroup,
    unitsRequired: 2,
    hospitalName: 'Metropolitan Emergency Trauma Center',
    priority: 'P1_CRITICAL' as EmergencyPriority,
    medicalReason: '',
    contactNumber: '+1 (555) 911-0000',
  });

  // Form State for Organ Request
  const [organForm, setOrganForm] = useState({
    patientName: '',
    patientAge: 35,
    patientGender: 'Female',
    organType: 'Kidney' as OrganType,
    bloodGroup: 'A+' as BloodGroup,
    hospitalName: 'St. Jude Children & Organ Transplant Hospital',
    urgencyScore: 90,
    doctorInCharge: 'Dr. Aris Thorne, MD',
  });

  // File upload state
  const [uploadName, setUploadName] = useState('');

  const handleBloodSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bloodForm.patientName) return;
    onCreateBloodRequest(bloodForm);
    setBloodForm({
      patientName: '',
      patientAge: 30,
      patientGender: 'Male',
      bloodGroup: 'O-',
      unitsRequired: 2,
      hospitalName: 'Metropolitan Emergency Trauma Center',
      priority: 'P1_CRITICAL',
      medicalReason: '',
      contactNumber: '+1 (555) 911-0000',
    });
    setActiveTab('requests');
  };

  const handleOrganSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!organForm.patientName) return;
    onCreateOrganRequest(organForm);
    setOrganForm({
      patientName: '',
      patientAge: 35,
      patientGender: 'Female',
      organType: 'Kidney',
      bloodGroup: 'A+',
      hospitalName: 'St. Jude Children & Organ Transplant Hospital',
      urgencyScore: 90,
      doctorInCharge: 'Dr. Aris Thorne, MD',
    });
    setActiveTab('requests');
  };

  const handleRunAiFacilityFinder = async () => {
    setAiFinding(true);
    try {
      const res = await fetch('/api/ai/recommend-facility', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientLocation: 'Central District',
          bloodGroup: 'O-',
          urgency: 'P1_CRITICAL',
        }),
      });
      const data = await res.json();
      if (data.success && data.recommendation) {
        setAiRecommendation(data.recommendation);
      }
    } catch {
      // Handle error gracefully
    } finally {
      setAiFinding(false);
    }
  };

  const bloodGroups: BloodGroup[] = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
  const organTypes: OrganType[] = ['Heart', 'Kidney', 'Liver', 'Cornea', 'Lungs', 'Pancreas'];

  return (
    <div className="space-y-6">
      {/* Top Banner & Navigation Pills */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Droplet className="w-6 h-6 text-red-500 fill-red-500/20" />
            Patient Emergency Portal
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            Create emergency blood or organ requests, track real-time donor dispatches, and locate nearby facilities.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setActiveTab('requests')}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition flex items-center gap-1.5 ${
              activeTab === 'requests'
                ? 'bg-red-600 text-white shadow-lg shadow-red-900/30'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            <Clock className="w-4 h-4" /> Active Requests ({bloodRequests.length})
          </button>
          <button
            onClick={() => setActiveTab('new_blood')}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition flex items-center gap-1.5 ${
              activeTab === 'new_blood'
                ? 'bg-red-600 text-white shadow-lg shadow-red-900/30'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            <PlusCircle className="w-4 h-4 text-red-400" /> New Blood Request
          </button>
          <button
            onClick={() => setActiveTab('new_organ')}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition flex items-center gap-1.5 ${
              activeTab === 'new_organ'
                ? 'bg-rose-600 text-white shadow-lg shadow-rose-900/30'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            <Heart className="w-4 h-4 text-rose-300" /> Organ Request
          </button>
          <button
            onClick={() => setActiveTab('facilities')}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition flex items-center gap-1.5 ${
              activeTab === 'facilities'
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/30'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            <Building2 className="w-4 h-4 text-blue-400" /> Facilities & Stock
          </button>
          <button
            onClick={() => setActiveTab('docs')}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition flex items-center gap-1.5 ${
              activeTab === 'docs'
                ? 'bg-slate-700 text-white shadow'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            <FileText className="w-4 h-4 text-slate-400" /> Documents
          </button>
        </div>
      </div>

      {/* Tab Content 1: Active Requests & Live Tracker */}
      {activeTab === 'requests' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: List of Requests */}
          <div className="lg:col-span-5 space-y-4">
            <h3 className="text-sm font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
              <Clock className="w-4 h-4 text-red-500" /> Blood & Organ Requests
            </h3>

            {/* Blood Requests */}
            {bloodRequests.map((req) => {
              const isSelected = selectedRequestId === req.id;
              return (
                <div
                  key={req.id}
                  onClick={() => setSelectedRequestId(req.id)}
                  className={`p-4 rounded-2xl border transition cursor-pointer relative overflow-hidden ${
                    isSelected
                      ? 'bg-slate-900 border-red-500/80 shadow-xl shadow-red-950/20 ring-1 ring-red-500/40'
                      : 'bg-slate-900/80 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="bg-red-600 text-white font-extrabold text-xs px-2 py-0.5 rounded-md">
                          {req.bloodGroup}
                        </span>
                        <span className="font-bold text-white text-base">{req.patientName}</span>
                        <span className="text-xs text-slate-400">({req.patientAge}y)</span>
                      </div>
                      <p className="text-xs text-slate-300 mt-1 flex items-center gap-1">
                        <Building2 className="w-3.5 h-3.5 text-slate-400" /> {req.hospitalName}
                      </p>
                    </div>

                    <span
                      className={`text-[10px] font-bold uppercase px-2 py-1 rounded-md border ${
                        req.priority === 'P1_CRITICAL'
                          ? 'bg-red-950/80 text-red-400 border-red-800 animate-pulse'
                          : 'bg-amber-950/80 text-amber-400 border-amber-800'
                      }`}
                    >
                      {req.priority === 'P1_CRITICAL' ? 'P1 Critical' : 'P2 High'}
                    </span>
                  </div>

                  <div className="mt-3 pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-300">
                    <div className="flex items-center gap-2">
                      <span
                        className={`w-2 h-2 rounded-full ${
                          req.status === 'In Transit'
                            ? 'bg-emerald-500 animate-ping'
                            : req.status === 'Matched'
                            ? 'bg-blue-500'
                            : 'bg-amber-500'
                        }`}
                      ></span>
                      <span className="font-semibold text-white">{req.status}</span>
                    </div>

                    {req.matchedDonorName ? (
                      <span className="text-emerald-400 font-medium flex items-center gap-1">
                        <Navigation className="w-3 h-3" /> Donor: {req.matchedDonorName} ({req.etaMinutes}m)
                      </span>
                    ) : (
                      <span className="text-amber-400 font-medium">Searching Donors...</span>
                    )}
                  </div>
                </div>
              );
            })}

            {/* Organ Requests */}
            {organRequests.map((orgReq) => (
              <div
                key={orgReq.id}
                className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-2 relative"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2">
                    <span className="bg-rose-600 text-white font-bold text-xs px-2 py-0.5 rounded-md flex items-center gap-1">
                      <Heart className="w-3 h-3" /> {orgReq.organType}
                    </span>
                    <span className="font-bold text-white text-sm">{orgReq.patientName}</span>
                  </div>
                  <span className="text-[10px] bg-rose-950 text-rose-300 border border-rose-800 px-2 py-0.5 rounded font-bold">
                    Urgency: {orgReq.urgencyScore}/100
                  </span>
                </div>
                <p className="text-xs text-slate-300 flex items-center gap-1">
                  <Building2 className="w-3.5 h-3.5 text-slate-400" /> {orgReq.hospitalName}
                </p>
                <div className="flex items-center justify-between text-xs text-slate-400 pt-2 border-t border-slate-800">
                  <span>Match: {orgReq.tissueTypeMatch || 'Evaluating tissue'}</span>
                  <span className="text-rose-400 font-semibold">{orgReq.status} ({orgReq.waitingDays} days)</span>
                </div>
              </div>
            ))}
          </div>

          {/* Right Column: Live Map Radar & Dispatch Tracking Details */}
          <div className="lg:col-span-7 space-y-4">
            <h3 className="text-sm font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
              <MapPin className="w-4 h-4 text-emerald-400" /> Live Dispatch Radar & Route
            </h3>

            <InteractiveMap
              hospitals={hospitals}
              bloodBanks={bloodBanks}
              donors={[]}
              activeRequests={bloodRequests}
              selectedRequestId={selectedRequestId}
            />

            {/* Donor Contact & Step-by-Step Progress Bar */}
            {selectedRequestId && (
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4 shadow-xl">
                {(() => {
                  const req = bloodRequests.find((r) => r.id === selectedRequestId);
                  if (!req) return null;
                  return (
                    <>
                      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                        <div>
                          <h4 className="font-bold text-white text-base">Request #{req.id} Dispatch Tracker</h4>
                          <p className="text-xs text-slate-400">
                            Patient: {req.patientName} • {req.unitsRequired} Units {req.bloodGroup} Needed
                          </p>
                        </div>
                        {req.matchedDonorPhone && (
                          <a
                            href={`tel:${req.matchedDonorPhone}`}
                            className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs px-3.5 py-2 rounded-xl flex items-center gap-1.5 shadow transition"
                          >
                            <PhoneCall className="w-4 h-4" /> Call Donor ({req.matchedDonorName})
                          </a>
                        )}
                      </div>

                      {/* Step Progress */}
                      <div className="grid grid-cols-4 gap-2 text-center text-xs">
                        <div className="bg-emerald-950/80 border border-emerald-800 p-2 rounded-xl text-emerald-300">
                          <CheckCircle2 className="w-4 h-4 text-emerald-400 mx-auto mb-1" />
                          <p className="font-bold text-[11px]">Requested</p>
                          <p className="text-[10px] text-emerald-400/80">Received</p>
                        </div>
                        <div className="bg-emerald-950/80 border border-emerald-800 p-2 rounded-xl text-emerald-300">
                          <CheckCircle2 className="w-4 h-4 text-emerald-400 mx-auto mb-1" />
                          <p className="font-bold text-[11px]">AI Matched</p>
                          <p className="text-[10px] text-emerald-400/80">{req.matchedDonorName || 'In Progress'}</p>
                        </div>
                        <div
                          className={`p-2 rounded-xl border ${
                            req.status === 'In Transit'
                              ? 'bg-red-950/80 border-red-800 text-red-300 animate-pulse'
                              : 'bg-slate-800/60 border-slate-700 text-slate-400'
                          }`}
                        >
                          <Navigation className="w-4 h-4 mx-auto mb-1 text-red-400" />
                          <p className="font-bold text-[11px]">In Transit</p>
                          <p className="text-[10px]">{req.etaMinutes ? `ETA ${req.etaMinutes}m` : 'Pending'}</p>
                        </div>
                        <div className="bg-slate-800/60 border border-slate-700 p-2 rounded-xl text-slate-400">
                          <FileCheck className="w-4 h-4 mx-auto mb-1" />
                          <p className="font-bold text-[11px]">Transfused</p>
                          <p className="text-[10px]">Finalizing</p>
                        </div>
                      </div>

                      <div className="bg-slate-800/60 rounded-xl p-3 text-xs text-slate-300 space-y-1">
                        <p className="font-semibold text-white">Emergency Medical Reason:</p>
                        <p className="text-slate-400">{req.medicalReason}</p>
                      </div>
                    </>
                  );
                })()}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab Content 2: New Blood Request Form */}
      {activeTab === 'new_blood' && (
        <div className="max-w-2xl mx-auto bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-5">
          <div className="border-b border-slate-800 pb-3 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-red-600/20 text-red-500 border border-red-500/30 flex items-center justify-center">
              <Droplet className="w-6 h-6 fill-red-500/30" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">Trigger Emergency Blood Request</h3>
              <p className="text-xs text-slate-400">
                AI will scan live donors, nearby blood banks, and alert emergency dispatches instantly.
              </p>
            </div>
          </div>

          <form onSubmit={handleBloodSubmit} className="space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Patient Full Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. David Miller"
                  value={bloodForm.patientName}
                  onChange={(e) => setBloodForm({ ...bloodForm, patientName: e.target.value })}
                  className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl px-3.5 py-2.5 focus:border-red-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Blood Group Required</label>
                <select
                  value={bloodForm.bloodGroup}
                  onChange={(e) => setBloodForm({ ...bloodForm, bloodGroup: e.target.value as BloodGroup })}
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
                <label className="block text-slate-300 font-semibold mb-1">Units Required (Bags)</label>
                <input
                  type="number"
                  min="1"
                  max="10"
                  value={bloodForm.unitsRequired}
                  onChange={(e) => setBloodForm({ ...bloodForm, unitsRequired: Number(e.target.value) })}
                  className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl px-3.5 py-2.5 focus:border-red-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Triage Urgency Level</label>
                <select
                  value={bloodForm.priority}
                  onChange={(e) => setBloodForm({ ...bloodForm, priority: e.target.value as EmergencyPriority })}
                  className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl px-3.5 py-2.5 focus:border-red-500 focus:outline-none font-bold"
                >
                  <option value="P1_CRITICAL">P1 Critical (Immediate Trauma / Surgery)</option>
                  <option value="P2_HIGH">P2 High (ICU Transfusion Within 2 Hours)</option>
                  <option value="P3_MODERATE">P3 Moderate (Scheduled Surgery Transfusion)</option>
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-slate-300 font-semibold mb-1">Hospital / Medical Center</label>
                <select
                  value={bloodForm.hospitalName}
                  onChange={(e) => setBloodForm({ ...bloodForm, hospitalName: e.target.value })}
                  className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl px-3.5 py-2.5 focus:border-red-500 focus:outline-none"
                >
                  {hospitals.map((h) => (
                    <option key={h.id} value={h.name}>
                      {h.name} ({h.city})
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-slate-300 font-semibold mb-1">Medical Condition / Reason</label>
                <textarea
                  rows={3}
                  required
                  placeholder="Describe medical emergency, surgery details, or blood loss cause..."
                  value={bloodForm.medicalReason}
                  onChange={(e) => setBloodForm({ ...bloodForm, medicalReason: e.target.value })}
                  className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl px-3.5 py-2.5 focus:border-red-500 focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-slate-300 font-semibold mb-1">Emergency Contact Phone Number</label>
                <input
                  type="text"
                  required
                  value={bloodForm.contactNumber}
                  onChange={(e) => setBloodForm({ ...bloodForm, contactNumber: e.target.value })}
                  className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl px-3.5 py-2.5 focus:border-red-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="pt-3">
              <button
                type="submit"
                className="w-full bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white font-bold text-sm py-3 rounded-xl shadow-lg shadow-red-900/40 transition flex items-center justify-center gap-2"
              >
                <PlusCircle className="w-5 h-5" /> Dispatch Instant Emergency Broadcast
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Tab Content 3: New Organ Request Form */}
      {activeTab === 'new_organ' && (
        <div className="max-w-2xl mx-auto bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-5">
          <div className="border-b border-slate-800 pb-3 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-rose-600/20 text-rose-500 border border-rose-500/30 flex items-center justify-center">
              <Heart className="w-6 h-6 fill-rose-500/30" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">Organ Transplant Waiting Registration</h3>
              <p className="text-xs text-slate-400">
                Register on national organ waiting list with HLA tissue matching & surgeon verification.
              </p>
            </div>
          </div>

          <form onSubmit={handleOrganSubmit} className="space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Patient Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Jonathan Hayes"
                  value={organForm.patientName}
                  onChange={(e) => setOrganForm({ ...organForm, patientName: e.target.value })}
                  className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl px-3.5 py-2.5 focus:border-rose-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Organ Required</label>
                <select
                  value={organForm.organType}
                  onChange={(e) => setOrganForm({ ...organForm, organType: e.target.value as OrganType })}
                  className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl px-3.5 py-2.5 focus:border-rose-500 focus:outline-none font-bold text-rose-400"
                >
                  {organTypes.map((o) => (
                    <option key={o} value={o}>
                      {o}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Blood Group</label>
                <select
                  value={organForm.bloodGroup}
                  onChange={(e) => setOrganForm({ ...organForm, bloodGroup: e.target.value as BloodGroup })}
                  className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl px-3.5 py-2.5 focus:border-rose-500 focus:outline-none"
                >
                  {bloodGroups.map((bg) => (
                    <option key={bg} value={bg}>
                      {bg}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Urgency Score (1 - 100)</label>
                <input
                  type="number"
                  min="1"
                  max="100"
                  value={organForm.urgencyScore}
                  onChange={(e) => setOrganForm({ ...organForm, urgencyScore: Number(e.target.value) })}
                  className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl px-3.5 py-2.5 focus:border-rose-500 focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-slate-300 font-semibold mb-1">Attending Transplant Surgeon</label>
                <input
                  type="text"
                  required
                  value={organForm.doctorInCharge}
                  onChange={(e) => setOrganForm({ ...organForm, doctorInCharge: e.target.value })}
                  className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl px-3.5 py-2.5 focus:border-rose-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="pt-3">
              <button
                type="submit"
                className="w-full bg-gradient-to-r from-rose-600 to-pink-600 hover:from-rose-500 hover:to-pink-500 text-white font-bold text-sm py-3 rounded-xl shadow-lg shadow-rose-900/40 transition flex items-center justify-center gap-2"
              >
                <Heart className="w-5 h-5" /> Submit Transplant Waiting List Entry
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Tab Content 4: Facilities & AI Finder */}
      {activeTab === 'facilities' && (
        <div className="space-y-6">
          {/* AI Facility Recommendation Box */}
          <div className="bg-gradient-to-r from-slate-900 via-blue-950/60 to-slate-900 border border-blue-500/30 rounded-2xl p-5 shadow-xl">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-600/20 border border-blue-500/40 text-blue-400 flex items-center justify-center">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-white text-base">AI Nearest Facility Recommender</h3>
                  <p className="text-xs text-slate-300">
                    Calculates distance, ICU bed availability, and live blood bag stock levels.
                  </p>
                </div>
              </div>

              <button
                onClick={handleRunAiFacilityFinder}
                disabled={aiFinding}
                className="bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs px-4 py-2.5 rounded-xl shadow-lg shadow-blue-900/40 transition flex items-center gap-2 shrink-0"
              >
                {aiFinding ? (
                  <>
                    <Sparkles className="w-4 h-4 animate-spin text-blue-300" /> Calculating...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" /> Run AI Location Recommendation
                  </>
                )}
              </button>
            </div>

            {aiRecommendation && (
              <div className="mt-4 p-4 bg-slate-900/90 border border-blue-500/40 rounded-xl text-xs space-y-2 text-slate-200">
                <div className="flex items-center justify-between font-bold text-blue-300 text-sm">
                  <span>Recommended: {aiRecommendation.recommendedFacilityName}</span>
                  <span className="text-emerald-400 flex items-center gap-1">
                    <Navigation className="w-3.5 h-3.5" /> {aiRecommendation.estimatedTravelTimeMinutes} mins away
                  </span>
                </div>
                <p className="text-slate-300 leading-relaxed">{aiRecommendation.reasoning}</p>
                <div className="text-[11px] text-slate-400 pt-1 border-t border-slate-800 flex justify-between">
                  <span>Stock Status: Confirmed Available</span>
                  <span>Alternative Option: {aiRecommendation.alternativeFacilityName}</span>
                </div>
              </div>
            )}
          </div>

          {/* Hospitals List */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
              <Building2 className="w-4 h-4 text-blue-400" /> Registered Emergency Hospitals
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {hospitals.map((h) => (
                <div
                  key={h.id}
                  className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3 hover:border-slate-700 transition"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="font-bold text-white text-base">{h.name}</h4>
                      <p className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
                        <MapPin className="w-3.5 h-3.5 text-rose-400" /> {h.address} ({h.city})
                      </p>
                    </div>
                    <span className="bg-emerald-950 text-emerald-300 border border-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded">
                      ER Ready
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs bg-slate-800/60 p-2.5 rounded-xl border border-slate-700/50">
                    <div>
                      <span className="text-slate-400">ICU Beds Free:</span>
                      <p className="font-bold text-blue-400 text-sm">{h.icuBedsAvailable} / {h.totalIcuBeds}</p>
                    </div>
                    <div>
                      <span className="text-slate-400">O- Stock:</span>
                      <p className="font-bold text-red-400 text-sm">{h.bloodStock['O-']} Units</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs pt-1">
                    <span className="text-slate-400">Phone: {h.phone}</span>
                    <a
                      href={`tel:${h.phone}`}
                      className="text-blue-400 font-semibold hover:underline flex items-center gap-1"
                    >
                      <PhoneCall className="w-3.5 h-3.5" /> Call ER Desk
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Blood Banks List */}
          <div className="space-y-3 pt-2">
            <h3 className="text-sm font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
              <Droplet className="w-4 h-4 text-purple-400" /> Regional Blood Banks
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {bloodBanks.map((bb) => (
                <div
                  key={bb.id}
                  className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3 hover:border-slate-700 transition"
                >
                  <div>
                    <h4 className="font-bold text-white text-base">{bb.name}</h4>
                    <p className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
                      <MapPin className="w-3.5 h-3.5 text-purple-400" /> {bb.address} ({bb.city})
                    </p>
                  </div>

                  <div className="grid grid-cols-4 gap-1.5 text-center text-[11px] font-bold">
                    <div className="bg-slate-800 p-1.5 rounded-lg border border-slate-700">
                      <p className="text-slate-400 text-[9px]">A+</p>
                      <p className="text-white">{bb.inventory['A+']}</p>
                    </div>
                    <div className="bg-slate-800 p-1.5 rounded-lg border border-slate-700">
                      <p className="text-slate-400 text-[9px]">B+</p>
                      <p className="text-white">{bb.inventory['B+']}</p>
                    </div>
                    <div className="bg-slate-800 p-1.5 rounded-lg border border-slate-700">
                      <p className="text-slate-400 text-[9px]">O+</p>
                      <p className="text-white">{bb.inventory['O+']}</p>
                    </div>
                    <div className="bg-red-950 p-1.5 rounded-lg border border-red-800">
                      <p className="text-red-300 text-[9px]">O-</p>
                      <p className="text-red-400">{bb.inventory['O-']}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tab Content 5: Documents */}
      {activeTab === 'docs' && (
        <div className="space-y-6">
          {/* Document Upload Box */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
            <h3 className="font-bold text-white text-base flex items-center gap-2">
              <Upload className="w-5 h-5 text-red-500" /> Upload Medical Records & Prescriptions
            </h3>

            <div className="flex flex-col sm:flex-row items-center gap-3">
              <input
                type="text"
                placeholder="Document description (e.g. Blood Test Report, Hospital Order)..."
                value={uploadName}
                onChange={(e) => setUploadName(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl px-3.5 py-2.5 text-xs focus:border-red-500 focus:outline-none"
              />
              <button
                onClick={() => {
                  if (uploadName) {
                    onUploadDocument(uploadName, 'Doctor Prescription');
                    setUploadName('');
                  }
                }}
                className="w-full sm:w-auto bg-red-600 hover:bg-red-500 text-white font-bold text-xs px-5 py-2.5 rounded-xl shadow transition shrink-0"
              >
                Upload File
              </button>
            </div>
          </div>

          {/* Uploaded Docs List */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
              <FileText className="w-4 h-4 text-slate-400" /> Attached Records
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {documents.map((doc) => (
                <div
                  key={doc.id}
                  className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex items-center justify-between text-xs"
                >
                  <div className="flex items-center gap-3">
                    <FileText className="w-8 h-8 text-rose-400 shrink-0" />
                    <div>
                      <p className="font-bold text-white">{doc.fileName}</p>
                      <p className="text-[10px] text-slate-400 mt-0.5">
                        {doc.fileSize} • Uploaded by {doc.uploadedBy} on {doc.uploadDate}
                      </p>
                    </div>
                  </div>
                  <span className="bg-slate-800 text-slate-300 border border-slate-700 px-2.5 py-1 rounded-md text-[10px]">
                    {doc.docType}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
