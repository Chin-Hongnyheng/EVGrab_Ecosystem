import React, { useState } from 'react';
import type { User } from 'firebase/auth';
import {
  ArrowRight,
  Calendar,
  Camera,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  HelpCircle,
  Loader2,
  Phone,
  Smartphone,
  User as UserIcon,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { Language, ServiceClass } from '../types';
import type { ServiceAvailabilityState } from './ServiceTypesView';
import { SupportCentreView } from './ShortcutsSubViews';
import {
  ApplicationHangOnScreen,
  BankInfoScreen,
  ConsentsScreen,
  DeclarationsScreen,
  DocumentGuidelinesScreen,
  DrivingLicenseScreen,
  EmergencyContactScreen,
  INITIAL_FORM_DATA,
  NricDetailsScreen,
  VehicleInfoScreen,
  VehicleInsuranceScreen,
  computeChecklistStatus,
  type DocChecklistKey,
  type GuidelineKind,
  type OnboardingFormData,
} from './OnboardingDocumentForms';

export interface DriverRegistrationResult {
  displayName: string;
  city: string;
  phone: string;
  referralCode: string;
  serviceClass: ServiceClass;
  serviceAvailability: ServiceAvailabilityState;
}

interface DriverOnboardingViewProps {
  language: Language;
  user: User | null;
  onToggleLanguage: () => void;
  onGoogleSignIn: () => Promise<User | null>;
  onSignOut: () => Promise<void>;
  onCompleteOnboarding: (data: DriverRegistrationResult) => void;
  onQuickLoginExisting: () => void;
}

type OnboardingStep =
  | 'welcome'
  | 'register'
  | 'service_option'
  | 'signup_success'
  | 'otp_verify'
  | 'submit_documents'
  | 'personal_info'
  | 'take_selfie'
  | 'upload_profile_photo'
  | 'document_guidelines'
  | 'nric_details'
  | 'driving_license'
  | 'bank_info'
  | 'emergency_contact'
  | 'declarations'
  | 'consents'
  | 'vehicle_info'
  | 'vehicle_insurance'
  | 'hang_on';
type AuthTab = 'signup' | 'login';

interface CambodiaCity {
  id: string;
  nameKm: string;
  nameEn: string;
}

const CAMBODIA_CITIES: CambodiaCity[] = [
  { id: 'pnh', nameKm: 'ភ្នំពេញ', nameEn: 'Phnom Penh' },
  { id: 'rep', nameKm: 'សៀមរាប', nameEn: 'Siem Reap' },
  { id: 'kos', nameKm: 'ព្រះសីហនុ', nameEn: 'Preah Sihanouk' },
  { id: 'bbm', nameKm: 'បាត់ដំបង', nameEn: 'Battambang' },
  { id: 'kpt', nameKm: 'កំពត', nameEn: 'Kampot' },
  { id: 'poy', nameKm: 'ប៉ោយប៉ែត', nameEn: 'Poipet' },
  { id: 'kpc', nameKm: 'កំពង់ចាម', nameEn: 'Kampong Cham' },
];

interface ServiceOptionItem {
  id: string;
  titleKm: string;
  titleEn: string;
  subtitleKm: string;
  subtitleEn: string;
  serviceClass: ServiceClass;
  availabilityPatch: Partial<ServiceAvailabilityState>;
}

const CAMBODIA_SERVICE_OPTIONS: ServiceOptionItem[] = [
  {
    id: 'justgrab',
    titleKm: 'JustGrab · រថយន្ត ៤ កៅអី',
    titleEn: 'JustGrab · Standard 4-Seater',
    subtitleKm: 'រួមបញ្ចូល GrabCar និងតាក់ស៊ីក្នុងភ្នំពេញ និងសៀមរាប',
    subtitleEn: 'Combines GrabCar & metered rides in Phnom Penh & Siem Reap',
    serviceClass: 'GrabCar',
    availabilityPatch: { justGrab: true, grabCar: true },
  },
  {
    id: 'grabcar',
    titleKm: 'GrabCar · រថយន្តឯកជន',
    titleEn: 'GrabCar · Private Car',
    subtitleKm: 'សេវាដឹកអ្នកដំណើរដោយរថយន្តត្រជាក់ (Prius, Camry, Vios)',
    subtitleEn: 'Air-conditioned sedan passenger rides across Cambodia',
    serviceClass: 'GrabCar',
    availabilityPatch: { grabCar: true, justGrab: true },
  },
  {
    id: 'grabev',
    titleKm: 'GrabEV · រថយន្តអគ្គិសនី EV',
    titleEn: 'GrabEV · Electric Vehicle',
    subtitleKm: 'សេវាដឹកអ្នកដំណើរដោយរថយន្តអគ្គិសនីសុទ្ធ សន្សំសំចៃថ្លៃប្រេង',
    subtitleEn: '100% electric vehicle rides · Low operating cost & eco-friendly',
    serviceClass: 'GrabCar',
    availabilityPatch: { grabEv: true, grabCar: true, justGrab: true },
  },
  {
    id: 'grabsuv',
    titleKm: 'GrabCar Plus / SUV · រថយន្ត ៦ កៅអី',
    titleEn: 'GrabCar Plus / SUV · 6-Seater',
    subtitleKm: 'សមស្របសម្រាប់អាកាសយានដ្ឋាន និងក្រុមគ្រួសារ',
    subtitleEn: 'Larger SUV/MPV rides for airport & family trips',
    serviceClass: 'GrabCar',
    availabilityPatch: { grabSuv: true, grabCar: true, justGrab: true },
  },
  {
    id: 'grabtuktuk',
    titleKm: 'GrabTukTuk · កង់បី Bajaj',
    titleEn: 'GrabTukTuk · Bajaj 3-Wheeler',
    subtitleKm: 'តុកតុកកង់បីទំនើប សន្សំសំចៃ និងពេញនិយមបំផុត',
    subtitleEn: 'Modern enclosed Bajaj three-wheeler city rides',
    serviceClass: 'GrabTukTuk',
    availabilityPatch: { grabTukTuk: true, justGrab: false, grabCar: false, grabSuv: false },
  },
  {
    id: 'grabremorque',
    titleKm: 'GrabRemorque · រ៉ឺម៉កខ្មែរ',
    titleEn: 'GrabRemorque · Khmer TukTuk',
    subtitleKm: 'រ៉ឺម៉កកង់បីប្រពៃណីកម្ពុជា សម្រាប់ដឹកភ្ញៀវទេសចរ និងក្នុងក្រុង',
    subtitleEn: 'Traditional Cambodian trailer for city & tourist rides',
    serviceClass: 'GrabTukTuk',
    availabilityPatch: { grabRemorque: true, grabTukTuk: true, justGrab: false, grabCar: false, grabSuv: false },
  },
  {
    id: 'grabdelivery',
    titleKm: 'GrabFood & GrabExpress · ដឹកជញ្ជូន',
    titleEn: 'GrabFood & GrabExpress · Delivery',
    subtitleKm: 'ដឹកជញ្ជូនម្ហូបអាហារ និងបញ្ញើរហ័សដោយម៉ូតូ',
    subtitleEn: 'Food & parcel delivery across Phnom Penh and provinces',
    serviceClass: 'GrabFood',
    availabilityPatch: { grabFood: true, grabExpress: true, justGrab: false, grabCar: false, grabSuv: false },
  },
];

const GoogleGIcon: React.FC = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
    <path
      fill="#4285F4"
      d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
    />
    <path
      fill="#34A853"
      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z"
    />
    <path
      fill="#FBBC05"
      d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z"
    />
    <path
      fill="#EA4335"
      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z"
    />
  </svg>
);

const AppleLogoIcon: React.FC = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.08zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z" />
  </svg>
);

const GrabWordmark: React.FC = () => (
  <img
    src="/assets/aistudio/image_c58e3bd5.png"
    alt="Grab"
    className="h-[26px] w-auto object-contain select-none"
  />
);

const GrabVehicleIllustration: React.FC = () => (
  <svg width="132" height="92" viewBox="0 0 140 96" fill="none" aria-hidden="true" className="shrink-0">
    {/* Soft sky & city backdrop */}
    <rect x="34" y="14" width="18" height="44" rx="2" fill="#E8F6EE" />
    <rect x="56" y="6" width="22" height="52" rx="2" fill="#DCF2E4" />
    <rect x="82" y="20" width="26" height="38" rx="2" fill="#E8F6EE" />
    <circle cx="116" cy="24" r="10" fill="#E8F6EE" />
    {/* Motorbike Driver */}
    <circle cx="24" cy="54" r="7" fill="#1F2937" />
    <circle cx="48" cy="54" r="7" fill="#1F2937" />
    <path d="M22 46L34 38H44L49 52H24L22 46Z" fill="#00873C" />
    <circle cx="33" cy="23" r="5" fill="#FBBF24" />
    <path d="M28 22C28 19 31 17 34 17C37 17 39 19 39 22H28Z" fill="#00B14F" />
    <path d="M29 29H38L41 41H29L29 29Z" fill="#00B14F" />
    {/* Green GrabCar Sedan */}
    <path d="M40 60C42 46 53 38 72 38H108C122 38 134 45 136 58V69H40V60Z" fill="#00B14F" />
    <path d="M56 42H98C106 42 114 46 118 52H50C52 46 54 42 56 42Z" fill="#D1FAE5" />
    <rect x="80" y="42" width="4" height="10" fill="#00873C" />
    <circle cx="62" cy="70" r="10" fill="#1F2937" />
    <circle cx="62" cy="70" r="4.5" fill="#E5E7EB" />
    <circle cx="116" cy="70" r="10" fill="#1F2937" />
    <circle cx="116" cy="70" r="4.5" fill="#E5E7EB" />
  </svg>
);

const DocumentChecklistIllustration: React.FC = () => (
  <svg width="64" height="56" viewBox="0 0 64 56" fill="none" aria-hidden="true" className="shrink-0">
    <rect x="16" y="4" width="38" height="46" rx="4" fill="#E0F2FE" />
    <rect x="20" y="10" width="12" height="10" rx="2" fill="#22C55E" />
    <path d="M23 15L25.2 17.2L29.2 13" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    <rect x="35" y="12" width="14" height="2.5" rx="1.25" fill="#93C5FD" />
    <rect x="35" y="17" width="10" height="2.5" rx="1.25" fill="#BFDBFE" />
    <rect x="20" y="25" width="28" height="2.5" rx="1.25" fill="#93C5FD" />
    <rect x="20" y="31" width="24" height="2.5" rx="1.25" fill="#BFDBFE" />
    <path d="M46 42L58 34L62 46L44 50L46 42Z" fill="#FBBF24" />
    <path d="M28 38L49 27L51 30L30 41L28 38Z" fill="#1F2937" />
  </svg>
);

export const DriverOnboardingView: React.FC<DriverOnboardingViewProps> = ({
  language,
  user,
  onToggleLanguage,
  onGoogleSignIn,
  onSignOut,
  onCompleteOnboarding,
  onQuickLoginExisting,
}) => {
  const [step, setStep] = useState<OnboardingStep>('welcome');
  const [authTab, setAuthTab] = useState<AuthTab>('signup');

  // Step 2: Registration fields
  const [selectedCity, setSelectedCity] = useState<CambodiaCity | null>(CAMBODIA_CITIES[0]);
  const [firstName, setFirstName] = useState<string>(() => {
    if (user?.displayName) return user.displayName.split(' ')[0] || '';
    return '';
  });
  const [lastName, setLastName] = useState<string>(() => {
    if (user?.displayName) return user.displayName.split(' ').slice(1).join(' ') || '';
    return '';
  });
  const [phone, setPhone] = useState('');
  const [referralCode, setReferralCode] = useState('');
  const [linkedProvider, setLinkedProvider] = useState<'google' | 'apple' | null>(
    user ? 'google' : null
  );
  const [authBusy, setAuthBusy] = useState(false);

  // Step 3 & 4: Service option + Confirmation dialog
  const [selectedServiceOption, setSelectedServiceOption] = useState<ServiceOptionItem | null>(null);
  const [showCitySheet, setShowCitySheet] = useState(false);
  const [showServiceSheet, setShowServiceSheet] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [showAccountMenu, setShowAccountMenu] = useState(false);
  const [showHelpOverlay, setShowHelpOverlay] = useState(false);
  const [otpDigits, setOtpDigits] = useState<string>('');
  const [formData, setFormData] = useState<OnboardingFormData>(INITIAL_FORM_DATA);
  const [savedKeys, setSavedKeys] = useState<Set<DocChecklistKey>>(() => new Set());
  const [guidelineKind, setGuidelineKind] = useState<GuidelineKind>('selfie');
  const [guidelineReturnStep, setGuidelineReturnStep] = useState<OnboardingStep>('personal_info');
  const [personalPicker, setPersonalPicker] = useState<'disability' | 'gender' | 'other_job' | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const [loginPhone, setLoginPhone] = useState('');

  const updateFormData = (patch: Partial<OnboardingFormData>) => {
    setFormData((prev) => ({ ...prev, ...patch }));
  };

  const markSavedIfFilled = (key: DocChecklistKey, nextData: OnboardingFormData = formData) => {
    const status = computeChecklistStatus(key, nextData, new Set());
    if (status === 'done') {
      setSavedKeys((prev) => {
        const next = new Set(prev);
        next.add(key);
        return next;
      });
    }
    setStep('submit_documents');
  };

  const showToast = (msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => {
      setToastMsg((prev) => (prev === msg ? null : prev));
    }, 2400);
  };

  const handleGoogleConnect = async (advanceToRegister: boolean) => {
    setAuthBusy(true);
    try {
      const signedUser = await onGoogleSignIn();
      if (signedUser) {
        const parts = (signedUser.displayName || '').trim().split(/\s+/);
        if (!firstName && parts[0]) setFirstName(parts[0]);
        if (!lastName && parts.length > 1) setLastName(parts.slice(1).join(' '));
      }
      setLinkedProvider('google');
    } catch {
      // Allow smooth continuation in preview if popup closed
      setLinkedProvider('google');
    } finally {
      setAuthBusy(false);
      if (advanceToRegister) {
        setAuthTab('signup');
        setStep('register');
      }
    }
  };

  const handleAppleConnect = (advanceToRegister: boolean) => {
    setLinkedProvider('apple');
    if (advanceToRegister) {
      setAuthTab('signup');
      setStep('register');
    } else {
      showToast(language === 'km' ? 'បានភ្ជាប់គណនី Apple' : 'Apple account linked');
    }
  };

  const handleConfirmFinish = () => {
    const chosen = selectedServiceOption ?? CAMBODIA_SERVICE_OPTIONS[0];
    const fullName = [firstName.trim(), lastName.trim()].filter(Boolean).join(' ') || 'San Vannak';
    const baseAvailability: ServiceAvailabilityState = {
      justGrab: false,
      grabCar: false,
      grabEv: false,
      grabSuv: false,
      grabTukTuk: false,
      grabRemorque: false,
      grabExpress: false,
      grabFood: false,
      ...chosen.availabilityPatch,
    };

    onCompleteOnboarding({
      displayName: fullName,
      city: selectedCity
        ? language === 'km'
          ? selectedCity.nameKm
          : selectedCity.nameEn
        : 'Phnom Penh',
      phone: phone.trim() ? `+855 ${phone.trim()}` : '+855 12 345 678',
      referralCode: referralCode.trim(),
      serviceClass: chosen.serviceClass,
      serviceAvailability: baseAvailability,
    });
  };

  return (
    <div className="relative flex h-full w-full flex-col bg-white overflow-hidden">
      <AnimatePresence mode="wait">
        {/* ================= SCREEN 1: WELCOME / LOGIN LANDING ================= */}
        {step === 'welcome' && (
          <motion.div
            key="onboard_welcome"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, x: -24 }}
            transition={{ duration: 0.22 }}
            className="relative flex h-full w-full flex-col justify-between bg-[#08130D] text-white overflow-hidden"
          >
            {/* Starting Page Full-Bleed Grab Fleet Background */}
            <img
              src="/assets/aistudio/image_61d15066.png"
              alt=""
              className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center"
            />

            {/* Dark readability gradient */}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/45 via-black/45 to-black/88" />

            {/* Top Help Pill */}
            <div className="relative z-10 flex items-center justify-between px-4 pt-4">
              <button
                type="button"
                onClick={onToggleLanguage}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full bg-black/45 px-3 py-1 text-[12px] font-bold text-white/90 border border-white/20 backdrop-blur-sm"
              >
                <span>🇰🇭</span>
                <span>{language === 'km' ? 'ខ្មែរ' : 'EN'}</span>
              </button>

              <motion.button
                type="button"
                whileTap={{ scale: 0.94 }}
                onClick={() => setShowHelpOverlay(true)}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-black/45 px-4 py-1.5 text-[13px] font-bold text-white border border-white/30 backdrop-blur-sm"
              >
                <HelpCircle className="h-3.5 w-3.5" />
                <span>{language === 'km' ? 'ត្រូវការជំនួយឬ?' : 'Need help?'}</span>
              </motion.button>
            </div>

            {/* Hero Headline + Auth Actions */}
            <div className="relative z-10 px-5 pb-6 space-y-6">
              <div className="space-y-1.5">
                <p className="text-[20px] font-extrabold tracking-tight text-white/95">
                  {language === 'km' ? 'ដៃគូបើកបរ Grab' : 'Grab Driver Partner'}
                </p>
                <h1 className="text-[32px] font-black leading-[1.2] tracking-tight">
                  {language === 'km' ? (
                    <>
                      ដ្រាយ និង <span className="text-[#22C55E]">រក ចំណូល</span>
                      <br />
                      ជាមួយ Grab។
                    </>
                  ) : (
                    <>
                      Drive and <span className="text-[#22C55E]">earn</span>
                      <br />
                      with Grab.
                    </>
                  )}
                </h1>
              </div>

              {/* Divider */}
              <div className="flex items-center gap-3">
                <div className="h-px flex-1 bg-white/30" />
                <span className="text-[12px] font-semibold text-white/90">
                  {language === 'km' ? 'ចុះឈ្មោះ ឬចូលតាមរយៈ' : 'Sign up or log in with'}
                </span>
                <div className="h-px flex-1 bg-white/30" />
              </div>

              {/* Google & Apple Pill Buttons */}
              <div className="space-y-3">
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.97 }}
                  disabled={authBusy}
                  onClick={() => void handleGoogleConnect(true)}
                  className="flex w-full min-h-[52px] items-center justify-center gap-3 rounded-full bg-white px-5 py-3 text-[15.5px] font-bold text-[#111C16] shadow-lg"
                >
                  {authBusy ? (
                    <Loader2 className="h-5 w-5 animate-spin text-[#00B14F]" />
                  ) : (
                    <GoogleGIcon />
                  )}
                  <span>
                    {language === 'km' ? 'ចូលជាមួយ Google' : 'Continue with Google'}
                  </span>
                </motion.button>

                <motion.button
                  type="button"
                  whileTap={{ scale: 0.97 }}
                  onClick={() => handleAppleConnect(true)}
                  className="flex w-full min-h-[52px] items-center justify-center gap-2.5 rounded-full bg-white px-5 py-3 text-[15.5px] font-bold text-[#111C16] shadow-lg"
                >
                  <AppleLogoIcon />
                  <span>Sign in with Apple</span>
                </motion.button>
              </div>

              {/* Quick Existing Driver Switch */}
              <div className="text-center">
                <button
                  type="button"
                  onClick={() => {
                    setAuthTab('login');
                    setStep('register');
                  }}
                  className="text-[12.5px] font-semibold text-[#86EFAC] underline underline-offset-4"
                >
                  {language === 'km'
                    ? 'មានគណនីអ្នកបើកបររួចហើយ? ចូលទីនេះ'
                    : 'Already a driver partner? Log in'}
                </button>
              </div>

              {/* Bottom Passenger App Promo Row */}
              <button
                type="button"
                onClick={() =>
                  showToast(
                    language === 'km'
                      ? 'កម្មវិធី Grab សម្រាប់អ្នកដំណើរមានលើ App Store និង Play Store'
                      : 'Grab Passenger app is available on App Store & Play Store'
                  )
                }
                className="flex w-full items-center justify-between gap-3 pt-2 border-t border-white/15 text-left"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white p-1.5 shadow-sm">
                    <img
                      src="/assets/aistudio/image_c58e3bd5.png"
                      alt="Grab"
                      className="h-auto w-full object-contain"
                    />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[13px] font-bold text-white truncate">
                      {language === 'km' ? 'ចង់កក់ការធ្វើដំណើរ?' : 'Want to book a ride?'}
                    </p>
                    <p className="text-[11.5px] text-white/75 truncate">
                      {language === 'km'
                        ? 'ទាញយកកម្មវិធីអ្នកដំណើរ'
                        : 'Download the passenger app'}
                    </p>
                  </div>
                </div>
                <ArrowRight className="h-5 w-5 shrink-0 text-white/85" />
              </button>
            </div>
          </motion.div>
        )}

        {/* ================= SCREEN 2: SIGN UP / LOGIN FORM ================= */}
        {step === 'register' && (
          <motion.div
            key="onboard_register"
            initial={{ opacity: 0, x: 28 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -28 }}
            transition={{ type: 'spring', stiffness: 380, damping: 34 }}
            className="flex h-full w-full flex-col bg-white overflow-hidden"
          >
            {/* Top Header */}
            <div className="flex items-center justify-between px-4 pt-3 pb-2 shrink-0">
              <button
                type="button"
                onClick={() => setStep('welcome')}
                aria-label="Grab Welcome"
                className="flex items-center"
              >
                <GrabWordmark />
              </button>

              <div className="flex items-center gap-2">
                <span className="inline-flex h-8 items-center gap-1 rounded-full border border-[#DCE5DF] bg-white px-2.5 text-xs font-semibold text-[#111C16]">
                  <span>🇰🇭</span>
                  <ChevronDown className="h-3 w-3 text-[#6E7C74]" />
                </span>
                <button
                  type="button"
                  onClick={onToggleLanguage}
                  className="inline-flex h-8 items-center gap-1 rounded-full border border-[#DCE5DF] bg-white px-3 text-xs font-bold text-[#111C16]"
                >
                  <span>{language === 'km' ? 'ខ្មែរ' : 'EN'}</span>
                  <ChevronDown className="h-3 w-3 text-[#6E7C74]" />
                </button>
              </div>
            </div>

            {/* Sign Up | Login Tab Bar */}
            <div className="grid grid-cols-2 border-b border-[#ECEFEF] shrink-0">
              <button
                type="button"
                onClick={() => setAuthTab('signup')}
                className={`py-3 text-[13.5px] font-bold border-b-2 transition-colors ${
                  authTab === 'signup'
                    ? 'border-[#00B14F] text-[#00873C]'
                    : 'border-transparent text-[#9CA3AF]'
                }`}
              >
                Sign Up | ចុះឈ្មោះ
              </button>
              <button
                type="button"
                onClick={() => setAuthTab('login')}
                className={`py-3 text-[13.5px] font-bold border-b-2 transition-colors ${
                  authTab === 'login'
                    ? 'border-[#00B14F] text-[#00873C]'
                    : 'border-transparent text-[#9CA3AF]'
                }`}
              >
                Login | ចូល
              </button>
            </div>

            {authTab === 'signup' ? (
              <>
                <div className="flex-1 overflow-y-auto px-4 py-4 space-y-5">
                  <div className="space-y-1">
                    <h2 className="text-[20px] font-extrabold text-[#111C16]">
                      {language === 'km'
                        ? 'បើកបរ ឬដឹកជញ្ជូនជាមួយ Grab'
                        : 'Drive or deliver with Grab'}
                    </h2>
                    <p className="text-[12.5px] text-[#6E7C74] leading-relaxed">
                      Follow the steps below to create an account. | សូមអនុវត្តតាមជំហានខាងក្រោមដើម្បីបង្កើតគណនីមួយ។
                    </p>
                  </div>

                  {/* Step 1: Personal Details */}
                  <div className="space-y-3">
                    <div className="flex items-start gap-2">
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#6B7280] text-[11px] font-bold text-white">
                        1
                      </span>
                      <p className="text-[13px] font-semibold text-[#374151] leading-snug">
                        Tell us your personal details | ប្រាប់យើងពីព័ត៌មានលម្អិតផ្ទាល់ខ្លួនរបស់អ្នក
                      </p>
                    </div>

                    {/* City Inline Dropdown Box */}
                    <div
                      className={`rounded-xl border bg-white overflow-hidden transition-colors ${
                        showCitySheet ? 'border-[#4ADE80]' : 'border-[#D5DDD8]'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setShowCitySheet((v) => !v)}
                        className="flex w-full min-h-[48px] items-center justify-between px-3.5 py-2.5 text-left"
                      >
                        <span
                          className={`text-[13.5px] ${
                            selectedCity ? 'font-semibold text-[#111C16]' : 'text-[#8B9890]'
                          }`}
                        >
                          {selectedCity
                            ? `${selectedCity.nameEn} | ${selectedCity.nameKm}`
                            : 'City | ទីក្រុង*'}
                        </span>
                        <ChevronDown
                          className={`h-4 w-4 shrink-0 text-[#6E7C74] transition-transform ${
                            showCitySheet ? 'rotate-180' : ''
                          }`}
                        />
                      </button>

                      {showCitySheet && (
                        <div className="border-t border-[#ECEFEF] divide-y divide-[#F0F2F1] max-h-[210px] overflow-y-auto bg-[#FAFCFB]">
                          {CAMBODIA_CITIES.map((city) => {
                            const active = selectedCity?.id === city.id;
                            return (
                              <button
                                key={city.id}
                                type="button"
                                onClick={() => {
                                  setSelectedCity(city);
                                  setShowCitySheet(false);
                                }}
                                className={`flex w-full items-center justify-between px-3.5 py-3 text-left transition-colors ${
                                  active
                                    ? 'bg-[#E6F7EE] text-[#111C16]'
                                    : 'text-[#374151] active:bg-[#F1F5F2]'
                                }`}
                              >
                                <span className="text-[13.5px] font-semibold">
                                  {city.nameEn} · {city.nameKm}
                                </span>
                                {active && <Check className="h-4 w-4 shrink-0 text-[#00B14F]" />}
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    {/* First & Last Name */}
                    <div className="grid grid-cols-2 gap-2.5">
                      <input
                        type="text"
                        value={firstName}
                        onChange={(e) => setFirstName(e.target.value)}
                        placeholder="First name | នាម*"
                        className="min-h-[48px] w-full rounded-xl border border-[#D5DDD8] px-3.5 text-[13.5px] font-medium text-[#111C16] placeholder:text-[#8B9890] focus:border-[#00B14F] focus:outline-none"
                      />
                      <input
                        type="text"
                        value={lastName}
                        onChange={(e) => setLastName(e.target.value)}
                        placeholder="Last name | នាមត្រកូល"
                        className="min-h-[48px] w-full rounded-xl border border-[#D5DDD8] px-3.5 text-[13.5px] font-medium text-[#111C16] placeholder:text-[#8B9890] focus:border-[#00B14F] focus:outline-none"
                      />
                    </div>

                    {/* +855 Mobile Number */}
                    <div className="flex items-stretch rounded-xl border border-[#D5DDD8] overflow-hidden focus-within:border-[#00B14F]">
                      <span className="flex items-center px-3.5 bg-[#F8FAF9] border-r border-[#E5ECE8] font-mono text-[13.5px] font-bold text-[#4A5D52]">
                        +855
                      </span>
                      <input
                        type="tel"
                        inputMode="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="Mobile number | លេខទូរស័ព្ទចល័ត*"
                        className="min-h-[48px] flex-1 px-3.5 text-[13.5px] font-medium text-[#111C16] placeholder:text-[#8B9890] focus:outline-none"
                      />
                    </div>

                    {/* Referral Code */}
                    <input
                      type="text"
                      value={referralCode}
                      onChange={(e) => setReferralCode(e.target.value)}
                      placeholder="Referral code | លេខកូដបង្អែក"
                      className="min-h-[48px] w-full rounded-xl border border-[#D5DDD8] px-3.5 text-[13.5px] font-medium text-[#111C16] placeholder:text-[#8B9890] focus:border-[#00B14F] focus:outline-none"
                    />
                  </div>

                  {/* Step 2: Link Social Account */}
                  <div className="space-y-3 pt-1">
                    <div className="flex items-start gap-2">
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#6B7280] text-[11px] font-bold text-white">
                        2
                      </span>
                      <p className="text-[13px] font-semibold text-[#374151] leading-snug">
                        Link one of your social accounts | ភ្ជាប់គណនីបណ្តាញសង្គមមួយរបស់អ្នក
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => void handleGoogleConnect(false)}
                      className={`flex w-full min-h-[50px] items-center justify-center gap-2.5 rounded-full border px-4 py-2.5 text-[13.5px] font-bold transition-colors ${
                        linkedProvider === 'google'
                          ? 'border-[#00B14F] bg-[#ECF8F1] text-[#00873C]'
                          : 'border-[#DCE5DF] bg-white text-[#111C16]'
                      }`}
                    >
                      <GoogleGIcon />
                      <span>
                        {linkedProvider === 'google'
                          ? language === 'km'
                            ? 'បានភ្ជាប់ជាមួយ Google'
                            : 'Connected with Google'
                          : 'Connect with Google | ភ្ជាប់ជាមួយ Google'}
                      </span>
                      {linkedProvider === 'google' && <Check className="h-4 w-4 shrink-0" />}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleAppleConnect(false)}
                      className={`flex w-full min-h-[50px] items-center justify-center gap-2.5 rounded-full border px-4 py-2.5 text-[13.5px] font-bold transition-colors ${
                        linkedProvider === 'apple'
                          ? 'border-[#111C16] bg-[#F3F4F6] text-[#111C16]'
                          : 'border-[#DCE5DF] bg-white text-[#111C16]'
                      }`}
                    >
                      <AppleLogoIcon />
                      <span>
                        {linkedProvider === 'apple'
                          ? language === 'km'
                            ? 'បានភ្ជាប់ជាមួយ Apple'
                            : 'Connected with Apple'
                          : 'Connect with Apple | ភ្ជាប់ជាមួយ Apple'}
                      </span>
                      {linkedProvider === 'apple' && <Check className="h-4 w-4 shrink-0" />}
                    </button>
                  </div>
                </div>

                {/* Sticky Bottom Sign Up CTA */}
                <div className="shrink-0 border-t border-[#ECEFEF] bg-white px-4 py-3.5">
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setStep('service_option')}
                    className="w-full min-h-[50px] rounded-full bg-[#00B14F] text-[15px] font-extrabold text-white shadow-[0_4px_14px_rgba(0,177,79,0.28)] transition-colors"
                  >
                    Sign Up | ចុះឈ្មោះ
                  </motion.button>
                </div>
              </>
            ) : (
              /* Login | ចូល Tab for Returning Drivers */
              <div className="flex-1 flex flex-col justify-between p-5">
                <div className="space-y-5">
                  <div className="space-y-1">
                    <h2 className="text-[20px] font-extrabold text-[#111C16]">
                      {language === 'km' ? 'ចូលគណនីដៃគូបើកបរ Grab' : 'Log in to Grab Driver'}
                    </h2>
                    <p className="text-[12.5px] text-[#6E7C74]">
                      {language === 'km'
                        ? 'បញ្ចូលលេខទូរស័ព្ទកម្ពុជា (+855) ឬចូលដោយប្រើ Google'
                        : 'Enter your Cambodia (+855) number or sign in with Google'}
                    </p>
                  </div>

                  <div className="flex items-stretch rounded-xl border border-[#D5DDD8] overflow-hidden focus-within:border-[#00B14F]">
                    <span className="flex items-center gap-1.5 px-3.5 bg-[#F8FAF9] border-r border-[#E5ECE8] font-mono text-[13.5px] font-bold text-[#4A5D52]">
                      <Phone className="h-3.5 w-3.5 text-[#00B14F]" />
                      +855
                    </span>
                    <input
                      type="tel"
                      inputMode="tel"
                      value={loginPhone}
                      onChange={(e) => setLoginPhone(e.target.value)}
                      placeholder="12 345 678"
                      className="min-h-[48px] flex-1 px-3.5 text-[14px] font-medium text-[#111C16] focus:outline-none"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() => void handleGoogleConnect(false).then(onQuickLoginExisting)}
                    className="flex w-full min-h-[48px] items-center justify-center gap-2.5 rounded-full border border-[#DCE5DF] bg-white px-4 text-[14px] font-bold text-[#111C16]"
                  >
                    <GoogleGIcon />
                    <span>
                      {language === 'km' ? 'ចូលរហ័សជាមួយ Google' : 'Quick Log In with Google'}
                    </span>
                  </button>
                </div>

                <div className="space-y-2.5">
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.98 }}
                    onClick={onQuickLoginExisting}
                    className="w-full min-h-[50px] rounded-full bg-[#00B14F] text-[15px] font-extrabold text-white shadow-[0_4px_14px_rgba(0,177,79,0.28)]"
                  >
                    {language === 'km' ? 'ចូលប្រើកម្មវិធីបើកបរ' : 'Enter Grab Driver'}
                  </motion.button>
                  <button
                    type="button"
                    onClick={() => setAuthTab('signup')}
                    className="w-full py-2 text-center text-[12.5px] font-semibold text-[#5C7065]"
                  >
                    {language === 'km' ? 'មិនទាន់មានគណនី? ចុះឈ្មោះថ្មី' : 'New driver? Sign up now'}
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        )}

        {/* ================= SCREEN 3: CHOOSE YOUR OPTION (SERVICE TYPE) ================= */}
        {step === 'service_option' && (
          <motion.div
            key="onboard_service_option"
            initial={{ opacity: 0, x: 28 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -28 }}
            transition={{ type: 'spring', stiffness: 380, damping: 34 }}
            className="relative flex h-full w-full flex-col justify-between bg-white overflow-hidden"
          >
            <div>
              {/* Top Header */}
              <div className="relative flex items-center justify-between px-4 pt-3 pb-2">
                <GrabWordmark />

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowAccountMenu((v) => !v)}
                    className="inline-flex h-8 items-center gap-1 rounded-full border border-[#DCE5DF] bg-white px-3 text-[11.5px] font-semibold text-[#111C16]"
                  >
                    <span className="truncate max-w-[140px]">My Account | គណនីរបស់ខ្ញុំ</span>
                    <ChevronDown
                      className={`h-3 w-3 shrink-0 text-[#6E7C74] transition-transform ${
                        showAccountMenu ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  <button
                    type="button"
                    onClick={onToggleLanguage}
                    className="inline-flex h-8 items-center gap-1 rounded-full border border-[#DCE5DF] bg-white px-2.5 text-[11.5px] font-bold text-[#111C16]"
                  >
                    <span>{language === 'km' ? 'ខ្មែរ' : 'EN'}</span>
                    <ChevronDown className="h-3 w-3 text-[#6E7C74]" />
                  </button>
                </div>

                {showAccountMenu && (
                  <>
                    <div
                      className="fixed inset-0 z-20"
                      onClick={() => setShowAccountMenu(false)}
                    />
                    <div className="absolute right-4 top-12 z-30 w-[240px] rounded-2xl border border-[#DCE5DF] bg-white p-3.5 shadow-xl space-y-2.5">
                      <div className="space-y-0.5">
                        <p className="text-[13px] font-bold text-[#111C16]">
                          {[firstName, lastName].filter(Boolean).join(' ') || 'San Vannak'}
                        </p>
                        <p className="text-[11.5px] text-[#6E7C74]">
                          {selectedCity?.nameEn || 'Phnom Penh'} · {phone ? `+855 ${phone}` : '+855'}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setShowAccountMenu(false);
                          void onSignOut();
                          setStep('welcome');
                        }}
                        className="w-full min-h-[38px] rounded-full bg-[#FEF2F2] text-[12.5px] font-bold text-[#D92D20]"
                      >
                        {language === 'km' ? 'ចាកចេញ និងចាប់ផ្តើមម្តងទៀត' : 'Log out & Restart'}
                      </button>
                    </div>
                  </>
                )}
              </div>

              {/* Hero Heading + Grab Car/Moto Illustration */}
              <div className="flex items-center justify-between gap-2 px-5 pt-5 pb-4">
                <h2 className="text-[24px] font-extrabold leading-[1.3] text-[#111C16]">
                  {language === 'km' ? (
                    <>
                      ជ្រើសរើសជម្រើស
                      <br />
                      របស់អ្នក
                    </>
                  ) : (
                    <>
                      Choose your
                      <br />
                      option
                    </>
                  )}
                </h2>
                <GrabVehicleIllustration />
              </div>

              {/* Service Type Inline Dropdown Box */}
              <div className="px-4 pt-2">
                <div
                  className={`rounded-xl border overflow-hidden transition-colors ${
                    showServiceSheet
                      ? 'border-[#00B14F] bg-white'
                      : selectedServiceOption
                      ? 'border-[#00B14F] bg-[#F5FAF7]'
                      : 'border-[#DCE5DF] bg-white'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setShowServiceSheet((v) => !v)}
                    className="flex w-full min-h-[54px] items-center justify-between px-4 py-3 text-left"
                  >
                    <div className="min-w-0 pr-2">
                      {selectedServiceOption ? (
                        <>
                          <p className="text-[11px] font-semibold text-[#00873C]">
                            Service Type | ប្រភេទសេវាកម្ម
                          </p>
                          <p className="text-[14.5px] font-bold text-[#111C16] truncate">
                            {language === 'km'
                              ? selectedServiceOption.titleKm
                              : selectedServiceOption.titleEn}
                          </p>
                        </>
                      ) : (
                        <span className="text-[14.5px] font-medium text-[#7A8880]">
                          Service Type | ប្រភេទសេវាកម្ម
                        </span>
                      )}
                    </div>
                    <ChevronDown
                      className={`h-5 w-5 shrink-0 text-[#6E7C74] transition-transform ${
                        showServiceSheet ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  {showServiceSheet && (
                    <div className="border-t border-[#ECEFEF] divide-y divide-[#F0F2F1] max-h-[260px] overflow-y-auto bg-[#FAFCFB]">
                      {CAMBODIA_SERVICE_OPTIONS.map((opt) => {
                        const active = selectedServiceOption?.id === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => {
                              setSelectedServiceOption(opt);
                              setShowServiceSheet(false);
                            }}
                            className={`flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors ${
                              active ? 'bg-[#E6F7EE]' : 'active:bg-[#F1F5F2]'
                            }`}
                          >
                            <div className="min-w-0">
                              <p className="text-[13.5px] font-bold text-[#111C16]">
                                {language === 'km' ? opt.titleKm : opt.titleEn}
                              </p>
                              <p className="mt-0.5 text-[11.5px] text-[#6E7C74]">
                                {language === 'km' ? opt.subtitleKm : opt.subtitleEn}
                              </p>
                            </div>
                            {active && <Check className="h-4 w-4 shrink-0 text-[#00B14F]" />}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                {selectedServiceOption && !showServiceSheet && (
                  <p className="mt-2.5 px-1 text-[12.5px] text-[#5C7065] leading-relaxed">
                    {language === 'km'
                      ? selectedServiceOption.subtitleKm
                      : selectedServiceOption.subtitleEn}
                  </p>
                )}
              </div>
            </div>

            {/* Bottom Next Button ("បន្ទាប់") */}
            <div className="px-4 pb-6 pt-3">
              <motion.button
                type="button"
                whileTap={{ scale: 0.98 }}
                onClick={() => setShowConfirmModal(true)}
                className="w-full min-h-[52px] rounded-full bg-[#00B14F] text-[15.5px] font-extrabold text-white shadow-[0_4px_14px_rgba(0,177,79,0.28)] transition-colors"
              >
                {language === 'km' ? 'បន្ទាប់' : 'Next'}
              </motion.button>
            </div>
          </motion.div>
        )}

        {/* ================= SCREEN 5: SIGN-UP SUCCESSFUL ================= */}
        {step === 'signup_success' && (
          <motion.div
            key="onboard_signup_success"
            initial={{ opacity: 0, x: 28 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -28 }}
            transition={{ type: 'spring', stiffness: 380, damping: 34 }}
            className="flex h-full w-full flex-col bg-white px-5 pt-10 pb-8 overflow-y-auto"
          >
            <div className="space-y-6">
              <div className="space-y-2.5">
                <h2 className="text-[24px] font-extrabold leading-[1.35] text-[#00A859]">
                  Sign-Up Successful! | ចុះឈ្មោះដោយជោគជ័យ!
                </h2>
                <p className="text-[13.5px] text-[#6E7C74] leading-relaxed">
                  Next, log in to complete your application. | បន្ទាប់មក ចូលដើម្បីបំពេញពាក្យសុំរបស់អ្នក។
                </p>
              </div>

              <div className="space-y-0.5 text-[13.5px]">
                <p className="text-[#4A5D52]">
                  We&apos;ve sent your login code to | យើងបានផ្ញើលេខកូដចូលរបស់អ្នកទៅ
                </p>
                <p className="font-mono font-bold text-[#00A859] tabular-nums">
                  {phone.trim() ? `+855 ${phone.trim()}` : '+855 17 223 076'}
                </p>
              </div>

              <motion.button
                type="button"
                whileTap={{ scale: 0.97 }}
                onClick={() => {
                  setOtpDigits('');
                  setStep('otp_verify');
                }}
                className="w-full min-h-[52px] rounded-full bg-[#44B669] px-6 text-[15.5px] font-bold text-white shadow-[0_4px_14px_rgba(68,182,105,0.28)]"
              >
                I have the code!
              </motion.button>

              <p className="text-center text-[12.5px] text-[#6E7C74] leading-relaxed px-2">
                You&apos;ll be automatically directed to the login page | អ្នកនឹងត្រូវនាំដោយស្វ័យប្រវត្តិទៅទំព័រចូលក្នុងរយៈពេល{' '}
                <span className="font-semibold text-[#37413B]">29 seconds</span>
              </p>
            </div>
          </motion.div>
        )}

        {/* ================= SCREEN 6: 4-DIGIT OTP VERIFICATION (TEST UI) ================= */}
        {step === 'otp_verify' && (
          <motion.div
            key="onboard_otp_verify"
            initial={{ opacity: 0, x: 28 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -28 }}
            transition={{ type: 'spring', stiffness: 380, damping: 34 }}
            className="flex h-full w-full flex-col justify-between bg-white overflow-hidden"
          >
            <div className="px-5 pt-7 space-y-6">
              <h2 className="text-[22px] font-extrabold text-[#00A859]">
                Sign Up | ចុះឈ្មោះ
              </h2>

              <div className="space-y-1 text-[13px] text-[#6E7C74] leading-relaxed">
                <p>
                  Please enter the 4-digit code that was sent to: | សូមបញ្ចូលលេខកូដ ៤ ខ្ទង់ដែលត្រូវបានផ្ញើទៅ៖
                </p>
                <p className="font-mono font-bold text-[#111C16] tabular-nums">
                  {phone.trim() ? `+855 ${phone.trim()}` : '+855 17 223 076'}
                </p>
              </div>

              {/* 4-Digit Visual Code Boxes */}
              <div className="grid grid-cols-4 gap-3 pt-1">
                {[0, 1, 2, 3].map((idx) => {
                  const digit = otpDigits[idx] ?? '';
                  const isFocused = idx === Math.min(otpDigits.length, 3);
                  return (
                    <div
                      key={idx}
                      className={`flex h-[82px] items-center justify-center rounded-xl border-2 text-[28px] font-bold text-[#111C16] font-mono transition-colors ${
                        isFocused ? 'border-[#86EFAC] bg-white' : 'border-[#E5E7EB] bg-white'
                      }`}
                    >
                      {digit ? (
                        <span>{digit}</span>
                      ) : isFocused ? (
                        <span className="h-10 w-[2.5px] rounded-full bg-[#3B82F6] animate-pulse" />
                      ) : null}
                    </div>
                  );
                })}
              </div>

              <div className="space-y-2.5 pt-1">
                <p className="text-[13px] font-medium text-[#9CA3AF]">
                  Request new code in | ស្នើសុំលេខកូដថ្មីនៅក្នុង 01:54
                </p>
                <p className="text-[11px] text-[#6E7C74] leading-relaxed">
                  This site is protected by reCAPTCHA and the Google{' '}
                  <span className="text-[#0284C7]">Privacy Policy</span> and{' '}
                  <span className="text-[#0284C7]">Terms of Service</span> apply.
                </p>
              </div>
            </div>

            {/* Visual iOS-style Numeric Keypad Toolbar + Keys */}
            <div className="bg-[#D1D5DB]/85 border-t border-[#CBD5E1] select-none shrink-0">
              <div className="flex items-center justify-between bg-[#F3F4F6] px-4 py-2 border-b border-[#E5E7EB]">
                <div className="flex items-center gap-4 text-[#9CA3AF]">
                  <ChevronDown className="h-4 w-4 rotate-180" />
                  <ChevronDown className="h-4 w-4" />
                </div>
                <button
                  type="button"
                  onClick={() => setStep('submit_documents')}
                  className="text-[14px] font-bold text-[#007AFF] px-2 py-0.5 active:opacity-60"
                >
                  Done
                </button>
              </div>

              <div className="grid grid-cols-3 gap-1.5 p-2 pb-4">
                {[
                  { main: '1', sub: '' },
                  { main: '2', sub: 'ABC' },
                  { main: '3', sub: 'DEF' },
                  { main: '4', sub: 'GHI' },
                  { main: '5', sub: 'JKL' },
                  { main: '6', sub: 'MNO' },
                  { main: '7', sub: 'PQRS' },
                  { main: '8', sub: 'TUV' },
                  { main: '9', sub: 'WXYZ' },
                ].map((k) => (
                  <button
                    key={k.main}
                    type="button"
                    onClick={() => {
                      setOtpDigits((prev) => (prev.length < 4 ? prev + k.main : prev));
                    }}
                    className="flex h-[48px] flex-col items-center justify-center rounded-lg bg-white shadow-[0_1px_0_rgba(0,0,0,0.22)] active:bg-[#E5E7EB]"
                  >
                    <span className="text-[20px] font-medium leading-none text-[#111827]">
                      {k.main}
                    </span>
                    {k.sub && (
                      <span className="mt-0.5 text-[9px] font-bold tracking-widest text-[#374151]">
                        {k.sub}
                      </span>
                    )}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setStep('submit_documents')}
                  className="flex h-[48px] items-center justify-center rounded-lg text-[15px] font-semibold text-[#374151] active:bg-white/50"
                >
                  +*#
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setOtpDigits((prev) => (prev.length < 4 ? prev + '0' : prev))
                  }
                  className="flex h-[48px] items-center justify-center rounded-lg bg-white text-[20px] font-medium text-[#111827] shadow-[0_1px_0_rgba(0,0,0,0.22)] active:bg-[#E5E7EB]"
                >
                  0
                </button>
                <button
                  type="button"
                  onClick={() => setOtpDigits((prev) => prev.slice(0, -1))}
                  aria-label="Backspace"
                  className="flex h-[48px] items-center justify-center rounded-lg text-[#111827] active:bg-white/50"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {/* ================= SCREEN 7: SUBMIT DOCUMENTS CHECKLIST (TEST UI) ================= */}
        {step === 'submit_documents' && (
          <motion.div
            key="onboard_submit_documents"
            initial={{ opacity: 0, x: 28 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -28 }}
            transition={{ type: 'spring', stiffness: 380, damping: 34 }}
            className="flex h-full w-full flex-col bg-white overflow-hidden"
          >
            {/* Top 3-Step Stepper: Submit — Review — Activation */}
            <div className="shrink-0 px-5 pt-4 pb-3 border-b border-[#F0F2F1] bg-white">
              <div className="relative flex items-center justify-between">
                <div className="absolute left-4 right-4 top-[7px] h-[2px] bg-[#E5E7EB]" />
                <div className="relative z-10 flex flex-col items-start gap-1.5">
                  <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[#D1FAE5]">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#00B14F]" />
                  </span>
                  <span className="text-[11.5px] font-bold text-[#111C16]">Submit</span>
                </div>
                <div className="relative z-10 flex flex-col items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#CBD5E1] mt-[3px]" />
                  <span className="text-[11.5px] font-medium text-[#6E7C74]">Review</span>
                </div>
                <div className="relative z-10 flex flex-col items-end gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#CBD5E1] mt-[3px]" />
                  <span className="text-[11.5px] font-medium text-[#6E7C74]">Activation</span>
                </div>
              </div>
            </div>

            {/* Scrollable Document Checklist */}
            <div className="flex-1 overflow-y-auto px-4 py-4 space-y-5">
              {/* Soft Gray Notice Banner */}
              <div className="rounded-xl bg-[#F3F4F6] px-4 py-3 text-[12.5px] text-[#5C7065] leading-relaxed">
                សូមបំពេញពាក្យស្នើសុំរបស់អ្នក និងចាប់ផ្តើមបើកបរជាមួយ Grab! សូមផ្តល់ព័ត៌មានខាងក្រោម។
              </div>

              {/* Heading + Clipboard Illustration */}
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1.5 min-w-0">
                  <h2 className="text-[20px] font-extrabold text-[#111C16]">
                    ដាក់ស្នើឯកសាររបស់អ្នក
                  </h2>
                  <p className="text-[12.5px] text-[#5C7065] leading-relaxed">
                    អ្នកកំពុងដាក់ពាក្យស្នើសុំ{' '}
                    <span className="font-bold text-[#111C16]">
                      {selectedServiceOption
                        ? selectedServiceOption.titleEn.split('·')[0].trim()
                        : 'GrabEV'}
                    </span>{' '}
                    នៅក្នុង{' '}
                    <span className="font-bold text-[#111C16]">
                      {selectedCity?.nameEn || 'Phnom Penh'}
                    </span>
                    ។ សូមប្រាកដថាឯកសារទាំងអស់របស់អ្នកត្រឹមត្រូវ។
                  </p>
                </div>
                <DocumentChecklistIllustration />
              </div>

              {/* Section 1: Personal | ផ្ទាល់ខ្លួន */}
              <div className="space-y-1">
                <h3 className="text-[13.5px] font-bold text-[#8B9890] pb-1">
                  Personal | ផ្ទាល់ខ្លួន
                </h3>
                <div className="divide-y divide-[#F0F2F1] border-y border-[#F0F2F1]">
                  {(
                    [
                      {
                        key: 'personal_info',
                        label: 'Personal Information | ព័ត៌មានផ្ទាល់ខ្លួន',
                      },
                      {
                        key: 'nric_details',
                        label: 'NRIC Details | ព័ត៌មានលម្អិតអត្តសញ្ញាណបណ្ណ',
                      },
                      {
                        key: 'driving_license',
                        label: 'Driving License Details | ព័ត៌មានលម្អិតរបស់បណ្ណបើកបរ',
                      },
                      {
                        key: 'bank_info',
                        label: 'Bank Info | ព័ត៌មានធនាគារ',
                      },
                      {
                        key: 'emergency_contact',
                        label: "Driver's Emergency Contact | លេខទាក់ទងករណីបន្ទាន់",
                      },
                      {
                        key: 'declarations',
                        label: 'Declarations',
                      },
                      {
                        key: 'consents',
                        label: 'Consents',
                      },
                    ] as const
                  ).map((item) => {
                    const status = computeChecklistStatus(item.key, formData, savedKeys);
                    return (
                      <button
                        key={item.key}
                        type="button"
                        onClick={() => setStep(item.key)}
                        className="flex w-full min-h-[50px] items-center justify-between gap-2 py-3 text-left active:bg-[#F8FAF9]"
                      >
                        <span className="text-[13.5px] font-medium text-[#111C16] leading-snug pr-2">
                          {item.label}
                        </span>
                        <span className="inline-flex items-center gap-1.5 shrink-0">
                          {status === 'done' && (
                            <span className="text-[12px] font-semibold text-[#44B669]">
                              បានបញ្ចប់
                            </span>
                          )}
                          {status === 'not_filled' && (
                            <span className="text-[12px] font-medium text-[#9CA3AF]">
                              មិនទាន់បំពេញ
                            </span>
                          )}
                          {status === 'optional' && (
                            <span className="rounded-md bg-[#FEF9C3] border border-[#FDE047] px-2 py-0.5 text-[11px] font-bold text-[#CA8A04]">
                              ជាជម្រើស
                            </span>
                          )}
                          <ChevronRight className="h-4 w-4 text-[#9CA3AF]" />
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Section 2: Transport | ការដឹកជញ្ជូន */}
              <div className="space-y-1 pb-2">
                <h3 className="text-[13.5px] font-bold text-[#8B9890] pb-1">
                  Transport | ការដឹកជញ្ជូន
                </h3>
                <div className="divide-y divide-[#F0F2F1] border-y border-[#F0F2F1]">
                  {(
                    [
                      {
                        key: 'vehicle_info',
                        label: 'Vehicle Information | ព័ត៌មានរបស់យានយន្ត',
                      },
                      {
                        key: 'vehicle_insurance',
                        label: 'Vehicle Insurance | ការធានារ៉ាប់រងលើយានយន្ត',
                      },
                    ] as const
                  ).map((item) => {
                    const status = computeChecklistStatus(item.key, formData, savedKeys);
                    return (
                      <button
                        key={item.key}
                        type="button"
                        onClick={() => setStep(item.key)}
                        className="flex w-full min-h-[50px] items-center justify-between gap-2 py-3 text-left active:bg-[#F8FAF9]"
                      >
                        <span className="text-[13.5px] font-medium text-[#111C16] leading-snug pr-2">
                          {item.label}
                        </span>
                        <span className="inline-flex items-center gap-1.5 shrink-0">
                          {status === 'done' && (
                            <span className="text-[12px] font-semibold text-[#44B669]">
                              បានបញ្ចប់
                            </span>
                          )}
                          {status === 'not_filled' && (
                            <span className="text-[12px] font-medium text-[#9CA3AF]">
                              មិនទាន់បំពេញ
                            </span>
                          )}
                          {status === 'optional' && (
                            <span className="rounded-md bg-[#FEF9C3] border border-[#FDE047] px-2 py-0.5 text-[11px] font-bold text-[#CA8A04]">
                              ជាជម្រើស
                            </span>
                          )}
                          <ChevronRight className="h-4 w-4 text-[#9CA3AF]" />
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Bottom Submit Application Button ("ដាក់ពាក្យស្នើសុំ") */}
            <div className="shrink-0 border-t border-[#ECEFEF] bg-white px-4 py-3.5">
              <motion.button
                type="button"
                whileTap={{ scale: 0.98 }}
                onClick={() => setShowSubmitModal(true)}
                className="w-full min-h-[52px] rounded-full bg-[#44B669] text-[15.5px] font-extrabold text-white shadow-[0_4px_14px_rgba(68,182,105,0.28)]"
              >
                {language === 'km' ? 'ដាក់ពាក្យស្នើសុំ' : 'Submit Application'}
              </motion.button>
            </div>
          </motion.div>
        )}

        {/* ================= SCREEN 8: PERSONAL INFORMATION ================= */}
        {step === 'personal_info' && (
          <motion.div
            key="onboard_personal_info"
            initial={{ opacity: 0, x: 28 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -28 }}
            transition={{ type: 'spring', stiffness: 380, damping: 34 }}
            className="relative flex h-full w-full flex-col bg-white overflow-hidden"
          >
            {/* Header */}
            <div className="shrink-0 flex items-start gap-2 px-3 pt-4 pb-2 bg-white">
              <button
                type="button"
                onClick={() => setStep('submit_documents')}
                aria-label="Back"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[#374151] active:bg-[#F3F4F6] mt-0.5"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <h2 className="text-[20px] font-bold leading-[1.35] text-[#00A859]">
                Personal Information | ព័ត៌មានផ្ទាល់ខ្លួន
              </h2>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-4 pb-6 space-y-4">
              {/* Profile Photo Label */}
              <p className="text-[13px] font-medium text-[#374151]">
                Profile Photo | រូបភាពរបស់អ្នក{' '}
                <span className="text-[#D97706] font-semibold">(តម្រូវឱ្យមាន)</span>
              </p>

              {/* Circular Camera / Selfie Trigger */}
              <div className="flex flex-col items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setGuidelineKind('selfie');
                    setGuidelineReturnStep('personal_info');
                    setStep('take_selfie');
                  }}
                  className={`flex h-[88px] w-[88px] items-center justify-center rounded-full border transition-colors ${
                    formData.selfieUploaded
                      ? 'border-[#00B14F] bg-[#ECF8F1] text-[#00A859]'
                      : 'border-[#E5E7EB] bg-[#F9FAFB] text-[#9CA3AF]'
                  }`}
                >
                  {formData.selfieUploaded ? (
                    <UserIcon className="h-10 w-10 text-[#00A859]" />
                  ) : (
                    <Camera className="h-8 w-8" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setGuidelineKind('selfie');
                    setGuidelineReturnStep('personal_info');
                    setStep('take_selfie');
                  }}
                  className="text-[13px] font-semibold text-[#3B82F6]"
                >
                  {formData.selfieUploaded ? 'Change Photo' : 'Take Selfie'}
                </button>
              </div>

              {/* Do-Not-Wear Note */}
              <div className="text-[11.5px] leading-[1.55] text-[#9CA3AF] space-y-0.5">
                <p>កុំពាក់របស់ទាំងនេះ៖</p>
                <p>មួក</p>
                <p>មួកកន្តិប</p>
                <p>វ៉ែនតា</p>
                <p>ម៉ាស់</p>
              </div>

              {/* Interactive Form Fields (Inline Inside-Box Dropdowns) */}
              <div className="space-y-3 pt-1">
                {/* Disability status dropdown */}
                <div
                  className={`rounded-xl border bg-white overflow-hidden transition-colors ${
                    personalPicker === 'disability' || formData.disabilityStatus
                      ? 'border-[#4ADE80]'
                      : 'border-[#DCE5DF]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() =>
                      setPersonalPicker((p) => (p === 'disability' ? null : 'disability'))
                    }
                    className="flex w-full items-center justify-between px-3.5 py-3 text-left"
                  >
                    <div className="space-y-0.5">
                      <p className="text-[11.5px] text-[#8B9890]">
                        Disability status | ពិការភាព<span className="text-[#EF4444]">*</span>
                      </p>
                      <p
                        className={`text-[13.5px] font-medium ${
                          formData.disabilityStatus ? 'text-[#111C16]' : 'text-[#9CA3AF]'
                        }`}
                      >
                        {formData.disabilityStatus || 'Select disability status'}
                      </p>
                    </div>
                    <ChevronDown
                      className={`h-4 w-4 text-[#6E7C74] transition-transform ${
                        personalPicker === 'disability' ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {personalPicker === 'disability' && (
                    <div className="border-t border-[#ECEFEF] divide-y divide-[#F0F2F1] bg-[#FAFCFB]">
                      {['No | មិនពិការ', 'Yes | ពិការ'].map((opt) => (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => {
                            updateFormData({ disabilityStatus: opt });
                            setPersonalPicker(null);
                          }}
                          className={`flex w-full items-center justify-between px-3.5 py-3 text-left text-[13.5px] ${
                            formData.disabilityStatus === opt
                              ? 'bg-[#E6F7EE] font-semibold text-[#111C16]'
                              : 'font-medium text-[#374151]'
                          }`}
                        >
                          <span>{opt}</span>
                          {formData.disabilityStatus === opt && (
                            <Check className="h-4 w-4 text-[#00B14F]" />
                          )}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Gender dropdown */}
                <div
                  className={`rounded-xl border bg-white overflow-hidden transition-colors ${
                    personalPicker === 'gender' || formData.gender
                      ? 'border-[#4ADE80]'
                      : 'border-[#DCE5DF]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setPersonalPicker((p) => (p === 'gender' ? null : 'gender'))}
                    className="flex w-full items-center justify-between px-3.5 py-3 text-left"
                  >
                    <div className="space-y-0.5">
                      <p className="text-[11.5px] text-[#8B9890]">
                        Gender<span className="text-[#EF4444]">*</span>
                      </p>
                      <p
                        className={`text-[13.5px] font-medium ${
                          formData.gender ? 'text-[#111C16]' : 'text-[#9CA3AF]'
                        }`}
                      >
                        {formData.gender || 'Select gender'}
                      </p>
                    </div>
                    <ChevronDown
                      className={`h-4 w-4 text-[#6E7C74] transition-transform ${
                        personalPicker === 'gender' ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {personalPicker === 'gender' && (
                    <div className="border-t border-[#ECEFEF] divide-y divide-[#F0F2F1] bg-[#FAFCFB]">
                      {['Male | ប្រុស', 'Female | ស្រី'].map((opt) => (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => {
                            updateFormData({ gender: opt });
                            setPersonalPicker(null);
                          }}
                          className={`flex w-full items-center justify-between px-3.5 py-3 text-left text-[13.5px] ${
                            formData.gender === opt
                              ? 'bg-[#E6F7EE] font-semibold text-[#111C16]'
                              : 'font-medium text-[#374151]'
                          }`}
                        >
                          <span>{opt}</span>
                          {formData.gender === opt && <Check className="h-4 w-4 text-[#00B14F]" />}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between rounded-xl border border-[#DCE5DF] px-3.5 py-2.5 focus-within:border-[#4ADE80]">
                  <div className="flex-1 pr-2 space-y-0.5">
                    <label className="block text-[11.5px] text-[#8B9890]">
                      Date Of Birth<span className="text-[#EF4444]">*</span>
                    </label>
                    <input
                      type="date"
                      value={formData.dob}
                      onChange={(e) => updateFormData({ dob: e.target.value })}
                      className="w-full font-mono text-[13.5px] font-medium text-[#111C16] focus:outline-none"
                    />
                  </div>
                  <Calendar className="h-4 w-4 shrink-0 text-[#9CA3AF]" />
                </div>

                {/* Other Job dropdown */}
                <div
                  className={`rounded-xl bg-white overflow-hidden transition-colors ${
                    personalPicker === 'other_job' || formData.otherJob
                      ? 'border-[1.5px] border-[#4ADE80]'
                      : 'border border-[#DCE5DF]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() =>
                      setPersonalPicker((p) => (p === 'other_job' ? null : 'other_job'))
                    }
                    className="flex w-full items-center justify-between gap-2 px-3.5 py-3 text-left"
                  >
                    <div className="space-y-1 min-w-0">
                      <p className="text-[11.5px] leading-snug text-[#6E7C74]">
                        Besides driving, do you work anywhere else? | ក្រៅពីការបើកបរ តើអ្នកមានធ្វើការងារក្រៅម៉ោងផ្សេងទៀតទេ? ប្រសិនបើមាន តើបច្ចុប្បន្នអ្នកប្រកបរបរអ្វីដែរ?
                      </p>
                      <p
                        className={`text-[13.5px] font-medium ${
                          formData.otherJob ? 'text-[#111C16]' : 'text-[#9CA3AF]'
                        }`}
                      >
                        {formData.otherJob || 'Select an option'}
                      </p>
                    </div>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-[#6E7C74] transition-transform ${
                        personalPicker === 'other_job' ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {personalPicker === 'other_job' && (
                    <div className="border-t border-[#ECEFEF] divide-y divide-[#F0F2F1] bg-[#FAFCFB]">
                      {['No | មិនមានទេ', 'Yes · Part-time | មាន · ក្រៅម៉ោង'].map((opt) => (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => {
                            updateFormData({ otherJob: opt });
                            setPersonalPicker(null);
                          }}
                          className={`flex w-full items-center justify-between px-3.5 py-3 text-left text-[13.5px] ${
                            formData.otherJob === opt
                              ? 'bg-[#E6F7EE] font-semibold text-[#111C16]'
                              : 'font-medium text-[#374151]'
                          }`}
                        >
                          <span>{opt}</span>
                          {formData.otherJob === opt && (
                            <Check className="h-4 w-4 text-[#00B14F]" />
                          )}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div className="rounded-xl border border-[#DCE5DF] px-3.5 py-2.5 focus-within:border-[#4ADE80]">
                  <label className="block text-[11.5px] text-[#8B9890]">
                    Phone Model<span className="text-[#EF4444]">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.phoneModel}
                    onChange={(e) => updateFormData({ phoneModel: e.target.value })}
                    placeholder="e.g. iPhone 15 / Samsung Galaxy"
                    className="mt-0.5 w-full text-[13.5px] font-medium text-[#111C16] placeholder:text-[#CBD5E1] focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Bottom Save Button */}
            <div className="shrink-0 border-t border-[#ECEFEF] bg-white px-4 py-3.5">
              <motion.button
                type="button"
                whileTap={{ scale: 0.98 }}
                onClick={() => markSavedIfFilled('personal_info')}
                className={`w-full min-h-[50px] rounded-full text-[15px] font-bold shadow-sm transition-colors ${
                  computeChecklistStatus('personal_info', formData, savedKeys) === 'done'
                    ? 'bg-[#44B669] text-white'
                    : 'bg-[#D1D5DB] text-[#6B7280]'
                }`}
              >
                Save
              </motion.button>
            </div>
          </motion.div>
        )}

        {/* ================= SCREEN 9: TAKE A SELFIE ================= */}
        {step === 'take_selfie' && (
          <motion.div
            key="onboard_take_selfie"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ type: 'spring', stiffness: 380, damping: 34 }}
            className="flex h-full w-full flex-col bg-white overflow-hidden"
          >
            {/* Header */}
            <div className="relative flex h-[54px] shrink-0 items-center justify-center px-4">
              <button
                type="button"
                onClick={() =>
                  setStep(guidelineKind === 'selfie' ? 'personal_info' : 'document_guidelines')
                }
                aria-label="Close"
                className="absolute left-3 flex h-9 w-9 items-center justify-center rounded-full text-[#111C16] active:bg-[#F3F4F6]"
              >
                <X className="h-5 w-5" />
              </button>
              <h2 className="text-[15.5px] font-semibold text-[#111C16]">
                {guidelineKind === 'selfie'
                  ? 'Take a Selfie | ថតរូបស៊ែលហ្វី'
                  : 'Take Photo | ថតរូបឯកសារ'}
              </h2>
            </div>

            {/* Circular Silhouette Frame */}
            <div className="flex flex-1 flex-col items-center px-6 pt-8 space-y-6">
              <div className="flex h-[248px] w-[248px] items-end justify-center overflow-hidden rounded-full bg-[#52525B] shadow-inner">
                <svg width="210" height="215" viewBox="0 0 210 215" fill="none" aria-hidden="true">
                  <circle cx="105" cy="78" r="46" fill="#D4D4D8" />
                  <path
                    d="M20 215C20 166 58 134 105 134C152 134 190 166 190 215H20Z"
                    fill="#D4D4D8"
                  />
                </svg>
              </div>

              <p className="text-center text-[13.5px] text-[#5C7065] leading-relaxed">
                Position yourself within the frame. | ដាក់ខ្លួនអ្នកនៅក្នុងស៊ុម។
              </p>

              <motion.button
                type="button"
                whileTap={{ scale: 0.97 }}
                onClick={() => {
                  if (guidelineKind === 'selfie') {
                    setStep('document_guidelines');
                  } else if (guidelineKind === 'nric') {
                    updateFormData({ nricPhotoUploaded: true });
                    setStep('nric_details');
                  } else if (guidelineKind === 'driving_license') {
                    updateFormData({ licensePhotoUploaded: true });
                    setStep('driving_license');
                  } else {
                    updateFormData({ vehiclePhotoUploaded: true });
                    setStep('vehicle_info');
                  }
                }}
                className="w-full min-h-[50px] rounded-full bg-[#44B669] text-[15px] font-bold text-white shadow-[0_4px_14px_rgba(68,182,105,0.28)]"
              >
                Take Photo | ថតរូប
              </motion.button>
            </div>
          </motion.div>
        )}

        {/* ================= SCREEN 10: UPLOAD PROFILE PHOTO ================= */}
        {step === 'upload_profile_photo' && (
          <motion.div
            key="onboard_upload_photo"
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -24 }}
            transition={{ type: 'spring', stiffness: 380, damping: 34 }}
            className="flex h-full w-full flex-col justify-between bg-white overflow-hidden"
          >
            <div>
              {/* Header */}
              <div className="relative flex h-[54px] items-center justify-center px-4">
                <button
                  type="button"
                  onClick={() => setStep('personal_info')}
                  aria-label="Close"
                  className="absolute left-3 flex h-9 w-9 items-center justify-center rounded-full text-[#111C16] active:bg-[#F3F4F6]"
                >
                  <X className="h-5 w-5" />
                </button>
                <h2 className="text-[15.5px] font-semibold text-[#111C16]">
                  Upload Profile Photo | បង្ហោះរូបថតកម្រងព័ត៌មាន
                </h2>
              </div>

              {/* Instructions */}
              <div className="px-5 pt-4 space-y-3 text-[13px] text-[#5C7065] leading-relaxed">
                <p>
                  To avoid rejection, take a photo of yourself. Make sure your photo: | ដើម្បីជៀសវាងការបដិសេធ សូមថតរូបខ្លួនឯង។ ត្រូវប្រាកដថារូបថតរបស់អ្នក៖
                </p>
                <ul className="list-disc pl-5 space-y-1.5">
                  <li>Is completely in frame | ស្ថិតនៅក្នុងស៊ុមទាំងស្រុង</li>
                  <li>Is well and evenly lit | មានពន្លឺល្អ និងស្មើគ្នា</li>
                  <li>
                    Includes sufficient space above the head and upper body | រួមបញ្ចូលទំហំផ្នែកខាងលើក្បាល និងដងខ្លួនផ្នែកលើឱ្យសមស្រប
                  </li>
                </ul>
              </div>

              {/* Avatar Preview + Retake Link */}
              <div className="flex flex-col items-center pt-10 space-y-4">
                <div className="flex h-[156px] w-[156px] items-end justify-center overflow-hidden rounded-full bg-[#CBD5E1]">
                  <svg width="132" height="136" viewBox="0 0 210 215" fill="none" aria-hidden="true">
                    <circle cx="105" cy="78" r="46" fill="#64748B" />
                    <path
                      d="M20 215C20 166 58 134 105 134C152 134 190 166 190 215H20Z"
                      fill="#64748B"
                    />
                  </svg>
                </div>

                <button
                  type="button"
                  onClick={() => setStep('take_selfie')}
                  className="text-[13.5px] font-semibold text-[#3B82F6]"
                >
                  Re-take Photo | ថតរូបឡើងវិញ
                </button>
              </div>
            </div>

            {/* Bottom Upload Button */}
            <div className="px-4 pb-6 pt-3">
              <motion.button
                type="button"
                whileTap={{ scale: 0.98 }}
                onClick={() => {
                  updateFormData({ selfieUploaded: true });
                  setStep('personal_info');
                }}
                className="w-full min-h-[50px] rounded-full bg-[#44B669] text-[15px] font-bold text-white shadow-[0_4px_14px_rgba(68,182,105,0.28)]"
              >
                Upload
              </motion.button>
            </div>
          </motion.div>
        )}

        {/* ================= SCREEN 11: DOCUMENT UPLOAD GUIDELINES ================= */}
        {step === 'document_guidelines' && (
          <motion.div
            key="onboard_doc_guidelines"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ type: 'spring', stiffness: 380, damping: 34 }}
            className="h-full w-full overflow-hidden"
          >
            <DocumentGuidelinesScreen
              kind={guidelineKind}
              onClose={() =>
                setStep(guidelineKind === 'selfie' ? 'take_selfie' : guidelineReturnStep)
              }
              onTakeSelfiePhoto={() => setStep('upload_profile_photo')}
              onSelectPhotoSource={(source) => {
                if (source === 'camera') {
                  setStep('take_selfie');
                  return;
                }
                if (guidelineKind === 'nric') {
                  updateFormData({ nricPhotoUploaded: true });
                  setStep('nric_details');
                } else if (guidelineKind === 'driving_license') {
                  updateFormData({ licensePhotoUploaded: true });
                  setStep('driving_license');
                } else if (guidelineKind === 'vehicle_card') {
                  updateFormData({ vehiclePhotoUploaded: true });
                  setStep('vehicle_info');
                }
              }}
            />
          </motion.div>
        )}

        {/* ================= SCREEN 12: NRIC DETAILS ================= */}
        {step === 'nric_details' && (
          <motion.div
            key="onboard_nric"
            initial={{ opacity: 0, x: 28 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -28 }}
            transition={{ type: 'spring', stiffness: 380, damping: 34 }}
            className="h-full w-full overflow-hidden"
          >
            <NricDetailsScreen
              data={formData}
              onChange={updateFormData}
              onOpenGuidelines={() => {
                setGuidelineKind('nric');
                setGuidelineReturnStep('nric_details');
                setStep('document_guidelines');
              }}
              onBack={() => setStep('submit_documents')}
              onSave={() => markSavedIfFilled('nric_details')}
            />
          </motion.div>
        )}

        {/* ================= SCREEN 13: DRIVING LICENSE DETAILS ================= */}
        {step === 'driving_license' && (
          <motion.div
            key="onboard_driving_license"
            initial={{ opacity: 0, x: 28 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -28 }}
            transition={{ type: 'spring', stiffness: 380, damping: 34 }}
            className="h-full w-full overflow-hidden"
          >
            <DrivingLicenseScreen
              data={formData}
              onChange={updateFormData}
              onOpenGuidelines={() => {
                setGuidelineKind('driving_license');
                setGuidelineReturnStep('driving_license');
                setStep('document_guidelines');
              }}
              onBack={() => setStep('submit_documents')}
              onSave={() => markSavedIfFilled('driving_license')}
            />
          </motion.div>
        )}

        {/* ================= SCREEN 14: BANK INFO ================= */}
        {step === 'bank_info' && (
          <motion.div
            key="onboard_bank_info"
            initial={{ opacity: 0, x: 28 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -28 }}
            transition={{ type: 'spring', stiffness: 380, damping: 34 }}
            className="h-full w-full overflow-hidden"
          >
            <BankInfoScreen
              data={formData}
              onChange={updateFormData}
              onBack={() => setStep('submit_documents')}
              onSave={() => markSavedIfFilled('bank_info')}
            />
          </motion.div>
        )}

        {/* ================= SCREEN 15: EMERGENCY CONTACT ================= */}
        {step === 'emergency_contact' && (
          <motion.div
            key="onboard_emergency"
            initial={{ opacity: 0, x: 28 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -28 }}
            transition={{ type: 'spring', stiffness: 380, damping: 34 }}
            className="h-full w-full overflow-hidden"
          >
            <EmergencyContactScreen
              data={formData}
              onChange={updateFormData}
              onBack={() => setStep('submit_documents')}
              onSave={() => markSavedIfFilled('emergency_contact')}
            />
          </motion.div>
        )}

        {/* ================= SCREEN 16: DECLARATIONS ================= */}
        {step === 'declarations' && (
          <motion.div
            key="onboard_declarations"
            initial={{ opacity: 0, x: 28 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -28 }}
            transition={{ type: 'spring', stiffness: 380, damping: 34 }}
            className="h-full w-full overflow-hidden"
          >
            <DeclarationsScreen
              data={formData}
              onChange={updateFormData}
              onBack={() => setStep('submit_documents')}
              onSave={() => markSavedIfFilled('declarations')}
            />
          </motion.div>
        )}

        {/* ================= SCREEN 17: CONSENTS (OPTIONAL) ================= */}
        {step === 'consents' && (
          <motion.div
            key="onboard_consents"
            initial={{ opacity: 0, x: 28 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -28 }}
            transition={{ type: 'spring', stiffness: 380, damping: 34 }}
            className="h-full w-full overflow-hidden"
          >
            <ConsentsScreen
              data={formData}
              onChange={updateFormData}
              onBack={() => setStep('submit_documents')}
              onSave={() => markSavedIfFilled('consents')}
            />
          </motion.div>
        )}

        {/* ================= SCREEN 18: VEHICLE INFORMATION ================= */}
        {step === 'vehicle_info' && (
          <motion.div
            key="onboard_vehicle_info"
            initial={{ opacity: 0, x: 28 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -28 }}
            transition={{ type: 'spring', stiffness: 380, damping: 34 }}
            className="h-full w-full overflow-hidden"
          >
            <VehicleInfoScreen
              data={formData}
              onChange={updateFormData}
              onOpenGuidelines={() => {
                setGuidelineKind('vehicle_card');
                setGuidelineReturnStep('vehicle_info');
                setStep('document_guidelines');
              }}
              onBack={() => setStep('submit_documents')}
              onSave={() => markSavedIfFilled('vehicle_info')}
            />
          </motion.div>
        )}

        {/* ================= SCREEN 19: VEHICLE INSURANCE (OPTIONAL) ================= */}
        {step === 'vehicle_insurance' && (
          <motion.div
            key="onboard_vehicle_insurance"
            initial={{ opacity: 0, x: 28 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -28 }}
            transition={{ type: 'spring', stiffness: 380, damping: 34 }}
            className="h-full w-full overflow-hidden"
          >
            <VehicleInsuranceScreen
              data={formData}
              onChange={updateFormData}
              onBack={() => setStep('submit_documents')}
              onSave={() => markSavedIfFilled('vehicle_insurance')}
            />
          </motion.div>
        )}

        {/* ================= SCREEN 20: HANG ON / VERIFICATION ================= */}
        {step === 'hang_on' && (
          <motion.div
            key="onboard_hang_on"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ type: 'spring', stiffness: 380, damping: 34 }}
            className="h-full w-full overflow-hidden"
          >
            <ApplicationHangOnScreen
              driverName={[firstName.trim(), lastName.trim()].filter(Boolean).join(' ') || 'Vin Sopich'}
              onLogOut={() => {
                void onSignOut();
                setStep('welcome');
              }}
              onEnterDashboard={handleConfirmFinish}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* ================= SUBMIT APPLICATION CONFIRMATION DIALOG ================= */}
      <AnimatePresence>
        {showSubmitModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="absolute inset-0 z-50 flex items-center justify-center bg-black/55 px-5"
            onClick={() => setShowSubmitModal(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 8 }}
              transition={{ type: 'spring', stiffness: 460, damping: 32 }}
              className="w-full max-w-[360px] rounded-2xl bg-white p-5 shadow-2xl space-y-5"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="space-y-2">
                <h3 className="text-[19px] font-extrabold text-[#111C16]">
                  ដាក់ស្នើពាក្យស្នើសុំរបស់អ្នកឬ?
                </h3>
                <p className="text-[13.5px] text-[#6E7C74] leading-relaxed">
                  ត្រូវប្រាកដថាឯកសារទាំងអស់របស់អ្នកបំពេញតាមតម្រូវការរបស់យើង និងមានភាពត្រឹមត្រូវ។
                </p>
              </div>

              <div className="space-y-2.5">
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.97 }}
                  onClick={() => setShowSubmitModal(false)}
                  className="w-full min-h-[48px] rounded-full bg-[#ECEFEF] px-5 text-[14.5px] font-bold text-[#37413B]"
                >
                  ត្រឡប់ក្រោយ
                </motion.button>

                <motion.button
                  type="button"
                  whileTap={{ scale: 0.97 }}
                  onClick={() => {
                    setShowSubmitModal(false);
                    setStep('hang_on');
                  }}
                  className="w-full min-h-[48px] rounded-full bg-[#00B14F] px-5 text-[14.5px] font-extrabold text-white shadow-[0_4px_14px_rgba(0,177,79,0.28)]"
                >
                  ដាក់ស្នើ
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ================= SCREEN 4: START NEW APPLICATION CONFIRMATION DIALOG ================= */}
      <AnimatePresence>
        {showConfirmModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="absolute inset-0 z-50 flex items-center justify-center bg-black/50 px-5"
            onClick={() => setShowConfirmModal(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 8 }}
              transition={{ type: 'spring', stiffness: 460, damping: 32 }}
              className="w-full max-w-[360px] rounded-2xl bg-white p-5 shadow-2xl space-y-5"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="space-y-2">
                <h3 className="text-[19px] font-extrabold text-[#111C16]">
                  {language === 'km' ? 'ចាប់ផ្តើមពាក្យស្នើសុំថ្មីឬ?' : 'Start a new application?'}
                </h3>
                <p className="text-[13.5px] text-[#5C7065] leading-relaxed">
                  {language === 'km'
                    ? 'ការផ្លាស់ប្តូរជម្រើសសេវាកម្មរបស់អ្នកនឹងលុបពាក្យស្នើសុំបច្ចុប្បន្នរបស់អ្នក។'
                    : 'Changing your service option will replace your current draft application.'}
                </p>
              </div>

              <div className="space-y-2.5">
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.97 }}
                  onClick={() => setShowConfirmModal(false)}
                  className="w-full min-h-[48px] rounded-full bg-[#ECEFEF] px-5 text-[14.5px] font-bold text-[#37413B]"
                >
                  {language === 'km' ? 'មិនធ្វើការផ្លាស់ប្តូរវិញ' : "Don't change"}
                </motion.button>

                <motion.button
                  type="button"
                  whileTap={{ scale: 0.97 }}
                  onClick={() => {
                    setShowConfirmModal(false);
                    setStep('signup_success');
                  }}
                  className="w-full min-h-[48px] rounded-full bg-[#4ADE80] bg-gradient-to-r from-[#22C55E] to-[#00B14F] px-5 text-[14.5px] font-extrabold text-white shadow-[0_4px_14px_rgba(0,177,79,0.28)]"
                >
                  {language === 'km' ? 'ផ្លាស់ប្តូរតែម្តង' : 'Change anyway'}
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Help Support Centre Overlay */}
      <AnimatePresence>
        {showHelpOverlay && (
          <SupportCentreView
            language={language}
            onOpenInbox={() => setShowHelpOverlay(false)}
            onBack={() => setShowHelpOverlay(false)}
          />
        )}
      </AnimatePresence>

      {/* In-app Toast */}
      <AnimatePresence>
        {toastMsg && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="pointer-events-none absolute bottom-6 left-5 right-5 z-50 flex justify-center"
          >
            <div className="inline-flex items-center gap-2 rounded-full bg-[#111C16] px-4 py-2 text-xs font-semibold text-white shadow-lg text-center">
              <Smartphone className="h-3.5 w-3.5 text-[#00B14F] shrink-0" />
              <span>{toastMsg}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
