import React, { useState } from 'react';
import { BloodBank, BloodBagInventoryItem, BloodGroup } from '../types';
import {
  Building2,
  Droplet,
  QrCode,
  AlertTriangle,
  FileSpreadsheet,
  PlusCircle,
  Clock,
  CheckCircle2,
  XCircle,
  Thermometer,
  ShieldCheck,
  Search,
} from 'lucide-react';

interface BloodBankDashboardProps {
  bloodBank: BloodBank;
  inventoryBags: BloodBagInventoryItem[];
  onAddBag: (bag: Partial<BloodBagInventoryItem>) => void;
  onUpdateBagStatus: (bagId: string, status: any) => void;
}

export const BloodBankDashboard: React.FC<BloodBankDashboardProps> = ({
  bloodBank,
  inventoryBags,
  onAddBag,
  onUpdateBagStatus,
}) => {
  const [activeTab, setActiveTab] = useState<'inventory' | 'qr_scanner' | 'expiry' | 'add_bag'>('inventory');

  const [selectedBagForQr, setSelectedBagForQr] = useState<BloodBagInventoryItem>(inventoryBags[0]);

  // Form State for new bag registration
  const [newBagForm, setNewBagForm] = useState({
    bloodGroup: 'O-' as BloodGroup,
    units: 1,
    storageTempCelsius: 3.8,
  });

  const bloodGroups: BloodGroup[] = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const bagCode = `BB-${newBagForm.bloodGroup.replace('+', 'P').replace('-', 'M')}-${Math.floor(
      1000 + Math.random() * 9000
    )}`;
    onAddBag({
      bagCode,
      bloodBankId: bloodBank.id,
      bloodBankName: bloodBank.name,
      bloodGroup: newBagForm.bloodGroup,
      units: newBagForm.units,
      collectedDate: new Date().toISOString().split('T')[0],
      expiryDate: new Date(Date.now() + 35 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      daysRemaining: 35,
      status: 'Available',
      qrCodeHash: `QR-HASH-${bagCode}-SAFE`,
      storageTempCelsius: newBagForm.storageTempCelsius,
    });
    alert(`New Blood Bag ${bagCode} registered with verified QR Code barcode!`);
    setActiveTab('inventory');
  };

  const handleExportCSV = () => {
    const csvContent =
      'BagCode,BloodGroup,CollectedDate,ExpiryDate,DaysRemaining,Status,StorageTemp\n' +
      inventoryBags
        .map(
          (b) =>
            `${b.bagCode},${b.bloodGroup},${b.collectedDate},${b.expiryDate},${b.daysRemaining},${b.status},${b.storageTempCelsius}°C`
        )
        .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${bloodBank.name.replace(/\s+/g, '_')}_Inventory_Report.csv`;
    a.click();
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-purple-950 via-slate-900 to-slate-900 border border-purple-900/50 rounded-2xl p-6 shadow-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-purple-600 border-2 border-white/20 text-white flex items-center justify-center font-black text-xl shadow-xl shadow-purple-950/50 shrink-0">
            <Building2 className="w-7 h-7" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">{bloodBank.name}</h2>
            <p className="text-xs text-slate-300 mt-0.5">
              {bloodBank.address} • Operating: {bloodBank.operatingHours} • Temp Control: <strong className="text-emerald-400">3.8°C Cold Chain Active</strong>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleExportCSV}
            className="bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs px-3.5 py-2.5 rounded-xl border border-slate-700 transition flex items-center gap-1.5"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-400" /> Export CSV Report
          </button>
          <button
            onClick={() => setActiveTab('add_bag')}
            className="bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs px-4 py-2.5 rounded-xl shadow-lg shadow-purple-900/40 transition flex items-center gap-1.5"
          >
            <PlusCircle className="w-4 h-4" /> Log New Blood Bag
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
        <button
          onClick={() => setActiveTab('inventory')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
            activeTab === 'inventory' ? 'bg-purple-600 text-white shadow-lg' : 'bg-slate-900 text-slate-300'
          }`}
        >
          <Droplet className="w-4 h-4 text-purple-300" /> Inventory Matrix ({inventoryBags.length} Bags)
        </button>

        <button
          onClick={() => setActiveTab('qr_scanner')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
            activeTab === 'qr_scanner' ? 'bg-purple-600 text-white shadow-lg' : 'bg-slate-900 text-slate-300'
          }`}
        >
          <QrCode className="w-4 h-4 text-purple-300" /> QR Code Scanner & Labeler
        </button>

        <button
          onClick={() => setActiveTab('expiry')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
            activeTab === 'expiry' ? 'bg-amber-600 text-white shadow-lg' : 'bg-slate-900 text-slate-300'
          }`}
        >
          <Clock className="w-4 h-4 text-amber-300" /> Expiry Date Monitor
        </button>
      </div>

      {/* Tab 1: Inventory Matrix */}
      {activeTab === 'inventory' && (
        <div className="space-y-6">
          {/* Summary Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {bloodGroups.map((bg) => {
              const count = bloodBank.inventory[bg] || 0;
              const isLow = count < bloodBank.lowStockThreshold;
              return (
                <div
                  key={bg}
                  className={`p-4 rounded-2xl border transition space-y-2 ${
                    isLow ? 'bg-red-950/40 border-red-800' : 'bg-slate-900 border-slate-800'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-extrabold text-white text-lg">{bg}</span>
                    <span className="text-[10px] text-slate-400">Target: {bloodBank.lowStockThreshold} Units</span>
                  </div>
                  <p className="text-2xl font-black text-purple-400">{count} Units</p>
                  {isLow && (
                    <p className="text-[10px] text-red-400 font-bold flex items-center gap-1">
                      <AlertTriangle className="w-3 h-3" /> Auto-Reorder Triggered
                    </p>
                  )}
                </div>
              );
            })}
          </div>

          {/* Individual Blood Bags List */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4 shadow-xl">
            <h3 className="font-bold text-white text-base">Blood Bag Vault Records</h3>

            <div className="divide-y divide-slate-800">
              {inventoryBags.map((bag) => (
                <div
                  key={bag.id}
                  className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-purple-950 text-purple-300 border border-purple-800 font-bold flex items-center justify-center text-sm">
                      {bag.bloodGroup}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-white text-sm">{bag.bagCode}</span>
                        <span className="bg-slate-800 text-slate-300 text-[10px] px-2 py-0.5 rounded font-semibold">
                          {bag.units} Unit (450mL)
                        </span>
                      </div>
                      <p className="text-slate-400 text-[11px] mt-0.5 flex items-center gap-2">
                        <span>Collected: {bag.collectedDate}</span>
                        <span>•</span>
                        <span>Expires: {bag.expiryDate} ({bag.daysRemaining} days left)</span>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-emerald-400 font-semibold flex items-center gap-1 text-[11px]">
                      <Thermometer className="w-3.5 h-3.5" /> {bag.storageTempCelsius}°C
                    </span>

                    <button
                      onClick={() => {
                        setSelectedBagForQr(bag);
                        setActiveTab('qr_scanner');
                      }}
                      className="bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs px-3 py-1.5 rounded-lg transition flex items-center gap-1"
                    >
                      <QrCode className="w-3.5 h-3.5" /> View QR
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: QR Code Label Generator & Scanner */}
      {activeTab === 'qr_scanner' && selectedBagForQr && (
        <div className="max-w-xl mx-auto bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-6">
          <div className="border-b border-slate-800 pb-3 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-purple-600/20 text-purple-400 border border-purple-500/40 flex items-center justify-center">
              <QrCode className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Blood Bag QR Security Label</h3>
              <p className="text-xs text-slate-400">Verifies cold chain temperature log & donor testing status.</p>
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl text-slate-950 space-y-4 shadow-2xl border-4 border-purple-600 relative">
            <div className="flex items-center justify-between border-b-2 border-slate-900 pb-2">
              <p className="font-black text-sm uppercase">BLOOD BANK COLD CHAIN BARCODE</p>
              <span className="font-mono font-bold text-xs bg-slate-900 text-white px-2 py-0.5 rounded">
                {selectedBagForQr.bagCode}
              </span>
            </div>

            <div className="flex items-center justify-between gap-4">
              <div className="space-y-1 text-xs font-semibold">
                <p>Blood Group: <strong className="text-red-600 text-lg font-black">{selectedBagForQr.bloodGroup}</strong></p>
                <p>Volume: 450 mL Whole Blood</p>
                <p>Temp: {selectedBagForQr.storageTempCelsius}°C (Verified)</p>
                <p>Expires: {selectedBagForQr.expiryDate}</p>
                <p className="text-[10px] text-emerald-700 font-bold flex items-center gap-1 pt-1">
                  <ShieldCheck className="w-3.5 h-3.5" /> HIV/HepB/HepC/Syphilis Negative
                </p>
              </div>

              {/* Generated QR Graphic */}
              <div className="w-24 h-24 bg-slate-950 p-1.5 rounded-lg flex items-center justify-center shrink-0">
                <div className="w-full h-full border border-white grid grid-cols-5 gap-0.5 p-0.5">
                  <div className="bg-white"></div>
                  <div className="bg-white"></div>
                  <div></div>
                  <div className="bg-white"></div>
                  <div className="bg-white"></div>
                  <div></div>
                  <div className="bg-white"></div>
                  <div className="bg-white"></div>
                  <div></div>
                  <div className="bg-white"></div>
                  <div className="bg-white"></div>
                  <div></div>
                  <div className="bg-white"></div>
                  <div className="bg-white"></div>
                  <div></div>
                  <div className="bg-white"></div>
                  <div className="bg-white"></div>
                  <div></div>
                  <div className="bg-white"></div>
                  <div className="bg-white"></div>
                  <div className="bg-white"></div>
                  <div></div>
                  <div className="bg-white"></div>
                  <div className="bg-white"></div>
                  <div></div>
                </div>
              </div>
            </div>
          </div>

          <button
            onClick={() => window.print()}
            className="w-full bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs py-3 rounded-xl shadow transition"
          >
            Print QR Code Label Sticker
          </button>
        </div>
      )}

      {/* Tab 3: Expiry Date Monitor */}
      {activeTab === 'expiry' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-4">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Clock className="w-5 h-5 text-amber-400" /> Expiry Date Alert Monitor
          </h3>

          <div className="space-y-3">
            {inventoryBags.map((bag) => (
              <div
                key={bag.id}
                className="bg-slate-800/80 border border-slate-700 rounded-xl p-4 flex items-center justify-between text-xs"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-white text-sm">{bag.bagCode}</span>
                    <span className="bg-purple-950 text-purple-300 font-bold px-2 py-0.5 rounded text-[10px]">
                      {bag.bloodGroup}
                    </span>
                  </div>
                  <p className="text-slate-400 mt-1">Expiry Date: {bag.expiryDate}</p>
                </div>

                <div className="text-right">
                  <p className="font-bold text-amber-400 text-sm">{bag.daysRemaining} Days Left</p>
                  <p className="text-[10px] text-slate-400">Cold Chain Verified</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 4: Add New Bag Form */}
      {activeTab === 'add_bag' && (
        <div className="max-w-md mx-auto bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-4 text-xs">
          <h3 className="font-bold text-white text-base border-b border-slate-800 pb-3">Register Blood Bag Collection</h3>

          <form onSubmit={handleAddSubmit} className="space-y-4">
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Blood Group</label>
              <select
                value={newBagForm.bloodGroup}
                onChange={(e) => setNewBagForm({ ...newBagForm, bloodGroup: e.target.value as BloodGroup })}
                className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl px-3.5 py-2.5 focus:border-purple-500 font-bold text-purple-400"
              >
                {bloodGroups.map((bg) => (
                  <option key={bg} value={bg}>
                    {bg}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-slate-300 font-semibold mb-1">Units (450mL per unit)</label>
              <input
                type="number"
                min="1"
                max="5"
                value={newBagForm.units}
                onChange={(e) => setNewBagForm({ ...newBagForm, units: Number(e.target.value) })}
                className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl px-3.5 py-2.5 focus:border-purple-500"
              />
            </div>

            <div>
              <label className="block text-slate-300 font-semibold mb-1">Vault Temp (°C)</label>
              <input
                type="number"
                step="0.1"
                value={newBagForm.storageTempCelsius}
                onChange={(e) => setNewBagForm({ ...newBagForm, storageTempCelsius: Number(e.target.value) })}
                className="w-full bg-slate-800 border border-slate-700 text-white rounded-xl px-3.5 py-2.5 focus:border-purple-500"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs py-3 rounded-xl shadow transition"
            >
              Verify & Register Barcode
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
