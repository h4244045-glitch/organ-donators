import React, { useState } from 'react';
import { OrganDonor, OrganType, BloodGroup } from '../types';
import {
  Heart,
  ShieldCheck,
  QrCode,
  Users,
  FileCheck,
  Sparkles,
  Download,
  Share2,
  CheckCircle2,
  Upload,
  UserCheck,
} from 'lucide-react';

interface OrganDonorModuleProps {
  organDonors: OrganDonor[];
  currentDonorId: string;
  onRegisterPledge: (pledge: Partial<OrganDonor>) => void;
}

export const OrganDonorModule: React.FC<OrganDonorModuleProps> = ({
  organDonors,
  currentDonorId,
  onRegisterPledge,
}) => {
  const currentPledge = organDonors.find((d) => d.id === currentDonorId) || organDonors[0];

  const [activeTab, setActiveTab] = useState<'pledge' | 'card' | 'verify' | 'family'>('card');

  // Form State for new or update pledge
  const [form, setForm] = useState({
    name: currentPledge?.name || 'Arthur Pendelton',
    email: currentPledge?.email || 'arthur.p@example.com',
    phone: currentPledge?.phone || '+1 (555) 111-2233',
    bloodGroup: (currentPledge?.bloodGroup || 'O+') as BloodGroup,
    age: currentPledge?.age || 45,
    gender: currentPledge?.gender || 'Male',
    pledgedOrgans: (currentPledge?.pledgedOrgans || ['Kidney', 'Cornea', 'Liver']) as OrganType[],
    govIdType: (currentPledge?.govIdType || 'Passport') as any,
    govIdNumber: currentPledge?.govIdNumber || 'US-88291039',
    familyContactName: currentPledge?.familyContactName || 'Sarah Pendelton (Wife)',
    familyContactPhone: currentPledge?.familyContactPhone || '+1 (555) 111-2234',
    familyContactRelation: currentPledge?.familyContactRelation || 'Spouse',
    medicalHistoryNotes: currentPledge?.medicalHistoryNotes || 'Non-smoker, normal organ health.',
  });

  const availableOrgans: OrganType[] = ['Heart', 'Kidney', 'Liver', 'Cornea', 'Lungs', 'Pancreas'];

  const toggleOrgan = (organ: OrganType) => {
    if (form.pledgedOrgans.includes(organ)) {
      setForm({ ...form, pledgedOrgans: form.pledgedOrgans.filter((o) => o !== organ) });
    } else {
      setForm({ ...form, pledgedOrgans: [...form.pledgedOrgans, organ] });
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onRegisterPledge(form);
    setActiveTab('card');
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-emerald-950 via-slate-900 to-slate-900 border border-emerald-900/50 rounded-2xl p-6 shadow-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-emerald-600/20 text-emerald-400 border border-emerald-500/40 flex items-center justify-center shrink-0">
            <Heart className="w-6 h-6 fill-emerald-500/30" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              National Organ Donation Pledge Portal
            </h2>
            <p className="text-xs text-slate-300 mt-0.5">
              Legal consent registry, digital pledge card generation, family authorization, and government verification.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab('card')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
              activeTab === 'card' ? 'bg-emerald-600 text-white shadow-lg' : 'bg-slate-800 text-slate-300'
            }`}
          >
            <QrCode className="w-4 h-4" /> My Digital Donor Card
          </button>
          <button
            onClick={() => setActiveTab('pledge')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
              activeTab === 'pledge' ? 'bg-emerald-600 text-white shadow-lg' : 'bg-slate-800 text-slate-300'
            }`}
          >
            <Heart className="w-4 h-4 text-emerald-400" /> Organ Pledge Selection
          </button>
          <button
            onClick={() => setActiveTab('verify')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
              activeTab === 'verify' ? 'bg-emerald-600 text-white shadow-lg' : 'bg-slate-800 text-slate-300'
            }`}
          >
            <ShieldCheck className="w-4 h-4 text-emerald-400" /> ID Verification
          </button>
        </div>
      </div>

      {/* Tab 1: Digital Organ Donor Card */}
      {activeTab === 'card' && currentPledge && (
        <div className="max-w-2xl mx-auto space-y-6">
          {/* Card Visual Mockup */}
          <div className="bg-gradient-to-br from-slate-900 via-emerald-950 to-slate-950 border-2 border-emerald-500/60 rounded-3xl p-6 shadow-2xl relative overflow-hidden space-y-6">
            {/* Watermark Heart Background */}
            <Heart className="absolute -right-8 -bottom-8 w-48 h-48 text-emerald-500/5 pointer-events-none" />

            {/* Card Header */}
            <div className="flex items-start justify-between border-b border-emerald-800/60 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-bold">
                  <Heart className="w-6 h-6 fill-white" />
                </div>
                <div>
                  <h3 className="font-extrabold text-white text-base tracking-wide uppercase">
                    ORGAN DONOR PLEDGE CARD
                  </h3>
                  <p className="text-[10px] text-emerald-300 font-semibold">NATIONAL EMERGENCY HEALTHCARE REGISTRY</p>
                </div>
              </div>

              <span className="bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-[10px] font-bold px-2.5 py-1 rounded-full flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> VERIFIED PLEDGE
              </span>
            </div>

            {/* Body Info */}
            <div className="grid grid-cols-2 gap-4 text-xs text-slate-200">
              <div>
                <p className="text-[10px] text-slate-400 uppercase font-semibold">Donor Full Name</p>
                <p className="font-bold text-white text-base">{currentPledge.name}</p>
              </div>

              <div>
                <p className="text-[10px] text-slate-400 uppercase font-semibold">Card Registration ID</p>
                <p className="font-mono font-bold text-emerald-400">{currentPledge.donorCardId}</p>
              </div>

              <div>
                <p className="text-[10px] text-slate-400 uppercase font-semibold">Blood Group</p>
                <p className="font-extrabold text-red-400 text-sm">{currentPledge.bloodGroup}</p>
              </div>

              <div>
                <p className="text-[10px] text-slate-400 uppercase font-semibold">Gov ID Status</p>
                <p className="font-bold text-emerald-400 flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5" /> Verified ({currentPledge.govIdType})
                </p>
              </div>
            </div>

            {/* Pledged Organs List */}
            <div className="bg-slate-900/80 p-3.5 rounded-xl border border-emerald-900/60 space-y-1.5">
              <p className="text-[10px] text-emerald-400 font-bold uppercase tracking-wider">
                Pledged Organs for Lifesaving Transplant:
              </p>
              <div className="flex flex-wrap gap-1.5">
                {currentPledge.pledgedOrgans.map((organ) => (
                  <span
                    key={organ}
                    className="bg-emerald-950 text-emerald-300 border border-emerald-800 text-xs font-bold px-2.5 py-1 rounded-lg flex items-center gap-1"
                  >
                    <Heart className="w-3 h-3 text-emerald-400 fill-emerald-400" /> {organ}
                  </span>
                ))}
              </div>
            </div>

            {/* QR Code & Family Emergency Contact */}
            <div className="flex items-center justify-between pt-2 border-t border-emerald-900/60 text-xs">
              <div>
                <p className="text-[10px] text-slate-400">Family Emergency Contact:</p>
                <p className="font-semibold text-white">{currentPledge.familyContactName}</p>
                <p className="text-slate-300">{currentPledge.familyContactPhone}</p>
              </div>

              {/* QR Code Representation */}
              <div className="w-16 h-16 bg-white p-1 rounded-lg flex items-center justify-center shrink-0">
                <div className="w-full h-full border-2 border-slate-900 grid grid-cols-4 gap-0.5 p-0.5">
                  <div className="bg-slate-900"></div>
                  <div className="bg-slate-900"></div>
                  <div></div>
                  <div className="bg-slate-900"></div>
                  <div></div>
                  <div className="bg-slate-900"></div>
                  <div className="bg-slate-900"></div>
                  <div></div>
                  <div className="bg-slate-900"></div>
                  <div></div>
                  <div className="bg-slate-900"></div>
                  <div className="bg-slate-900"></div>
                </div>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => alert('Digital Organ Pledge Card Downloaded (PDF format)')}
              className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs py-3 rounded-xl shadow-lg transition flex items-center justify-center gap-2"
            >
              <Download className="w-4 h-4" /> Download Official Card PDF
            </button>
            <button
              onClick={() => alert('Shareable Organ Pledge Link copied to clipboard!')}
              className="bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs px-4 py-3 rounded-xl border border-slate-700 transition flex items-center gap-1.5"
            >
              <Share2 className="w-4 h-4" /> Share
            </button>
          </div>
        </div>
      )}

      {/* Tab 2: Organ Selection Form */}
      {activeTab === 'pledge' && (
        <div className="max-w-2xl mx-auto bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-5">
          <h3 className="text-base font-bold text-white border-b border-slate-800 pb-3 flex items-center gap-2">
            <Heart className="w-5 h-5 text-emerald-400" /> Select Organs to Pledge
          </h3>

          <form onSubmit={handleSubmit} className="space-y-5 text-xs">
            <div>
              <label className="block text-slate-300 font-semibold mb-2">
                Check Organs You Consent to Donate Upon Medical Brain-Death Certification:
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {availableOrgans.map((organ) => {
                  const isChecked = form.pledgedOrgans.includes(organ);
                  return (
                    <button
                      type="button"
                      key={organ}
                      onClick={() => toggleOrgan(organ)}
                      className={`p-3.5 rounded-xl font-bold border transition flex items-center justify-between ${
                        isChecked
                          ? 'bg-emerald-950/80 border-emerald-500 text-emerald-300 shadow-md'
                          : 'bg-slate-800/60 border-slate-700 text-slate-400 hover:bg-slate-800'
                      }`}
                    >
                      <span>{organ}</span>
                      {isChecked && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Family Contact Name</label>
                <input
                  type="text"
                  required
                  value={form.familyContactName}
                  onChange={(e) => setForm({ ...form, familyContactName: e.target.value })}
                  className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl px-3.5 py-2.5 focus:border-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Family Phone Number</label>
                <input
                  type="text"
                  required
                  value={form.familyContactPhone}
                  onChange={(e) => setForm({ ...form, familyContactPhone: e.target.value })}
                  className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl px-3.5 py-2.5 focus:border-emerald-500 focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm py-3 rounded-xl shadow-lg transition flex items-center justify-center gap-2"
            >
              <FileCheck className="w-5 h-5" /> Update Organ Donation Registry Entry
            </button>
          </form>
        </div>
      )}

      {/* Tab 3: Government ID Verification */}
      {activeTab === 'verify' && (
        <div className="max-w-2xl mx-auto bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-5">
          <div className="flex items-center gap-3 border-b border-slate-800 pb-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-600/20 text-emerald-400 border border-emerald-500/40 flex items-center justify-center">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Government ID Consent Verification</h3>
              <p className="text-xs text-slate-400">
                Matches Passport, Drivers License, or National ID against national registry.
              </p>
            </div>
          </div>

          <div className="bg-emerald-950/60 border border-emerald-800/80 p-4 rounded-2xl text-xs text-emerald-300 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <UserCheck className="w-6 h-6 text-emerald-400 shrink-0" />
              <div>
                <p className="font-bold text-white text-sm">Identity Verification Passed</p>
                <p className="text-emerald-200/80">Passport ID {currentPledge.govIdNumber} confirmed valid.</p>
              </div>
            </div>
            <span className="bg-emerald-500 text-slate-950 font-bold px-2.5 py-1 rounded-md text-[10px]">
              VERIFIED
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
