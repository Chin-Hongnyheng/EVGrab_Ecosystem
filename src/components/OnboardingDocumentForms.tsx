import React, { useState } from 'react';
import {
  Bike,
  Calendar,
  Camera,
  Car,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  Folder,
  Image as ImageIcon,
  X,
  XCircle,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';

export type DocChecklistKey =
  | 'personal_info'
  | 'nric_details'
  | 'driving_license'
  | 'bank_info'
  | 'emergency_contact'
  | 'declarations'
  | 'consents'
  | 'vehicle_info'
  | 'vehicle_insurance';

export type DocStatus = 'not_filled' | 'done' | 'optional';

export type GuidelineKind = 'selfie' | 'nric' | 'driving_license' | 'vehicle_card';

export interface OnboardingFormData {
  // Personal Info
  selfieUploaded: boolean;
  disabilityStatus: string;
  gender: string;
  dob: string;
  otherJob: string;
  phoneModel: string;
  // NRIC
  nricNumber: string;
  nricPhotoUploaded: boolean;
  // Driving License
  licensePhotoUploaded: boolean;
  licenseClass: string;
  licenseExpiry: string;
  // Bank Info
  bankName: string;
  bankAccountNumber: string;
  bankHolderName: string;
  // Emergency Contact
  emergencyName: string;
  emergencyRelationship: string;
  emergencyPhone: string;
  emergencyAddress: string;
  // Declarations (6 checkboxes)
  declarationsChecked: boolean[];
  // Consents (2 optional checkboxes)
  consentsChecked: boolean[];
  // Vehicle Information
  hasVehicle: '' | 'yes' | 'no';
  vehicleOwnership: string;
  vehiclePhotoUploaded: boolean;
  vehicleYear: string;
  vehicleColor: string;
  vehicleGetMethod:
    | ''
    | 'rent_trial_15'
    | 'drive_to_own'
    | 'bank_auto_loan'
    | 'direct_buy'
    | 'not_sure';
  vehicleCategory: '' | '2W' | '3W' | '4W';
  rentTrialDepositReady: string;
  driveToOwnDepositReady: string;
  bankLoanDebtStatus: string;
  vehicleWeeklyBudget: '' | 'under_100' | '100_150' | 'over_150';
  vehicleDepositBudget: '' | 'nothing' | 'under_500' | '500_1000' | 'over_1000';
  // Vehicle Insurance
  hasInsurance: string;
}

export const INITIAL_FORM_DATA: OnboardingFormData = {
  selfieUploaded: false,
  disabilityStatus: '',
  gender: '',
  dob: '',
  otherJob: '',
  phoneModel: '',
  nricNumber: '',
  nricPhotoUploaded: false,
  licensePhotoUploaded: false,
  licenseClass: '',
  licenseExpiry: '',
  bankName: '',
  bankAccountNumber: '',
  bankHolderName: '',
  emergencyName: '',
  emergencyRelationship: '',
  emergencyPhone: '',
  emergencyAddress: '',
  declarationsChecked: [false, false, false, false, false, false],
  consentsChecked: [false, false],
  hasVehicle: '',
  vehicleOwnership: '',
  vehiclePhotoUploaded: false,
  vehicleYear: '',
  vehicleColor: '',
  vehicleGetMethod: '',
  vehicleCategory: '',
  rentTrialDepositReady: '',
  driveToOwnDepositReady: '',
  bankLoanDebtStatus: '',
  vehicleWeeklyBudget: '',
  vehicleDepositBudget: '',
  hasInsurance: '',
};

export const OPTIONAL_CHECKLIST_KEYS: ReadonlySet<DocChecklistKey> = new Set([
  'consents',
  'vehicle_insurance',
]);

export function computeChecklistStatus(
  key: DocChecklistKey,
  data: OnboardingFormData,
  savedKeys: ReadonlySet<DocChecklistKey>
): DocStatus {
  const hasAnyFilled = (() => {
    switch (key) {
      case 'personal_info':
        return Boolean(
          data.selfieUploaded ||
            data.disabilityStatus ||
            data.gender ||
            data.dob ||
            data.otherJob ||
            data.phoneModel.trim()
        );
      case 'nric_details':
        return Boolean(data.nricNumber.trim() || data.nricPhotoUploaded);
      case 'driving_license':
        return Boolean(data.licensePhotoUploaded || data.licenseClass || data.licenseExpiry);
      case 'bank_info':
        return Boolean(
          data.bankName || data.bankAccountNumber.trim() || data.bankHolderName.trim()
        );
      case 'emergency_contact':
        return Boolean(
          data.emergencyName.trim() ||
            data.emergencyRelationship ||
            data.emergencyPhone.trim() ||
            data.emergencyAddress.trim()
        );
      case 'declarations':
        return data.declarationsChecked.some(Boolean);
      case 'consents':
        return data.consentsChecked.some(Boolean);
      case 'vehicle_info':
        return Boolean(
          data.hasVehicle ||
            data.vehicleOwnership ||
            data.vehiclePhotoUploaded ||
            data.vehicleYear.trim() ||
            data.vehicleColor ||
            data.vehicleGetMethod ||
            data.vehicleCategory ||
            data.rentTrialDepositReady ||
            data.driveToOwnDepositReady ||
            data.bankLoanDebtStatus ||
            data.vehicleWeeklyBudget ||
            data.vehicleDepositBudget
        );
      case 'vehicle_insurance':
        return Boolean(data.hasInsurance);
    }
  })();

  if (hasAnyFilled || savedKeys.has(key)) {
    return 'done';
  }
  return OPTIONAL_CHECKLIST_KEYS.has(key) ? 'optional' : 'not_filled';
}

/* ==================== SAMPLE DOCUMENT ILLUSTRATIONS ==================== */
const SampleNricCardIllustration: React.FC = () => (
  <div className="mx-auto w-full max-w-[270px] rounded-xl border border-[#DCE5DF] bg-gradient-to-br from-[#EFECE0] via-[#E5EAD7] to-[#D8E2DC] p-3.5 shadow-sm">
    <div className="flex items-start gap-3">
      <div className="h-[72px] w-[56px] shrink-0 rounded-md bg-white/90 border border-[#CBD5E1] flex items-end justify-center overflow-hidden">
        <svg width="44" height="54" viewBox="0 0 44 54" fill="none">
          <circle cx="22" cy="18" r="9" fill="#94A3B8" />
          <path d="M5 54C5 41 12 34 22 34C32 34 39 41 39 54H5Z" fill="#94A3B8" />
        </svg>
      </div>
      <div className="flex-1 space-y-2 pt-0.5">
        <div className="h-2.5 w-24 rounded bg-white/85" />
        <div className="h-2 w-full rounded bg-white/80" />
        <div className="grid grid-cols-2 gap-1.5">
          <div className="h-2 rounded bg-white/80" />
          <div className="h-2 rounded bg-white/80" />
        </div>
        <div className="h-2 w-4/5 rounded bg-white/80" />
        <div className="h-2 w-3/4 rounded bg-white/80" />
      </div>
    </div>
    <div className="mt-3 space-y-1 font-mono text-[9px] tracking-[0.18em] text-[#475569]/75 overflow-hidden whitespace-nowrap">
      <div>IDKHM000000000&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;</div>
      <div>0007170M2812312KHM&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;8</div>
      <div>VIN&lt;&lt;SOPICH&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;</div>
    </div>
  </div>
);

const SampleDrivingLicenseIllustration: React.FC = () => (
  <div className="mx-auto w-full max-w-[270px] rounded-xl border border-[#DCE5DF] bg-gradient-to-br from-[#F4F1EA] via-[#EDEBE2] to-[#E2E6DC] p-3.5 shadow-sm">
    <div className="flex items-start justify-between gap-2">
      <div className="flex-1 space-y-2">
        <div className="h-2.5 w-28 rounded bg-[#CBD5E1]/70" />
        <div className="text-[8.5px] font-bold text-[#475569]">Surname &amp; Name</div>
        <div className="h-2 w-24 rounded bg-white/90" />
        <div className="flex gap-3 pt-0.5 text-[8px] font-semibold text-[#64748B]">
          <span>Date Of Birth</span>
          <span>Nationality: Khmer</span>
        </div>
      </div>
      <div className="h-[58px] w-[48px] shrink-0 rounded bg-[#CBD5E1] flex items-end justify-center overflow-hidden">
        <svg width="38" height="44" viewBox="0 0 44 54" fill="none">
          <circle cx="22" cy="18" r="9" fill="#64748B" />
          <path d="M5 54C5 41 12 34 22 34C32 34 39 41 39 54H5Z" fill="#64748B" />
        </svg>
      </div>
    </div>
    <div className="mt-3 rounded border border-[#E07A5F]/50 bg-white/55 px-2 py-1.5">
      <div className="text-[8px] font-bold text-[#B45309] mb-1">ប្រភេទ Categories</div>
      <div className="grid grid-cols-5 gap-1">
        {['A1', 'A2', 'B', 'C', 'D'].map((c) => (
          <div
            key={c}
            className="h-3.5 rounded-sm border border-[#E07A5F]/40 text-center text-[8px] font-bold leading-[13px] text-[#475569]"
          >
            {c}
          </div>
        ))}
      </div>
    </div>
  </div>
);

const SampleVehicleCardIllustration: React.FC = () => (
  <div className="mx-auto w-full max-w-[270px] rounded-xl border border-[#DCE5DF] bg-gradient-to-br from-[#E6F4EC] via-[#ECFDF5] to-[#D1FAE5] p-3.5 shadow-sm">
    <div className="flex items-center justify-between border-b border-[#A7F3D0] pb-2 mb-2.5">
      <span className="text-[9.5px] font-extrabold text-[#065F46]">
        បណ្ណសម្គាល់យានយន្ត · VEHICLE ID
      </span>
      <span className="rounded bg-white/80 px-1.5 py-0.5 font-mono text-[8px] font-bold text-[#047857]">
        2AB-8899
      </span>
    </div>
    <div className="grid grid-cols-2 gap-2 text-[8.5px] text-[#065F46]">
      <div className="space-y-1">
        <div className="h-2 w-20 rounded bg-white/85" />
        <div className="h-2 w-24 rounded bg-white/75" />
        <div className="h-2 w-16 rounded bg-white/75" />
      </div>
      <div className="space-y-1">
        <div className="h-2 w-20 rounded bg-white/85" />
        <div className="h-2 w-22 rounded bg-white/75" />
        <div className="h-2 w-14 rounded bg-white/75" />
      </div>
    </div>
  </div>
);

/* ==================== DOCUMENT GUIDELINES MODAL SCREEN ==================== */
export const DocumentGuidelinesScreen: React.FC<{
  kind: GuidelineKind;
  onClose: () => void;
  onSelectPhotoSource: (source: 'library' | 'camera' | 'file') => void;
  onTakeSelfiePhoto: () => void;
}> = ({ kind, onClose, onSelectPhotoSource, onTakeSelfiePhoto }) => {
  const [showSourceMenu, setShowSourceMenu] = useState(false);

  if (kind === 'selfie') {
    return (
      <div className="flex h-full w-full flex-col justify-between bg-white overflow-hidden">
        <div>
          <div className="relative flex h-[54px] items-center justify-center px-4">
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="absolute left-3 flex h-9 w-9 items-center justify-center rounded-full text-[#111C16] active:bg-[#F3F4F6]"
            >
              <X className="h-5 w-5" />
            </button>
            <h2 className="text-[15.5px] font-bold text-[#111C16]">
              គោលការណ៍ណែនាំអំពីការបង្ហោះឯកសារ
            </h2>
          </div>

          <div className="px-4 pt-2 space-y-5 overflow-y-auto">
            <div className="flex h-[156px] w-full items-center justify-center rounded-xl bg-[#CCF0DA]">
              <svg width="112" height="112" viewBox="0 0 112 112" fill="none" aria-hidden="true">
                <rect x="26" y="10" width="66" height="76" rx="4" fill="#9AE0B7" />
                <rect x="18" y="16" width="66" height="76" rx="4" fill="#FFFFFF" />
                <rect x="52" y="26" width="24" height="24" rx="2" fill="#63DB8F" />
                <rect x="26" y="28" width="18" height="4" rx="2" fill="#63DB8F" />
                <rect x="26" y="38" width="20" height="4" rx="2" fill="#63DB8F" />
                <rect x="26" y="48" width="20" height="4" rx="2" fill="#63DB8F" />
                <rect x="26" y="58" width="50" height="4" rx="2" fill="#63DB8F" />
                <rect x="26" y="68" width="44" height="4" rx="2" fill="#63DB8F" />
                <rect x="26" y="78" width="50" height="4" rx="2" fill="#63DB8F" />
              </svg>
            </div>

            <div className="space-y-2 pb-4 border-b border-[#F0F2F1]">
              <div className="flex items-center gap-2 text-[#111C16]">
                <CheckCircle2 className="h-4 w-4 fill-[#4ADE80] text-white shrink-0" />
                <h3 className="text-[14px] font-bold">តម្រូវការ៖</h3>
              </div>
              <ul className="list-disc pl-6 space-y-1.5 text-[13px] text-[#374151]">
                <li>ឯកសារត្រូវតែមានសុពលភាព។</li>
                <li>រូបភាពច្បាស់ និងបញ្ឈរដែលមានអក្សរដែលអាចអានបាន។</li>
                <li>ស្ថិតនៅក្នុងស៊ុមទាំងស្រុង</li>
              </ul>
            </div>

            <div className="space-y-2">
              <div className="flex items-center gap-2 text-[#111C16]">
                <XCircle className="h-4 w-4 fill-[#F87171] text-white shrink-0" />
                <h3 className="text-[14px] font-bold">អ្វីដែលត្រូវចៀសវាង៖</h3>
              </div>
              <ul className="list-disc pl-6 space-y-1.5 text-[13px] text-[#374151]">
                <li>ឯកសារផុតកំណត់</li>
                <li>ឯកសារដែលបានកែកុន ឬកែប្រែ</li>
                <li>ឯកសារមិនច្បាស់ និងលាតត្រដាងពេក</li>
                <li>ឯកសារដែលមានព័ត៌មានកាត់ចេញពីស៊ុម</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="px-4 pb-6 pt-3">
          <motion.button
            type="button"
            whileTap={{ scale: 0.98 }}
            onClick={onTakeSelfiePhoto}
            className="w-full min-h-[50px] rounded-full bg-[#44B669] text-[15px] font-bold text-white shadow-[0_4px_14px_rgba(68,182,105,0.28)]"
          >
            Take Photo | ថតរូប
          </motion.button>
        </div>
      </div>
    );
  }

  return (
    <div className="relative flex h-full w-full flex-col justify-between bg-white overflow-hidden">
      <div>
        <div className="relative flex h-[54px] items-center justify-center px-4">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="absolute left-3 flex h-9 w-9 items-center justify-center rounded-full text-[#111C16] active:bg-[#F3F4F6]"
          >
            <X className="h-5 w-5" />
          </button>
          <h2 className="text-[15.5px] font-bold text-[#111C16]">
            គោលការណ៍ណែនាំអំពីការបង្ហោះឯកសារ
          </h2>
        </div>

        <div className="px-4 pt-3 space-y-5 overflow-y-auto">
          <div className="space-y-2 text-center">
            {kind === 'nric' && <SampleNricCardIllustration />}
            {kind === 'driving_license' && <SampleDrivingLicenseIllustration />}
            {kind === 'vehicle_card' && <SampleVehicleCardIllustration />}
            <p className="text-[12px] font-medium text-[#8B9890]">Sample Document</p>
          </div>

          <div className="space-y-2 pb-4 border-b border-[#F0F2F1]">
            <div className="flex items-center gap-2 text-[#111C16]">
              <CheckCircle2 className="h-4 w-4 fill-[#4ADE80] text-white shrink-0" />
              <h3 className="text-[14px] font-bold">តម្រូវការ៖</h3>
            </div>
            <ul className="list-disc pl-6 space-y-1.5 text-[13px] text-[#374151]">
              <li>សូមប្រើប្រាស់តែឯកសារដែលមានសុពលភាពតែប៉ុណ្ណោះ</li>
            </ul>
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-2 text-[#111C16]">
              <XCircle className="h-4 w-4 fill-[#F87171] text-white shrink-0" />
              <h3 className="text-[14px] font-bold">អ្វីដែលត្រូវចៀសវាង៖</h3>
            </div>
            <ul className="list-disc pl-6 space-y-1.5 text-[13px] text-[#374151]">
              <li>ឯកសារដែលផុតសុពលភាព បំបាត់ទ្រង់ទ្រាយដើម ឬ ក្លែងបន្លំ</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom Upload Document Button + iOS-style Picker Menu */}
      <div className="relative px-4 pb-6 pt-3">
        <motion.button
          type="button"
          whileTap={{ scale: 0.98 }}
          onClick={() => setShowSourceMenu((v) => !v)}
          className="w-full min-h-[50px] rounded-full bg-[#2E8B57] text-[15px] font-bold text-white shadow-[0_4px_14px_rgba(46,139,87,0.28)]"
        >
          បង្ហោះឯកសារ
        </motion.button>

        <AnimatePresence>
          {showSourceMenu && (
            <>
              <div
                className="fixed inset-0 z-20"
                onClick={() => setShowSourceMenu(false)}
              />
              <motion.div
                initial={{ opacity: 0, y: 8, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 6, scale: 0.96 }}
                transition={{ duration: 0.14 }}
                className="absolute bottom-[74px] left-5 z-30 w-[225px] rounded-2xl border border-[#E5E7EB] bg-white/95 shadow-2xl backdrop-blur-md divide-y divide-[#ECEFEF] overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => {
                    setShowSourceMenu(false);
                    onSelectPhotoSource('library');
                  }}
                  className="flex w-full items-center justify-between px-4 py-3 text-[14px] font-medium text-[#111C16] active:bg-[#F3F4F6]"
                >
                  <span>Photo Library</span>
                  <ImageIcon className="h-4 w-4 text-[#374151]" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowSourceMenu(false);
                    onSelectPhotoSource('camera');
                  }}
                  className="flex w-full items-center justify-between px-4 py-3 text-[14px] font-medium text-[#111C16] active:bg-[#F3F4F6]"
                >
                  <span>Take Photo</span>
                  <Camera className="h-4 w-4 text-[#374151]" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowSourceMenu(false);
                    onSelectPhotoSource('file');
                  }}
                  className="flex w-full items-center justify-between px-4 py-3 text-[14px] font-medium text-[#111C16] active:bg-[#F3F4F6]"
                >
                  <span>Choose File</span>
                  <Folder className="h-4 w-4 text-[#374151]" />
                </button>
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

/* ==================== SHARED FORM HEADER + PICKER SHEET ==================== */
const FormHeader: React.FC<{ title: string; onBack: () => void }> = ({ title, onBack }) => (
  <div className="shrink-0 flex items-start gap-2 px-3 pt-4 pb-2 bg-white">
    <button
      type="button"
      onClick={onBack}
      aria-label="Back"
      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[#374151] active:bg-[#F3F4F6] mt-0.5"
    >
      <ChevronLeft className="h-5 w-5" />
    </button>
    <h2 className="text-[20px] font-bold leading-[1.35] text-[#00A859]">{title}</h2>
  </div>
);

const InlineDropdownBox: React.FC<{
  open: boolean;
  onToggle: () => void;
  label: React.ReactNode;
  value: string;
  placeholder: string;
  options: string[];
  onSelect: (val: string) => void;
  activeBorder?: boolean;
}> = ({ open, onToggle, label, value, placeholder, options, onSelect, activeBorder }) => (
  <div
    className={`rounded-xl border bg-white overflow-hidden transition-colors ${
      open || activeBorder ? 'border-[#4ADE80]' : 'border-[#DCE5DF]'
    }`}
  >
    <button
      type="button"
      onClick={onToggle}
      className="flex w-full items-center justify-between gap-2 px-3.5 py-3 text-left"
    >
      <div className="min-w-0 flex-1">
        <div className="text-[11.5px] text-[#8B9890] leading-snug">{label}</div>
        <p
          className={`mt-0.5 text-[14px] font-medium truncate ${
            value ? 'text-[#111C16]' : 'text-[#9CA3AF]'
          }`}
        >
          {value || placeholder}
        </p>
      </div>
      <ChevronDown
        className={`h-4 w-4 shrink-0 text-[#6E7C74] transition-transform ${
          open ? 'rotate-180' : ''
        }`}
      />
    </button>

    {open && (
      <div className="border-t border-[#ECEFEF] divide-y divide-[#F0F2F1] max-h-[210px] overflow-y-auto bg-[#FAFCFB]">
        {options.map((opt) => {
          const selected = value === opt;
          return (
            <button
              key={opt}
              type="button"
              onClick={() => onSelect(opt)}
              className={`flex w-full items-center justify-between px-3.5 py-3 text-left text-[13.5px] transition-colors ${
                selected
                  ? 'bg-[#E6F7EE] font-semibold text-[#111C16]'
                  : 'font-medium text-[#374151] active:bg-[#F1F5F2]'
              }`}
            >
              <span>{opt}</span>
              {selected && <Check className="h-4 w-4 shrink-0 text-[#00B14F]" />}
            </button>
          );
        })}
      </div>
    )}
  </div>
);

/* ==================== NRIC DETAILS SCREEN ==================== */
export const NricDetailsScreen: React.FC<{
  data: OnboardingFormData;
  onChange: (patch: Partial<OnboardingFormData>) => void;
  onOpenGuidelines: () => void;
  onBack: () => void;
  onSave: () => void;
}> = ({ data, onChange, onOpenGuidelines, onBack, onSave }) => {
  const hasAny = Boolean(data.nricNumber.trim() || data.nricPhotoUploaded);
  return (
    <div className="flex h-full w-full flex-col bg-white overflow-hidden">
      <FormHeader title="NRIC Details | ព័ត៌មានលម្អិតអត្តសញ្ញាណបណ្ណ" onBack={onBack} />
      <div className="flex-1 overflow-y-auto px-4 pt-2 pb-6 space-y-5">
        <div className="rounded-xl border border-[#DCE5DF] px-3.5 py-2.5 focus-within:border-[#4ADE80]">
          <label className="block text-[11.5px] text-[#8B9890]">
            National Identity Card Number | លេខអត្តសញ្ញាណបណ្ណ<span className="text-[#EF4444]">*</span>
          </label>
          <input
            type="text"
            inputMode="numeric"
            value={data.nricNumber}
            onChange={(e) => onChange({ nricNumber: e.target.value })}
            placeholder="000000000"
            className="mt-0.5 w-full font-mono text-[14px] font-medium text-[#111C16] placeholder:text-[#CBD5E1] focus:outline-none"
          />
        </div>

        <p className="text-[13px] font-medium text-[#374151] leading-relaxed">
          Front of Identity Card (detailed information) | រូបរបស់អត្តសញ្ញាណបណ្ណ (ព័ត៌មានលម្អិត){' '}
          <span className="text-[#D97706] font-semibold">(តម្រូវឱ្យមាន)</span>
        </p>

        <div className="flex flex-col items-center gap-2.5 pt-1">
          <button
            type="button"
            onClick={onOpenGuidelines}
            className={`flex h-[96px] w-[104px] items-center justify-center rounded-xl border transition-colors ${
              data.nricPhotoUploaded
                ? 'border-[#00B14F] bg-[#ECF8F1]'
                : 'border-[#E5E7EB] bg-[#F3F4F6]'
            }`}
          >
            <svg width="70" height="50" viewBox="0 0 70 50" fill="none">
              <rect
                x="2"
                y="2"
                width="66"
                height="46"
                rx="5"
                fill={data.nricPhotoUploaded ? '#D1FAE5' : '#E2E8F0'}
                stroke={data.nricPhotoUploaded ? '#10B981' : '#CBD5E1'}
                strokeWidth="2"
              />
              <circle cx="18" cy="18" r="5" fill="#64748B" />
              <path d="M10 34C10 29 14 26 18 26C22 26 26 29 26 34H10Z" fill="#64748B" />
              <rect x="32" y="14" width="28" height="4" rx="2" fill="#94A3B8" />
              <rect x="32" y="23" width="24" height="4" rx="2" fill="#94A3B8" />
              <rect x="32" y="32" width="28" height="4" rx="2" fill="#94A3B8" />
            </svg>
          </button>

          <button
            type="button"
            onClick={onOpenGuidelines}
            className="text-[13.5px] font-semibold text-[#60A5FA]"
          >
            {data.nricPhotoUploaded ? 'Change Photo' : 'Upload Photo'}
          </button>
        </div>

        <ul className="list-disc pl-5 space-y-1 text-[12px] text-[#9CA3AF]">
          <li>រូបភាពអត្តសញ្ញាណបណ្ណត្រូវតែច្បាស់</li>
          <li>មិនត្រូវជារូបភាពដែលស្កែន ឬកូពី</li>
        </ul>
      </div>

      <div className="shrink-0 border-t border-[#ECEFEF] bg-white px-4 py-3.5">
        <motion.button
          type="button"
          whileTap={{ scale: 0.98 }}
          onClick={onSave}
          className={`w-full min-h-[50px] rounded-full text-[15px] font-bold shadow-sm transition-colors ${
            hasAny ? 'bg-[#2E8B57] text-white' : 'bg-[#D1D5DB] text-[#6B7280]'
          }`}
        >
          Save
        </motion.button>
      </div>
    </div>
  );
};

/* ==================== DRIVING LICENSE DETAILS SCREEN ==================== */
export const DrivingLicenseScreen: React.FC<{
  data: OnboardingFormData;
  onChange: (patch: Partial<OnboardingFormData>) => void;
  onOpenGuidelines: () => void;
  onBack: () => void;
  onSave: () => void;
}> = ({ data, onChange, onOpenGuidelines, onBack, onSave }) => {
  const [showClassPicker, setShowClassPicker] = useState(false);
  const hasAny = Boolean(data.licensePhotoUploaded || data.licenseClass || data.licenseExpiry);

  return (
    <div className="relative flex h-full w-full flex-col bg-white overflow-hidden">
      <FormHeader title="Driving License Details | ព័ត៌មានលម្អិតរបស់បណ្ណបើកបរ" onBack={onBack} />
      <div className="flex-1 overflow-y-auto px-4 pt-2 pb-6 space-y-4">
        <p className="text-[13px] font-medium text-[#374151]">
          Driving License | រូបភាពបណ្ណបើកបរ{' '}
          <span className="text-[#D97706] font-semibold">(តម្រូវឱ្យមាន)</span>
        </p>

        <div className="flex flex-col items-center gap-2 pt-1">
          <button
            type="button"
            onClick={onOpenGuidelines}
            className={`flex h-[96px] w-[104px] items-center justify-center rounded-xl border transition-colors ${
              data.licensePhotoUploaded
                ? 'border-[#00B14F] bg-[#ECF8F1] text-[#00A859]'
                : 'border-[#E5E7EB] bg-[#F9FAFB] text-[#9CA3AF]'
            }`}
          >
            <Camera className="h-9 w-9" />
          </button>
          <button
            type="button"
            onClick={onOpenGuidelines}
            className="text-[13.5px] font-semibold text-[#60A5FA]"
          >
            {data.licensePhotoUploaded ? 'Change Photo' : 'Upload Photo'}
          </button>
        </div>

        <div className="text-[11.5px] leading-[1.6] text-[#9CA3AF]">
          <p>រូបភាពបណ្ណបើកបរត្រូវតែច្បាស់</p>
          <p>មិនត្រូវជារូបភាពដែលស្កែន ឬកូពី</p>
          <p>យកតែបណ្ណបើកបរណាដែលមានសុពលភាព</p>
        </div>

        <InlineDropdownBox
          open={showClassPicker}
          onToggle={() => setShowClassPicker((v) => !v)}
          label={
            <>
              Class of Driving License | ប្រភេទនៃបណ្ណបើកបរ
              <span className="text-[#EF4444]">*</span>
            </>
          }
          value={data.licenseClass}
          placeholder="Select class"
          options={['A1', 'A2', 'B', 'C', 'D']}
          activeBorder={Boolean(data.licenseClass)}
          onSelect={(val) => {
            onChange({ licenseClass: val });
            setShowClassPicker(false);
          }}
        />

        <div className="text-[11.5px] leading-[1.6] text-[#9CA3AF] space-y-1">
          <p>ប្រភេទ ក1 សម្រាប់ម៉ូតូដែលមានកម្លាំងម៉ាស៊ីនតូចជាងឬស្មើ 125cc</p>
          <p>
            ប្រភេទ ក2 សម្រាប់ម៉ូតូដែលមានកម្លាំងម៉ាស៊ីនធំជាង 125cc ទោចក្រយានយន្តមានសន្តោង(រ៉ឺម៉ក) ឬត្រីចក្រយានយន្ត (តុកតុក)
          </p>
          <p>
            ប្រភេទ ខ សម្រាប់យានយន្តដឹកអ្នកដំណើរ ដែលមិនលើសពី 9 នាក់ ឬរថយន្តដឹកទំនិញ ដែលផ្ទុកមិនលើសពី 3.5 តោន
          </p>
        </div>

        <div className="flex items-center justify-between rounded-xl border border-[#DCE5DF] px-3.5 py-2.5 focus-within:border-[#4ADE80]">
          <div className="flex-1 pr-2">
            <label className="block text-[11.5px] text-[#8B9890]">
              Driving License Expiry Date | កាលបរិច្ឆេទផុតកំណត់របស់បណ្ណបើកបរ
              <span className="text-[#EF4444]">*</span>
            </label>
            <input
              type="date"
              value={data.licenseExpiry}
              onChange={(e) => onChange({ licenseExpiry: e.target.value })}
              className="mt-0.5 w-full text-[13.5px] font-medium text-[#111C16] focus:outline-none"
            />
          </div>
          <Calendar className="h-4 w-4 shrink-0 text-[#9CA3AF]" />
        </div>
      </div>

      <div className="shrink-0 border-t border-[#ECEFEF] bg-white px-4 py-3.5">
        <motion.button
          type="button"
          whileTap={{ scale: 0.98 }}
          onClick={onSave}
          className={`w-full min-h-[50px] rounded-full text-[15px] font-bold shadow-sm transition-colors ${
            hasAny ? 'bg-[#44B669] text-white' : 'bg-[#D1D5DB] text-[#6B7280]'
          }`}
        >
          Save
        </motion.button>
      </div>
    </div>
  );
};

/* ==================== BANK INFO SCREEN ==================== */
export const BankInfoScreen: React.FC<{
  data: OnboardingFormData;
  onChange: (patch: Partial<OnboardingFormData>) => void;
  onBack: () => void;
  onSave: () => void;
}> = ({ data, onChange, onBack, onSave }) => {
  const [showBankPicker, setShowBankPicker] = useState(false);
  const hasAny = Boolean(
    data.bankName || data.bankAccountNumber.trim() || data.bankHolderName.trim()
  );

  return (
    <div className="relative flex h-full w-full flex-col bg-white overflow-hidden">
      <FormHeader title="Bank Info | ព័ត៌មានធនាគារ" onBack={onBack} />
      <div className="flex-1 overflow-y-auto px-4 pt-3 pb-6 space-y-4">
        <InlineDropdownBox
          open={showBankPicker}
          onToggle={() => setShowBankPicker((v) => !v)}
          label={
            <>
              Bank Name | ឈ្មោះធនាគារ<span className="text-[#EF4444]">*</span>
            </>
          }
          value={data.bankName}
          placeholder="Select bank"
          options={[
            'KH | Wing Money',
            'KH | ABA Bank',
            'KH | ACLEDA Bank',
            'KH | Canadia Bank',
            'KH | Sathapana Bank',
          ]}
          activeBorder={Boolean(data.bankName)}
          onSelect={(val) => {
            onChange({ bankName: val });
            setShowBankPicker(false);
          }}
        />

        <div className="space-y-1.5">
          <div className="rounded-xl border border-[#DCE5DF] px-3.5 py-2.5 focus-within:border-[#4ADE80]">
            <label className="block text-[11.5px] text-[#8B9890]">
              Bank Account Number (KHR) | លេខគណនីធនាគារ (លុយខ្មែរ)
              <span className="text-[#EF4444]">*</span>
            </label>
            <input
              type="text"
              inputMode="numeric"
              value={data.bankAccountNumber}
              onChange={(e) => onChange({ bankAccountNumber: e.target.value })}
              placeholder="000 000 000"
              className="mt-0.5 w-full font-mono text-[14px] font-medium text-[#111C16] placeholder:text-[#CBD5E1] focus:outline-none"
            />
          </div>
          <p className="text-[11.5px] leading-[1.55] text-[#9CA3AF]">
            Bank Account that start with 0 or 9 (not 3) will be accepted. 8 or 9 digits only. |
            លេខគណនីធនាគារដែលផ្តើមពីលេខ ០ឬ ៩ គឺទទួលយកបាន។ បំពេញបានតែ ៨-១០លេខទេ
          </p>
        </div>

        <div className="space-y-1.5">
          <div className="rounded-xl border border-[#DCE5DF] px-3.5 py-2.5 focus-within:border-[#4ADE80]">
            <label className="block text-[11.5px] text-[#8B9890]">
              Bank Account Holder Name | ឈ្មោះម្ចាស់គណនីធនាគារ
              <span className="text-[#EF4444]">*</span>
            </label>
            <input
              type="text"
              value={data.bankHolderName}
              onChange={(e) => onChange({ bankHolderName: e.target.value })}
              placeholder="First Name + Last Name"
              className="mt-0.5 w-full text-[14px] font-medium text-[#111C16] placeholder:text-[#CBD5E1] focus:outline-none"
            />
          </div>
          <p className="text-[11.5px] leading-[1.55] text-[#9CA3AF]">
            The account holder must match with First Name + Last Name | ឈ្មោះម្ចាស់គណនីត្រូវតែដូចគ្នាទៅនឹង ត្រកូល និង ឈ្មោះ
          </p>
        </div>
      </div>

      <div className="shrink-0 border-t border-[#ECEFEF] bg-white px-4 py-3.5">
        <motion.button
          type="button"
          whileTap={{ scale: 0.98 }}
          onClick={onSave}
          className={`w-full min-h-[50px] rounded-full text-[15px] font-bold shadow-sm transition-colors ${
            hasAny ? 'bg-[#44B669] text-white' : 'bg-[#D1D5DB] text-[#6B7280]'
          }`}
        >
          Save
        </motion.button>
      </div>
    </div>
  );
};

/* ==================== EMERGENCY CONTACT SCREEN ==================== */
export const EmergencyContactScreen: React.FC<{
  data: OnboardingFormData;
  onChange: (patch: Partial<OnboardingFormData>) => void;
  onBack: () => void;
  onSave: () => void;
}> = ({ data, onChange, onBack, onSave }) => {
  const [showRelPicker, setShowRelPicker] = useState(false);
  const hasAny = Boolean(
    data.emergencyName.trim() ||
      data.emergencyRelationship ||
      data.emergencyPhone.trim() ||
      data.emergencyAddress.trim()
  );

  return (
    <div className="relative flex h-full w-full flex-col bg-white overflow-hidden">
      <FormHeader title="Driver's Emergency Contact | លេខទាក់ទងករណីបន្ទាន់" onBack={onBack} />
      <div className="flex-1 overflow-y-auto px-4 pt-1 pb-6 space-y-3.5">
        <p className="text-[12px] leading-[1.6] text-[#9CA3AF]">
          Grab will contact this emergency contact if there is any emergency case happens for example
          traffic accident and insurance claim. ក្រុមហ៊ុនហ្គ្រែប នឹងទាក់ទងទៅកាន់លេខទូរសព្ទដែលបងផ្តល់ជូនខាងក្រោមនេះ ប្រសិនបើមានករណីបន្ទាន់ណាមួយកើតឡើង ឧទាហរណ៍ គ្រោះថ្នាក់ចរាចរណ៍ និងការផ្តល់ជូនសំណងធានារ៉ាប់រង។
        </p>

        <div className="rounded-xl border border-[#DCE5DF] px-3.5 py-2.5 focus-within:border-[#4ADE80]">
          <label className="block text-[11.5px] text-[#8B9890]">
            Name of Emergency Contact | ឈ្មោះអ្នកទាក់ទងករណីបន្ទាន់
            <span className="text-[#EF4444]">*</span>
          </label>
          <input
            type="text"
            value={data.emergencyName}
            onChange={(e) => onChange({ emergencyName: e.target.value })}
            placeholder="Full name"
            className="mt-0.5 w-full text-[14px] font-medium text-[#111C16] placeholder:text-[#CBD5E1] focus:outline-none"
          />
        </div>

        <InlineDropdownBox
          open={showRelPicker}
          onToggle={() => setShowRelPicker((v) => !v)}
          label={
            <>
              Relationship to Emergency Contact | ប្រភេទទំនាក់ទំនងករណីបន្ទាន់
              <span className="text-[#EF4444]">*</span>
            </>
          }
          value={data.emergencyRelationship}
          placeholder="Select relationship"
          options={[
            'Spouse | ប្តី ឬប្រពន្ធ',
            'Parent | ឪពុក ឬម្តាយ',
            'Sibling | បងប្អូន',
            'Friend | មិត្តភក្តិ',
          ]}
          activeBorder={Boolean(data.emergencyRelationship)}
          onSelect={(val) => {
            onChange({ emergencyRelationship: val });
            setShowRelPicker(false);
          }}
        />

        <div className="flex items-stretch rounded-xl border border-[#DCE5DF] overflow-hidden focus-within:border-[#4ADE80]">
          <span className="flex items-center px-3.5 bg-[#F8FAF9] border-r border-[#E5ECE8] font-mono text-[13.5px] font-bold text-[#4A5D52]">
            +855
          </span>
          <div className="flex-1 px-3.5 py-2.5">
            <label className="block text-[11.5px] text-[#8B9890]">
              Phone Number of Emergency Contact | លេខទូរស័ព្ទសម្រាប់ទាក់ទងក្នុងករណីបន្ទាន់
              <span className="text-[#EF4444]">*</span>
            </label>
            <input
              type="tel"
              inputMode="tel"
              value={data.emergencyPhone}
              onChange={(e) => onChange({ emergencyPhone: e.target.value })}
              placeholder="12 345 678"
              className="mt-0.5 w-full text-[14px] font-medium text-[#111C16] placeholder:text-[#CBD5E1] focus:outline-none"
            />
          </div>
        </div>

        <div className="rounded-xl border border-[#DCE5DF] px-3.5 py-2.5 focus-within:border-[#4ADE80]">
          <label className="block text-[11.5px] text-[#8B9890]">
            Address of Emergency Contact | អាសយដ្ឋានរបស់អ្នក ដែលយើងអាចទាក់ទងក្នុងករណីបន្ទាន់{' '}
            <span className="text-[#D97706] font-semibold">(ជាជម្រើស)</span>
          </label>
          <input
            type="text"
            value={data.emergencyAddress}
            onChange={(e) => onChange({ emergencyAddress: e.target.value })}
            placeholder="Optional address"
            className="mt-0.5 w-full text-[14px] font-medium text-[#111C16] placeholder:text-[#CBD5E1] focus:outline-none"
          />
        </div>
      </div>

      <div className="shrink-0 border-t border-[#ECEFEF] bg-white px-4 py-3.5">
        <motion.button
          type="button"
          whileTap={{ scale: 0.98 }}
          onClick={onSave}
          className={`w-full min-h-[50px] rounded-full text-[15px] font-bold shadow-sm transition-colors ${
            hasAny ? 'bg-[#44B669] text-white' : 'bg-[#D1D5DB] text-[#6B7280]'
          }`}
        >
          Save
        </motion.button>
      </div>
    </div>
  );
};

/* ==================== DECLARATIONS & CONSENTS SCREENS ==================== */
const DECLARATION_ITEMS = [
  'I have never had my driving license suspended | ខ្ញុំមិនដែលត្រូវធ្លាប់បានព្យួរអាជ្ញាប័ណ្ណបើកបររបស់ខ្ញុំទេ',
  'I have never had any penalties (i.e. fines) for traffic offences within the past 7 years | ខ្ញុំមិនដែលមានការពិន័យ (រាប់បញ្ចូលទាំងការផាកពិន័យ) ចំពោះបទល្មើសចរាចរណ៍ក្នុងរយៈពេល ៧ ឆ្នាំកន្លងមកនេះទេ',
  'I have never been convicted in a court of law | ខ្ញុំមិនដែលត្រូវបានទទួលការកាត់ទោស នៅក្នុងតុលាការទេ',
  'I do not have any court proceedings against me | ខ្ញុំមិនធ្លាប់មាននីតិវិធីតុលាការណា ដែលប្រឆាំងនឹងខ្ញុំទេ',
  'I do not have any medical condition which may render me unfit to drive safely | ខ្ញុំមិនមានជម្ងឺ ឬលក្ខខណ្ឌសុខភាពអ្វី ដែលអាចធ្វើឱ្យខ្ញុំបើកបរដោយគ្មានសុវត្ថិភាពនោះទេ',
  'I have the terms and conditions and the declaration form and agree to abide by it | ខ្ញុំមានលក្ខខណ្ឌ និងក្រដាសបញ្ជាក់ ថាខ្ញុំយល់ព្រមក្នុងការគោរពតាមលក្ខខណ្ឌទាំងអស់',
];

export const DeclarationsScreen: React.FC<{
  data: OnboardingFormData;
  onChange: (patch: Partial<OnboardingFormData>) => void;
  onBack: () => void;
  onSave: () => void;
}> = ({ data, onChange, onBack, onSave }) => {
  const hasAny = data.declarationsChecked.some(Boolean);
  return (
    <div className="flex h-full w-full flex-col bg-white overflow-hidden">
      <FormHeader title="Declarations" onBack={onBack} />
      <div className="flex-1 overflow-y-auto px-4 pt-1 pb-6 space-y-4">
        <p className="text-[11.5px] leading-[1.6] text-[#9CA3AF]">
          Transport providers have close regular contact with the public, including children and
          vulnerable adults, and spend long hours navigating challenging traffic
          conditions. Therefore, in addition to national licensing policy or the requirement of any
          authority, Grab may employ background check specialists to ensure we work only with
          candidates of acceptable character and fitness to drive, in order to ensure public safety.
          | អ្នកផ្តល់សេវាដឹកជញ្ជូនមានទំនាក់ទំនងជិតស្និទ្ធជាមួយសាធារណៈជន រួមទាំងកុមារ និងមនុស្សពេញវ័យ ហើយចំណាយពេលច្រើនម៉ោងក្នុងស្ថានភាពចរាចរណ៍លំបាក។ Grab នឹងផ្តល់ការយកចិត្តទុកដាក់ដល់បេក្ខជនដែលជ្រើសរើសក្នុងការបង្ហាញប្រវត្តិចរាចរណ៍ និងបទល្មើសព្រហ្មទណ្ឌទាំងអស់។
        </p>

        <div className="space-y-3.5">
          {DECLARATION_ITEMS.map((text, idx) => {
            const checked = Boolean(data.declarationsChecked[idx]);
            return (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  const next = [...data.declarationsChecked];
                  next[idx] = !next[idx];
                  onChange({ declarationsChecked: next });
                }}
                className="flex w-full items-start gap-3 text-left"
              >
                <span
                  className={`mt-0.5 flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded border transition-colors ${
                    checked
                      ? 'border-[#44B669] bg-[#44B669] text-white'
                      : 'border-[#D1D5DB] bg-white'
                  }`}
                >
                  {checked && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                </span>
                <span className="text-[12.5px] leading-[1.55] text-[#374151]">{text}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="shrink-0 border-t border-[#ECEFEF] bg-white px-4 py-3.5">
        <motion.button
          type="button"
          whileTap={{ scale: 0.98 }}
          onClick={onSave}
          className={`w-full min-h-[50px] rounded-full text-[15px] font-bold shadow-sm transition-colors ${
            hasAny ? 'bg-[#44B669] text-white' : 'bg-[#D1D5DB] text-[#6B7280]'
          }`}
        >
          Save
        </motion.button>
      </div>
    </div>
  );
};

export const ConsentsScreen: React.FC<{
  data: OnboardingFormData;
  onChange: (patch: Partial<OnboardingFormData>) => void;
  onBack: () => void;
  onSave: () => void;
}> = ({ data, onChange, onBack, onSave }) => {
  const hasAny = data.consentsChecked.some(Boolean);
  const consentItems = [
    'I consent to receive partner promotions, incentive campaigns, and service updates from Grab Cambodia. | ខ្ញុំយល់ព្រមទទួលព័ត៌មានផ្សព្វផ្សាយ និងកម្មវិធីលើកទឹកចិត្តពី Grab កម្ពុជា។',
    'I agree to Grab processing my application details in accordance with the Grab Privacy Notice. | ខ្ញុំយល់ព្រមឱ្យ Grab ដំណើរការព័ត៌មានពាក្យស្នើសុំរបស់ខ្ញុំតាមគោលការណ៍ឯកជនភាព។',
  ];

  return (
    <div className="flex h-full w-full flex-col bg-white overflow-hidden">
      <FormHeader title="Consents | ការយល់ព្រម (ជាជម្រើស)" onBack={onBack} />
      <div className="flex-1 overflow-y-auto px-4 pt-2 pb-6 space-y-4">
        <div className="rounded-xl border border-[#FDE68A] bg-[#FEFCE8] px-3.5 py-2.5 text-[12px] font-medium text-[#A16207]">
          ផ្នែកនេះជាជម្រើស (Optional) — អ្នកអាចជ្រើសរើស ឬរំលងបាន។
        </div>

        <div className="space-y-4">
          {consentItems.map((text, idx) => {
            const checked = Boolean(data.consentsChecked[idx]);
            return (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  const next = [...data.consentsChecked];
                  next[idx] = !next[idx];
                  onChange({ consentsChecked: next });
                }}
                className="flex w-full items-start gap-3 text-left"
              >
                <span
                  className={`mt-0.5 flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded border transition-colors ${
                    checked
                      ? 'border-[#44B669] bg-[#44B669] text-white'
                      : 'border-[#D1D5DB] bg-white'
                  }`}
                >
                  {checked && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                </span>
                <span className="text-[12.5px] leading-[1.55] text-[#374151]">{text}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="shrink-0 border-t border-[#ECEFEF] bg-white px-4 py-3.5">
        <motion.button
          type="button"
          whileTap={{ scale: 0.98 }}
          onClick={onSave}
          className={`w-full min-h-[50px] rounded-full text-[15px] font-bold shadow-sm transition-colors ${
            hasAny ? 'bg-[#44B669] text-white' : 'bg-[#F59E0B] text-white'
          }`}
        >
          Save
        </motion.button>
      </div>
    </div>
  );
};

/* ==================== VEHICLE ACQUISITION OPTIONS & EV CATALOG ==================== */
const HAS_VEHICLE_OPTIONS: {
  id: 'yes' | 'no';
  label: string;
}[] = [
  { id: 'yes', label: 'Yes, I have a vehicle | បាទ/ចាស ខ្ញុំមានយានយន្តហើយ' },
  { id: 'no', label: "No, I don't have a vehicle yet | ទេ ខ្ញុំមិនទាន់មានយានយន្តទេ" },
];

type VehicleGetMethodId =
  | 'rent_trial_15'
  | 'drive_to_own'
  | 'bank_auto_loan'
  | 'direct_buy'
  | 'not_sure';

const VEHICLE_GET_METHOD_OPTIONS: {
  id: VehicleGetMethodId;
  label: string;
  partyBadge?: string;
}[] = [
  {
    id: 'rent_trial_15',
    label: 'Rent Trial (15 Days) | សាកល្បងជួល (១៥ថ្ងៃ)',
  },
  {
    id: 'drive_to_own',
    label: 'Drive-to-Own (Manufacture Partner) | បើកបរដើម្បីក្លាយជាម្ចាស់',
    partyBadge: 'Driver ↔ Manufacture Partner',
  },
  {
    id: 'bank_auto_loan',
    label: 'Bank Auto Loan (Bank + EV Dealer) | កម្ចីធនាគារសម្រាប់រថយន្ត EV',
    partyBadge: 'Driver ↔ Bank + EV Dealer',
  },
  {
    id: 'direct_buy',
    label: 'Direct Buy (Cash) (EV Dealer) | ទិញផ្ទាល់ (សាច់ប្រាក់)',
    partyBadge: 'Driver ↔ EV Dealer',
  },
  {
    id: 'not_sure',
    label: 'Not Sure / Help Me Choose | មិនទាន់ច្បាស់ / ជួយខ្ញុំជ្រើសរើស',
  },
];

const RENT_TRIAL_DEPOSIT_OPTIONS = [
  'Yes | បាទ/ចាស ខ្ញុំអាចបង់បាន',
  'Need more info | ត្រូវការព័ត៌មានបន្ថែម',
];

const DRIVE_TO_OWN_DEPOSIT_OPTIONS = ['Yes | បាទ/ចាស រួចរាល់', 'No | ទេ មិនទាន់រួចរាល់'];

const BANK_DEBT_STATUS_OPTIONS = [
  'No active loans | មិនមានកម្ចីកំពុងដំណើរការទេ',
  'Yes, paying on time | មាន ប៉ុន្តែបង់ទៀងទាត់',
  'Had late payments | ធ្លាប់មានការបង់យឺតយ៉ាវ',
];

const WEEKLY_PAYMENT_OPTIONS: {
  id: 'under_100' | '100_150' | 'over_150';
  label: string;
}[] = [
  { id: 'under_100', label: 'Under $100 | ក្រោម $100' },
  { id: '100_150', label: '$100–150 | $100–150' },
  { id: 'over_150', label: 'Over $150 | លើស $150' },
];

const DEPOSIT_OPTIONS: {
  id: 'nothing' | 'under_500' | '500_1000' | 'over_1000';
  label: string;
}[] = [
  { id: 'nothing', label: 'Nothing | មិនមានប្រាក់កក់ ($0)' },
  { id: 'under_500', label: 'Under $500 | ក្រោម $500' },
  { id: '500_1000', label: '$500–1,000 | $500–1,000' },
  { id: 'over_1000', label: 'Over $1,000 | លើស $1,000' },
];

/* ==================== VEHICLE INFORMATION SCREEN ==================== */
export const VehicleInfoScreen: React.FC<{
  data: OnboardingFormData;
  onChange: (patch: Partial<OnboardingFormData>) => void;
  onOpenGuidelines: () => void;
  onBack: () => void;
  onSave: () => void;
}> = ({ data, onChange, onOpenGuidelines, onBack, onSave }) => {
  const [picker, setPicker] = useState<
    | 'has_vehicle'
    | 'get_method'
    | 'rent_trial_deposit'
    | 'drive_to_own_deposit'
    | 'bank_debt'
    | 'weekly_budget'
    | 'deposit_budget'
    | 'ownership'
    | 'color'
    | null
  >(null);

  const hasVehicleLabel =
    HAS_VEHICLE_OPTIONS.find((o) => o.id === data.hasVehicle)?.label ?? '';
  const selectedMethodOption = VEHICLE_GET_METHOD_OPTIONS.find(
    (o) => o.id === data.vehicleGetMethod
  );
  const getMethodLabel = selectedMethodOption?.label ?? '';
  const weeklyBudgetLabel =
    WEEKLY_PAYMENT_OPTIONS.find((o) => o.id === data.vehicleWeeklyBudget)?.label ?? '';
  const depositBudgetLabel =
    DEPOSIT_OPTIONS.find((o) => o.id === data.vehicleDepositBudget)?.label ?? '';

  const trialDepositPromptAmount =
    data.vehicleCategory === '2W'
      ? '$50'
      : data.vehicleCategory === '3W'
      ? '$100'
      : data.vehicleCategory === '4W'
      ? '$150'
      : '$50–$150';

  const starterDepositPromptAmount =
    data.vehicleCategory === '2W'
      ? '$100'
      : data.vehicleCategory === '3W'
      ? '$200'
      : data.vehicleCategory === '4W'
      ? '$300'
      : '$100–$300';

  const hasAny = Boolean(
    data.hasVehicle ||
      data.vehicleOwnership ||
      data.vehiclePhotoUploaded ||
      data.vehicleYear.trim() ||
      data.vehicleColor ||
      data.vehicleGetMethod ||
      data.vehicleCategory ||
      data.rentTrialDepositReady ||
      data.driveToOwnDepositReady ||
      data.bankLoanDebtStatus ||
      data.vehicleWeeklyBudget ||
      data.vehicleDepositBudget
  );

  return (
    <div className="relative flex h-full w-full flex-col bg-white overflow-hidden">
      <FormHeader title="Vehicle Information | ព័ត៌មានរបស់យានយន្ត" onBack={onBack} />
      <div className="flex-1 overflow-y-auto px-4 pt-2 pb-6 space-y-4">
        {/* Step 1: Ask whether driver has a vehicle or not */}
        <InlineDropdownBox
          open={picker === 'has_vehicle'}
          onToggle={() => setPicker((p) => (p === 'has_vehicle' ? null : 'has_vehicle'))}
          label={
            <>
              Do you already have a vehicle? | តើអ្នកមានយានយន្តរួចហើយឬនៅ?
              <span className="text-[#EF4444]">*</span>
            </>
          }
          value={hasVehicleLabel}
          placeholder="Select Yes or No"
          options={HAS_VEHICLE_OPTIONS.map((o) => o.label)}
          activeBorder={Boolean(data.hasVehicle)}
          onSelect={(val) => {
            const matched = HAS_VEHICLE_OPTIONS.find((o) => o.label === val);
            onChange({ hasVehicle: matched?.id ?? '' });
            setPicker(matched?.id === 'no' && !data.vehicleGetMethod ? 'get_method' : null);
          }}
        />

        {/* BRANCH A: YES — Existing Vehicle Information Fields */}
        {data.hasVehicle === 'yes' && (
          <div className="space-y-4 pt-1">
            <InlineDropdownBox
              open={picker === 'ownership'}
              onToggle={() => setPicker((p) => (p === 'ownership' ? null : 'ownership'))}
              label={
                <>
                  Vehicle ownership type | សម្រាប់យានយន្តរបស់អ្នកមួយនេះ តើអ្នកទិញដាច់ បង់រំលោះ ឬក៏ជួលវា?
                  <span className="text-[#EF4444]">*</span>
                </>
              }
              value={data.vehicleOwnership}
              placeholder="Select ownership type"
              options={['Owned | ទិញដាច់', 'Installment | បង់រំលោះ', 'Rented | ជួល']}
              activeBorder={Boolean(data.vehicleOwnership)}
              onSelect={(val) => {
                onChange({ vehicleOwnership: val });
                setPicker(null);
              }}
            />

            <p className="text-[13px] font-medium text-[#374151]">
              Vehicle Identity Card | បណ្ណសម្គាល់យានយន្ត{' '}
              <span className="text-[#D97706] font-semibold">(តម្រូវឱ្យមាន)</span>
            </p>

            <div className="flex flex-col items-center gap-2 pt-1">
              <button
                type="button"
                onClick={onOpenGuidelines}
                className={`flex h-[96px] w-[104px] items-center justify-center rounded-xl border transition-colors ${
                  data.vehiclePhotoUploaded
                    ? 'border-[#00B14F] bg-[#ECF8F1] text-[#00A859]'
                    : 'border-[#E5E7EB] bg-[#F9FAFB] text-[#9CA3AF]'
                }`}
              >
                <Camera className="h-9 w-9" />
              </button>
              <button
                type="button"
                onClick={onOpenGuidelines}
                className="text-[13.5px] font-semibold text-[#60A5FA]"
              >
                {data.vehiclePhotoUploaded ? 'Change Photo' : 'Upload Photo'}
              </button>
            </div>

            <div className="rounded-xl border border-[#DCE5DF] px-3.5 py-2.5 focus-within:border-[#4ADE80]">
              <label className="block text-[11.5px] text-[#8B9890]">
                Manufacture Year | ឆ្នាំផលិត<span className="text-[#EF4444]">*</span>
              </label>
              <input
                type="text"
                inputMode="numeric"
                value={data.vehicleYear}
                onChange={(e) => onChange({ vehicleYear: e.target.value })}
                placeholder="e.g. 2023"
                className="mt-0.5 w-full text-[14px] font-medium text-[#111C16] placeholder:text-[#CBD5E1] focus:outline-none"
              />
            </div>

            <InlineDropdownBox
              open={picker === 'color'}
              onToggle={() => setPicker((p) => (p === 'color' ? null : 'color'))}
              label={
                <>
                  Vehicle Color | ពណ៌<span className="text-[#EF4444]">*</span>
                </>
              }
              value={data.vehicleColor}
              placeholder="Select vehicle color"
              options={[
                'White | ស',
                'Black | ខ្មៅ',
                'Silver | ទឹកប្រាក់',
                'Gray | ប្រផេះ',
                'Green | បៃតង',
                'Blue | ខៀវ',
                'Red | ក្រហម',
              ]}
              activeBorder={Boolean(data.vehicleColor)}
              onSelect={(val) => {
                onChange({ vehicleColor: val });
                setPicker(null);
              }}
            />
          </div>
        )}

        {/* BRANCH B: NO — 5 Vehicle Acquisition Paths + EV Category & Model + Path-Specific Fields */}
        {data.hasVehicle === 'no' && (
          <div className="space-y-4 pt-1">
            {/* Q1: How do you want to get it? */}
            <InlineDropdownBox
              open={picker === 'get_method'}
              onToggle={() => setPicker((p) => (p === 'get_method' ? null : 'get_method'))}
              label={
                <>
                  How do you want to get it? | តើអ្នកចង់ទទួលបានយានយន្តដោយរបៀបណា?
                  <span className="text-[#EF4444]">*</span>
                </>
              }
              value={getMethodLabel}
              placeholder="Rent Trial (15 Days) / Drive-to-Own / Bank Auto Loan / Direct Buy / Not Sure"
              options={VEHICLE_GET_METHOD_OPTIONS.map((o) => o.label)}
              activeBorder={Boolean(data.vehicleGetMethod)}
              onSelect={(val) => {
                const matched = VEHICLE_GET_METHOD_OPTIONS.find((o) => o.label === val);
                onChange({ vehicleGetMethod: matched?.id ?? '' });
                setPicker(null);
              }}
            />

            {/* Path Partner Relationship Note */}
            {selectedMethodOption?.partyBadge && (
              <div className="rounded-xl border border-[#CBEBD7] bg-[#F2FBF6] px-3.5 py-2 text-[12px] font-semibold text-[#00873C]">
                {selectedMethodOption.partyBadge}
              </div>
            )}

            {/* Step 2 (Shown for all 5 options): Vehicle Category (2W / 3W / 4W) */}
            {data.vehicleGetMethod && (
              <div className="space-y-2.5">
                <div>
                  <p className="text-[12.5px] font-bold text-[#111C16]">
                    Vehicle Category | ប្រភេទយានយន្ត EV
                    <span className="text-[#EF4444]">*</span>
                  </p>
                  <p className="text-[11px] text-[#6E7C74] mt-0.5">
                    2W (E-Motorbike), 3W (E-Tuk-Tuk), or 4W (EV Car — e.g., Wuling, BYD)
                  </p>
                </div>

                {/* 2W / 3W / 4W Category Selector */}
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      {
                        id: '2W',
                        title: '2W',
                        sub: 'E-Motorbike',
                        icon: <Bike className="h-5 w-5" />,
                      },
                      {
                        id: '3W',
                        title: '3W',
                        sub: 'E-Tuk-Tuk',
                        icon: (
                          <svg width="22" height="20" viewBox="0 0 24 20" fill="none">
                            <path
                              d="M3 13V8C3 5.8 4.8 4 7 4H14L18 9V13H3Z"
                              stroke="currentColor"
                              strokeWidth="1.8"
                              strokeLinejoin="round"
                            />
                            <circle cx="7" cy="15.5" r="2.2" stroke="currentColor" strokeWidth="1.8" />
                            <circle cx="17" cy="15.5" r="2.2" stroke="currentColor" strokeWidth="1.8" />
                          </svg>
                        ),
                      },
                      {
                        id: '4W',
                        title: '4W',
                        sub: 'EV Car',
                        icon: <Car className="h-5 w-5" />,
                      },
                    ] as const
                  ).map((cat) => {
                    const active = data.vehicleCategory === cat.id;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => onChange({ vehicleCategory: cat.id })}
                        className={`flex flex-col items-center justify-center gap-1 rounded-xl border py-3 px-2 transition-all ${
                          active
                            ? 'border-[#00B14F] bg-[#ECF8F1] text-[#00873C]'
                            : 'border-[#DCE5DF] bg-white text-[#4A5D52]'
                        }`}
                      >
                        {cat.icon}
                        <span className="text-[14px] font-extrabold leading-none">{cat.title}</span>
                        <span className="text-[11px] font-medium opacity-85">{cat.sub}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Path 1: Rent Trial (15 Days) -> Security Deposit Readiness */}
            {data.vehicleGetMethod === 'rent_trial_15' && (
              <InlineDropdownBox
                open={picker === 'rent_trial_deposit'}
                onToggle={() =>
                  setPicker((p) => (p === 'rent_trial_deposit' ? null : 'rent_trial_deposit'))
                }
                label={
                  <>
                    Security Deposit Readiness: Can you pay a refundable deposit of{' '}
                    <span className="font-bold text-[#00873C]">{trialDepositPromptAmount}</span>{' '}
                    upon pickup? | តើអ្នកអាចបង់ប្រាក់កក់ដែលអាចដកវិញបាន {trialDepositPromptAmount}{' '}
                    ពេលទទួលយានយន្តបានទេ?
                    <span className="text-[#EF4444]">*</span>
                  </>
                }
                value={data.rentTrialDepositReady}
                placeholder="Yes / Need more info"
                options={RENT_TRIAL_DEPOSIT_OPTIONS}
                activeBorder={Boolean(data.rentTrialDepositReady)}
                onSelect={(val) => {
                  onChange({ rentTrialDepositReady: val });
                  setPicker(null);
                }}
              />
            )}

            {/* Path 2: Drive-to-Own -> Initial Deposit / Upfront Fee */}
            {data.vehicleGetMethod === 'drive_to_own' && (
              <InlineDropdownBox
                open={picker === 'drive_to_own_deposit'}
                onToggle={() =>
                  setPicker((p) =>
                    p === 'drive_to_own_deposit' ? null : 'drive_to_own_deposit'
                  )
                }
                label={
                  <>
                    Initial Deposit / Upfront Fee: Are you ready for a{' '}
                    <span className="font-bold text-[#00873C]">{starterDepositPromptAmount}</span>{' '}
                    starter deposit? | តើអ្នករួចរាល់សម្រាប់ប្រាក់កក់ចាប់ផ្តើម{' '}
                    {starterDepositPromptAmount} ហើយឬនៅ?
                    <span className="text-[#EF4444]">*</span>
                  </>
                }
                value={data.driveToOwnDepositReady}
                placeholder="Yes / No"
                options={DRIVE_TO_OWN_DEPOSIT_OPTIONS}
                activeBorder={Boolean(data.driveToOwnDepositReady)}
                onSelect={(val) => {
                  onChange({ driveToOwnDepositReady: val });
                  setPicker(null);
                }}
              />
            )}

            {/* Path 3: Bank Auto Loan -> Current Debt / CBC Status */}
            {data.vehicleGetMethod === 'bank_auto_loan' && (
              <InlineDropdownBox
                open={picker === 'bank_debt'}
                onToggle={() => setPicker((p) => (p === 'bank_debt' ? null : 'bank_debt'))}
                label={
                  <>
                    Current Debt / CBC Status: Do you currently have any active bank/MFI loans? |
                    តើបច្ចុប្បន្នអ្នកមានកម្ចីធនាគារ ឬមីក្រូហិរញ្ញវត្ថុដែលកំពុងបង់ឬទេ?
                    <span className="text-[#EF4444]">*</span>
                  </>
                }
                value={data.bankLoanDebtStatus}
                placeholder="No active loans / Yes, paying on time / Had late payments"
                options={BANK_DEBT_STATUS_OPTIONS}
                activeBorder={Boolean(data.bankLoanDebtStatus)}
                onSelect={(val) => {
                  onChange({ bankLoanDebtStatus: val });
                  setPicker(null);
                }}
              />
            )}

            {/* Path 5: Not Sure / Help Me Choose -> Weekly Payment & Deposit Helper Questions */}
            {data.vehicleGetMethod === 'not_sure' && (
              <div className="space-y-4">
                <InlineDropdownBox
                  open={picker === 'weekly_budget'}
                  onToggle={() =>
                    setPicker((p) => (p === 'weekly_budget' ? null : 'weekly_budget'))
                  }
                  label={
                    <>
                      How much can you pay per week? | តើអ្នកអាចបង់ប្រចាំសប្តាហ៍បានប៉ុន្មាន?
                      <span className="text-[#EF4444]">*</span>
                    </>
                  }
                  value={weeklyBudgetLabel}
                  placeholder="Under $100 / $100–150 / Over $150"
                  options={WEEKLY_PAYMENT_OPTIONS.map((o) => o.label)}
                  activeBorder={Boolean(data.vehicleWeeklyBudget)}
                  onSelect={(val) => {
                    const matched = WEEKLY_PAYMENT_OPTIONS.find((o) => o.label === val);
                    onChange({ vehicleWeeklyBudget: matched?.id ?? '' });
                    setPicker(!data.vehicleDepositBudget ? 'deposit_budget' : null);
                  }}
                />

                <InlineDropdownBox
                  open={picker === 'deposit_budget'}
                  onToggle={() =>
                    setPicker((p) => (p === 'deposit_budget' ? null : 'deposit_budget'))
                  }
                  label={
                    <>
                      How much deposit can you pay now? | តើអ្នកអាចបង់ប្រាក់កក់ឥឡូវនេះបានប៉ុន្មាន?
                      <span className="text-[#EF4444]">*</span>
                    </>
                  }
                  value={depositBudgetLabel}
                  placeholder="Nothing / Under $500 / $500–1,000 / Over $1,000"
                  options={DEPOSIT_OPTIONS.map((o) => o.label)}
                  activeBorder={Boolean(data.vehicleDepositBudget)}
                  onSelect={(val) => {
                    const matched = DEPOSIT_OPTIONS.find((o) => o.label === val);
                    onChange({ vehicleDepositBudget: matched?.id ?? '' });
                    setPicker(null);
                  }}
                />
              </div>
            )}
          </div>
        )}
      </div>

      <div className="shrink-0 border-t border-[#ECEFEF] bg-white px-4 py-3.5">
        <motion.button
          type="button"
          whileTap={{ scale: 0.98 }}
          onClick={onSave}
          className={`w-full min-h-[50px] rounded-full text-[15px] font-bold shadow-sm transition-colors ${
            hasAny ? 'bg-[#44B669] text-white' : 'bg-[#D1D5DB] text-[#6B7280]'
          }`}
        >
          Save
        </motion.button>
      </div>
    </div>
  );
};

/* ==================== VEHICLE INSURANCE SCREEN (OPTIONAL) ==================== */
export const VehicleInsuranceScreen: React.FC<{
  data: OnboardingFormData;
  onChange: (patch: Partial<OnboardingFormData>) => void;
  onBack: () => void;
  onSave: () => void;
}> = ({ data, onChange, onBack, onSave }) => {
  const [dropdownOpen, setDropdownOpen] = useState(true);
  const hasAny = Boolean(data.hasInsurance);

  return (
    <div className="flex h-full w-full flex-col bg-white overflow-hidden">
      <FormHeader title="Vehicle Insurance | ការធានារ៉ាប់រងលើយានយន្ត" onBack={onBack} />
      <div className="flex-1 overflow-y-auto px-4 pt-3 pb-6">
        <InlineDropdownBox
          open={dropdownOpen}
          onToggle={() => setDropdownOpen((v) => !v)}
          label={
            <>
              Do you have Vehicle Insurance? | តើអ្នកមានការធានារ៉ាប់រងលើយានយន្តទេ?{' '}
              <span className="text-[#D97706] font-semibold">(ជាជម្រើស)</span>
            </>
          }
          value={data.hasInsurance}
          placeholder="តើអ្នកមានការធានារ៉ាប់រងលើយានយន្តទេ?"
          options={['Yes | មាន', 'No | មិនមាន']}
          activeBorder
          onSelect={(val) => {
            onChange({ hasInsurance: val });
            setDropdownOpen(false);
          }}
        />
      </div>

      <div className="shrink-0 border-t border-[#ECEFEF] bg-white px-4 py-3.5">
        <motion.button
          type="button"
          whileTap={{ scale: 0.98 }}
          onClick={onSave}
          className={`w-full min-h-[50px] rounded-full text-[15px] font-bold shadow-sm transition-colors ${
            hasAny ? 'bg-[#44B669] text-white' : 'bg-[#F59E0B] text-white'
          }`}
        >
          Save
        </motion.button>
      </div>
    </div>
  );
};

/* ==================== APPLICATION HANG ON / REVIEW SCREEN ==================== */
export const ApplicationHangOnScreen: React.FC<{
  driverName: string;
  onLogOut: () => void;
  onEnterDashboard: () => void;
}> = ({ driverName, onLogOut, onEnterDashboard }) => (
  <div className="flex h-full w-full flex-col justify-between bg-white overflow-y-auto">
    <div>
      {/* Mint Header Banner with Agent Illustration */}
      <div className="relative h-[220px] w-full bg-gradient-to-b from-[#ECFDF5] to-[#DCFCE7] px-5 pt-5 overflow-hidden">
        <img
          src="/assets/aistudio/image_c58e3bd5.png"
          alt="Grab"
          className="h-[24px] w-auto object-contain"
        />

        {/* Stylized Phone Backdrop + Support Agent Illustration */}
        <svg
          width="270"
          height="175"
          viewBox="0 0 270 175"
          fill="none"
          aria-hidden="true"
          className="mx-auto mt-1"
        >
          {/* Phone UI Card Behind Agent */}
          <rect x="115" y="6" width="124" height="169" rx="14" fill="#FFFFFF" />
          <rect x="125" y="20" width="104" height="24" rx="4" fill="#10B981" />
          <rect x="132" y="28" width="44" height="5" rx="2.5" fill="#A7F3D0" />
          <rect x="125" y="52" width="104" height="14" rx="3" fill="#F1F5F9" />
          <rect x="125" y="74" width="104" height="86" rx="6" fill="#D1FAE5" />

          {/* Agent Hair & Head */}
          <path
            d="M72 68C72 47 88 33 108 33C128 33 142 48 142 70L148 88C148 93 142 97 136 97H78C72 97 67 92 67 86L72 68Z"
            fill="#5C4033"
          />
          <ellipse cx="107" cy="68" rx="22" ry="26" fill="#F3C6A5" />
          {/* Headset */}
          <path d="M84 65C84 49 94 37 107 37C120 37 130 49 130 65" stroke="#1F2937" strokeWidth="3.5" />
          <rect x="80" y="60" width="7" height="14" rx="3.5" fill="#1F2937" />
          <rect x="127" y="60" width="7" height="14" rx="3.5" fill="#1F2937" />
          <path d="M128 73C124 81 116 84 109 84" stroke="#1F2937" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="108" cy="84" r="3" fill="#1F2937" />
          {/* Neck & Blazer */}
          <rect x="99" y="90" width="16" height="18" fill="#EBB896" />
          <path
            d="M52 175L64 114C66 105 74 100 84 100H130C140 100 148 105 150 114L162 175H52Z"
            fill="#FDE047"
          />
          <path d="M97 100H117L112 150H102L97 100Z" fill="#FFFFFF" />
          <path d="M86 154C96 146 118 146 128 158L116 175H84L86 154Z" fill="#F3C6A5" />
        </svg>
      </div>

      {/* Main Message */}
      <div className="px-5 pt-6 space-y-5">
        <h2 className="text-[22px] font-medium text-[#374151]">
          Hi, {driverName || 'Vin Sopich'}
        </h2>
        <p className="text-[20px] font-medium text-[#374151]">Hang On...</p>
        <p className="text-[13px] leading-relaxed text-[#9CA3AF]">
          Looks like this driver has already registered with Grab.
        </p>

        <div className="space-y-2 text-[13px] text-[#9CA3AF]">
          <p>Reach out to your local GDC to verify the following driver information:</p>
          <ul className="list-disc pl-6 space-y-1">
            <li>Mobile number</li>
            <li>Email address</li>
            <li>Identification number</li>
          </ul>
        </div>
      </div>
    </div>

    <div className="px-5 pb-6 pt-5 space-y-2.5">
      <motion.button
        type="button"
        whileTap={{ scale: 0.98 }}
        onClick={onLogOut}
        className="w-full min-h-[50px] rounded-full bg-[#00B14F] text-[15px] font-bold text-white shadow-[0_4px_14px_rgba(0,177,79,0.28)]"
      >
        Log Out | ចាកចេញ
      </motion.button>
      <button
        type="button"
        onClick={onEnterDashboard}
        className="w-full py-2 text-center text-[12.5px] font-semibold text-[#00873C]"
      >
        Continue to Driver Dashboard →
      </button>
    </div>
  </div>
);
