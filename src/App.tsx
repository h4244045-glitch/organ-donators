import React, { useState } from 'react';
import {
  UserRole,
  BloodRequest,
  OrganRequest,
  BloodDonor,
  OrganDonor,
  Hospital,
  BloodBank,
  BloodBagInventoryItem,
  BroadcastAlert,
  AppNotification,
  MedicalDocument,
  BloodGroup,
} from './types';
import {
  INITIAL_HOSPITALS,
  INITIAL_BLOOD_BANKS,
  INITIAL_DONORS,
  INITIAL_ORGAN_DONORS,
  INITIAL_BLOOD_REQUESTS,
  INITIAL_ORGAN_REQUESTS,
  INITIAL_INVENTORY,
  INITIAL_BROADCASTS,
  INITIAL_NOTIFICATIONS,
  INITIAL_DOCUMENTS,
  PREDICTED_SHORTAGES,
} from './data/mockData';
import { Header } from './components/Header';
import { PatientModule } from './components/PatientModule';
import { BloodDonorModule } from './components/BloodDonorModule';
import { OrganDonorModule } from './components/OrganDonorModule';
import { HospitalDashboard } from './components/HospitalDashboard';
import { BloodBankDashboard } from './components/BloodBankDashboard';
import { AdminPanel } from './components/AdminPanel';
import { AIAssistantWidget } from './components/AIAssistantWidget';
import { X, AlertTriangle, PlusCircle, Droplet } from 'lucide-react';

export default function App() {
  const [currentRole, setCurrentRole] = useState<UserRole>('patient');

  // State Management
  const [hospitals, setHospitals] = useState<Hospital[]>(INITIAL_HOSPITALS);
  const [bloodBanks, setBloodBanks] = useState<BloodBank[]>(INITIAL_BLOOD_BANKS);
  const [donors, setDonors] = useState<BloodDonor[]>(INITIAL_DONORS);
  const [organDonors, setOrganDonors] = useState<OrganDonor[]>(INITIAL_ORGAN_DONORS);
  const [bloodRequests, setBloodRequests] = useState<BloodRequest[]>(INITIAL_BLOOD_REQUESTS);
  const [organRequests, setOrganRequests] = useState<OrganRequest[]>(INITIAL_ORGAN_REQUESTS);
  const [inventoryBags, setInventoryBags] = useState<BloodBagInventoryItem[]>(INITIAL_INVENTORY);
  const [broadcasts, setBroadcasts] = useState<BroadcastAlert[]>(INITIAL_BROADCASTS);
  const [notifications, setNotifications] = useState<AppNotification[]>(INITIAL_NOTIFICATIONS);
  const [documents, setDocuments] = useState<MedicalDocument[]>(INITIAL_DOCUMENTS);
  const [soundEnabled, setSoundEnabled] = useState(true);

  // Modal State
  const [isEmergencyModalOpen, setIsEmergencyModalOpen] = useState(false);

  // Play audio sound ping simulation
  const triggerAudioPing = () => {
    if (!soundEnabled) return;
    try {
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, ctx.currentTime); // A5
      gain.gain.setValueAtTime(0.15, ctx.currentTime);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.3);
    } catch {
      // AudioContext fallback
    }
  };

  // Handlers
  const handleCreateBloodRequest = (reqData: Partial<BloodRequest>) => {
    const newReq: BloodRequest = {
      id: `req-${Math.floor(1000 + Math.random() * 9000)}`,
      patientName: reqData.patientName || 'Emergency Patient',
      patientAge: reqData.patientAge || 30,
      patientGender: reqData.patientGender || 'Male',
      bloodGroup: reqData.bloodGroup || 'O-',
      unitsRequired: reqData.unitsRequired || 2,
      hospitalName: reqData.hospitalName || 'Metropolitan Emergency Trauma Center',
      hospitalAddress: '450 Healthcare Blvd, Suite 100',
      location: { lat: 37.7749, lng: -122.4194, address: '450 Healthcare Blvd', city: 'Central District' },
      priority: reqData.priority || 'P1_CRITICAL',
      status: 'Pending',
      createdAt: new Date().toISOString(),
      medicalReason: reqData.medicalReason || 'Emergency blood request',
      contactNumber: reqData.contactNumber || '+1 (555) 911-0000',
    };

    setBloodRequests([newReq, ...bloodRequests]);

    // Push Notification
    const newNotif: AppNotification = {
      id: `notif-${Date.now()}`,
      roleTarget: 'all',
      title: `P1 Emergency Alert: ${newReq.bloodGroup} Needed for ${newReq.patientName}`,
      message: `${newReq.unitsRequired} units requested at ${newReq.hospitalName}`,
      timestamp: 'Just now',
      priority: 'high',
      isRead: false,
    };
    setNotifications([newNotif, ...notifications]);
    triggerAudioPing();
  };

  const handleCreateOrganRequest = (orgData: Partial<OrganRequest>) => {
    const newOrgReq: OrganRequest = {
      id: `org-req-${Math.floor(100 + Math.random() * 900)}`,
      patientName: orgData.patientName || 'Emergency Patient',
      patientAge: orgData.patientAge || 40,
      patientGender: orgData.patientGender || 'Female',
      organType: orgData.organType || 'Kidney',
      bloodGroup: orgData.bloodGroup || 'A+',
      hospitalName: orgData.hospitalName || 'St. Jude Children & Organ Transplant Hospital',
      hospitalAddress: '882 Healing Way',
      urgencyScore: orgData.urgencyScore || 90,
      waitingDays: 1,
      status: 'Waiting',
      createdAt: new Date().toISOString(),
      doctorInCharge: orgData.doctorInCharge || 'Dr. Aris Thorne, MD',
    };

    setOrganRequests([newOrgReq, ...organRequests]);
  };

  const handleToggleAvailability = (donorId: string) => {
    setDonors(
      donors.map((d) => (d.id === donorId ? { ...d, isAvailable: !d.isAvailable } : d))
    );
  };

  const handleAcceptRequest = (requestId: string, donorId: string) => {
    const matchedDonor = donors.find((d) => d.id === donorId);
    setBloodRequests(
      bloodRequests.map((r) =>
        r.id === requestId
          ? {
              ...r,
              status: 'In Transit',
              matchedDonorId: donorId,
              matchedDonorName: matchedDonor?.name,
              matchedDonorPhone: matchedDonor?.phone,
              etaMinutes: Math.max(5, Math.round((matchedDonor?.distanceKm || 3) * 3)),
            }
          : r
      )
    );

    triggerAudioPing();
  };

  const handleRejectRequest = (requestId: string) => {
    setBloodRequests(bloodRequests.filter((r) => r.id !== requestId));
  };

  const handleTriggerBroadcast = (alertData: Partial<BroadcastAlert>) => {
    const newBc: BroadcastAlert = {
      id: `bc-${Date.now()}`,
      senderHospital: alertData.senderHospital || 'Metropolitan Hospital',
      title: alertData.title || 'CRITICAL BLOOD ALERT',
      message: alertData.message || 'Immediate donation needed.',
      bloodGroupNeeded: alertData.bloodGroupNeeded || 'O-',
      priority: alertData.priority || 'P1_CRITICAL',
      targetRadiusKm: alertData.targetRadiusKm || 15,
      timestamp: new Date().toISOString(),
      acknowledgedDonorsCount: 0,
    };

    setBroadcasts([newBc, ...broadcasts]);

    const newNotif: AppNotification = {
      id: `notif-${Date.now()}`,
      roleTarget: 'blood_donor',
      title: newBc.title,
      message: newBc.message,
      timestamp: 'Just now',
      priority: 'high',
      isRead: false,
    };
    setNotifications([newNotif, ...notifications]);
    triggerAudioPing();
  };

  const handleUpdateBloodStock = (hospitalId: string, group: BloodGroup, delta: number) => {
    setHospitals(
      hospitals.map((h) => {
        if (h.id === hospitalId) {
          const current = h.bloodStock[group] || 0;
          return {
            ...h,
            bloodStock: {
              ...h.bloodStock,
              [group]: Math.max(0, current + delta),
            },
          };
        }
        return h;
      })
    );
  };

  const handleAddBag = (bagData: Partial<BloodBagInventoryItem>) => {
    const newBag: BloodBagInventoryItem = {
      id: `bag-${Math.floor(100 + Math.random() * 900)}`,
      bagCode: bagData.bagCode || 'BB-O-991',
      bloodBankId: bagData.bloodBankId || 'bb-1',
      bloodBankName: bagData.bloodBankName || 'Red Cross Central Regional Blood Bank',
      bloodGroup: bagData.bloodGroup || 'O-',
      units: bagData.units || 1,
      collectedDate: bagData.collectedDate || new Date().toISOString().split('T')[0],
      expiryDate: bagData.expiryDate || '2026-08-30',
      daysRemaining: 35,
      status: 'Available',
      qrCodeHash: bagData.qrCodeHash || 'QR-HASH-SAFE',
      storageTempCelsius: bagData.storageTempCelsius || 3.8,
    };
    setInventoryBags([newBag, ...inventoryBags]);
  };

  const handleUploadDocument = (docName: string, docType: any) => {
    const newDoc: MedicalDocument = {
      id: `doc-${Date.now()}`,
      fileName: `${docName.replace(/\s+/g, '_')}.pdf`,
      fileSize: '1.2 MB',
      uploadDate: new Date().toISOString().replace('T', ' ').slice(0, 16),
      uploadedBy: 'Active Patient',
      docType: docType || 'Blood Test',
    };
    setDocuments([newDoc, ...documents]);
  };

  const handleRegisterOrganPledge = (pledgeData: Partial<OrganDonor>) => {
    setOrganDonors(
      organDonors.map((od) => (od.id === 'org-d1' ? { ...od, ...pledgeData } : od))
    );
  };

  const handleMarkNotificationRead = (id: string) => {
    setNotifications(
      notifications.map((n) => (n.id === id ? { ...n, isRead: true } : n))
    );
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-red-600 selection:text-white flex flex-col">
      {/* Header Bar */}
      <Header
        currentRole={currentRole}
        onRoleChange={setCurrentRole}
        notifications={notifications}
        broadcasts={broadcasts}
        onOpenEmergencyModal={() => setIsEmergencyModalOpen(true)}
        onMarkNotificationRead={handleMarkNotificationRead}
        soundEnabled={soundEnabled}
        onToggleSound={() => setSoundEnabled(!soundEnabled)}
      />

      {/* Main View Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {currentRole === 'patient' && (
          <PatientModule
            bloodRequests={bloodRequests}
            organRequests={organRequests}
            hospitals={hospitals}
            bloodBanks={bloodBanks}
            documents={documents}
            onCreateBloodRequest={handleCreateBloodRequest}
            onCreateOrganRequest={handleCreateOrganRequest}
            onUploadDocument={handleUploadDocument}
          />
        )}

        {currentRole === 'blood_donor' && (
          <BloodDonorModule
            donors={donors}
            currentDonorId="donor-1"
            incomingRequests={bloodRequests}
            onToggleAvailability={handleToggleAvailability}
            onAcceptRequest={handleAcceptRequest}
            onRejectRequest={handleRejectRequest}
            onUpdateDonorProfile={() => {}}
          />
        )}

        {currentRole === 'organ_donor' && (
          <OrganDonorModule
            organDonors={organDonors}
            currentDonorId="org-d1"
            onRegisterPledge={handleRegisterOrganPledge}
          />
        )}

        {currentRole === 'hospital' && (
          <HospitalDashboard
            hospital={hospitals[0]}
            bloodRequests={bloodRequests}
            organRequests={organRequests}
            donors={donors}
            broadcasts={broadcasts}
            onTriggerBroadcast={handleTriggerBroadcast}
            onUpdateBloodStock={handleUpdateBloodStock}
            onAssignDonorToRequest={handleAcceptRequest}
          />
        )}

        {currentRole === 'blood_bank' && (
          <BloodBankDashboard
            bloodBank={bloodBanks[0]}
            inventoryBags={inventoryBags}
            onAddBag={handleAddBag}
            onUpdateBagStatus={() => {}}
          />
        )}

        {currentRole === 'admin' && (
          <AdminPanel
            hospitals={hospitals}
            bloodBanks={bloodBanks}
            donors={donors}
            requests={bloodRequests}
            shortagePredictions={PREDICTED_SHORTAGES}
          />
        )}
      </main>

      {/* Global Interactive AI Assistant Widget */}
      <AIAssistantWidget currentRole={currentRole} />

      {/* Emergency Quick SOS Blood Request Modal */}
      {isEmergencyModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border-2 border-red-500 rounded-3xl max-w-lg w-full p-6 shadow-2xl relative space-y-5 animate-in fade-in zoom-in-95">
            <button
              onClick={() => setIsEmergencyModalOpen(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-lg"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-red-600 text-white flex items-center justify-center font-bold shadow-lg shadow-red-950/50">
                <AlertTriangle className="w-7 h-7" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">Emergency Blood Dispatch SOS</h3>
                <p className="text-xs text-slate-400">Triggers instant GPS scan & alert ping to nearby donors</p>
              </div>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                const formEl = e.target as HTMLFormElement;
                const name = (formEl.elements.namedItem('patientName') as HTMLInputElement).value;
                const bg = (formEl.elements.namedItem('bloodGroup') as HTMLSelectElement).value as BloodGroup;
                const units = Number((formEl.elements.namedItem('units') as HTMLInputElement).value);

                handleCreateBloodRequest({
                  patientName: name,
                  bloodGroup: bg,
                  unitsRequired: units,
                  priority: 'P1_CRITICAL',
                  medicalReason: 'Emergency SOS Triage triggered',
                });

                setIsEmergencyModalOpen(false);
                alert('P1 Emergency Blood Request dispatched to all nearby compatible donors!');
              }}
              className="space-y-4 text-xs"
            >
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Patient Name</label>
                <input
                  name="patientName"
                  type="text"
                  required
                  placeholder="e.g. David Miller"
                  className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl px-3.5 py-2.5 focus:border-red-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Blood Group Needed</label>
                  <select
                    name="bloodGroup"
                    className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl px-3.5 py-2.5 focus:border-red-500 focus:outline-none font-bold text-red-400"
                  >
                    {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((bg) => (
                      <option key={bg} value={bg}>
                        {bg}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Units (Bags)</label>
                  <input
                    name="units"
                    type="number"
                    min="1"
                    max="10"
                    defaultValue="2"
                    className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl px-3.5 py-2.5 focus:border-red-500 focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white font-bold text-sm py-3 rounded-xl shadow-lg shadow-red-900/50 transition flex items-center justify-center gap-2"
              >
                <PlusCircle className="w-5 h-5" /> Dispatch Emergency SOS
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="bg-slate-900 border-t border-slate-800 py-6 text-center text-xs text-slate-500">
        <p className="font-semibold text-slate-400">
          Blood & Organ Emergency Network • AI-Powered GPS Healthcare Infrastructure
        </p>
        <p className="text-[11px] mt-1">
          In life-threatening medical emergencies, please dial national emergency services (911/112) directly.
        </p>
      </footer>
    </div>
  );
}
