export type UserRole = 'patient' | 'blood_donor' | 'organ_donor' | 'hospital' | 'blood_bank' | 'admin';

export type BloodGroup = 'A+' | 'A-' | 'B+' | 'B-' | 'AB+' | 'AB-' | 'O+' | 'O-';

export type OrganType = 'Heart' | 'Kidney' | 'Liver' | 'Cornea' | 'Lungs' | 'Pancreas';

export type EmergencyPriority = 'P1_CRITICAL' | 'P2_HIGH' | 'P3_MODERATE';

export type RequestStatus = 'Pending' | 'Matched' | 'Accepted' | 'In Transit' | 'Fulfilled' | 'Cancelled';

export interface LocationCoordinates {
  lat: number;
  lng: number;
  address: string;
  city: string;
}

export interface BloodRequest {
  id: string;
  patientName: string;
  patientAge: number;
  patientGender: string;
  bloodGroup: BloodGroup;
  unitsRequired: number;
  hospitalName: string;
  hospitalAddress: string;
  location: LocationCoordinates;
  priority: EmergencyPriority;
  status: RequestStatus;
  createdAt: string;
  matchedDonorId?: string;
  matchedDonorName?: string;
  matchedDonorPhone?: string;
  etaMinutes?: number;
  medicalReason: string;
  documentUrl?: string;
  contactNumber: string;
  assignedBloodBank?: string;
}

export interface OrganRequest {
  id: string;
  patientName: string;
  patientAge: number;
  patientGender: string;
  organType: OrganType;
  bloodGroup: BloodGroup;
  hospitalName: string;
  hospitalAddress: string;
  urgencyScore: number; // 1-100
  tissueTypeMatch?: string;
  waitingDays: number;
  status: 'Waiting' | 'Matched' | 'In Surgery' | 'Transplanted';
  createdAt: string;
  medicalDocName?: string;
  doctorInCharge: string;
}

export interface Badge {
  id: string;
  title: string;
  iconName: string;
  description: string;
  unlockedAt: string;
}

export interface BloodDonor {
  id: string;
  name: string;
  email: string;
  phone: string;
  bloodGroup: BloodGroup;
  age: number;
  gender: string;
  weightKg: number;
  lastDonationDate: string; // YYYY-MM-DD
  isEligible: boolean;
  eligibilityReason?: string;
  isAvailable: boolean;
  location: LocationCoordinates;
  distanceKm?: number;
  totalDonations: number;
  livesSaved: number;
  badges: Badge[];
  rating: number; // 1-5
  govIdVerified: boolean;
}

export interface OrganDonor {
  id: string;
  name: string;
  email: string;
  phone: string;
  bloodGroup: BloodGroup;
  age: number;
  gender: string;
  pledgedOrgans: OrganType[];
  consentStatus: 'Pledged' | 'Verified' | 'Pending Family Approval';
  govIdVerified: boolean;
  govIdType: 'Passport' | 'National ID' | 'Drivers License';
  govIdNumber: string;
  familyContactName: string;
  familyContactPhone: string;
  familyContactRelation: string;
  medicalHistoryNotes: string;
  pledgeDate: string;
  donorCardId: string;
}

export interface Hospital {
  id: string;
  name: string;
  city: string;
  address: string;
  location: LocationCoordinates;
  phone: string;
  icuBedsAvailable: number;
  totalIcuBeds: number;
  bloodStock: Record<BloodGroup, number>;
  organWaitingCount: number;
  isEmergencyReady: boolean;
}

export interface BloodBagInventoryItem {
  id: string;
  bagCode: string;
  bloodBankId: string;
  bloodBankName: string;
  bloodGroup: BloodGroup;
  units: number; // e.g. 1 unit = 450ml
  collectedDate: string;
  expiryDate: string;
  daysRemaining: number;
  status: 'Available' | 'Reserved' | 'Quarantined' | 'Expired';
  donorId?: string;
  qrCodeHash: string;
  storageTempCelsius: number;
}

export interface BloodBank {
  id: string;
  name: string;
  address: string;
  city: string;
  phone: string;
  location: LocationCoordinates;
  inventory: Record<BloodGroup, number>;
  lowStockThreshold: number;
  operatingHours: string;
}

export interface BroadcastAlert {
  id: string;
  senderHospital: string;
  title: string;
  message: string;
  bloodGroupNeeded?: BloodGroup;
  organNeeded?: OrganType;
  priority: EmergencyPriority;
  targetRadiusKm: number;
  timestamp: string;
  acknowledgedDonorsCount: number;
}

export interface AppNotification {
  id: string;
  roleTarget: UserRole | 'all';
  title: string;
  message: string;
  timestamp: string;
  priority: 'high' | 'medium' | 'info';
  isRead: boolean;
  actionUrl?: string;
}

export interface MedicalDocument {
  id: string;
  fileName: string;
  fileSize: string;
  uploadDate: string;
  uploadedBy: string;
  docType: 'Blood Test' | 'Organ Match Report' | 'Doctor Prescription' | 'ID Proof';
  previewUrl?: string;
}

export interface AIMatchDonorScore {
  donor: BloodDonor;
  matchScore: number; // 0-100
  compatibilityReason: string;
  distanceKm: number;
  estimatedArrivalMins: number;
  bloodGroupMatch: boolean;
  eligibilityStatus: string;
}

export interface AIShortagePrediction {
  bloodGroup: BloodGroup;
  currentUnits: number;
  predictedDemand7Days: number;
  shortageSeverity: 'Critical' | 'Warning' | 'Stable';
  recommendation: string;
}
