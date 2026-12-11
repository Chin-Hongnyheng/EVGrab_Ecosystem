import React, { useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  Award,
  Banknote,
  BookOpen,
  Car,
  Check,
  CheckCircle2,
  ChevronRight,
  Clock,
  Crown,
  FileCheck2,
  Fuel,
  GraduationCap,
  HeartPulse,
  HelpCircle,
  Languages,
  LogIn,
  LogOut,
  Navigation,
  PhoneCall,
  Play,
  QrCode,
  Receipt,
  Shield,
  ShieldCheck,
  Smartphone,
  Star,
  Upload,
  Volume2,
  Wrench,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import { COPY } from '../i18n';
import type { DriverProfile, Language, ServiceClass } from '../types';
import { EvVehicleIcon } from './EvDriverHubView';
import { GrabLogo } from './GrabLogo';

export type AccountSubScreenId =
  | null
  | 'profile'
  | 'documents'
  | 'vehicle'
  | 'academy'
  | 'benefits'
  | 'settings'
  | 'qr'
  | 'safety'
  | 'guide';

interface SharedHeaderProps {
  title: string;
  onBack: () => void;
}

const SubScreenHeader: React.FC<SharedHeaderProps> = ({ title, onBack }) => (
  <div className="flex items-center gap-2 px-3 h-[52px] bg-white border-b border-[#EDF2EE] shrink-0">
    <button
      type="button"
      onClick={onBack}
      className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[#111C16] hover:bg-[#F1F5F2]"
      aria-label="Back"
    >
      <ArrowLeft className="h-5 w-5" />
    </button>
    <h1 className="text-[18px] font-extrabold text-[#111C16] truncate">{title}</h1>
  </div>
);

/* -------------------------------------------------------------------------- */
/* 1. DRIVER PROFILE SCREEN (ប្រវត្តិរូប)                                        */
/* -------------------------------------------------------------------------- */
export const ProfileDetailScreen: React.FC<{
  profile: DriverProfile;
  user: User | null;
  language: Language;
  tripsCount: number;
  onBack: () => void;
  onOpenQr: () => void;
  onSignIn: () => Promise<void>;
  onSignOut: () => Promise<void>;
  onSaveProfile: (updates: {
    displayName: string;
    vehicleModel: string;
    vehiclePlate: string;
    serviceClass: ServiceClass;
    documentsVerified: boolean;
  }) => Promise<void>;
}> = ({
  profile,
  user,
  language,
  tripsCount,
  onBack,
  onOpenQr,
  onSignIn,
  onSignOut,
  onSaveProfile,
}) => {
  const t = COPY[language];
  const [displayName, setDisplayName] = useState(profile.displayName);
  const [vehicleModel, setVehicleModel] = useState(profile.vehicleModel);
  const [vehiclePlate, setVehiclePlate] = useState(profile.vehiclePlate);
  const [serviceClass, setServiceClass] = useState<ServiceClass>(profile.serviceClass);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const initials = (profile.displayName || 'SV')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSaveProfile({
        displayName,
        vehicleModel,
        vehiclePlate,
        serviceClass,
        documentsVerified: profile.documentsVerified,
      });
      setSaved(true);
      window.setTimeout(() => setSaved(false), 2000);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#F6F8F7] overflow-hidden">
      <SubScreenHeader
        title={language === 'km' ? 'ប្រវត្តិរូបដៃគូបើកបរ' : 'Driver Profile'}
        onBack={onBack}
      />

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* Digital Grab Partner Identity Card */}
        <div className="rounded-2xl bg-gradient-to-br from-[#00B14F] to-[#007B37] p-5 text-white shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <GrabLogo variant="white" showDriverTag />
            <button
              type="button"
              onClick={onOpenQr}
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-white/15 hover:bg-white/25"
              title="Partner QR ID"
            >
              <QrCode className="h-5 w-5 text-white" />
            </button>
          </div>

          <div className="flex items-center gap-3.5">
            {user?.photoURL ? (
              <img
                src={user.photoURL}
                alt={profile.displayName}
                referrerPolicy="no-referrer"
                className="h-16 w-16 rounded-full border-2 border-white object-cover"
              />
            ) : (
              <div className="flex h-16 w-16 items-center justify-center rounded-full border-2 border-white bg-white/20 text-xl font-extrabold">
                {initials}
              </div>
            )}
            <div className="min-w-0">
              <p className="text-lg font-extrabold truncate">{profile.displayName}</p>
              <p className="text-xs text-white/85 font-mono">ID: KH-DRV-84920 · Emerald</p>
              <div className="mt-1 flex items-center gap-2 text-xs font-semibold">
                <span className="inline-flex items-center gap-1">
                  <Star className="h-3.5 w-3.5 fill-[#FCD34D] text-[#FCD34D]" />
                  {profile.rating.toFixed(1)}
                </span>
                <span>·</span>
                <span>{tripsCount} {language === 'km' ? 'ជើង' : 'trips'}</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 border-t border-white/20 pt-3 text-xs">
            <div>
              <p className="text-white/75">{language === 'km' ? 'យានយន្ត' : 'Active Vehicle'}</p>
              <p className="font-bold truncate">{profile.vehicleModel}</p>
            </div>
            <div>
              <p className="text-white/75">{language === 'km' ? 'ស្លាកលេខ' : 'License Plate'}</p>
              <p className="font-mono font-bold">{profile.vehiclePlate}</p>
            </div>
          </div>
        </div>

        {/* Linked Payout & Account Details */}
        <div className="rounded-2xl bg-white border border-[#E5ECE7] p-4 space-y-2.5 text-xs">
          <div className="flex items-center justify-between">
            <span className="text-[#5C7065]">{language === 'km' ? 'គណនីធនាគារទទួលប្រាក់' : 'Payout Account'}</span>
            <span className="font-bold text-[#111C16]">ABA Bank · ••• 4829</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-[#5C7065]">{language === 'km' ? 'ស្ថានភាពផ្ទៀងផ្ទាត់' : 'Verification'}</span>
            <span className="inline-flex items-center gap-1 font-bold text-[#00873C]">
              <ShieldCheck className="h-3.5 w-3.5" />
              {language === 'km' ? 'បានផ្ទៀងផ្ទាត់' : 'Verified Partner'}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-[#5C7065]">{language === 'km' ? 'សេវាកម្មសកម្ម' : 'Active Services'}</span>
            <span className="font-bold text-[#111C16]">GrabCar · JustGrab</span>
          </div>
        </div>

        {/* Editable Profile Form */}
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl bg-white border border-[#E5ECE7] p-4 space-y-3"
        >
          <p className="text-sm font-extrabold text-[#111C16]">
            {language === 'km' ? 'កែប្រែព័ត៌មានផ្ទាល់ខ្លួន' : 'Update Profile Details'}
          </p>
          <div>
            <label className="block text-xs font-semibold text-[#5C7065] mb-1">
              {language === 'km' ? 'ឈ្មោះពេញ' : 'Full Name'}
            </label>
            <input
              type="text"
              required
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="w-full min-h-[42px] rounded-xl border border-[#DCE5DF] px-3 text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block text-xs font-semibold text-[#5C7065] mb-1">
                {language === 'km' ? 'ម៉ូដែលរថយន្ត' : 'Vehicle Model'}
              </label>
              <input
                type="text"
                required
                value={vehicleModel}
                onChange={(e) => setVehicleModel(e.target.value)}
                className="w-full min-h-[42px] rounded-xl border border-[#DCE5DF] px-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#5C7065] mb-1">
                {language === 'km' ? 'ស្លាកលេខ' : 'License Plate'}
              </label>
              <input
                type="text"
                required
                value={vehiclePlate}
                onChange={(e) => setVehiclePlate(e.target.value)}
                className="w-full min-h-[42px] rounded-xl border border-[#DCE5DF] px-3 font-mono text-sm"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#5C7065] mb-1">
              {language === 'km' ? 'ប្រភេទសេវាកម្មចម្បង' : 'Primary Service Class'}
            </label>
            <select
              value={serviceClass}
              onChange={(e) => setServiceClass(e.target.value as ServiceClass)}
              className="w-full min-h-[42px] rounded-xl border border-[#DCE5DF] px-3 text-sm bg-white"
            >
              <option value="GrabCar">GrabCar</option>
              <option value="GrabTukTuk">GrabTukTuk</option>
              <option value="GrabBike">GrabBike</option>
              <option value="GrabFood">GrabFood</option>
            </select>
          </div>
          <button
            type="submit"
            disabled={saving}
            className="w-full min-h-[46px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#00B14F] text-sm font-bold text-white"
          >
            {saved && <Check className="h-4 w-4" />}
            {saving ? '...' : saved ? t.saved : t.saveSettings}
          </button>
        </form>

        {/* Cloud Auth Action */}
        <div className="rounded-2xl bg-white border border-[#E5ECE7] p-4 flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-[#111C16]">
              {user ? t.cloudSynced : t.localPreview}
            </p>
            <p className="text-[11px] text-[#5C7065]">
              {user ? user.email : language === 'km' ? 'ភ្ជាប់ Google ដើម្បីរក្សាទុកទិន្នន័យ' : 'Sign in to back up trips & expenses'}
            </p>
          </div>
          {user ? (
            <button
              type="button"
              onClick={() => void onSignOut()}
              className="min-h-[38px] inline-flex items-center gap-1.5 rounded-xl border border-[#DCE5DF] px-3.5 text-xs font-bold text-[#314238]"
            >
              <LogOut className="h-3.5 w-3.5" />
              {t.signOut}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => void onSignIn()}
              className="min-h-[38px] inline-flex items-center gap-1.5 rounded-xl bg-[#111C16] px-3.5 text-xs font-bold text-white"
            >
              <LogIn className="h-3.5 w-3.5" />
              {t.signInGoogle}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 2. DOCUMENTS & COMPLIANCE SCREEN (ឯកសារ - Researched from Grab Cambodia)   */
/* -------------------------------------------------------------------------- */
interface ComplianceDoc {
  id: string;
  titleKm: string;
  titleEn: string;
  subtitle: string;
  expiry: string;
  status: 'verified' | 'expiring' | 'submitted';
}

export const DocumentsScreen: React.FC<{
  profile: DriverProfile;
  language: Language;
  onBack: () => void;
}> = ({ profile, language, onBack }) => {
  const [docs, setDocs] = useState<ComplianceDoc[]>([
    {
      id: 'dl',
      titleKm: 'ប័ណ្ណបើកបរ (Driver’s License)',
      titleEn: "Driver's License (Class B)",
      subtitle: 'KH-DL-0194822',
      expiry: '2028-09-14',
      status: 'verified',
    },
    {
      id: 'nid',
      titleKm: 'អត្តសញ្ញាណប័ណ្ណសញ្ជាតិខ្មែរ (National ID)',
      titleEn: 'National ID Card (NID)',
      subtitle: 'ID •••• 7741',
      expiry: '2031-04-02',
      status: 'verified',
    },
    {
      id: 'reg',
      titleKm: 'កាតគ្រីយានយន្ត (Vehicle Registration)',
      titleEn: 'Vehicle Identity Card (Blue Card)',
      subtitle: `${profile.vehicleModel} · ${profile.vehiclePlate}`,
      expiry: 'Valid',
      status: 'verified',
    },
    {
      id: 'insp',
      titleKm: 'វិញ្ញាបនបត្រត្រួតពិនិត្យបច្ចេកទេស (ឆៀក)',
      titleEn: 'Technical Vehicle Inspection',
      subtitle: 'MPWT Certificate #PP-9021',
      expiry: '2027-01-02',
      status: 'expiring',
    },
    {
      id: 'ins',
      titleKm: 'ធានារ៉ាប់រងយានយន្តពាណិជ្ជកម្ម',
      titleEn: 'Commercial E-Hailing Insurance',
      subtitle: 'Forte Passenger Liability Policy',
      expiry: '2027-08-30',
      status: 'verified',
    },
    {
      id: 'bank',
      titleKm: 'គណនីធនាគារទទួលប្រាក់ (ABA Bank)',
      titleEn: 'Linked Bank Account (ABA)',
      subtitle: 'Account •••• 4829',
      expiry: 'Verified',
      status: 'verified',
    },
  ]);

  const handleRenewDoc = (docId: string) => {
    setDocs((prev) =>
      prev.map((d) => (d.id === docId ? { ...d, status: 'submitted', expiry: '2028-12-08' } : d))
    );
  };

  const verifiedCount = docs.filter((d) => d.status === 'verified' || d.status === 'submitted').length;

  return (
    <div className="flex flex-col h-full bg-[#F6F8F7] overflow-hidden">
      <SubScreenHeader
        title={language === 'km' ? 'ឯកសារ និងការផ្ទៀងផ្ទាត់' : 'Documents & Verification'}
        onBack={onBack}
      />

      <div className="flex-1 overflow-y-auto p-4 space-y-3.5">
        {/* Compliance Status Summary */}
        <div className="rounded-2xl bg-white border border-[#E5ECE7] p-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#ECF8F1] text-[#00B14F]">
              <FileCheck2 className="h-6 w-6" />
            </span>
            <div>
              <p className="text-sm font-extrabold text-[#111C16]">
                {verifiedCount}/{docs.length}{' '}
                {language === 'km' ? 'ឯកសារត្រូវបានអនុម័ត' : 'Documents Approved'}
              </p>
              <p className="text-xs text-[#5C7065]">
                {language === 'km'
                  ? 'គណនីរបស់អ្នកមានសិទ្ធិទទួលការកក់ធម្មតា'
                  : 'Your account is active and eligible to drive'}
              </p>
            </div>
          </div>
        </div>

        {/* Document Verification Checklist */}
        <div className="space-y-2.5">
          {docs.map((doc) => (
            <div
              key={doc.id}
              className="rounded-2xl bg-white border border-[#E5ECE7] p-4 space-y-2.5"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-[14px] font-bold text-[#111C16] leading-snug">
                    {language === 'km' ? doc.titleKm : doc.titleEn}
                  </p>
                  <p className="mt-0.5 text-xs text-[#5C7065]">
                    {doc.subtitle} · {language === 'km' ? 'ផុតកំណត់' : 'Exp'}:{' '}
                    <span className="font-mono">{doc.expiry}</span>
                  </p>
                </div>
                <span
                  className={`text-xs font-bold shrink-0 ${
                    doc.status === 'verified'
                      ? 'text-[#00873C]'
                      : doc.status === 'submitted'
                        ? 'text-[#2563EB]'
                        : 'text-[#D97706]'
                  }`}
                >
                  {doc.status === 'verified'
                    ? language === 'km'
                      ? 'បានផ្ទៀងផ្ទាត់'
                      : 'Verified'
                    : doc.status === 'submitted'
                      ? language === 'km'
                        ? 'កំពុងពិនិត្យ'
                        : 'In Review'
                      : language === 'km'
                        ? 'ជិតផុតកំណត់'
                        : 'Expiring'}
                </span>
              </div>

              {doc.status === 'expiring' && (
                <button
                  type="button"
                  onClick={() => handleRenewDoc(doc.id)}
                  className="w-full min-h-[40px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#00B14F] text-xs font-bold text-white"
                >
                  <Upload className="h-4 w-4" />
                  {language === 'km' ? 'បង្ហោះរូបភាពឯកសារថ្មី' : 'Upload Renewed Document'}
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 3. VEHICLE INFO & DOCUMENTS SCREEN (ព័ត៌មានយានយន្ត និងឯកសារ)                 */
/* -------------------------------------------------------------------------- */
export const VehicleInfoScreen: React.FC<{
  profile: DriverProfile;
  language: Language;
  onBack: () => void;
  onOpenDocuments: () => void;
  onOpenProfile: () => void;
}> = ({ profile, language, onBack, onOpenDocuments, onOpenProfile }) => {
  return (
    <div className="flex flex-col h-full bg-[#F6F8F7] overflow-hidden">
      <SubScreenHeader
        title={language === 'km' ? 'ព័ត៌មានយានយន្ត និងឯកសារ' : 'Vehicle Info & Documents'}
        onBack={onBack}
      />

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* Active Registered Vehicle Card */}
        <div className="rounded-2xl bg-white border border-[#E5ECE7] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#ECF8F1] text-[#00B14F]">
              <Car className="h-6 w-6" />
            </span>
            <span className="text-xs font-bold text-[#00873C]">
              {language === 'km' ? 'កំពុងប្រើប្រាស់' : 'Active Vehicle'}
            </span>
          </div>

          <div>
            <h2 className="text-lg font-extrabold text-[#111C16]">{profile.vehicleModel}</h2>
            <p className="text-sm font-mono font-bold text-[#00873C] mt-0.5">
              {profile.vehiclePlate}
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2 border-t border-[#EDF2EE] pt-3.5 text-center text-xs">
            <div>
              <p className="text-[#6B7E73]">{language === 'km' ? 'កៅអី' : 'Capacity'}</p>
              <p className="font-bold text-[#111C16] mt-0.5">4-Seater</p>
            </div>
            <div className="border-x border-[#EDF2EE]">
              <p className="text-[#6B7E73]">{language === 'km' ? 'ប្រេង' : 'Economy'}</p>
              <p className="font-mono font-bold text-[#111C16] mt-0.5">
                {profile.fuelEconomyKmPerL} km/L
              </p>
            </div>
            <div>
              <p className="text-[#6B7E73]">{language === 'km' ? 'ប្រភេទ' : 'Tier'}</p>
              <p className="font-bold text-[#111C16] mt-0.5">{profile.serviceClass}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenProfile}
            className="w-full min-h-[42px] rounded-xl border border-[#DCE5DF] text-xs font-bold text-[#111C16] hover:bg-[#F6F8F7]"
          >
            {language === 'km' ? 'កែប្រែព័ត៌មានយានយន្ត' : 'Edit Vehicle Details'}
          </button>
        </div>

        {/* Service Eligibility List */}
        <div className="rounded-2xl bg-white border border-[#E5ECE7] p-4 space-y-2.5">
          <p className="text-sm font-extrabold text-[#111C16]">
            {language === 'km' ? 'សេវាកម្មដែលអាចបើកបរបាន' : 'Eligible Grab Services'}
          </p>
          {['GrabCar 4-Seater', 'JustGrab', 'GrabCar Airport (PNH)', 'GrabExpress Car'].map(
            (svc) => (
              <div
                key={svc}
                className="flex items-center justify-between py-2 border-b border-[#F1F4F2] last:border-0 text-xs"
              >
                <span className="font-semibold text-[#111C16]">{svc}</span>
                <span className="inline-flex items-center gap-1 font-bold text-[#00873C]">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {language === 'km' ? 'អនុញ្ញាត' : 'Eligible'}
                </span>
              </div>
            )
          )}
        </div>

        {/* Jump to Compliance Documents */}
        <button
          type="button"
          onClick={onOpenDocuments}
          className="w-full rounded-2xl bg-white border border-[#E5ECE7] p-4 flex items-center justify-between"
        >
          <div className="flex items-center gap-3 text-left">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#ECF8F1] text-[#00873C]">
              <FileCheck2 className="h-5 w-5" />
            </span>
            <div>
              <p className="text-sm font-bold text-[#111C16]">
                {language === 'km' ? 'ពិនិត្យឯកសារយានយន្តទាំងអស់' : 'Inspect All Vehicle Documents'}
              </p>
              <p className="text-xs text-[#5C7065]">
                {language === 'km' ? 'កាតគ្រី · ឆៀក · ធានារ៉ាប់រង' : 'Blue Card · Inspection · Insurance'}
              </p>
            </div>
          </div>
          <ChevronRight className="h-5 w-5 text-[#86978D]" />
        </button>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 4. GRABACADEMY SCREEN (វគ្គបណ្តុះបណ្តាលសម្រាប់អ្នកបើកបរ - Researched)         */
/* -------------------------------------------------------------------------- */
export const GrabAcademyScreen: React.FC<{
  language: Language;
  onBack: () => void;
}> = ({ language, onBack }) => {
  const [completedIds, setCompletedIds] = useState<string[]>(['m1', 'm2', 'm3']);

  const modules = [
    {
      id: 'm1',
      titleKm: 'មូលដ្ឋានគ្រឹះនៃការទទួលការកក់ និងផែនទី',
      titleEn: 'Onboarding: Accepting Rides & Navigation',
      duration: '5 min',
      category: language === 'km' ? 'ចាប់ផ្តើមដំបូង' : 'Onboarding',
    },
    {
      id: 'm2',
      titleKm: 'សុវត្ថិភាពបើកបរក្នុងរដូវភ្លៀង និងពេលយប់',
      titleEn: 'Defensive Driving & Rainy Season Safety',
      duration: '8 min',
      category: language === 'km' ? 'សុវត្ថិភាព' : 'Safety',
    },
    {
      id: 'm3',
      titleKm: 'សេវាកម្មផ្កាយ ៥ និងការទូទាត់គ្មានសាច់ប្រាក់',
      titleEn: '5-Star Hospitality & Cashless Wallet',
      duration: '6 min',
      category: language === 'km' ? 'សេវាកម្ម' : 'Service',
    },
    {
      id: 'm4',
      titleKm: 'ការសន្សំប្រេងឥន្ធនៈ និងគ្រប់គ្រងចំណាយប្រចាំថ្ងៃ',
      titleEn: 'Fuel Efficiency & Automated Expense Tracking',
      duration: '7 min',
      category: language === 'km' ? 'ប្រាក់ចំណូល' : 'Earnings',
    },
  ];

  const progressPct = Math.round((completedIds.length / modules.length) * 100);

  const toggleComplete = (id: string) => {
    setCompletedIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  };

  return (
    <div className="flex flex-col h-full bg-[#F6F8F7] overflow-hidden">
      <SubScreenHeader title="GrabAcademy" onBack={onBack} />

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* Progress Header Card */}
        <div className="rounded-2xl bg-gradient-to-br from-[#00B14F] to-[#00823A] p-5 text-white space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <GraduationCap className="h-5 w-5" />
              <span className="text-sm font-bold">
                {language === 'km' ? 'វឌ្ឍនភាពវគ្គបណ្តុះបណ្តាល' : 'Driver Training Progress'}
              </span>
            </div>
            <span className="font-mono text-sm font-extrabold tabular-nums">{progressPct}%</span>
          </div>

          <div className="h-2.5 w-full rounded-full bg-white/25 overflow-hidden">
            <div
              className="h-full rounded-full bg-white transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>

          <p className="text-xs text-white/90">
            {completedIds.length}/{modules.length}{' '}
            {language === 'km'
              ? 'វគ្គត្រូវបានបញ្ចប់ · បន្តសិក្សាដើម្បីទទួលបានផ្លាកសញ្ញា'
              : 'modules completed · Finish all to earn Pro Partner badge'}
          </p>
        </div>

        {/* Course Modules List */}
        <div className="space-y-3">
          {modules.map((mod) => {
            const done = completedIds.includes(mod.id);
            return (
              <div
                key={mod.id}
                className="rounded-2xl bg-white border border-[#E5ECE7] p-4 space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold text-[#00873C]">
                      {mod.category} · {mod.duration}
                    </p>
                    <p className="mt-0.5 text-[14px] font-bold text-[#111C16] leading-snug">
                      {language === 'km' ? mod.titleKm : mod.titleEn}
                    </p>
                  </div>
                  {done ? (
                    <CheckCircle2 className="h-5 w-5 text-[#00B14F] shrink-0 mt-1" />
                  ) : (
                    <BookOpen className="h-5 w-5 text-[#86978D] shrink-0 mt-1" />
                  )}
                </div>

                {!done ? (
                  <button
                    type="button"
                    onClick={() => toggleComplete(mod.id)}
                    className="w-full min-h-[40px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#00B14F] text-xs font-bold text-white"
                  >
                    <Play className="h-3.5 w-3.5 fill-current" />
                    {language === 'km' ? 'ចាប់ផ្តើម និងបញ្ចប់មេរៀន' : 'Start & Complete Module'}
                  </button>
                ) : (
                  <p className="text-xs font-semibold text-[#00873C]">
                    {language === 'km' ? 'បានបញ្ចប់ និងទទួលវិញ្ញាបនបត្រ' : 'Completed · Certified'}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 5. GRABBENEFITS / GRABREWARDS SCREEN (រង្វាន់ និងអត្ថប្រយោជន៍ Grab)          */
/* -------------------------------------------------------------------------- */
export const GrabBenefitsScreen: React.FC<{
  language: Language;
  onBack: () => void;
}> = ({ language, onBack }) => {
  const [catFilter, setCatFilter] = useState<'all' | 'fuel' | 'protection' | 'maintenance'>('all');
  const [claimedIds, setClaimedIds] = useState<string[]>(['perk_gpa']);

  const perks = [
    {
      id: 'perk_fuel',
      category: 'fuel' as const,
      icon: Fuel,
      titleKm: 'បញ្ចុះតម្លៃប្រេងឥន្ធនៈ ៥% (TotalEnergies / Tela)',
      titleEn: '5% Fuel Rebate at Partner Stations',
      subKm: 'ប្រើបានរៀងរាល់ថ្ងៃនៅស្ថានីយប្រេងដៃគូក្នុងភ្នំពេញ',
      subEn: 'Instant QR rebate at participating Phnom Penh stations',
      code: 'GRABFUEL-EM5',
    },
    {
      id: 'perk_gpa',
      category: 'protection' as const,
      icon: HeartPulse,
      titleKm: 'ធានារ៉ាប់រងគ្រោះថ្នាក់ផ្ទាល់ខ្លួនឥតគិតថ្លៃ (GPA)',
      titleEn: 'Free Group Personal Accident Insurance',
      subKm: 'ការការពាររហូតដល់ $10,000 ពេលកំពុងអនឡាញ',
      subEn: 'Up to $10,000 coverage automatically active while online',
      code: 'ACTIVE-AUTO',
    },
    {
      id: 'perk_oil',
      category: 'maintenance' as const,
      icon: Wrench,
      titleKm: 'បញ្ចុះតម្លៃ ២០% ប្តូរប្រេងម៉ាស៊ីន និងពិនិត្យសំបកកង់',
      titleEn: '20% Off Engine Oil & Tire Inspection',
      subKm: 'នៅយានដ្ឋានដៃគូ Grab Driver ទូទាំងរាជធានី',
      subEn: 'Redeemable quarterly at Grab Partner workshops',
      code: 'GRABAUTO-20',
    },
    {
      id: 'perk_data',
      category: 'fuel' as const,
      icon: Smartphone,
      titleKm: 'កញ្ចប់អ៊ីនធឺណិតដៃគូ 15GB ពិសេស',
      titleEn: '15GB Driver Partner Mobile Data Pack',
      subKm: 'បញ្ចុះតម្លៃ ៥០% សម្រាប់ដៃគូកម្រិត Emerald / Platinum',
      subEn: '50% off monthly high-speed navigation data plan',
      code: 'GRABDATA-15G',
    },
  ];

  const visiblePerks = perks.filter((p) => catFilter === 'all' || p.category === catFilter);

  const handleClaim = (id: string) => {
    setClaimedIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  };

  return (
    <div className="flex flex-col h-full bg-[#F6F8F7] overflow-hidden">
      <SubScreenHeader
        title={language === 'km' ? 'រង្វាន់ និងអត្ថប្រយោជន៍ Grab' : 'GrabBenefits & Rewards'}
        onBack={onBack}
      />

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* Tier Status Dashboard Card (Member · Silver · Gold · Platinum) */}
        <div className="rounded-2xl bg-gradient-to-br from-[#0F5132] via-[#007B37] to-[#00B14F] p-5 text-white space-y-3.5 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Crown className="h-5 w-5 text-[#FCD34D]" />
              <span className="text-base font-extrabold">Emerald / Gold Partner</span>
            </div>
            <span className="font-mono text-xs font-bold bg-white/15 px-2.5 py-1 rounded-full">
              1,240 pts
            </span>
          </div>

          <div className="space-y-1.5">
            <div className="h-2 w-full rounded-full bg-white/25 overflow-hidden">
              <div className="h-full w-[82%] rounded-full bg-[#FCD34D]" />
            </div>
            <div className="flex justify-between text-[10.5px] text-white/85 font-semibold">
              <span>Member</span>
              <span>Silver</span>
              <span className="text-[#FCD34D]">Gold</span>
              <span>Platinum (1,500)</span>
            </div>
          </div>

          <p className="text-xs text-white/90">
            {language === 'km'
              ? 'នៅសល់ ២៦០ ពិន្ទុទៀត ដើម្បីឡើងដល់កម្រិត Platinum និងទទួលអាទិភាពការកក់!'
              : 'Earn 260 more points this quarter to unlock Platinum priority dispatch!'}
          </p>
        </div>

        {/* Category Filter Bar */}
        <div className="flex items-center gap-2 overflow-x-auto pb-0.5">
          {(
            [
              { id: 'all', km: 'ទាំងអស់', en: 'All Perks' },
              { id: 'fuel', km: 'ប្រេង & ទូរស័ព្ទ', en: 'Fuel & Data' },
              { id: 'protection', km: 'ធានារ៉ាប់រង', en: 'Protection' },
              { id: 'maintenance', km: 'ថែទាំរថយន្ត', en: 'Maintenance' },
            ] as const
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setCatFilter(f.id)}
              className={`min-h-[34px] rounded-full px-3.5 text-xs font-bold border whitespace-nowrap ${
                catFilter === f.id
                  ? 'border-[#00B14F] bg-[#ECF8F1] text-[#00873C]'
                  : 'border-[#DCE5DF] bg-white text-[#4A5D52]'
              }`}
            >
              {language === 'km' ? f.km : f.en}
            </button>
          ))}
        </div>

        {/* Perks Catalogue */}
        <div className="space-y-3">
          {visiblePerks.map((perk) => {
            const Icon = perk.icon;
            const claimed = claimedIds.includes(perk.id);
            return (
              <div
                key={perk.id}
                className="rounded-2xl bg-white border border-[#E5ECE7] p-4 space-y-3"
              >
                <div className="flex items-start gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#ECF8F1] text-[#00873C] shrink-0">
                    <Icon className="h-5 w-5" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[14px] font-bold text-[#111C16] leading-snug">
                      {language === 'km' ? perk.titleKm : perk.titleEn}
                    </p>
                    <p className="mt-0.5 text-xs text-[#5C7065]">
                      {language === 'km' ? perk.subKm : perk.subEn}
                    </p>
                  </div>
                </div>

                {claimed ? (
                  <div className="flex items-center justify-between rounded-xl bg-[#F4FBF6] px-3 py-2 text-xs">
                    <span className="inline-flex items-center gap-1 font-bold text-[#00873C]">
                      <CheckCircle2 className="h-4 w-4" />
                      {language === 'km' ? 'បានប្តូររង្វាន់' : 'Claimed'}
                    </span>
                    <span className="font-mono font-bold text-[#111C16]">{perk.code}</span>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleClaim(perk.id)}
                    className="w-full min-h-[40px] rounded-xl bg-[#00B14F] text-xs font-bold text-white"
                  >
                    {language === 'km' ? 'ទទួលយកអត្ថប្រយោជន៍' : 'Claim Benefit'}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 6. SETTINGS & AUTOMATED EXPENSE RATES SCREEN (ការកំណត់)                     */
/* -------------------------------------------------------------------------- */
export const DriverSettingsScreen: React.FC<{
  profile: DriverProfile;
  language: Language;
  onBack: () => void;
  onToggleLanguage: () => void;
  onSaveRates: (updates: {
    commissionRatePct: number;
    fuelPricePerLiter: number;
    fuelEconomyKmPerL: number;
    maintenancePerKm: number;
    khrExchangeRate: number;
  }) => Promise<void>;
}> = ({ profile, language, onBack, onToggleLanguage, onSaveRates }) => {
  const t = COPY[language];
  const [navProvider, setNavProvider] = useState<'GrabMaps' | 'Google Maps'>('Google Maps');
  const [voiceNav, setVoiceNav] = useState(true);

  const [commissionRatePct, setCommissionRatePct] = useState(String(profile.commissionRatePct));
  const [fuelPricePerLiter, setFuelPricePerLiter] = useState(String(profile.fuelPricePerLiter));
  const [fuelEconomyKmPerL, setFuelEconomyKmPerL] = useState(String(profile.fuelEconomyKmPerL));
  const [maintenancePerKm, setMaintenancePerKm] = useState(String(profile.maintenancePerKm));
  const [khrExchangeRate, setKhrExchangeRate] = useState(String(profile.khrExchangeRate));
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSaveRates({
        commissionRatePct: Number(commissionRatePct) || 20,
        fuelPricePerLiter: Number(fuelPricePerLiter) || 1.15,
        fuelEconomyKmPerL: Number(fuelEconomyKmPerL) || 18,
        maintenancePerKm: Number(maintenancePerKm) || 0.06,
        khrExchangeRate: Number(khrExchangeRate) || 4000,
      });
      setSaved(true);
      window.setTimeout(() => setSaved(false), 2000);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#F6F8F7] overflow-hidden">
      <SubScreenHeader title={t.rateSettings} onBack={onBack} />

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* App & Navigation Preferences */}
        <div className="rounded-2xl bg-white border border-[#E5ECE7] divide-y divide-[#F1F4F2]">
          <div className="p-4 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <Navigation className="h-4 w-4 text-[#00B14F]" />
              <span className="text-sm font-bold text-[#111C16]">
                {language === 'km' ? 'កម្មវិធីផែនទី' : 'Navigation Provider'}
              </span>
            </div>
            <div className="inline-flex rounded-lg bg-[#F1F5F2] p-0.5">
              {(['Google Maps', 'GrabMaps'] as const).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setNavProvider(p)}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-bold ${
                    navProvider === p ? 'bg-white text-[#00873C] shadow-xs' : 'text-[#5C7065]'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => setVoiceNav((v) => !v)}
            className="w-full p-4 flex items-center justify-between"
          >
            <span className="inline-flex items-center gap-2.5 text-sm font-bold text-[#111C16]">
              <Volume2 className="h-4 w-4 text-[#00B14F]" />
              {language === 'km' ? 'សំឡេងនាំផ្លូវ' : 'Voice Navigation Alerts'}
            </span>
            <span
              className={`h-6 w-11 rounded-full p-0.5 transition-colors flex items-center ${
                voiceNav ? 'bg-[#00B14F] justify-end' : 'bg-[#D5DDD8] justify-start'
              }`}
            >
              <span className="h-5 w-5 rounded-full bg-white shadow-xs" />
            </span>
          </button>

          <button
            type="button"
            onClick={onToggleLanguage}
            className="w-full p-4 flex items-center justify-between"
          >
            <span className="inline-flex items-center gap-2.5 text-sm font-bold text-[#111C16]">
              <Languages className="h-4 w-4 text-[#00B14F]" />
              {language === 'km' ? 'ភាសាកម្មវិធី' : 'App Language'}
            </span>
            <span className="text-xs font-bold text-[#00873C]">
              {language === 'km' ? 'ភាសាខ្មែរ (KM)' : 'English (EN)'}
            </span>
          </button>
        </div>

        {/* Automated Expense Engine Rates */}
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl bg-white border border-[#E5ECE7] p-4 space-y-3"
        >
          <div>
            <p className="text-sm font-extrabold text-[#111C16]">
              {language === 'km' ? 'អត្រាគណនាចំណាយស្វ័យប្រវត្តិ' : 'Automated Expense Engine Rates'}
            </p>
            <p className="text-xs text-[#5C7065]">
              {language === 'km'
                ? 'ប្រើសម្រាប់កាត់កម្រៃជើងសារ ប្រេង និងថែទាំរៀងរាល់ជើង'
                : 'Auto-deducted for commission, fuel, and wear on every logged trip'}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block text-xs font-semibold text-[#5C7065] mb-1">Commission (%)</label>
              <input
                type="number"
                step="0.5"
                value={commissionRatePct}
                onChange={(e) => setCommissionRatePct(e.target.value)}
                className="w-full min-h-[40px] rounded-xl border border-[#DCE5DF] px-3 font-mono text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#5C7065] mb-1">Fuel ($/L)</label>
              <input
                type="number"
                step="0.01"
                value={fuelPricePerLiter}
                onChange={(e) => setFuelPricePerLiter(e.target.value)}
                className="w-full min-h-[40px] rounded-xl border border-[#DCE5DF] px-3 font-mono text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#5C7065] mb-1">Economy (km/L)</label>
              <input
                type="number"
                step="0.5"
                value={fuelEconomyKmPerL}
                onChange={(e) => setFuelEconomyKmPerL(e.target.value)}
                className="w-full min-h-[40px] rounded-xl border border-[#DCE5DF] px-3 font-mono text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#5C7065] mb-1">Wear ($/km)</label>
              <input
                type="number"
                step="0.01"
                value={maintenancePerKm}
                onChange={(e) => setMaintenancePerKm(e.target.value)}
                className="w-full min-h-[40px] rounded-xl border border-[#DCE5DF] px-3 font-mono text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#5C7065] mb-1">
              USD → KHR Rate (៛/$)
            </label>
            <input
              type="number"
              step="10"
              value={khrExchangeRate}
              onChange={(e) => setKhrExchangeRate(e.target.value)}
              className="w-full min-h-[40px] rounded-xl border border-[#DCE5DF] px-3 font-mono text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full min-h-[46px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#00B14F] text-sm font-bold text-white"
          >
            {saved && <Check className="h-4 w-4" />}
            {saving ? '...' : saved ? t.saved : t.saveSettings}
          </button>
        </form>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 7. DIGITAL QR PARTNER ID, SAFETY CENTRE & HOW-TO-ACCEPT GUIDE              */
/* -------------------------------------------------------------------------- */
export const QrPartnerCardScreen: React.FC<{
  profile: DriverProfile;
  language: Language;
  onBack: () => void;
}> = ({ profile, language, onBack }) => (
  <div className="flex flex-col h-full bg-[#F6F8F7] overflow-hidden">
    <SubScreenHeader
      title={language === 'km' ? 'កាតសម្គាល់ QR ដៃគូបើកបរ' : 'Driver Partner QR ID'}
      onBack={onBack}
    />
    <div className="flex-1 overflow-y-auto p-5 flex flex-col items-center justify-center">
      <div className="w-full rounded-3xl bg-white border border-[#DCE5DF] p-6 text-center shadow-sm space-y-5">
        <div className="flex justify-center">
          <GrabLogo variant="color" showDriverTag />
        </div>

        {/* Crisp Vector QR Pattern */}
        <div className="mx-auto flex h-48 w-48 items-center justify-center rounded-2xl border-2 border-[#00B14F] bg-[#FAFDFB] p-4">
          <QrCode className="h-36 w-36 text-[#111C16] stroke-[1.6]" />
        </div>

        <div className="space-y-1">
          <p className="text-lg font-extrabold text-[#111C16]">{profile.displayName}</p>
          <p className="text-xs font-mono text-[#5C7065]">
            {profile.vehicleModel} · {profile.vehiclePlate}
          </p>
          <p className="inline-flex items-center gap-1 text-xs font-bold text-[#00873C]">
            <ShieldCheck className="h-4 w-4" />
            KH-DRV-84920 · ★ {profile.rating.toFixed(1)}
          </p>
        </div>

        <p className="text-[11.5px] text-[#6B7E73]">
          {language === 'km'
            ? 'បង្ហាញ QR នេះនៅស្ថានីយប្រេងដៃគូ ឬមជ្ឈមណ្ឌល Grab ដើម្បីផ្ទៀងផ្ទាត់អត្តសញ្ញាណ និងប្តូររង្វាន់។'
            : 'Scan at Grab Driver Centres or partner fuel stations to verify identity and redeem rebates.'}
        </p>
      </div>
    </div>
  </div>
);

export const SafetyHelpScreen: React.FC<{
  language: Language;
  mode: 'safety' | 'guide';
  onBack: () => void;
  onOpenExpenses: () => void;
  onOpenEvRent?: () => void;
  onOpenEvBank?: () => void;
  onOpenTracking?: () => void;
}> = ({ language, mode, onBack, onOpenExpenses, onOpenEvRent, onOpenEvBank, onOpenTracking }) => {
  const [shareLocation, setShareLocation] = useState(true);
  const [sosNotified, setSosNotified] = useState(false);

  return (
    <div className="flex flex-col h-full bg-[#F6F8F7] overflow-hidden">
      <SubScreenHeader
        title={
          mode === 'guide'
            ? language === 'km'
              ? 'របៀបទទួលការធ្វើដំណើរ'
              : 'How to Accept Rides'
            : language === 'km'
              ? 'មជ្ឈមណ្ឌលសុវត្ថិភាព និងជំនួយ'
              : 'Safety Toolkit & Help Centre'
        }
        onBack={onBack}
      />

      <div className="flex-1 overflow-y-auto p-4 space-y-3.5">
        {mode === 'guide' ? (
          <div className="space-y-3">
            {[
              {
                step: '01',
                kmTitle: 'ចុច "បើកអនឡាញ" នៅលើផែនទីដើម',
                enTitle: 'Tap "Go Online" on the Home Map',
                kmDesc: 'បើកស្ថានភាពអនឡាញដើម្បីចាប់ផ្តើមទទួលការកក់ពីអ្នកដំណើរជុំវិញតំបន់របស់អ្នក។',
                enDesc: 'Switch your availability online to start receiving nearby trip requests immediately.',
              },
              {
                step: '02',
                kmTitle: 'ប្រើ "ទទួលស្វ័យប្រវត្តិ" ក្នុងម៉ោងមមាញឹក',
                enTitle: 'Enable Auto Accept during peak hours',
                kmDesc: 'បង្កើនអត្រាទទួលរបស់អ្នកឱ្យលើស ៩០% ដើម្បីទទួលបានប្រាក់រង្វាន់គោលដៅប្រចាំថ្ងៃ។',
                enDesc: 'Keep your acceptance rate above 90% to qualify for daily goal bonuses.',
              },
              {
                step: '03',
                kmTitle: 'តាមដានផ្លូវផ្ទាល់ និងចំណាយស្វ័យប្រវត្តិ',
                enTitle: 'Track live routes & automated expenses',
                kmDesc: 'រាល់ជើងដែលបានបញ្ចប់ កម្មវិធីនឹងគណនាកម្រៃជើងសារ ថ្លៃសាំង និងប្រាក់ចំណេញសុទ្ធដោយស្វ័យប្រវត្តិ។',
                enDesc: 'Every completed trip automatically logs commission, fuel, and wear deductions to your Expense Report.',
              },
            ].map((item) => (
              <div
                key={item.step}
                className="rounded-2xl bg-white border border-[#E5ECE7] p-4 flex items-start gap-3.5"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#ECF8F1] font-mono text-xs font-extrabold text-[#00873C] shrink-0">
                  {item.step}
                </span>
                <div>
                  <p className="text-sm font-bold text-[#111C16]">
                    {language === 'km' ? item.kmTitle : item.enTitle}
                  </p>
                  <p className="mt-1 text-xs text-[#5C7065] leading-relaxed">
                    {language === 'km' ? item.kmDesc : item.enDesc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <>
            {/* Emergency SOS & Live Safety Toolkit */}
            <div className="rounded-2xl bg-white border border-[#E5ECE7] p-4 space-y-3">
              <div className="flex items-center gap-2.5">
                <Shield className="h-5 w-5 text-[#00B14F]" />
                <p className="text-sm font-extrabold text-[#111C16]">
                  {language === 'km' ? 'ឧបករណ៍សុវត្ថិភាពអ្នកបើកបរ' : 'Driver Safety Centre'}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShareLocation((v) => !v)}
                className="w-full flex items-center justify-between py-2 text-left"
              >
                <div>
                  <p className="text-xs font-bold text-[#111C16]">
                    {language === 'km' ? 'ចែករំលែកទីតាំងផ្ទាល់ជាមួយគ្រួសារ' : 'Share Live GPS with Emergency Contact'}
                  </p>
                  <p className="text-[11px] text-[#5C7065]">
                    {shareLocation ? 'Active while online' : 'Disabled'}
                  </p>
                </div>
                <span
                  className={`h-6 w-11 rounded-full p-0.5 flex items-center transition-colors ${
                    shareLocation ? 'bg-[#00B14F] justify-end' : 'bg-[#D5DDD8] justify-start'
                  }`}
                >
                  <span className="h-5 w-5 rounded-full bg-white" />
                </span>
              </button>

              <button
                type="button"
                onClick={() => setSosNotified(true)}
                className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#DC2626] text-xs font-bold text-white"
              >
                <AlertTriangle className="h-4 w-4" />
                {sosNotified
                  ? language === 'km'
                    ? 'បានភ្ជាប់ទៅក្រុមសុវត្ថិភាព Grab ២៤/៧'
                    : 'Grab 24/7 Safety Team Alert Ready'
                  : language === 'km'
                    ? 'ហៅជំនួយបន្ទាន់ (SOS 117 / Grab 24/7)'
                    : 'Emergency Assistance (SOS 117 / Grab 24/7)'}
              </button>
            </div>

            {/* Automated Expense Report & Support Shortcuts */}
            <div className="rounded-2xl bg-white border border-[#E5ECE7] divide-y divide-[#F1F4F2]">
              {onOpenEvRent && (
                <button
                  type="button"
                  onClick={onOpenEvRent}
                  className="w-full p-4 flex items-center justify-between text-left"
                >
                  <div className="flex items-center gap-3">
                    <EvVehicleIcon className="h-5 w-5 text-[#00B14F]" />
                    <div>
                      <p className="text-sm font-bold text-[#111C16]">
                        {language === 'km' ? 'យានយន្ត EV និងដៃគូផលិត' : 'EV Vehicle & Manufacturers'}
                      </p>
                      <p className="text-xs text-[#5C7065]">
                        {language === 'km'
                          ? 'ជួលសាកល្បង ១៥ថ្ងៃ · បើកបរក្លាយជាម្ចាស់ · BYD, Wuling, ONiON'
                          : '15-day rent trial · Drive-to-Own · BYD, Wuling, ONiON'}
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-[#86978D]" />
                </button>
              )}

              {onOpenEvBank && (
                <button
                  type="button"
                  onClick={onOpenEvBank}
                  className="w-full p-4 flex items-center justify-between text-left"
                >
                  <div className="flex items-center gap-3">
                    <Banknote className="h-5 w-5 text-[#1D4ED8]" />
                    <div>
                      <p className="text-sm font-bold text-[#111C16]">
                        {language === 'km' ? 'ដៃគូធនាគារកម្ចី' : 'Bank Loan Partners'}
                      </p>
                      <p className="text-xs text-[#5C7065]">
                        {language === 'km'
                          ? 'កម្ចីរថយន្តជាមួយ ABA, ACLEDA, Wing, Sathapana'
                          : 'Auto loans with ABA, ACLEDA, Wing & Sathapana'}
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-[#86978D]" />
                </button>
              )}

              {onOpenTracking && (
                <button
                  type="button"
                  onClick={onOpenTracking}
                  className="w-full p-4 flex items-center justify-between text-left"
                >
                  <div className="flex items-center gap-3">
                    <Activity className="h-5 w-5 text-[#B45309]" />
                    <div>
                      <p className="text-sm font-bold text-[#111C16]">
                        {language === 'km' ? 'ការតាមដានសកម្មភាព (Tracking)' : 'Activity Tracking'}
                      </p>
                      <p className="text-xs text-[#5C7065]">
                        {language === 'km'
                          ? 'តាមដានធនាគារ ដៃគូផលិត ចំណូល និងការសាក EV'
                          : 'Track bank loans, manufacturers, earnings & charging'}
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-[#86978D]" />
                </button>
              )}

              <button
                type="button"
                onClick={onOpenExpenses}
                className="w-full p-4 flex items-center justify-between text-left"
              >
                <div className="flex items-center gap-3">
                  <Receipt className="h-5 w-5 text-[#00B14F]" />
                  <div>
                    <p className="text-sm font-bold text-[#111C16]">
                      {language === 'km' ? 'របាយការណ៍ចំណាយស្វ័យប្រវត្តិ' : 'Automated Expense Reports'}
                    </p>
                    <p className="text-xs text-[#5C7065]">
                      {language === 'km' ? 'នាំចេញ CSV និងបោះពុម្ពរបាយការណ៍' : 'CSV export & printable tax ledger'}
                    </p>
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 text-[#86978D]" />
              </button>

              <div className="p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <PhoneCall className="h-5 w-5 text-[#00B14F]" />
                  <div>
                    <p className="text-sm font-bold text-[#111C16]">
                      {language === 'km' ? 'ខ្សែទូរស័ព្ទជំនួយដៃគូ Grab' : 'Grab Partner Hotline'}
                    </p>
                    <p className="text-xs text-[#5C7065]">24/7 Phnom Penh Support Desk</p>
                  </div>
                </div>
                <Clock className="h-4 w-4 text-[#00873C]" />
              </div>

              <div className="p-4 flex items-center gap-3">
                <HelpCircle className="h-5 w-5 text-[#00B14F]" />
                <div>
                  <p className="text-sm font-bold text-[#111C16]">
                    {language === 'km' ? 'សំណួរដែលសួរញឹកញាប់ (Help Centre)' : 'Driver Help Centre'}
                  </p>
                  <p className="text-xs text-[#5C7065]">
                    {language === 'km' ? 'ការទូទាត់ · ការកក់ · គណនី' : 'Payouts · Bookings · Account recovery'}
                  </p>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
