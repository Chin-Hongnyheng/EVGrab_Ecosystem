import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Banknote,
  BatteryCharging,
  CalendarClock,
  Car,
  CheckCircle2,
  ChevronRight,
  Clock,
  Gauge,
  Handshake,
  Leaf,
  Lock,
  MapPin,
  PlugZap,
  ShieldCheck,
  ShoppingBag,
  Users,
  Wallet,
  X,
  Zap,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { DriverProfile, Language } from '../types';
import {
  formatRiel,
  formatUsdFromKhr,
  GRAB_EV_DISCOUNT_PERCENT,
} from './EvChargingFlowView';

import grabEvHeroImg from '../assets/images/grab_ev_hero_1796970572352.jpg';
import evBydDolphinImg from '../assets/images/ev_byd_dolphin_1796970575062.jpg';
import evGacAionYImg from '../assets/images/ev_gac_aion_y_1796970576568.jpg';
import evChanganDeepalImg from '../assets/images/ev_changan_deepal_1796976185693.jpg';

const OFFICIAL_GRAB_LOGO_SRC = '/assets/aistudio/image_c58e3bd5.png';

export type EvDriverHubTab = 'manufacturers' | 'banks' | 'charging';

export const EvVehicleIcon: React.FC<{ className?: string }> = ({ className = 'h-6 w-6' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.9"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <path d="M5 11.5 6.8 6.8A2 2 0 0 1 8.67 5.5h6.66a2 2 0 0 1 1.87 1.3L19 11.5" />
    <rect x="3" y="11.5" width="18" height="6" rx="2" />
    <path d="M6 17.5V19.5" />
    <path d="M18 17.5V19.5" />
    <circle cx="6.8" cy="14.5" r="0.95" fill="currentColor" stroke="none" />
    <circle cx="17.2" cy="14.5" r="0.95" fill="currentColor" stroke="none" />
    <path
      d="M12.6 8.2 10.5 11.3h1.6l-.8 2.7 2.2-3.2h-1.6l.7-2.6Z"
      fill="currentColor"
      stroke="none"
    />
  </svg>
);

const ScooterIcon: React.FC<{ className?: string }> = ({ className = 'h-5 w-5' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.85"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <circle cx="6.5" cy="17.5" r="2.5" />
    <circle cx="18" cy="17.5" r="2.5" />
    <path d="M9 17.5h4.5l2.2-6.5h-4l-1.2 3.5H7.5" />
    <path d="M15.7 11 14.5 6.5h2.2" />
    <path d="M7.5 14.5 9 11h2.5" />
    <path d="M16.5 11.5h2.2a2.5 2.5 0 0 1 2.3 2.5v1" />
  </svg>
);

const TukTukIcon: React.FC<{ className?: string }> = ({ className = 'h-5 w-5' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.85"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <path d="M5 8.5h12.5a2 2 0 0 1 2 2v5.5H4.5V10.5a2 2 0 0 1 .5-2Z" />
    <path d="M6.5 8.5 8 5.5h8.5l1 3" />
    <path d="M11 8.5V16" />
    <circle cx="7.5" cy="17.5" r="2" />
    <circle cx="17" cy="17.5" r="2" />
  </svg>
);

const GridAllIcon: React.FC<{ className?: string }> = ({ className = 'h-4.5 w-4.5' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.9"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <rect x="4" y="4" width="6.5" height="6.5" rx="1.5" />
    <rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5" />
    <rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5" />
    <rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5" />
  </svg>
);

interface EvDriverHubViewProps {
  profile: DriverProfile;
  language: Language;
  driverEarningsKhr: number;
  initialTab?: EvDriverHubTab;
  initialProgramMode?: ProgramMode;
  initialBankId?: string;
  rentTrialClosedForever?: boolean;
  activeTrackedPlan?: {
    id: string;
    partnerName: string;
    title: string;
    planLabel: string;
  } | null;
  onTrackApplication?: (entry: {
    type: 'bank' | 'manufacturer';
    partnerName: string;
    title: string;
    subtitle: string;
    vehicleCategory: string;
    planLabel: string;
    detailNote: string;
    estAmountLabel: string;
  }) => void;
  onOpenTracking?: () => void;
  onOpenEvMap: (stationId?: string) => void;
  onOpenEarnings: () => void;
  onBack: () => void;
}

type ProgramMode = 'rent' | 'loan' | 'drive_to_own' | 'buy_direct';
type VehicleCategoryFilter = 'all' | '2W' | '3W' | '4W';
type BrandId = 'all' | 'BYD' | 'AION (GAC)' | 'Changan';
type PartnerBrandKey = Exclude<BrandId, 'all'>;

interface OfficialGrabEvModel {
  id: string;
  brandId: PartnerBrandKey;
  brandName: string;
  collabSummaryEn: string;
  collabSummaryKm: string;
  model: string;
  bodyStyleEn: string;
  bodyStyleKm: string;
  category: '4W';
  imageUrl: string;
  rangeKm: string;
  seatsLabel: string;
  chargeTimeLabel: string;
  batteryWarrantyLabel: string;
  specSummaryEn: string;
  serviceTier: string;
  originalPriceUsd: number;
  grabPartnerPriceUsd: number;
  rentDailyUsd: number;
  rentMonthlyUsd: number;
  rentDepositUsd: number;
  driveToOwnWeeklyUsd: number;
  driveToOwnDepositUsd: number;
  loanEstMonthlyUsd: number;
  highlightEn: string;
  highlightKm: string;
  perksEn: string[];
  perksKm: string[];
  locationEn: string;
  showroomShort: string;
}

interface BankPartnerOffer {
  id: string;
  bankName: string;
  programTitleEn: string;
  programTitleKm: string;
  accentBg: string;
  accentText: string;
  shortCode: string;
  interestRateAnnual: number;
  interestRatePct: string;
  minDownPaymentPctNum: number;
  minDownPaymentPct: string;
  maxTermMonths: number;
  processingFeeEn: string;
  processingFeeKm: string;
  approvalTimeEn: string;
  approvalTimeKm: string;
  eligibleCategories: Array<'2W' | '3W' | '4W'>;
  perkEn: string;
  perkKm: string;
}

const EV_LOAN_DOWN_OPTIONS = [10, 15, 20, 30] as const;
const EV_LOAN_TERM_OPTIONS = [24, 36, 48, 60] as const;

function calcEvLoanInstallment(
  vehiclePriceUsd: number,
  downPaymentPct: number,
  annualRatePct: number,
  termMonths: number
): { downPaymentUsd: number; principalUsd: number; monthlyUsd: number; weeklyUsd: number } {
  const downPaymentUsd = Math.round((vehiclePriceUsd * downPaymentPct) / 100);
  const principalUsd = Math.max(0, vehiclePriceUsd - downPaymentUsd);
  const r = annualRatePct / 100 / 12;
  if (r === 0 || termMonths <= 0) {
    const monthlyUsd = Math.round(principalUsd / Math.max(1, termMonths));
    return { downPaymentUsd, principalUsd, monthlyUsd, weeklyUsd: Math.round(monthlyUsd / 4.33) };
  }
  const factor = Math.pow(1 + r, termMonths);
  const monthlyUsd = Math.round((principalUsd * (r * factor)) / (factor - 1));
  return { downPaymentUsd, principalUsd, monthlyUsd, weeklyUsd: Math.round(monthlyUsd / 4.33) };
}

/**
 * Official Grab EV Brand Partners ONLY:
 * - BYD
 * - AION (GAC)
 * - Changan
 */
const OFFICIAL_GRAB_EV_MODELS: OfficialGrabEvModel[] = [
  {
    id: 'ev_byd_dolphin',
    brandId: 'BYD',
    brandName: 'BYD',
    collabSummaryEn: 'Official Grab × BYD EV Partner',
    collabSummaryKm: 'ដៃគូយុទ្ធសាស្ត្រផ្លូវការ Grab × BYD',
    model: 'BYD Dolphin',
    bodyStyleEn: '4W Electric Hatchback',
    bodyStyleKm: 'រថយន្តអគ្គិសនី ៤កង់',
    category: '4W',
    imageUrl: evBydDolphinImg,
    rangeKm: '410 km',
    seatsLabel: '5 Seats',
    chargeTimeLabel: '30m DC Fast',
    batteryWarrantyLabel: '8 yrs / 500k km',
    specSummaryEn: '410 km range · 5 seats · DC Fast Charge',
    serviceTier: 'GrabCar EV',
    originalPriceUsd: 29500,
    grabPartnerPriceUsd: 26500,
    rentDailyUsd: 18,
    rentMonthlyUsd: 450,
    rentDepositUsd: 150,
    driveToOwnWeeklyUsd: 135,
    driveToOwnDepositUsd: 250,
    loanEstMonthlyUsd: 398,
    highlightEn: 'Official Grab × BYD regional program with Blade Battery warranty & Eco Ride priority dispatch.',
    highlightKm: 'កម្មវិធីផ្លូវការ Grab × BYD ជាមួយការធានាអាគុយ Blade និងអាទិភាពទទួលជើង GrabEV។',
    perksEn: [
      'Extended BYD Blade Battery warranty (8 years / 500,000 km)',
      'Free 1st-year scheduled maintenance at BYD Russian Blvd center',
      'Save $3,000 exclusive partner discount + free AC home wallbox',
      '24/7 BYD roadside assistance & fast genuine parts support',
    ],
    perksKm: [
      'ធានាអាគុយ BYD Blade រយៈពេលវែង (៨ ឆ្នាំ / ៥០០,០០០ គ.ម)',
      'ថែទាំ និងត្រួតពិនិត្យបច្ចេកទេសឥតគិតថ្លៃឆ្នាំដំបូងនៅមជ្ឈមណ្ឌលមហាវិថីសហព័ន្ធរុស្ស៊ី',
      'បញ្ចុះតម្លៃដៃគូពិសេស $3,000 និងផ្តល់ជូនឧបករណ៍សាកភ្លើងនៅផ្ទះឥតគិតថ្លៃ',
      'ជំនួយសង្គ្រោះផ្លូវ ២៤ ម៉ោង និងផ្លាស់ប្តូរគ្រឿងបន្លាស់សុទ្ធរហ័ស',
    ],
    locationEn: 'BYD Partner Showroom · Russian Blvd, Phnom Penh',
    showroomShort: 'Russian Blvd',
  },
  {
    id: 'ev_gac_aion_y',
    brandId: 'AION (GAC)',
    brandName: 'AION (GAC)',
    collabSummaryEn: 'Official Grab × AION (GAC) Partner',
    collabSummaryKm: 'ដៃគូយុទ្ធសាស្ត្រផ្លូវការ Grab × AION (GAC)',
    model: 'AION Y Plus',
    bodyStyleEn: '4W Electric SUV',
    bodyStyleKm: 'រថយន្ត SUV អគ្គិសនី ៤កង់',
    category: '4W',
    imageUrl: evGacAionYImg,
    rangeKm: '490 km',
    seatsLabel: '5 Seats',
    chargeTimeLabel: '35m DC Fast',
    batteryWarrantyLabel: '8 yrs / 600k km',
    specSummaryEn: '490 km range · 5 seats · Smart Grab Cockpit',
    serviceTier: 'GrabCar Plus',
    originalPriceUsd: 32800,
    grabPartnerPriceUsd: 29800,
    rentDailyUsd: 20,
    rentMonthlyUsd: 495,
    rentDepositUsd: 180,
    driveToOwnWeeklyUsd: 145,
    driveToOwnDepositUsd: 300,
    loanEstMonthlyUsd: 447,
    highlightEn: 'Built-in Grab Driver cockpit display with spacious rear cabin eligible for GrabCar Plus & Airport VIP.',
    highlightKm: 'ភ្ជាប់កម្មវិធី Grab លើអេក្រង់រថយន្តផ្ទាល់ កាប៊ីនធំទូលាយសម្រាប់ GrabCar Plus និងជើងព្រលានយន្តហោះ។',
    perksEn: [
      'Extended Magazine Battery safety warranty (8 years / 600,000 km)',
      'Integrated factory Grab Driver navigation & cockpit display',
      'Free 1st-year scheduled maintenance at GAC AION Hun Sen Blvd (60m)',
      'Save $3,000 off retail + 490 km full-shift driving range',
    ],
    perksKm: [
      'ធានាអាគុយ Magazine Battery សុវត្ថិភាពខ្ពស់ (៨ ឆ្នាំ / ៦០០,០០០ គ.ម)',
      'ភ្ជាប់ផែនទី និងអេក្រង់កម្មវិធី Grab ពីរោងចក្រផ្ទាល់លើរថយន្ត',
      'ថែទាំឥតគិតថ្លៃឆ្នាំដំបូងនៅមជ្ឈមណ្ឌល GAC AION ផ្លូវ ៦០ ម៉ែត្រ',
      'បញ្ចុះតម្លៃដៃគូពិសេស $3,000 និងបើកបរបាន ៤៩០ គ.ម ពេញមួយវេន',
    ],
    locationEn: 'GAC AION Showroom · Hun Sen Blvd (60m), Phnom Penh',
    showroomShort: 'Hun Sen Blvd (60m)',
  },
  {
    id: 'ev_changan_deepal_s07',
    brandId: 'Changan',
    brandName: 'Changan',
    collabSummaryEn: 'Official Grab × Changan EV Partner',
    collabSummaryKm: 'ដៃគូយុទ្ធសាស្ត្រផ្លូវការ Grab × Changan',
    model: 'Changan Deepal S07',
    bodyStyleEn: '4W Electric Coupe SUV',
    bodyStyleKm: 'រថយន្ត Coupe SUV អគ្គិសនី',
    category: '4W',
    imageUrl: evChanganDeepalImg,
    rangeKm: '485 km',
    seatsLabel: '5 Seats',
    chargeTimeLabel: '32m DC Fast',
    batteryWarrantyLabel: '8 yrs / 500k km',
    specSummaryEn: '485 km range · 5 seats · GrabCar Plus & EV',
    serviceTier: 'GrabCar Plus',
    originalPriceUsd: 34900,
    grabPartnerPriceUsd: 31600,
    rentDailyUsd: 21,
    rentMonthlyUsd: 520,
    rentDepositUsd: 180,
    driveToOwnWeeklyUsd: 150,
    driveToOwnDepositUsd: 290,
    loanEstMonthlyUsd: 474,
    highlightEn: 'Official Grab × Changan EV fleet offer with executive comfort for premium GrabCar Plus earnings.',
    highlightKm: 'តម្លៃពិសេស Grab × Changan ជាមួយកាប៊ីនប្រណីតសម្រាប់បង្កើនចំណូល GrabCar Plus។',
    perksEn: [
      'Save $3,300 off retail through exclusive Changan partner pricing',
      '8-year / 500,000 km battery & electric powertrain warranty',
      'Free 1st-year maintenance & priority EV bay at Monivong Showroom',
      'Fast DC charging (30%–80% in 32 minutes) for minimal downtime',
    ],
    perksKm: [
      'បញ្ចុះតម្លៃដៃគូពិសេស $3,300 ផ្ទាល់ពីក្រុមហ៊ុន Changan Cambodia',
      'ធានាអាគុយ និងម៉ូទ័រអគ្គិសនីរយៈពេល ៨ ឆ្នាំ ឬ ៥០០,០០០ គ.ម',
      'ថែទាំឥតគិតថ្លៃឆ្នាំដំបូង និងសេវារហ័សនៅសាខាមហាវិថីព្រះមុនីវង្ស',
      'សាកភ្លើងលឿន DC (៣០%–៨០% ក្នុង ៣២ នាទី) កាត់បន្ថយពេលរង់ចាំ',
    ],
    locationEn: 'Changan Showroom · Monivong Blvd, Phnom Penh',
    showroomShort: 'Monivong Blvd',
  },
];

const GRAB_EXCLUSIVE_EV_ADVANTAGES = {
  en: [
    '0% Grab commission free for your entire first month',
    '10% EV charging discount at every partner charging station',
    'Priority Driver dispatch for GrabCar EV & Eco-Friendly Rides',
    'Extra weekly EV driver bonus incentives & zero-stress auto-deduct',
  ],
  km: [
    'ឥតគិតថ្លៃកម្រៃជើងសារ (0% Commission) សម្រាប់ខែដំបូងទាំងមូល',
    'បញ្ចុះតម្លៃសាកភ្លើង ១០% នៅគ្រប់ស្ថានីយ៍សាកភ្លើងដៃគូទាំងអស់',
    'ក្លាយជាអ្នកបើកបរអាទិភាព (Priority Driver) ទទួលជើង GrabCar EV និង Eco-Friendly មុនគេ',
    'ប្រាក់រង្វាន់លើកទឹកចិត្តប្រចាំសប្តាហ៍បន្ថែម និងប្រព័ន្ធកាត់ប្រាក់ស្វ័យប្រវត្តិងាយស្រួល',
  ],
};

const BANK_PARTNERS: BankPartnerOffer[] = [
  {
    id: 'bank_aba',
    bankName: 'ABA Bank',
    programTitleEn: 'ABA Green EV Auto Loan',
    programTitleKm: 'កម្ចីរថយន្តអគ្គិសនី ABA Green EV',
    accentBg: '#0B3B5B',
    accentText: '#FFFFFF',
    shortCode: 'ABA',
    interestRateAnnual: 0,
    interestRatePct: '0%/yr',
    minDownPaymentPctNum: 10,
    minDownPaymentPct: '10%',
    maxTermMonths: 60,
    processingFeeEn: '0.5% (50% off)',
    processingFeeKm: '០.៥% (បញ្ចុះ ៥០%)',
    approvalTimeEn: '48-hr fast approval',
    approvalTimeKm: 'អនុម័តរហ័ស ៤៨ ម៉ោង',
    eligibleCategories: ['4W', '3W'],
    perkEn: '0% Grab EV subsidy · accepts 6-month Grab earnings statement',
    perkKm: 'ការប្រាក់ ០% ពិសេស Grab EV · ទទួលរបាយការណ៍ចំណូល Grab ៦ខែ',
  },
  {
    id: 'bank_canadia',
    bankName: 'Canadia Bank',
    programTitleEn: 'Canadia Drive Green Auto Loan',
    programTitleKm: 'កម្ចីយានយន្តបៃតង ធនាគារកាណាឌីយ៉ា',
    accentBg: '#991B1B',
    accentText: '#FFFFFF',
    shortCode: 'CNB',
    interestRateAnnual: 2.9,
    interestRatePct: '2.9%/yr',
    minDownPaymentPctNum: 15,
    minDownPaymentPct: '15%',
    maxTermMonths: 60,
    processingFeeEn: '0% admin fee',
    processingFeeKm: 'ឥតគិតថ្លៃសេវា ០%',
    approvalTimeEn: '2 working days',
    approvalTimeKm: '២ ថ្ងៃធ្វើការ',
    eligibleCategories: ['4W'],
    perkEn: '0% loan admin fee + 1st-year auto insurance subsidy',
    perkKm: 'ឥតគិតថ្លៃសេវារដ្ឋបាល ០% + បញ្ចុះតម្លៃធានារ៉ាប់រងឆ្នាំដំបូង',
  },
  {
    id: 'bank_acleda',
    bankName: 'ACLEDA Bank',
    programTitleEn: 'ACLEDA Grab EV Partner Finance',
    programTitleKm: 'ហិរញ្ញប្បទានដៃគូ EV ធនាគារអេស៊ីលីដា',
    accentBg: '#163B6C',
    accentText: '#FCD34D',
    shortCode: 'ACL',
    interestRateAnnual: 3.5,
    interestRatePct: '3.5%/yr',
    minDownPaymentPctNum: 15,
    minDownPaymentPct: '15%',
    maxTermMonths: 60,
    processingFeeEn: '0% for Grab',
    processingFeeKm: '០% សម្រាប់ Grab',
    approvalTimeEn: '2–3 working days',
    approvalTimeKm: '២–៣ ថ្ងៃធ្វើការ',
    eligibleCategories: ['4W', '3W', '2W'],
    perkEn: '0% processing fee nationwide across all ACLEDA branches',
    perkKm: 'ឥតគិតថ្លៃសេវារៀបចំឯកសារ ០% គ្រប់សាខាទូទាំងប្រទេស',
  },
  {
    id: 'bank_sathapana',
    bankName: 'Sathapana Bank',
    programTitleEn: 'Sathapana Eco Mobility Loan',
    programTitleKm: 'កម្ចីយានយន្តបៃតង ធនាគារស្ថាបនា',
    accentBg: '#0C4A6E',
    accentText: '#FFFFFF',
    shortCode: 'SPN',
    interestRateAnnual: 3.9,
    interestRatePct: '3.9%/yr',
    minDownPaymentPctNum: 15,
    minDownPaymentPct: '15%',
    maxTermMonths: 60,
    processingFeeEn: '0.5% flat',
    processingFeeKm: '០.៥% ថេរ',
    approvalTimeEn: '2 working days',
    approvalTimeKm: '២ ថ្ងៃធ្វើការ',
    eligibleCategories: ['3W', '4W'],
    perkEn: 'Flexible weekly or monthly installment for BYD, AION (GAC) & Changan',
    perkKm: 'អាចបង់ប្រចាំសប្តាហ៍ ឬប្រចាំខែ សម្រាប់ BYD, AION (GAC) និង Changan',
  },
  {
    id: 'bank_wing',
    bankName: 'Wing Bank',
    programTitleEn: 'Wing Grab Driver EV Loan',
    programTitleKm: 'កម្ចី EV អ្នកបើកបរ Grab ធនាគារវីង',
    accentBg: '#69B42E',
    accentText: '#FFFFFF',
    shortCode: 'WING',
    interestRateAnnual: 4.5,
    interestRatePct: '4.5%/yr',
    minDownPaymentPctNum: 10,
    minDownPaymentPct: '10%',
    maxTermMonths: 48,
    processingFeeEn: '0% pre-check',
    processingFeeKm: '០% ពិនិត្យបឋម',
    approvalTimeEn: 'Same-day pre-check',
    approvalTimeKm: 'ពិនិត្យបឋមក្នុងថ្ងៃតែមួយ',
    eligibleCategories: ['2W', '3W', '4W'],
    perkEn: 'Auto-repayment directly from Wing / Grab Driver Cash Wallet',
    perkKm: 'បង់រំលស់ស្វ័យប្រវត្តិផ្ទាល់ពីកាបូបលុយ Wing / Grab',
  },
];

const OFFICIAL_BRAND_FILTERS: Array<{ id: BrandId; label: string }> = [
  { id: 'all', label: 'All Partners' },
  { id: 'BYD', label: 'BYD' },
  { id: 'AION (GAC)', label: 'AION (GAC)' },
  { id: 'Changan', label: 'Changan' },
];

const PartnerBrandMark: React.FC<{ brandId: PartnerBrandKey; size?: 'sm' | 'md' }> = ({
  brandId,
  size = 'md',
}) => {
  const isSm = size === 'sm';
  switch (brandId) {
    case 'BYD':
      return (
        <span
          className={`font-sans font-black tracking-[0.14em] text-[#D91E2A] leading-none ${
            isSm ? 'text-[13px]' : 'text-[16px]'
          }`}
        >
          BYD
        </span>
      );
    case 'AION (GAC)':
      return (
        <span className="inline-flex items-baseline gap-1 leading-none">
          <span
            className={`font-black tracking-[0.06em] text-[#0284C7] ${
              isSm ? 'text-[12.5px]' : 'text-[15.5px]'
            }`}
          >
            AION
          </span>
          <span className={`font-bold text-[#475569] ${isSm ? 'text-[9.5px]' : 'text-[10.5px]'}`}>
            (GAC)
          </span>
        </span>
      );
    case 'Changan':
      return (
        <span className="inline-flex items-center gap-1 leading-none">
          <svg
            viewBox="0 0 18 18"
            fill="none"
            className={isSm ? 'h-3.5 w-3.5 text-[#1E3A8A]' : 'h-4 w-4 text-[#1E3A8A]'}
            aria-hidden="true"
          >
            <path
              d="M3.5 4.2 9 14.5l5.5-10.3h-2.6L9 10.1 6.1 4.2H3.5Z"
              fill="currentColor"
            />
          </svg>
          <span
            className={`font-sans font-black tracking-[0.08em] text-[#1E3A8A] ${
              isSm ? 'text-[12px]' : 'text-[14px]'
            }`}
          >
            CHANGAN
          </span>
        </span>
      );
  }
};

export const EvDriverHubView: React.FC<EvDriverHubViewProps> = ({
  profile,
  language,
  driverEarningsKhr,
  initialTab = 'manufacturers',
  initialProgramMode,
  initialBankId,
  rentTrialClosedForever = false,
  activeTrackedPlan = null,
  onTrackApplication,
  onOpenTracking,
  onOpenEvMap,
  onOpenEarnings,
  onBack,
}) => {
  const isLockedByActivePlan = Boolean(activeTrackedPlan);
  const activeTrackedMode: ProgramMode | null = useMemo(() => {
    if (!activeTrackedPlan) return null;
    const label = activeTrackedPlan.planLabel.toLowerCase();
    if (label.includes('drive to own')) return 'drive_to_own';
    if (label.includes('buy direct')) return 'buy_direct';
    if (label.includes('rental') || label.includes('trial')) return 'rent';
    return 'loan';
  }, [activeTrackedPlan]);

  const defaultBank =
    BANK_PARTNERS.find((b) => b.id === initialBankId) ?? BANK_PARTNERS[0];

  const resolvedDefaultMode: ProgramMode =
    activeTrackedMode ??
    (initialProgramMode && !(rentTrialClosedForever && initialProgramMode === 'rent')
      ? initialProgramMode
      : initialTab === 'banks' || rentTrialClosedForever
      ? 'loan'
      : 'rent');

  const [programMode, setProgramMode] = useState<ProgramMode>(resolvedDefaultMode);
  const [categoryFilter, setCategoryFilter] = useState<VehicleCategoryFilter>('all');
  const [brandFilter, setBrandFilter] = useState<BrandId>('all');
  const [showBenefitsSheet, setShowBenefitsSheet] = useState(initialTab === 'charging');

  // Dedicated Vehicle Detail Page state
  const [selectedEvDetail, setSelectedEvDetail] = useState<OfficialGrabEvModel | null>(null);
  const [detailPlan, setDetailPlan] = useState<ProgramMode>(resolvedDefaultMode);
  const [detailBankId, setDetailBankId] = useState<string>(defaultBank.id);
  const [detailDownPct, setDetailDownPct] = useState<number>(defaultBank.minDownPaymentPctNum);
  const [detailTermMonths, setDetailTermMonths] = useState<number>(defaultBank.maxTermMonths);
  const [detailCbcStatus, setDetailCbcStatus] = useState<string>('No active loans');
  const [readinessAnswer, setReadinessAnswer] = useState<string>('Yes, ready');
  const [submittedKeys, setSubmittedKeys] = useState<Set<string>>(() => new Set());

  const filteredModels = useMemo(() => {
    return OFFICIAL_GRAB_EV_MODELS.filter((item) => {
      if (categoryFilter !== 'all' && item.category !== categoryFilter) return false;
      if (brandFilter !== 'all' && item.brandId !== brandFilter) return false;
      return true;
    });
  }, [categoryFilter, brandFilter]);

  const groupedSections = useMemo(() => {
    const order: Array<{ key: '4W'; en: string; km: string }> = [
      { key: '4W', en: '4W – Electric Car', km: '៤កង់ – រថយន្តអគ្គិសនី' },
    ];
    return order
      .map((sec) => ({
        ...sec,
        items: filteredModels.filter((m) => m.category === sec.key),
      }))
      .filter((sec) => sec.items.length > 0);
  }, [filteredModels]);

  const openVehicleDetailPage = (model: OfficialGrabEvModel) => {
    setSelectedEvDetail(model);
    setDetailPlan(programMode);
    setDetailBankId(defaultBank.id);
    setDetailDownPct(defaultBank.minDownPaymentPctNum);
    setDetailTermMonths(defaultBank.maxTermMonths);
    setDetailCbcStatus('No active loans');
    setReadinessAnswer('Yes, ready');
  };

  const handleSelectDetailBank = (bank: BankPartnerOffer) => {
    setDetailBankId(bank.id);
    if (detailDownPct < bank.minDownPaymentPctNum) {
      setDetailDownPct(bank.minDownPaymentPctNum);
    }
    if (detailTermMonths > bank.maxTermMonths) {
      setDetailTermMonths(bank.maxTermMonths);
    }
  };

  const selectedDetailBank =
    BANK_PARTNERS.find((b) => b.id === detailBankId) ?? BANK_PARTNERS[0];

  const effectiveDownPct = Math.max(detailDownPct, selectedDetailBank.minDownPaymentPctNum);
  const effectiveTermMonths = Math.min(detailTermMonths, selectedDetailBank.maxTermMonths);

  const liveLoanCalc = selectedEvDetail
    ? calcEvLoanInstallment(
        selectedEvDetail.grabPartnerPriceUsd,
        effectiveDownPct,
        selectedDetailBank.interestRateAnnual,
        effectiveTermMonths
      )
    : null;

  const detailSubmissionKey = selectedEvDetail
    ? detailPlan === 'loan'
      ? `${selectedEvDetail.id}_loan_${selectedDetailBank.id}`
      : `${selectedEvDetail.id}_${detailPlan}`
    : '';
  const isDetailSubmitted = detailSubmissionKey ? submittedKeys.has(detailSubmissionKey) : false;

  const handleSubmitDetailRequest = () => {
    if (!selectedEvDetail || isDetailSubmitted || isLockedByActivePlan) return;
    if (detailPlan === 'rent' && rentTrialClosedForever) return;

    if (detailPlan === 'loan' && liveLoanCalc) {
      onTrackApplication?.({
        type: 'bank',
        partnerName: selectedDetailBank.bankName,
        title: `${selectedDetailBank.programTitleEn} · ${selectedEvDetail.model}`,
        subtitle: selectedDetailBank.approvalTimeEn,
        vehicleCategory: selectedEvDetail.category,
        planLabel: `${selectedDetailBank.interestRatePct} · Down ${effectiveDownPct}% ($${liveLoanCalc.downPaymentUsd.toLocaleString('en-US')}) · ${effectiveTermMonths}m`,
        detailNote: `Vehicle: ${selectedEvDetail.brandName} · CBC: ${detailCbcStatus}`,
        estAmountLabel: `~$${liveLoanCalc.monthlyUsd}/mo (~$${liveLoanCalc.weeklyUsd}/wk)`,
      });
    } else {
      const savings = selectedEvDetail.originalPriceUsd - selectedEvDetail.grabPartnerPriceUsd;
      const planLabel =
        detailPlan === 'rent'
          ? 'EV Rental (15-Day Trial / Monthly)'
          : detailPlan === 'drive_to_own'
          ? 'Drive to Own'
          : `Buy Direct (Save $${savings.toLocaleString('en-US')})`;
      const estAmountLabel =
        detailPlan === 'rent'
          ? `$${selectedEvDetail.rentDailyUsd}/day · $${selectedEvDetail.rentMonthlyUsd}/mo`
          : detailPlan === 'drive_to_own'
          ? `$${selectedEvDetail.driveToOwnWeeklyUsd}/wk · Dep $${selectedEvDetail.driveToOwnDepositUsd}`
          : `$${selectedEvDetail.grabPartnerPriceUsd.toLocaleString('en-US')} Grab Price`;

      onTrackApplication?.({
        type: 'manufacturer',
        partnerName: selectedEvDetail.brandName,
        title: selectedEvDetail.model,
        subtitle: selectedEvDetail.collabSummaryEn,
        vehicleCategory: selectedEvDetail.category,
        planLabel,
        detailNote:
          detailPlan === 'buy_direct'
            ? selectedEvDetail.locationEn
            : `Deposit check: ${readinessAnswer}`,
        estAmountLabel,
      });
    }

    setSubmittedKeys((prev) => new Set(prev).add(detailSubmissionKey));
  };

  return (
    <motion.div
      initial={{ x: '100%' }}
      animate={{ x: 0 }}
      exit={{ x: '100%' }}
      transition={{ type: 'spring', stiffness: 380, damping: 36, mass: 0.9 }}
      className="absolute inset-0 z-40 flex flex-col bg-[#F4F7F5] overflow-hidden"
    >
      {/* ==================== MAIN CATALOG SCROLL VIEW ==================== */}
      <div className="flex-1 overflow-y-auto pb-8 no-scrollbar [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {/* HERO BANNER */}
        <div className="relative h-[236px] w-full overflow-hidden bg-[#EAF6EF]">
          <img
            src={grabEvHeroImg}
            alt="Grab EV Program electric vehicle fleet"
            referrerPolicy="no-referrer"
            className="absolute inset-0 h-full w-full object-cover object-right"
          />
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'linear-gradient(96deg, rgba(255,255,255,0.96) 0%, rgba(255,255,255,0.82) 44%, rgba(255,255,255,0.18) 72%, rgba(255,255,255,0.02) 100%)',
            }}
          />
          <div
            className="pointer-events-none absolute inset-x-0 top-0 h-20"
            style={{
              background:
                'linear-gradient(180deg, rgba(255,255,255,0.8) 0%, rgba(255,255,255,0) 100%)',
            }}
          />

          {/* Top Bar inside Hero: Back Button + Official Grab Logo ONLY */}
          <div className="relative z-10 flex items-center gap-3 px-3.5 pt-3.5">
            <button
              type="button"
              onClick={onBack}
              aria-label="Back"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/95 text-[#111C16] shadow-sm border border-black/5 active:scale-95 transition-transform"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <img
              src={OFFICIAL_GRAB_LOGO_SRC}
              alt="Grab"
              referrerPolicy="no-referrer"
              className="h-[26px] w-auto object-contain"
            />
          </div>

          {/* Hero Copy overlaid cleanly on Car Photo */}
          <div className="relative z-10 mt-4 max-w-[68%] px-4">
            <h1 className="text-[24px] font-black tracking-tight text-[#0F1F17] leading-[1.18] [text-wrap:balance]">
              {language === 'km' ? 'កម្មវិធី Grab EV' : 'Grab EV Program'}
            </h1>
            <p className="mt-1 text-[13.5px] font-semibold text-[#2E4639] leading-snug">
              {language === 'km'
                ? 'បើកបរបៃតង។ រកចំណូលបានច្រើនជាងមុន។'
                : 'Drive greener. Earn more.'}
            </p>
            <p className="mt-1.5 text-[11px] font-extrabold text-[#00873C]">
              {language === 'km'
                ? 'ដៃគូផ្លូវការ៖ BYD · AION (GAC) · Changan'
                : 'Official partners: BYD · AION (GAC) · Changan'}
            </p>
          </div>
        </div>

        {/* FLOATING 4-MODE PROGRAM BAR */}
        <div className="relative z-20 -mt-7 px-3.5">
          <div className="grid grid-cols-4 rounded-2xl bg-white p-1 shadow-[0_8px_24px_rgba(12,35,22,0.08)] border border-[#E5EFEA]">
            {(
              [
                { id: 'rent', en: 'Rent', km: 'ជួល', icon: Car },
                { id: 'loan', en: 'Loan', km: 'កម្ចី', icon: Banknote },
                { id: 'drive_to_own', en: 'Drive to Own', km: 'បង់រំលស់', icon: Handshake },
                { id: 'buy_direct', en: 'Buy Direct', km: 'ទិញផ្ទាល់', icon: ShoppingBag },
              ] as const
            ).map((mode) => {
              const Icon = mode.icon;
              const isLockedRent = mode.id === 'rent' && rentTrialClosedForever;
              const isDisabledByOtherActive =
                activeTrackedMode !== null && activeTrackedMode !== mode.id;
              const isDisabled = isLockedRent || isDisabledByOtherActive;
              const active =
                (activeTrackedMode ? activeTrackedMode === mode.id : programMode === mode.id) &&
                !isDisabled;
              return (
                <button
                  key={mode.id}
                  type="button"
                  disabled={isDisabled}
                  onClick={() => {
                    if (!isDisabled) setProgramMode(mode.id);
                  }}
                  className={`relative flex min-h-[60px] flex-col items-center justify-center gap-1 rounded-xl px-1 py-2 transition-colors ${
                    isDisabled
                      ? 'opacity-40 cursor-not-allowed text-[#7C8E84]'
                      : active
                      ? 'bg-[#ECF8F1] text-[#00873C]'
                      : 'text-[#4B5E53] active:bg-[#F5F8F6]'
                  }`}
                >
                  {isDisabledByOtherActive ? (
                    <Lock className="h-[18px] w-[18px] shrink-0 text-[#86978D]" />
                  ) : (
                    <Icon
                      className={`h-[20px] w-[20px] shrink-0 ${
                        active ? 'text-[#00B14F]' : 'text-[#5C7065]'
                      }`}
                    />
                  )}
                  <span className="text-[11px] font-extrabold leading-none whitespace-nowrap">
                    {isLockedRent
                      ? language === 'km'
                        ? 'បានបិទ'
                        : 'Closed'
                      : language === 'km'
                      ? mode.km
                      : mode.en}
                  </span>
                  {active && (
                    <span className="absolute bottom-0 left-2.5 right-2.5 h-[3px] rounded-full bg-[#00B14F]" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* ACTIVE TRACKING LOCK BANNER */}
        {activeTrackedPlan && (
          <div className="mt-3.5 px-3.5">
            <div className="rounded-2xl border border-[#C6EBD4] bg-[#ECF8F1] p-3.5 space-y-2.5">
              <div className="flex items-start gap-2.5">
                <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white text-[#00873C] shadow-2xs">
                  <Lock className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-[12.5px] font-extrabold text-[#007032]">
                    {language === 'km'
                      ? 'មានគម្រោងកំពុងតាមដាន — ជម្រើសផ្សេងត្រូវបានបិទ'
                      : 'Tracking Active — Other Options Disabled'}
                  </p>
                  <p className="mt-0.5 text-[11.5px] text-[#2F533E] leading-snug">
                    {language === 'km'
                      ? `អ្នកកំពុងមានគម្រោង ${activeTrackedPlan.title} (${activeTrackedPlan.partnerName})។ មិនអាចស្នើគម្រោងផ្សេងទៀតបានទេ រហូតដល់គម្រោងនេះបញ្ចប់។`
                      : `Your ${activeTrackedPlan.title} (${activeTrackedPlan.partnerName}) plan is active in Tracking. Other options are locked until it completes.`}
                  </p>
                </div>
              </div>
              {onOpenTracking && (
                <button
                  type="button"
                  onClick={onOpenTracking}
                  className="flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-xl bg-[#00B14F] text-[12.5px] font-extrabold text-white active:scale-[0.98] transition-transform"
                >
                  <span>{language === 'km' ? 'បើកទំព័រតាមដាន' : 'Open Tracking'}</span>
                  <ChevronRight className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        )}

        {/* VEHICLE TYPE SELECTOR (ALL / 2W / 3W / 4W) */}
        <div className="mt-4 px-3.5">
          <div className="grid grid-cols-4 gap-2">
            {(
              [
                { id: 'all', title: language === 'km' ? 'ទាំងអស់' : 'All', sub: 'EVs', icon: GridAllIcon },
                { id: '2W', title: '2W', sub: language === 'km' ? 'ម៉ូតូ' : 'Moto', icon: ScooterIcon },
                { id: '3W', title: '3W', sub: language === 'km' ? 'កង់បី' : 'Tuk-tuk', icon: TukTukIcon },
                { id: '4W', title: '4W', sub: language === 'km' ? 'រថយន្ត' : 'Car', icon: Car },
              ] as const
            ).map((cat) => {
              const Icon = cat.icon;
              const active = categoryFilter === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategoryFilter(cat.id)}
                  className={`flex min-h-[48px] items-center justify-center gap-1.5 rounded-xl border px-2 py-2 transition-all active:scale-[0.98] ${
                    active
                      ? 'border-[#00B14F] bg-[#ECF8F1] text-[#007032] shadow-2xs'
                      : 'border-[#E3EBE6] bg-white text-[#33463B]'
                  }`}
                >
                  <Icon
                    className={`h-[18px] w-[18px] shrink-0 ${
                      active ? 'text-[#00B14F]' : 'text-[#5C7065]'
                    }`}
                  />
                  <div className="text-left leading-tight">
                    <p className="text-[12px] font-extrabold whitespace-nowrap">{cat.title}</p>
                    <p className="text-[9.5px] font-semibold opacity-75 whitespace-nowrap">
                      {cat.sub}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* OFFICIAL BRAND PARTNER FILTER ROW — GRAB GREEN ACTIVE STATE (NO BLACK!) */}
        <div className="mt-2.5 px-3.5">
          <div className="grid grid-cols-4 gap-1.5">
            {OFFICIAL_BRAND_FILTERS.map((brand) => {
              const active = brandFilter === brand.id;
              return (
                <button
                  key={brand.id}
                  type="button"
                  onClick={() => {
                    setBrandFilter(brand.id);
                    if (categoryFilter === '2W' || categoryFilter === '3W') {
                      setCategoryFilter('4W');
                    }
                  }}
                  className={`min-h-[36px] rounded-xl px-2 py-1.5 text-[11.5px] font-extrabold transition-all whitespace-nowrap truncate border ${
                    active
                      ? 'border-[#00B14F] bg-[#00B14F] text-white shadow-[0_3px_10px_rgba(0,177,79,0.2)]'
                      : 'border-[#E3EBE6] bg-white text-[#3D5246]'
                  }`}
                >
                  {brand.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* ==================== REDESIGNED PROFESSIONAL VEHICLE CARDS ==================== */}
        <div className="mt-4 px-3.5 space-y-4">
          {groupedSections.length === 0 ? (
            <div className="rounded-2xl border border-[#E3EBE6] bg-white p-6 text-center space-y-3 shadow-[0_2px_10px_rgba(12,35,22,0.04)]">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#ECF8F1] text-[#00873C]">
                {categoryFilter === '2W' ? (
                  <ScooterIcon className="h-6 w-6" />
                ) : (
                  <TukTukIcon className="h-6 w-6" />
                )}
              </div>
              <div className="space-y-1">
                <p className="text-[15px] font-extrabold text-[#111C16]">
                  {language === 'km'
                    ? `ដៃគូ ${categoryFilter} EV កំពុងមកដល់ឆាប់ៗ`
                    : `${categoryFilter} EV Partners Coming Soon`}
                </p>
                <p className="text-[12px] text-[#5C7065]">
                  {language === 'km'
                    ? 'បច្ចុប្បន្នមានរថយន្ត 4W ពីដៃគូផ្លូវការ BYD, AION (GAC) និង Changan។'
                    : 'Available official Grab EV partners are BYD, AION (GAC), and Changan 4W electric cars.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setCategoryFilter('all');
                  setBrandFilter('all');
                }}
                className="inline-flex min-h-[42px] items-center justify-center rounded-xl bg-[#00B14F] px-5 text-[12.5px] font-extrabold text-white shadow-[0_4px_12px_rgba(0,177,79,0.2)]"
              >
                {language === 'km' ? 'បង្ហាញរថយន្ត 4W ទាំងអស់' : 'View All Partner EVs'}
              </button>
            </div>
          ) : (
            groupedSections.map((section) => (
              <section key={section.key} className="space-y-3">
                {/* Clean Section Header */}
                <div className="flex items-center justify-between px-0.5">
                  <h2 className="text-[15.5px] font-black tracking-tight text-[#111C16]">
                    {language === 'km' ? section.km : section.en}
                  </h2>
                  <span className="text-[11.5px] font-semibold text-[#5C7065]">
                    {section.items.length}{' '}
                    {language === 'km' ? 'ម៉ូដែលផ្លូវការ' : 'official models'}
                  </span>
                </div>

                {/* Redesigned Full-Bleed Showroom Cards */}
                <div className="space-y-4">
                  {section.items.map((ev) => {
                    const savingsUsd = ev.originalPriceUsd - ev.grabPartnerPriceUsd;
                    const anySubmitted =
                      submittedKeys.has(`${ev.id}_rent`) ||
                      submittedKeys.has(`${ev.id}_drive_to_own`) ||
                      submittedKeys.has(`${ev.id}_buy_direct`) ||
                      BANK_PARTNERS.some((b) => submittedKeys.has(`${ev.id}_loan_${b.id}`));

                    const cardLoanCalc = calcEvLoanInstallment(
                      ev.grabPartnerPriceUsd,
                      defaultBank.minDownPaymentPctNum,
                      defaultBank.interestRateAnnual,
                      defaultBank.maxTermMonths
                    );

                    const planRateValue =
                      programMode === 'rent'
                        ? `$${ev.rentDailyUsd}`
                        : programMode === 'drive_to_own'
                        ? `$${ev.driveToOwnWeeklyUsd}`
                        : programMode === 'loan'
                        ? `~$${cardLoanCalc.monthlyUsd}`
                        : `$${ev.grabPartnerPriceUsd.toLocaleString('en-US')}`;

                    const planRateUnit =
                      programMode === 'rent'
                        ? language === 'km'
                          ? '/ថ្ងៃ'
                          : '/day'
                        : programMode === 'drive_to_own'
                        ? language === 'km'
                          ? '/សប្តាហ៍'
                          : '/wk'
                        : programMode === 'loan'
                        ? language === 'km'
                          ? '/ខែ'
                          : '/mo'
                        : '';

                    const planRateCaption =
                      programMode === 'rent'
                        ? language === 'km'
                          ? `ឬ $${ev.rentMonthlyUsd}/ខែ`
                          : `or $${ev.rentMonthlyUsd}/mo`
                        : programMode === 'drive_to_own'
                        ? language === 'km'
                          ? `កក់ $${ev.driveToOwnDepositUsd}`
                          : `Deposit $${ev.driveToOwnDepositUsd}`
                        : programMode === 'loan'
                        ? `${defaultBank.shortCode} · ${defaultBank.interestRatePct} · ${defaultBank.maxTermMonths}m`
                        : language === 'km'
                        ? 'តម្លៃទិញសាច់ប្រាក់'
                        : 'Grab cash deal';

                    return (
                      <article
                        key={ev.id}
                        role="button"
                        tabIndex={0}
                        onClick={() => openVehicleDetailPage(ev)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            openVehicleDetailPage(ev);
                          }
                        }}
                        className="group cursor-pointer overflow-hidden rounded-[24px] bg-white border border-[#E4EDE7] shadow-[0_8px_24px_rgba(15,31,23,0.06)] transition-transform duration-150 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-[#00B14F]"
                      >
                        {/* 1. Full-Bleed Edge-to-Edge Studio Photography */}
                        <div className="relative h-[204px] w-full overflow-hidden bg-[#F4F6F5]">
                          <img
                            src={ev.imageUrl}
                            alt={`${ev.brandName} ${ev.model}`}
                            referrerPolicy="no-referrer"
                            className="h-full w-full object-cover object-[50%_62%] transition-transform duration-300 group-hover:scale-[1.03]"
                          />

                          {/* Soft top studio scrim for crisp overlay legibility */}
                          <div className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-white/85 via-white/35 to-transparent" />

                          {/* Seamless bottom studio floor melt into white card body */}
                          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-white via-white/40 to-transparent" />

                          {/* Top Row Overlay: Authentic Brand Mark (Left) + Grab Savings (Right) */}
                          <div className="absolute inset-x-4 top-3.5 z-10 flex items-center justify-between gap-2">
                            <PartnerBrandMark brandId={ev.brandId} />
                            <span className="text-[12px] font-extrabold tracking-tight text-[#00873C] tabular-nums">
                              {language === 'km'
                                ? `សន្សំ $${savingsUsd.toLocaleString('en-US')}`
                                : `Save $${savingsUsd.toLocaleString('en-US')}`}
                            </span>
                          </div>
                        </div>

                        {/* 2. Clean Editorial Content */}
                        <div className="px-4 pt-1 pb-4 space-y-3.5">
                          {/* Title + Service Tier + Unboxed Specs */}
                          <div className="space-y-1.5">
                            <div className="flex items-baseline justify-between gap-2">
                              <h3 className="text-[19px] font-black tracking-tight text-[#0F1F17] leading-tight truncate">
                                {ev.model}
                              </h3>
                              <span className="text-[11.5px] font-bold text-[#00873C] whitespace-nowrap shrink-0">
                                {ev.serviceTier}
                              </span>
                            </div>

                            <div className="flex items-center gap-2 text-[12px] font-medium text-[#5A6E63]">
                              <span>{ev.rangeKm}</span>
                              <span aria-hidden="true" className="text-[#C7D3CC]">
                                ·
                              </span>
                              <span>{ev.seatsLabel}</span>
                              <span aria-hidden="true" className="text-[#C7D3CC]">
                                ·
                              </span>
                              <span className="truncate">{ev.chargeTimeLabel}</span>
                            </div>
                          </div>

                          {/* Balanced Pricing Row (Clean Sans-Serif Tabular Numerals) */}
                          <div className="flex items-end justify-between gap-3 border-t border-[#EFF4F1] pt-3">
                            <div>
                              <p className="text-[11px] font-semibold text-[#667A6F]">
                                {language === 'km' ? 'តម្លៃដៃគូ Grab' : 'Grab Partner Price'}
                              </p>
                              <div className="mt-0.5 flex items-baseline gap-2">
                                <span className="text-[21px] font-black tracking-tight text-[#00873C] leading-none tabular-nums">
                                  ${ev.grabPartnerPriceUsd.toLocaleString('en-US')}
                                </span>
                                <span className="text-[12.5px] font-medium text-[#95A49B] line-through tabular-nums">
                                  ${ev.originalPriceUsd.toLocaleString('en-US')}
                                </span>
                              </div>
                            </div>

                            <div className="text-right">
                              <p className="text-[19px] font-black tracking-tight text-[#0F1F17] leading-none tabular-nums">
                                {planRateValue}
                                <span className="text-[12px] font-semibold text-[#5A6E63]">
                                  {planRateUnit}
                                </span>
                              </p>
                              <p className="mt-1 text-[11.5px] font-bold text-[#00873C] tabular-nums">
                                {planRateCaption}
                              </p>
                            </div>
                          </div>

                          {/* Clean Hairline Footer: Location + Primary Action */}
                          <div className="flex items-center justify-between gap-3 border-t border-[#EFF4F1] pt-3">
                            <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#5A6E63] min-w-0">
                              <MapPin className="h-3.5 w-3.5 shrink-0 text-[#00B14F]" />
                              <span className="truncate">{ev.showroomShort}</span>
                            </span>

                            <span
                              className={`inline-flex min-h-[42px] items-center justify-center gap-1 rounded-xl px-4 text-[13px] font-extrabold whitespace-nowrap shrink-0 transition-colors ${
                                anySubmitted
                                  ? 'bg-[#ECF8F1] text-[#00873C] border border-[#00B14F]'
                                  : 'bg-[#00B14F] text-white shadow-[0_6px_14px_rgba(0,177,79,0.22)]'
                              }`}
                            >
                              {anySubmitted && <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />}
                              <span>
                                {anySubmitted
                                  ? language === 'km'
                                    ? 'បានផ្ញើសំណើ'
                                    : 'Requested'
                                  : language === 'km'
                                  ? 'មើលលម្អិត'
                                  : 'View Details'}
                              </span>
                              {!anySubmitted && <ChevronRight className="h-4 w-4 shrink-0" />}
                            </span>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </section>
            ))
          )}
        </div>

        {/* EXCLUSIVE GRAB EV BENEFITS BANNER */}
        <div className="mt-5 px-3.5">
          <button
            type="button"
            onClick={() => setShowBenefitsSheet(true)}
            className="w-full rounded-2xl bg-[#E3F6EA] border border-[#C6EBD4] px-4 py-3.5 text-left flex items-center justify-between gap-3 active:scale-[0.99] transition-transform"
          >
            <div className="flex items-center gap-3 min-w-0">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-[#00B14F] shadow-2xs">
                <Leaf className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <p className="text-[14px] font-extrabold text-[#111C16] truncate">
                  {language === 'km' ? 'អត្ថប្រយោជន៍ផ្តាច់មុខ Grab EV' : 'Exclusive Grab EV Benefits'}
                </p>
                <p className="text-[11.5px] font-medium text-[#2E543E] truncate">
                  {language === 'km'
                    ? `បញ្ចុះតម្លៃសាកភ្លើង ${GRAB_EV_DISCOUNT_PERCENT}% នៅ Charge+ និង UnifyCharge`
                    : `${GRAB_EV_DISCOUNT_PERCENT}% off charging at Charge+ & UnifyCharge`}
                </p>
              </div>
            </div>
            <span className="inline-flex items-center gap-0.5 text-[12px] font-extrabold text-[#00873C] whitespace-nowrap shrink-0">
              <span>{language === 'km' ? 'មើលបន្ថែម' : 'Learn more'}</span>
              <ChevronRight className="h-4 w-4" />
            </span>
          </button>
        </div>
      </div>

      {/* ==================== DEDICATED FULL-SCREEN VEHICLE DETAIL PAGE ==================== */}
      <AnimatePresence>
        {selectedEvDetail && (
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 380, damping: 36, mass: 0.9 }}
            className="absolute inset-0 z-50 flex flex-col bg-[#F5F8F6] overflow-hidden"
          >
            {/* Top Navigation Bar */}
            <header className="flex h-[56px] shrink-0 items-center justify-between border-b border-[#E8EFEA] bg-white px-3.5">
              <div className="flex items-center gap-2.5 min-w-0">
                <button
                  type="button"
                  onClick={() => setSelectedEvDetail(null)}
                  aria-label="Back to EV list"
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[#111C16] active:bg-[#F2F6F4]"
                >
                  <ArrowLeft className="h-5 w-5" />
                </button>
                <div className="min-w-0">
                  <p className="text-[15.5px] font-black text-[#0F1F17] leading-tight truncate">
                    {selectedEvDetail.model}
                  </p>
                  <p className="text-[11px] font-semibold text-[#00873C] truncate">
                    {language === 'km'
                      ? selectedEvDetail.collabSummaryKm
                      : selectedEvDetail.collabSummaryEn}
                  </p>
                </div>
              </div>
              <img
                src={OFFICIAL_GRAB_LOGO_SRC}
                alt="Grab"
                referrerPolicy="no-referrer"
                className="h-[20px] w-auto shrink-0 object-contain"
              />
            </header>

            {/* Scrollable Detail Content */}
            <div className="flex-1 overflow-y-auto pb-5 no-scrollbar [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {/* 1. Full-Bleed Studio Vehicle Showcase */}
              <div className="bg-white border-b border-[#E7EFEA]">
                <div className="relative h-[228px] w-full overflow-hidden bg-[#F4F6F5]">
                  <img
                    src={selectedEvDetail.imageUrl}
                    alt={`${selectedEvDetail.brandName} ${selectedEvDetail.model}`}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover object-[50%_62%]"
                  />
                  <div className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-white/85 via-white/30 to-transparent" />
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-white via-white/40 to-transparent" />

                  <div className="absolute inset-x-4 top-3.5 z-10 flex items-center justify-between gap-2">
                    <PartnerBrandMark brandId={selectedEvDetail.brandId} />
                    <span className="text-[11.5px] font-extrabold text-[#00873C]">
                      {selectedEvDetail.serviceTier} · {selectedEvDetail.category}
                    </span>
                  </div>
                </div>

                <div className="px-4 pt-1 pb-4 flex items-end justify-between gap-3">
                  <div>
                    <h2 className="text-[22px] font-black tracking-tight text-[#0F1F17] leading-tight">
                      {selectedEvDetail.model}
                    </h2>
                    <p className="mt-0.5 text-[12px] font-medium text-[#5A6F63]">
                      {language === 'km'
                        ? selectedEvDetail.bodyStyleKm
                        : selectedEvDetail.bodyStyleEn}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-[12.5px] font-medium text-[#8E9D94] line-through tabular-nums">
                      ${selectedEvDetail.originalPriceUsd.toLocaleString('en-US')}
                    </p>
                    <p className="text-[23px] font-black tracking-tight text-[#00873C] leading-none tabular-nums">
                      ${selectedEvDetail.grabPartnerPriceUsd.toLocaleString('en-US')}
                    </p>
                    <p className="mt-1 text-[11.5px] font-extrabold text-[#007032] tabular-nums">
                      {language === 'km'
                        ? `សន្សំ $${(
                            selectedEvDetail.originalPriceUsd - selectedEvDetail.grabPartnerPriceUsd
                          ).toLocaleString('en-US')}`
                        : `Save $${(
                            selectedEvDetail.originalPriceUsd - selectedEvDetail.grabPartnerPriceUsd
                          ).toLocaleString('en-US')}`}
                    </p>
                  </div>
                </div>
              </div>

              <div className="px-4 py-4 space-y-4">
                {/* 2. Key Vehicle Specifications (4 Clean Metrics) */}
                <div className="grid grid-cols-2 gap-2.5">
                  <div className="rounded-2xl bg-white border border-[#E5EEE8] p-3.5 flex items-center gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#ECF8F1] text-[#00873C]">
                      <Gauge className="h-4.5 w-4.5" />
                    </span>
                    <div>
                      <p className="text-[10.5px] font-semibold text-[#62756A]">
                        {language === 'km' ? 'ចម្ងាយបើកបរ' : 'Driving Range'}
                      </p>
                      <p className="font-mono text-[14px] font-black text-[#0F1F17] tabular-nums">
                        {selectedEvDetail.rangeKm}
                      </p>
                    </div>
                  </div>

                  <div className="rounded-2xl bg-white border border-[#E5EEE8] p-3.5 flex items-center gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#ECF8F1] text-[#00873C]">
                      <Users className="h-4.5 w-4.5" />
                    </span>
                    <div>
                      <p className="text-[10.5px] font-semibold text-[#62756A]">
                        {language === 'km' ? 'ចំណុះកៅអី' : 'Seating'}
                      </p>
                      <p className="text-[14px] font-black text-[#0F1F17]">
                        {selectedEvDetail.seatsLabel}
                      </p>
                    </div>
                  </div>

                  <div className="rounded-2xl bg-white border border-[#E5EEE8] p-3.5 flex items-center gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#ECF8F1] text-[#00873C]">
                      <BatteryCharging className="h-4.5 w-4.5" />
                    </span>
                    <div>
                      <p className="text-[10.5px] font-semibold text-[#62756A]">
                        {language === 'km' ? 'សាកលឿន' : 'Fast Charge'}
                      </p>
                      <p className="text-[13.5px] font-black text-[#0F1F17]">
                        {selectedEvDetail.chargeTimeLabel}
                      </p>
                    </div>
                  </div>

                  <div className="rounded-2xl bg-white border border-[#E5EEE8] p-3.5 flex items-center gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#ECF8F1] text-[#00873C]">
                      <ShieldCheck className="h-4.5 w-4.5" />
                    </span>
                    <div>
                      <p className="text-[10.5px] font-semibold text-[#62756A]">
                        {language === 'km' ? 'ធានាអាគុយ' : 'Battery Warranty'}
                      </p>
                      <p className="text-[13px] font-black text-[#0F1F17]">
                        {selectedEvDetail.batteryWarrantyLabel}
                      </p>
                    </div>
                  </div>
                </div>

                {/* 3. Interactive Program Plan Selector (Rent / Loan / Drive to Own / Buy Direct) */}
                <div className="rounded-2xl bg-white border border-[#E5EEE8] p-4 space-y-3.5">
                  <div>
                    <h3 className="text-[14.5px] font-extrabold text-[#0F1F17]">
                      {language === 'km' ? 'ជ្រើសរើសកម្មវិធីបង់ប្រាក់' : 'Choose Your EV Plan'}
                    </h3>
                    <p className="text-[11.5px] text-[#5C7065]">
                      {language === 'km'
                        ? 'ជ្រើសរើសជម្រើសដែលសមស្របនឹងថវិការបស់អ្នក'
                        : 'Select the option that best fits your driving schedule & budget'}
                    </p>
                  </div>

                  {/* 4-Way Plan Switcher — Grab Green Active (ZERO Black!) */}
                  <div className="grid grid-cols-4 gap-1.5 rounded-xl bg-[#F2F7F4] p-1">
                    {(
                      [
                        { id: 'rent', en: 'Rent', km: 'ជួល' },
                        { id: 'loan', en: 'Loan', km: 'កម្ចី' },
                        { id: 'drive_to_own', en: 'Drive Own', km: 'បង់រំលស់' },
                        { id: 'buy_direct', en: 'Buy Cash', km: 'ទិញផ្ទាល់' },
                      ] as const
                    ).map((p) => {
                      const isLockedRent = p.id === 'rent' && rentTrialClosedForever;
                      const isDisabledByOtherActive =
                        activeTrackedMode !== null && activeTrackedMode !== p.id;
                      const isDisabled = isLockedRent || isDisabledByOtherActive;
                      const active =
                        (activeTrackedMode ? activeTrackedMode === p.id : detailPlan === p.id) &&
                        !isDisabled;
                      return (
                        <button
                          key={p.id}
                          type="button"
                          disabled={isDisabled}
                          onClick={() => {
                            if (!isDisabled) setDetailPlan(p.id);
                          }}
                          className={`min-h-[38px] inline-flex items-center justify-center gap-1 rounded-lg px-1.5 text-[11px] font-extrabold transition-all whitespace-nowrap ${
                            isDisabled
                              ? 'opacity-40 cursor-not-allowed text-[#7C8E84]'
                              : active
                              ? 'bg-[#00B14F] text-white shadow-2xs'
                              : 'text-[#4B5E53]'
                          }`}
                        >
                          {isDisabledByOtherActive && <Lock className="h-3 w-3 shrink-0" />}
                          <span className={isLockedRent ? 'line-through' : ''}>
                            {isLockedRent
                              ? language === 'km'
                                ? 'បិទហើយ'
                                : 'Closed'
                              : language === 'km'
                              ? p.km
                              : p.en}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Plan Breakdown Details */}
                  {detailPlan === 'rent' && (
                    <div className="space-y-3">
                      <div className="grid grid-cols-3 divide-x divide-[#E8F1EC] rounded-xl bg-[#F4FBF7] border border-[#D4EFE0] py-3 text-center">
                        <div>
                          <p className="text-[10.5px] font-semibold text-[#5C7065]">
                            {language === 'km' ? 'ប្រចាំថ្ងៃ' : 'Daily'}
                          </p>
                          <p className="mt-0.5 font-mono text-[15px] font-black text-[#00873C] tabular-nums">
                            ${selectedEvDetail.rentDailyUsd}
                          </p>
                        </div>
                        <div>
                          <p className="text-[10.5px] font-semibold text-[#5C7065]">
                            {language === 'km' ? 'ប្រចាំខែ' : 'Monthly'}
                          </p>
                          <p className="mt-0.5 font-mono text-[15px] font-black text-[#0F1F17] tabular-nums">
                            ${selectedEvDetail.rentMonthlyUsd}
                          </p>
                        </div>
                        <div>
                          <p className="text-[10.5px] font-semibold text-[#5C7065]">
                            {language === 'km' ? 'ប្រាក់កក់' : 'Deposit'}
                          </p>
                          <p className="mt-0.5 font-mono text-[15px] font-black text-[#0F1F17] tabular-nums">
                            ${selectedEvDetail.rentDepositUsd}
                          </p>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <p className="text-[12px] font-bold text-[#111C16]">
                          {language === 'km'
                            ? `តើអ្នករួចរាល់សម្រាប់ប្រាក់កក់ $${selectedEvDetail.rentDepositUsd} ទេ?`
                            : `Ready for the $${selectedEvDetail.rentDepositUsd} refundable pickup deposit?`}
                        </p>
                        <div className="grid grid-cols-2 gap-2">
                          {['Yes, ready', 'Need more info'].map((ans) => (
                            <button
                              key={ans}
                              type="button"
                              onClick={() => setReadinessAnswer(ans)}
                              className={`min-h-[42px] rounded-xl border text-[12px] font-bold transition-colors ${
                                readinessAnswer === ans
                                  ? 'border-[#00B14F] bg-[#ECF8F1] text-[#007032]'
                                  : 'border-[#DCE5DF] bg-white text-[#4A5D52]'
                              }`}
                            >
                              {ans}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {detailPlan === 'drive_to_own' && (
                    <div className="space-y-3">
                      <div className="grid grid-cols-2 divide-x divide-[#E8F1EC] rounded-xl bg-[#F4FBF7] border border-[#D4EFE0] py-3 text-center">
                        <div>
                          <p className="text-[10.5px] font-semibold text-[#5C7065]">
                            {language === 'km' ? 'បង់ប្រចាំសប្តាហ៍' : 'Weekly Payment'}
                          </p>
                          <p className="mt-0.5 font-mono text-[16px] font-black text-[#00873C] tabular-nums">
                            ${selectedEvDetail.driveToOwnWeeklyUsd}/wk
                          </p>
                        </div>
                        <div>
                          <p className="text-[10.5px] font-semibold text-[#5C7065]">
                            {language === 'km' ? 'ប្រាក់កក់ដំបូង' : 'Starter Deposit'}
                          </p>
                          <p className="mt-0.5 font-mono text-[16px] font-black text-[#0F1F17] tabular-nums">
                            ${selectedEvDetail.driveToOwnDepositUsd}
                          </p>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <p className="text-[12px] font-bold text-[#111C16]">
                          {language === 'km'
                            ? `តើអ្នករួចរាល់សម្រាប់ប្រាក់កក់ដំបូង $${selectedEvDetail.driveToOwnDepositUsd} ទេ?`
                            : `Ready for the $${selectedEvDetail.driveToOwnDepositUsd} starter deposit?`}
                        </p>
                        <div className="grid grid-cols-2 gap-2">
                          {['Yes, ready', 'Need more info'].map((ans) => (
                            <button
                              key={ans}
                              type="button"
                              onClick={() => setReadinessAnswer(ans)}
                              className={`min-h-[42px] rounded-xl border text-[12px] font-bold transition-colors ${
                                readinessAnswer === ans
                                  ? 'border-[#00B14F] bg-[#ECF8F1] text-[#007032]'
                                  : 'border-[#DCE5DF] bg-white text-[#4A5D52]'
                              }`}
                            >
                              {ans}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {detailPlan === 'loan' && liveLoanCalc && (
                    <div className="space-y-4">
                      {/* 1. Partner Bank Selection with live monthly rate for THIS EV */}
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <p className="text-[12px] font-bold text-[#111C16]">
                            {language === 'km' ? 'ជ្រើសរើសធនាគារដៃគូ Grab' : 'Choose Grab Partner Bank'}
                          </p>
                          <span className="text-[11px] font-bold text-[#00873C]">
                            {language === 'km' ? 'ការប្រាក់ 0% – 4.5%' : '0% – 4.5%/yr'}
                          </span>
                        </div>
                        <div className="space-y-2">
                          {BANK_PARTNERS.map((b) => {
                            const active = detailBankId === b.id;
                            const previewCalc = calcEvLoanInstallment(
                              selectedEvDetail.grabPartnerPriceUsd,
                              Math.max(effectiveDownPct, b.minDownPaymentPctNum),
                              b.interestRateAnnual,
                              Math.min(effectiveTermMonths, b.maxTermMonths)
                            );
                            return (
                              <button
                                key={b.id}
                                type="button"
                                onClick={() => handleSelectDetailBank(b)}
                                className={`w-full rounded-xl border p-3 text-left transition-colors flex items-center justify-between gap-2.5 ${
                                  active
                                    ? 'border-[#00B14F] bg-[#ECF8F1]'
                                    : 'border-[#E3EBE6] bg-white'
                                }`}
                              >
                                <div className="flex items-center gap-2.5 min-w-0">
                                  <span
                                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[11px] font-black"
                                    style={{ backgroundColor: b.accentBg, color: b.accentText }}
                                  >
                                    {b.shortCode}
                                  </span>
                                  <div className="min-w-0">
                                    <p className="text-[13px] font-extrabold text-[#0F1F17] truncate">
                                      {b.bankName}
                                    </p>
                                    <p className="text-[11px] font-semibold text-[#5C7065] truncate">
                                      <span className="text-[#00873C] font-extrabold">
                                        {b.interestRatePct}
                                      </span>{' '}
                                      · {language === 'km' ? 'បង់មុន' : 'Min'} {b.minDownPaymentPct} ·{' '}
                                      {language === 'km' ? b.approvalTimeKm : b.approvalTimeEn}
                                    </p>
                                  </div>
                                </div>
                                <div className="text-right shrink-0">
                                  <p className="text-[13.5px] font-black text-[#0F1F17] tabular-nums leading-tight">
                                    ~${previewCalc.monthlyUsd}
                                    <span className="text-[10.5px] font-semibold text-[#5C7065]">
                                      {language === 'km' ? '/ខែ' : '/mo'}
                                    </span>
                                  </p>
                                  <p className="text-[10px] font-semibold text-[#00873C] tabular-nums">
                                    ~${previewCalc.weeklyUsd}
                                    {language === 'km' ? '/សប្តាហ៍' : '/wk'}
                                  </p>
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* 2. Down Payment % Selector for THIS EV */}
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between text-[12px]">
                          <span className="font-bold text-[#111C16]">
                            {language === 'km' ? 'ប្រាក់បង់មុន (Down Payment)' : 'Down Payment'}
                          </span>
                          <span className="font-extrabold text-[#00873C] tabular-nums">
                            {effectiveDownPct}% · ${liveLoanCalc.downPaymentUsd.toLocaleString('en-US')}
                          </span>
                        </div>
                        <div className="grid grid-cols-4 gap-1.5">
                          {EV_LOAN_DOWN_OPTIONS.map((pct) => {
                            const disabled = pct < selectedDetailBank.minDownPaymentPctNum;
                            const active = effectiveDownPct === pct;
                            return (
                              <button
                                key={pct}
                                type="button"
                                disabled={disabled}
                                onClick={() => setDetailDownPct(pct)}
                                className={`min-h-[38px] rounded-xl border text-[12px] font-extrabold transition-all tabular-nums ${
                                  disabled
                                    ? 'border-[#EDF2EF] bg-[#F7FAF8] text-[#B5C2BA] cursor-not-allowed'
                                    : active
                                    ? 'border-[#00B14F] bg-[#00B14F] text-white shadow-[0_3px_10px_rgba(0,177,79,0.2)]'
                                    : 'border-[#DCE5DF] bg-white text-[#354B3E]'
                                }`}
                              >
                                {pct}%
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* 3. Repayment Term Selector (Months) for THIS EV */}
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between text-[12px]">
                          <span className="font-bold text-[#111C16]">
                            {language === 'km' ? 'រយៈពេលបង់រំលស់' : 'Repayment Term'}
                          </span>
                          <span className="font-semibold text-[#5C7065]">
                            {language === 'km'
                              ? `អតិបរមា ${selectedDetailBank.maxTermMonths} ខែ`
                              : `Max ${selectedDetailBank.maxTermMonths} months`}
                          </span>
                        </div>
                        <div className="grid grid-cols-4 gap-1.5">
                          {EV_LOAN_TERM_OPTIONS.map((months) => {
                            const disabled = months > selectedDetailBank.maxTermMonths;
                            const active = effectiveTermMonths === months;
                            return (
                              <button
                                key={months}
                                type="button"
                                disabled={disabled}
                                onClick={() => setDetailTermMonths(months)}
                                className={`min-h-[38px] rounded-xl border text-[12px] font-extrabold transition-all tabular-nums ${
                                  disabled
                                    ? 'border-[#EDF2EF] bg-[#F7FAF8] text-[#B5C2BA] cursor-not-allowed'
                                    : active
                                    ? 'border-[#00B14F] bg-[#00B14F] text-white shadow-[0_3px_10px_rgba(0,177,79,0.2)]'
                                    : 'border-[#DCE5DF] bg-white text-[#354B3E]'
                                }`}
                              >
                                {months} {language === 'km' ? 'ខែ' : 'mo'}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* 4. Live Loan Calculation Summary for Selected EV */}
                      <div className="rounded-xl bg-[#F4FBF7] border border-[#D4EFE0] p-3.5 space-y-1.5 text-[12.5px]">
                        <div className="flex items-center justify-between">
                          <span className="text-[#5C7065] font-medium">
                            {language === 'km' ? `តម្លៃ ${selectedEvDetail.model}` : `${selectedEvDetail.model} Grab Price`}
                          </span>
                          <span className="font-bold text-[#0F1F17] tabular-nums">
                            ${selectedEvDetail.grabPartnerPriceUsd.toLocaleString('en-US')}
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-[#5C7065] font-medium">
                            {language === 'km' ? `ប្រាក់កក់ (${effectiveDownPct}%)` : `Down Payment (${effectiveDownPct}%)`}
                          </span>
                          <span className="font-bold text-[#0F1F17] tabular-nums">
                            -${liveLoanCalc.downPaymentUsd.toLocaleString('en-US')}
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-[#5C7065] font-medium">
                            {language === 'km' ? 'ទំហំកម្ចីធនាគារ' : 'Bank Loan Principal'}
                          </span>
                          <span className="font-bold text-[#0F1F17] tabular-nums">
                            ${liveLoanCalc.principalUsd.toLocaleString('en-US')}
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-[#5C7065] font-medium">
                            {language === 'km' ? 'ការប្រាក់ និងសេវា' : 'Rate & Fee'}
                          </span>
                          <span className="font-bold text-[#00873C] tabular-nums">
                            {selectedDetailBank.interestRatePct} ·{' '}
                            {language === 'km'
                              ? selectedDetailBank.processingFeeKm
                              : selectedDetailBank.processingFeeEn}
                          </span>
                        </div>
                        <div className="flex items-center justify-between border-t border-[#D4EFE0] pt-2">
                          <span className="font-extrabold text-[#0F1F17]">
                            {language === 'km'
                              ? `បង់ប្រចាំខែ (${effectiveTermMonths} ខែ)`
                              : `Est. Monthly (${effectiveTermMonths} mo)`}
                          </span>
                          <span className="text-[16px] font-black text-[#00873C] tabular-nums">
                            ~${liveLoanCalc.monthlyUsd}
                            {language === 'km' ? '/ខែ' : '/mo'}
                          </span>
                        </div>
                      </div>

                      {/* 5. Current Loan Status (CBC) */}
                      <div className="space-y-1.5">
                        <p className="text-[12px] font-bold text-[#111C16]">
                          {language === 'km' ? 'ស្ថានភាពកម្ចី (CBC)' : 'Current Loan Status (CBC)'}
                        </p>
                        <div className="space-y-1.5">
                          {['No active loans', 'Yes, paying on time', 'Had late payments'].map(
                            (opt) => (
                              <button
                                key={opt}
                                type="button"
                                onClick={() => setDetailCbcStatus(opt)}
                                className={`w-full min-h-[42px] rounded-xl border px-3.5 text-left text-[12px] font-bold flex items-center justify-between ${
                                  detailCbcStatus === opt
                                    ? 'border-[#00B14F] bg-[#ECF8F1] text-[#007032]'
                                    : 'border-[#E5ECE8] bg-white text-[#4A5D52]'
                                }`}
                              >
                                <span>{opt}</span>
                                {detailCbcStatus === opt && (
                                  <CheckCircle2 className="h-4 w-4 text-[#00B14F]" />
                                )}
                              </button>
                            )
                          )}
                        </div>
                      </div>
                    </div>
                  )}

                  {detailPlan === 'buy_direct' && (
                    <div className="rounded-xl bg-[#F4FBF7] border border-[#D4EFE0] p-3.5 space-y-1.5">
                      <div className="flex items-center justify-between text-[12.5px]">
                        <span className="text-[#5C7065] font-medium">
                          {language === 'km' ? 'តម្លៃដើម' : 'Original Retail Price'}
                        </span>
                        <span className="font-mono text-[#7C8E84] line-through tabular-nums">
                          ${selectedEvDetail.originalPriceUsd.toLocaleString('en-US')}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-[12.5px]">
                        <span className="text-[#00873C] font-semibold">
                          {language === 'km' ? 'បញ្ចុះតម្លៃដៃគូ Grab' : 'Grab Partner Savings'}
                        </span>
                        <span className="font-mono font-bold text-[#00873C] tabular-nums">
                          -$
                          {(
                            selectedEvDetail.originalPriceUsd - selectedEvDetail.grabPartnerPriceUsd
                          ).toLocaleString('en-US')}
                        </span>
                      </div>
                      <div className="flex items-center justify-between border-t border-[#D4EFE0] pt-2 text-[14px]">
                        <span className="font-extrabold text-[#0F1F17]">
                          {language === 'km' ? 'តម្លៃទិញចុងក្រោយ' : 'Final Grab Price'}
                        </span>
                        <span className="font-mono text-[16px] font-black text-[#00873C] tabular-nums">
                          ${selectedEvDetail.grabPartnerPriceUsd.toLocaleString('en-US')}
                        </span>
                      </div>
                    </div>
                  )}
                </div>

                {/* 4A. Brand Advantages (Manufacturer Perks) */}
                <div className="rounded-2xl bg-white border border-[#E5EEE8] p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-[14.5px] font-extrabold text-[#0F1F17]">
                      {language === 'km'
                        ? `អត្ថប្រយោជន៍ពីក្រុមហ៊ុន ${selectedEvDetail.brandName}`
                        : `Advantages from ${selectedEvDetail.brandName}`}
                    </h3>
                    <span className="text-[11px] font-bold text-[#00873C]">
                      {language === 'km' ? 'ក្រុមហ៊ុនដៃគូ' : 'Brand Partner'}
                    </span>
                  </div>
                  <ul className="space-y-2.5">
                    {(language === 'km' ? selectedEvDetail.perksKm : selectedEvDetail.perksEn).map(
                      (perk) => (
                        <li key={perk} className="flex items-start gap-2.5 text-[12.5px] text-[#354B3E]">
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-[#00B14F] mt-0.5" />
                          <span>{perk}</span>
                        </li>
                      )
                    )}
                  </ul>

                  <div className="flex items-center gap-2 border-t border-[#EFF4F1] pt-3 text-[12px] text-[#5C7065]">
                    <MapPin className="h-4 w-4 shrink-0 text-[#00B14F]" />
                    <span>{selectedEvDetail.locationEn}</span>
                  </div>
                </div>

                {/* 4B. Exclusive Grab Driver Advantages */}
                <div className="rounded-2xl bg-[#F4FBF7] border border-[#CBEAD7] p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-[14.5px] font-extrabold text-[#007032]">
                      {language === 'km'
                        ? 'អត្ថប្រយោជន៍ផ្តាច់មុខពី Grab'
                        : 'Exclusive Advantages from Grab'}
                    </h3>
                    <img
                      src={OFFICIAL_GRAB_LOGO_SRC}
                      alt="Grab"
                      referrerPolicy="no-referrer"
                      className="h-[18px] w-auto shrink-0 object-contain"
                    />
                  </div>
                  <ul className="space-y-2.5">
                    {(language === 'km'
                      ? GRAB_EXCLUSIVE_EV_ADVANTAGES.km
                      : GRAB_EXCLUSIVE_EV_ADVANTAGES.en
                    ).map((perk) => (
                      <li key={perk} className="flex items-start gap-2.5 text-[12.5px] text-[#1D402C] font-medium">
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-[#00B14F] mt-0.5" />
                        <span>{perk}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Submission Confirmation OR Active Plan Lock Notice inside Detail Page */}
                {isDetailSubmitted ? (
                  <div className="rounded-2xl bg-[#ECF8F1] border border-[#B7E4C7] p-4 space-y-3">
                    <div className="flex items-start gap-2.5 text-[#007032]">
                      <CheckCircle2 className="h-5 w-5 shrink-0 mt-0.5" />
                      <div className="text-[12.5px]">
                        <p className="font-extrabold">
                          {language === 'km'
                            ? 'បានផ្ញើសំណើរួចរាល់!'
                            : 'Application Submitted!'}
                        </p>
                        <p className="mt-0.5 text-[#1E5B38]">
                          {detailPlan === 'loan'
                            ? language === 'km'
                              ? `មន្ត្រីឥណទាន ${selectedDetailBank.bankName} នឹងទាក់ទង ${profile.displayName} ក្នុងពេលឆាប់ៗ។`
                              : `${selectedDetailBank.bankName} will contact ${profile.displayName} (${selectedDetailBank.approvalTimeEn}).`
                            : language === 'km'
                            ? `${selectedEvDetail.brandName} នឹងទាក់ទង ${profile.displayName} ក្នុង ២៤ម៉ោង។`
                            : `${selectedEvDetail.brandName} will contact ${profile.displayName} within 24 hours to arrange viewing/pickup.`}
                        </p>
                      </div>
                    </div>
                    {onOpenTracking && (
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedEvDetail(null);
                          onOpenTracking();
                        }}
                        className="flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-xl bg-[#00873C] text-[13px] font-extrabold text-white"
                      >
                        <span>
                          {language === 'km' ? 'តាមដានស្ថានភាពសំណើ' : 'Track Application Status'}
                        </span>
                        <ChevronRight className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                ) : (
                  activeTrackedPlan && (
                    <div className="rounded-2xl bg-[#ECF8F1] border border-[#C6EBD4] p-4 space-y-3">
                      <div className="flex items-start gap-2.5 text-[#007032]">
                        <Lock className="h-5 w-5 shrink-0 mt-0.5" />
                        <div className="text-[12.5px]">
                          <p className="font-extrabold">
                            {language === 'km'
                              ? 'មានគម្រោងកំពុងតាមដាន — មិនអាចស្នើថ្មីបានទេ'
                              : 'Another Plan Is Active in Tracking'}
                          </p>
                          <p className="mt-0.5 text-[#2F533E]">
                            {language === 'km'
                              ? `គម្រោង ${activeTrackedPlan.title} (${activeTrackedPlan.partnerName}) កំពុងដំណើរការ។ សូមបញ្ចប់គម្រោងនេះជាមុនសិន។`
                              : `Your ${activeTrackedPlan.title} (${activeTrackedPlan.partnerName}) plan is active. Other options are disabled until it ends.`}
                          </p>
                        </div>
                      </div>
                      {onOpenTracking && (
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedEvDetail(null);
                            onOpenTracking();
                          }}
                          className="flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-xl bg-[#00B14F] text-[13px] font-extrabold text-white"
                        >
                          <span>{language === 'km' ? 'បើកទំព័រតាមដាន' : 'Open Tracking'}</span>
                          <ChevronRight className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  )
                )}
              </div>
            </div>

            {/* Redesigned Sticky Bottom Action Bar */}
            <div className="shrink-0 border-t border-[#E8EFEA] bg-white px-5 pt-3.5 pb-6 shadow-[0_-8px_24px_rgba(15,31,23,0.06)] flex items-center justify-between gap-4">
              <div className="shrink-0 pl-0.5">
                <p className="text-[11px] font-semibold text-[#64786D] leading-tight">
                  {detailPlan === 'rent'
                    ? language === 'km'
                      ? 'ជួលប្រចាំថ្ងៃ'
                      : 'Rental rate'
                    : detailPlan === 'drive_to_own'
                    ? language === 'km'
                      ? 'បង់ប្រចាំសប្តាហ៍'
                      : 'Drive to Own'
                    : detailPlan === 'loan'
                    ? selectedDetailBank.bankName
                    : language === 'km'
                    ? 'តម្លៃដៃគូ Grab'
                    : 'Grab Cash Price'}
                </p>
                <p className="mt-0.5 flex items-baseline gap-0.5 text-[21px] font-black tracking-tight text-[#0F1F17] leading-none tabular-nums">
                  <span>
                    {detailPlan === 'rent'
                      ? `$${selectedEvDetail.rentDailyUsd}`
                      : detailPlan === 'drive_to_own'
                      ? `$${selectedEvDetail.driveToOwnWeeklyUsd}`
                      : detailPlan === 'loan' && liveLoanCalc
                      ? `~$${liveLoanCalc.monthlyUsd}`
                      : `$${selectedEvDetail.grabPartnerPriceUsd.toLocaleString('en-US')}`}
                  </span>
                  {detailPlan !== 'buy_direct' && (
                    <span className="text-[12px] font-semibold text-[#5C7065]">
                      {detailPlan === 'rent'
                        ? language === 'km'
                          ? '/ថ្ងៃ'
                          : '/day'
                        : detailPlan === 'drive_to_own'
                        ? language === 'km'
                          ? '/សប្តាហ៍'
                          : '/wk'
                        : language === 'km'
                        ? '/ខែ'
                        : '/mo'}
                    </span>
                  )}
                </p>
              </div>

              <button
                type="button"
                onClick={handleSubmitDetailRequest}
                disabled={isDetailSubmitted || isLockedByActivePlan}
                className={`flex-1 min-h-[50px] inline-flex items-center justify-center gap-2 rounded-full px-5 text-[14px] font-extrabold transition-all whitespace-nowrap ${
                  isDetailSubmitted
                    ? 'bg-[#ECF8F1] text-[#00873C] border border-[#00B14F]'
                    : isLockedByActivePlan
                    ? 'bg-[#EEF3F0] text-[#7A8C82] cursor-not-allowed'
                    : 'bg-[#00B14F] text-white shadow-[0_8px_20px_rgba(0,177,79,0.28)] active:scale-[0.98]'
                }`}
              >
                {isDetailSubmitted ? (
                  <>
                    <CheckCircle2 className="h-4.5 w-4.5 shrink-0" />
                    <span>{language === 'km' ? 'បានផ្ញើសំណើហើយ' : 'Request Submitted'}</span>
                  </>
                ) : isLockedByActivePlan ? (
                  <>
                    <Lock className="h-4 w-4 shrink-0" />
                    <span>{language === 'km' ? 'បានបិទ · កំពុងតាមដាន' : 'Disabled · Tracking Active'}</span>
                  </>
                ) : (
                  <>
                    <CalendarClock className="h-4.5 w-4.5 shrink-0" />
                    <span>
                      {detailPlan === 'loan'
                        ? language === 'km'
                          ? `ស្នើសុំកម្ចី ${selectedDetailBank.shortCode}`
                          : `Apply · ${selectedDetailBank.shortCode}`
                        : language === 'km'
                        ? `បញ្ជាក់សំណើ ${selectedEvDetail.brandName}`
                        : `Request ${selectedEvDetail.brandName}`}
                    </span>
                  </>
                )}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ==================== EXCLUSIVE GRAB EV BENEFITS SHEET ==================== */}
      <AnimatePresence>
        {showBenefitsSheet && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-50 flex items-end bg-black/45"
            onClick={() => setShowBenefitsSheet(false)}
          >
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', stiffness: 420, damping: 36 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-h-[84%] overflow-y-auto no-scrollbar [scrollbar-width:none] [&::-webkit-scrollbar]:hidden rounded-t-[26px] bg-white px-5 pt-3 pb-6 shadow-2xl space-y-4"
            >
              <div className="mx-auto h-1 w-10 rounded-full bg-[#D5DDD8]" />
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-[18px] font-black text-[#111C16]">
                    {language === 'km' ? 'អត្ថប្រយោជន៍ផ្តាច់មុខ Grab EV' : 'Exclusive Grab EV Benefits'}
                  </h3>
                  <p className="text-[12px] font-medium text-[#5C7065]">
                    {language === 'km'
                      ? 'ដៃគូសាកភ្លើងផ្លូវការ Charge+ និង UnifyCharge'
                      : 'Official Grab charging partners: Charge+ & UnifyCharge'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowBenefitsSheet(false)}
                  aria-label="Close"
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F2F6F4] text-[#37413B]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="rounded-2xl bg-gradient-to-br from-[#007032] via-[#009944] to-[#00B14F] p-4 text-white space-y-3">
                <div className="flex items-center gap-2">
                  <Zap className="h-5 w-5 text-[#D1FAE5]" />
                  <p className="text-[15px] font-black">
                    {language === 'km'
                      ? `បញ្ចុះតម្លៃ ${GRAB_EV_DISCOUNT_PERCENT}% គ្រប់ពេលសាកភ្លើង`
                      : `${GRAB_EV_DISCOUNT_PERCENT}% Off Every EV Charge`}
                  </p>
                </div>
                <p className="text-[12px] text-[#E6F9EE] leading-relaxed">
                  {language === 'km'
                    ? 'បង់ប្រាក់ស្វ័យប្រវត្តិពីកាបូបប្រាក់ចំណូលអ្នកបើកបរ Grab ជាមួយវិក្កយបត្របញ្ចុះតម្លៃ ១០%។'
                    : 'Auto-deducted from your Grab Driver wallet with an itemized 10% partner discount receipt.'}
                </p>

                <div className="rounded-xl bg-white/15 px-3.5 py-2.5 flex items-center justify-between gap-2">
                  <div>
                    <p className="text-[10.5px] font-semibold text-[#D1FAE5]">
                      {language === 'km' ? 'សមតុល្យកាបូបបច្ចុប្បន្ន' : 'Charging Wallet Balance'}
                    </p>
                    <p className="font-mono text-[16px] font-black tabular-nums">
                      {formatRiel(driverEarningsKhr)}
                    </p>
                    <p className="font-mono text-[11.5px] font-bold text-[#D1FAE5] tabular-nums">
                      {formatUsdFromKhr(driverEarningsKhr, profile.khrExchangeRate)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setShowBenefitsSheet(false);
                      onOpenEarnings();
                    }}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-white/20 px-3.5 text-[12px] font-bold text-white"
                  >
                    <Wallet className="h-3.5 w-3.5" />
                    <span>{language === 'km' ? 'បន្ថែមប្រាក់' : 'Add Money'}</span>
                  </button>
                </div>
              </div>

              <div className="space-y-2 text-[12.5px] text-[#37413B]">
                <div className="flex items-start gap-2.5 py-1.5 border-b border-[#EFF4F1]">
                  <Clock className="h-4 w-4 text-[#00B14F] shrink-0 mt-0.5" />
                  <span>
                    {language === 'km'
                      ? 'អាទិភាពទទួលជើងដឹកជញ្ជូន Grab Eco-Friendly Ride'
                      : 'Priority dispatch for Grab Eco-Friendly Rides & Airport trips'}
                  </span>
                </div>
                <div className="flex items-start gap-2.5 py-1.5">
                  <ShieldCheck className="h-4 w-4 text-[#00B14F] shrink-0 mt-0.5" />
                  <span>
                    {language === 'km'
                      ? 'ធានាអាគុយរយៈពេលវែងពី BYD, AION (GAC) និង Changan'
                      : 'Extended battery warranties from BYD, AION (GAC) & Changan'}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setShowBenefitsSheet(false);
                  onOpenEvMap();
                }}
                className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[#00B14F] text-[14px] font-extrabold text-white shadow-[0_6px_16px_rgba(0,177,79,0.24)]"
              >
                <PlugZap className="h-4.5 w-4.5" />
                <span>
                  {language === 'km' ? 'បើកផែនទីស្ថានីយ៍សាក EV' : 'Open Charge+ & UnifyCharge Map'}
                </span>
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};
