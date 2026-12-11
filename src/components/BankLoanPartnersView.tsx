import React, { useMemo } from 'react';
import {
  ArrowLeft,
  Banknote,
  Car,
  ChevronRight,
  Lock,
  ShieldCheck,
} from 'lucide-react';
import { motion } from 'motion/react';
import type { Language } from '../types';

const OFFICIAL_GRAB_LOGO_SRC = '/assets/aistudio/image_c58e3bd5.png';

export interface BankLoanPartnersViewProps {
  language: Language;
  activeTrackedPlan?: {
    id: string;
    partnerName: string;
    title: string;
    planLabel: string;
  } | null;
  onOpenTracking?: () => void;
  onSelectBankForEvLoan: (bankId: string) => void;
  onOpenEvCatalog?: () => void;
  onBack: () => void;
}

interface GrabBankPartner {
  id: string;
  bankName: string;
  shortCode: string;
  accentBg: string;
  accentText: string;
  programTitleEn: string;
  programTitleKm: string;
  interestRateAnnual: number;
  interestRateLabel: string;
  minDownPaymentPct: number;
  maxTermMonths: number;
  processingFeeEn: string;
  processingFeeKm: string;
  approvalTimeEn: string;
  approvalTimeKm: string;
  grabBenefitEn: string;
  grabBenefitKm: string;
  supportedBrands: string;
}

const GRAB_BANK_PARTNERS: GrabBankPartner[] = [
  {
    id: 'bank_aba',
    bankName: 'ABA Bank',
    shortCode: 'ABA',
    accentBg: '#0B3B5B',
    accentText: '#FFFFFF',
    programTitleEn: 'ABA Green EV Auto Loan',
    programTitleKm: 'កម្ចីរថយន្តអគ្គិសនី ABA Green EV',
    interestRateAnnual: 0,
    interestRateLabel: '0%/yr',
    minDownPaymentPct: 10,
    maxTermMonths: 60,
    processingFeeEn: '0.5% (50% off)',
    processingFeeKm: '០.៥% (បញ្ចុះ ៥០%)',
    approvalTimeEn: '48-hr fast approval',
    approvalTimeKm: 'អនុម័តរហ័ស ៤៨ ម៉ោង',
    grabBenefitEn: '0% interest Grab EV Green Subsidy + accepts 6-month Grab earnings statement',
    grabBenefitKm: 'ការប្រាក់ ០% ពិសេសសម្រាប់ Grab EV និងទទួលយករបាយការណ៍ចំណូល Grab ៦ខែ',
    supportedBrands: 'BYD · AION (GAC) · Changan',
  },
  {
    id: 'bank_canadia',
    bankName: 'Canadia Bank',
    shortCode: 'CNB',
    accentBg: '#991B1B',
    accentText: '#FFFFFF',
    programTitleEn: 'Canadia Drive Green Auto Loan',
    programTitleKm: 'កម្ចីយានយន្តបៃតង ធនាគារកាណាឌីយ៉ា',
    interestRateAnnual: 2.9,
    interestRateLabel: '2.9%/yr',
    minDownPaymentPct: 15,
    maxTermMonths: 60,
    processingFeeEn: '0% admin fee',
    processingFeeKm: 'ឥតគិតថ្លៃសេវា ០%',
    approvalTimeEn: '2 working days',
    approvalTimeKm: '២ ថ្ងៃធ្វើការ',
    grabBenefitEn: '2.9%/yr green EV rate + 0% admin fee & 1st-year insurance discount',
    grabBenefitKm: 'ការប្រាក់បៃតង ២.៩%/ឆ្នាំ + ឥតគិតថ្លៃសេវារដ្ឋបាល ០% និងបញ្ចុះតម្លៃធានារ៉ាប់រង',
    supportedBrands: 'BYD · AION (GAC) · Changan',
  },
  {
    id: 'bank_acleda',
    bankName: 'ACLEDA Bank',
    shortCode: 'ACL',
    accentBg: '#163B6C',
    accentText: '#FCD34D',
    programTitleEn: 'ACLEDA Grab EV Partner Finance',
    programTitleKm: 'ហិរញ្ញប្បទានដៃគូ EV ធនាគារអេស៊ីលីដា',
    interestRateAnnual: 3.5,
    interestRateLabel: '3.5%/yr',
    minDownPaymentPct: 15,
    maxTermMonths: 60,
    processingFeeEn: '0% for Grab',
    processingFeeKm: '០% សម្រាប់ Grab',
    approvalTimeEn: '2–3 working days',
    approvalTimeKm: '២–៣ ថ្ងៃធ្វើការ',
    grabBenefitEn: '0% processing fee nationwide across all ACLEDA Cambodia branches',
    grabBenefitKm: 'ឥតគិតថ្លៃសេវារៀបចំឯកសារ ០% នៅគ្រប់សាខាអេស៊ីលីដាទូទាំងប្រទេស',
    supportedBrands: 'BYD · AION (GAC) · Changan',
  },
  {
    id: 'bank_sathapana',
    bankName: 'Sathapana Bank',
    shortCode: 'SPN',
    accentBg: '#0C4A6E',
    accentText: '#FFFFFF',
    programTitleEn: 'Sathapana Eco Mobility Loan',
    programTitleKm: 'កម្ចីយានយន្តបៃតង ធនាគារស្ថាបនា',
    interestRateAnnual: 3.9,
    interestRateLabel: '3.9%/yr',
    minDownPaymentPct: 15,
    maxTermMonths: 60,
    processingFeeEn: '0.5% flat',
    processingFeeKm: '០.៥% ថេរ',
    approvalTimeEn: '2 working days',
    approvalTimeKm: '២ ថ្ងៃធ្វើការ',
    grabBenefitEn: 'Flexible weekly or monthly repayment tailored to Grab Driver cashflow',
    grabBenefitKm: 'ជម្រើសបង់ប្រចាំសប្តាហ៍ ឬប្រចាំខែ សមស្របតាមចំណូលអ្នកបើកបរ Grab',
    supportedBrands: 'BYD · AION (GAC) · Changan',
  },
  {
    id: 'bank_wing',
    bankName: 'Wing Bank',
    shortCode: 'WING',
    accentBg: '#69B42E',
    accentText: '#FFFFFF',
    programTitleEn: 'Wing Grab Driver EV Loan',
    programTitleKm: 'កម្ចីរថយន្ត EV អ្នកបើកបរ Grab ធនាគារវីង',
    interestRateAnnual: 4.5,
    interestRateLabel: '4.5%/yr',
    minDownPaymentPct: 10,
    maxTermMonths: 48,
    processingFeeEn: '0% pre-check',
    processingFeeKm: '០% ពិនិត្យបឋម',
    approvalTimeEn: 'Same-day pre-check',
    approvalTimeKm: 'ពិនិត្យបឋមក្នុងថ្ងៃតែមួយ',
    grabBenefitEn: 'Instant auto-repayment directly from your Wing / Grab Driver Wallet',
    grabBenefitKm: 'បង់រំលស់ស្វ័យប្រវត្តិផ្ទាល់ពីកាបូបលុយ Wing / អ្នកបើកបរ Grab',
    supportedBrands: 'BYD · AION (GAC) · Changan',
  },
];

export const BankLoanPartnersView: React.FC<BankLoanPartnersViewProps> = ({
  language,
  activeTrackedPlan = null,
  onOpenTracking,
  onSelectBankForEvLoan,
  onOpenEvCatalog,
  onBack,
}) => {
  const isLockedByActivePlan = Boolean(activeTrackedPlan);
  const lowestRate = useMemo(
    () => Math.min(...GRAB_BANK_PARTNERS.map((b) => b.interestRateAnnual)),
    []
  );

  return (
    <motion.div
      initial={{ x: '100%' }}
      animate={{ x: 0 }}
      exit={{ x: '100%' }}
      transition={{ type: 'spring', stiffness: 380, damping: 36, mass: 0.9 }}
      className="absolute inset-0 z-40 flex flex-col bg-[#F4F7F5] overflow-hidden"
    >
      {/* Top Navigation Bar */}
      <header className="flex h-[58px] shrink-0 items-center justify-between border-b border-[#E6EFE9] bg-white px-3.5">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={onBack}
            aria-label="Back"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[#111C16] active:bg-[#F2F6F4]"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div className="min-w-0">
            <h1 className="text-[16px] font-black tracking-tight text-[#0F1F17] leading-tight truncate">
              {language === 'km' ? 'ធនាគារដៃគូកម្ចី EV' : 'Grab EV Bank Partners'}
            </h1>
            <p className="text-[11px] font-semibold text-[#00873C] truncate">
              {language === 'km'
                ? 'ភ្ជាប់ធនាគារដើម្បីទិញរថយន្ត EV ជាមួយ Grab'
                : 'Connect with partner banks to finance your EV'}
            </p>
          </div>
        </div>
        <img
          src={OFFICIAL_GRAB_LOGO_SRC}
          alt="Grab"
          referrerPolicy="no-referrer"
          className="h-[22px] w-auto shrink-0 object-contain"
        />
      </header>

      {/* Main Scroll Area */}
      <div className="flex-1 overflow-y-auto pb-8 no-scrollbar [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {/* Purpose Banner + 3-Step Flow */}
        <div className="px-3.5 pt-3.5">
          <div className="rounded-[22px] bg-gradient-to-br from-[#006B31] via-[#009443] to-[#00B14F] p-4.5 text-white shadow-[0_10px_28px_rgba(0,135,60,0.22)] space-y-3.5">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <p className="text-[11.5px] font-bold text-[#CCF5DC]">
                  {language === 'km'
                    ? 'កម្មវិធីគាំទ្រអ្នកបើកបរទិញរថយន្ត EV'
                    : 'Grab Driver EV Financing Network'}
                </p>
                <h2 className="text-[19.5px] font-black tracking-tight leading-snug [text-wrap:balance]">
                  {language === 'km'
                    ? `ភ្ជាប់ធនាគារដៃគូ ការប្រាក់ចាប់ពី ${lowestRate}%/ឆ្នាំ`
                    : `Finance Your EV from ${lowestRate}%/yr`}
                </h2>
              </div>
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white/15">
                <Banknote className="h-6 w-6 text-white" />
              </span>
            </div>

            <p className="text-[12px] text-[#E6F9EE] leading-relaxed">
              {language === 'km'
                ? 'ជ្រើសរើសធនាគារដៃគូ Grab ខាងក្រោម ដើម្បីចូលទៅកាន់ទំព័ររថយន្ត EV (កម្មវិធីកម្ចី) ដោយផ្ទាល់។'
                : 'Tap any Grab partner bank below to jump straight to the EV catalog in Loan mode with that bank selected.'}
            </p>

            {/* Clear 3-Step Flow */}
            <div className="grid grid-cols-3 divide-x divide-white/20 rounded-xl bg-white/12 py-2.5 text-center">
              <div className="px-1.5">
                <p className="text-[11px] font-black text-white">
                  1. {language === 'km' ? 'ធនាគារ' : 'Bank'}
                </p>
                <p className="mt-0.5 text-[10px] font-medium text-[#D6F7E2]">
                  {language === 'km' ? 'ការប្រាក់ 0%–4.5%' : '0%–4.5% rates'}
                </p>
              </div>
              <div className="px-1.5">
                <p className="text-[11px] font-black text-white">
                  2. {language === 'km' ? 'រថយន្ត EV' : 'Pick EV'}
                </p>
                <p className="mt-0.5 text-[10px] font-medium text-[#D6F7E2]">
                  BYD · AION · Changan
                </p>
              </div>
              <div className="px-1.5">
                <p className="text-[11px] font-black text-white">
                  3. {language === 'km' ? 'អនុម័ត' : 'Approve'}
                </p>
                <p className="mt-0.5 text-[10px] font-medium text-[#D6F7E2]">
                  {language === 'km' ? 'ប្រើចំណូល Grab' : 'Grab income proof'}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Active Tracking Lock Notice */}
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
                      ? 'មានគម្រោង EV កំពុងតាមដាន — ជម្រើសផ្សេងត្រូវបានបិទ'
                      : 'Tracking Active — Other Options Disabled'}
                  </p>
                  <p className="mt-0.5 text-[11.5px] text-[#2F533E] leading-snug">
                    {language === 'km'
                      ? `អ្នកកំពុងមានគម្រោង ${activeTrackedPlan.title} (${activeTrackedPlan.partnerName})។ សូមបញ្ចប់គម្រោងបច្ចុប្បន្នជាមុនសិន មុននឹងស្នើកម្ចីធនាគារ។`
                      : `Your ${activeTrackedPlan.title} (${activeTrackedPlan.partnerName}) plan is currently active in Tracking. Finish it before applying for a bank loan.`}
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

        {/* Official Grab Partner Banks Directory */}
        <div className="mt-4 px-3.5 space-y-3">
          <div className="flex items-center justify-between px-0.5">
            <h3 className="text-[15.5px] font-black tracking-tight text-[#0F1F17]">
              {language === 'km' ? 'ធនាគារដៃគូផ្លូវការរបស់ Grab' : 'Official Grab Bank Partners'}
            </h3>
            <span className="text-[11.5px] font-semibold text-[#5C7065]">
              {GRAB_BANK_PARTNERS.length} {language === 'km' ? 'ធនាគារ' : 'partners'}
            </span>
          </div>

          <div className="space-y-3.5">
            {GRAB_BANK_PARTNERS.map((bank) => (
              <article
                key={bank.id}
                role="button"
                tabIndex={isLockedByActivePlan ? -1 : 0}
                aria-disabled={isLockedByActivePlan}
                onClick={() => {
                  if (!isLockedByActivePlan) onSelectBankForEvLoan(bank.id);
                }}
                onKeyDown={(e) => {
                  if (!isLockedByActivePlan && (e.key === 'Enter' || e.key === ' ')) {
                    e.preventDefault();
                    onSelectBankForEvLoan(bank.id);
                  }
                }}
                className={`rounded-[22px] bg-white border border-[#E4EDE7] p-4 shadow-[0_6px_20px_rgba(15,31,23,0.05)] space-y-3.5 transition-transform focus-visible:outline-2 focus-visible:outline-[#00B14F] ${
                  isLockedByActivePlan
                    ? 'opacity-65 cursor-not-allowed'
                    : 'cursor-pointer active:scale-[0.99]'
                }`}
              >
                {/* Bank Identity & Interest Rate */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-[13px] font-black tracking-wide shadow-xs"
                      style={{ backgroundColor: bank.accentBg, color: bank.accentText }}
                    >
                      {bank.shortCode}
                    </span>
                    <div className="min-w-0">
                      <h4 className="text-[16.5px] font-black tracking-tight text-[#0F1F17] leading-tight truncate">
                        {bank.bankName}
                      </h4>
                      <p className="mt-0.5 text-[12px] font-bold text-[#00873C] truncate">
                        {language === 'km' ? bank.programTitleKm : bank.programTitleEn}
                      </p>
                      <p className="mt-0.5 text-[11px] font-medium text-[#5C7065] truncate">
                        {language === 'km' ? bank.approvalTimeKm : bank.approvalTimeEn} ·{' '}
                        {bank.supportedBrands}
                      </p>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <p className="text-[19px] font-black tracking-tight text-[#00873C] leading-none tabular-nums">
                      {bank.interestRateLabel}
                    </p>
                    <p className="mt-1 text-[10.5px] font-semibold text-[#667A6F]">
                      {language === 'km' ? 'អត្រាការប្រាក់' : 'Interest'}
                    </p>
                  </div>
                </div>

                {/* Key Partnership Attributes */}
                <div className="grid grid-cols-3 divide-x divide-[#EBF1EE] border-y border-[#EFF4F1] py-2.5 text-center">
                  <div>
                    <p className="text-[10.5px] font-semibold text-[#667A6F]">
                      {language === 'km' ? 'បង់មុនទាបបំផុត' : 'Min Down'}
                    </p>
                    <p className="mt-0.5 text-[14px] font-black text-[#0F1F17] tabular-nums">
                      {bank.minDownPaymentPct}%
                    </p>
                  </div>
                  <div>
                    <p className="text-[10.5px] font-semibold text-[#667A6F]">
                      {language === 'km' ? 'រយៈពេលអតិបរមា' : 'Max Term'}
                    </p>
                    <p className="mt-0.5 text-[14px] font-black text-[#0F1F17] tabular-nums">
                      {bank.maxTermMonths} {language === 'km' ? 'ខែ' : 'mo'}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10.5px] font-semibold text-[#667A6F]">
                      {language === 'km' ? 'ថ្លៃសេវា' : 'Admin Fee'}
                    </p>
                    <p className="mt-0.5 text-[12.5px] font-extrabold text-[#00873C] truncate px-1">
                      {language === 'km' ? bank.processingFeeKm : bank.processingFeeEn}
                    </p>
                  </div>
                </div>

                {/* Grab Driver Exclusive Perk */}
                <p className="flex items-start gap-2 text-[12px] text-[#354B3E] leading-snug">
                  <ShieldCheck className="h-4 w-4 shrink-0 text-[#00B14F] mt-0.5" />
                  <span>{language === 'km' ? bank.grabBenefitKm : bank.grabBenefitEn}</span>
                </p>

                {/* Direct Route CTA to EV Vehicle Page (Loan Mode) */}
                <div className="flex items-center justify-between gap-3 pt-0.5">
                  <span className="text-[11.5px] font-semibold text-[#5C7065]">
                    {language === 'km' ? 'គាំទ្ររថយន្ត EV ៣ ម៉ូដែល' : 'Supports 3 Grab EV models'}
                  </span>

                  <span
                    className={`inline-flex min-h-[40px] items-center justify-center gap-1 rounded-xl px-4 text-[12.5px] font-extrabold whitespace-nowrap shrink-0 ${
                      isLockedByActivePlan
                        ? 'bg-[#EEF3F0] text-[#7A8C82]'
                        : 'bg-[#00B14F] text-white shadow-[0_6px_14px_rgba(0,177,79,0.22)]'
                    }`}
                  >
                    {isLockedByActivePlan ? (
                      <>
                        <Lock className="h-3.5 w-3.5 shrink-0" />
                        <span>{language === 'km' ? 'បានបិទបណ្តោះអាសន្ន' : 'Disabled'}</span>
                      </>
                    ) : (
                      <>
                        <span>{language === 'km' ? 'ជ្រើសរើស EV និងស្នើសុំ' : 'Pick EV & Apply'}</span>
                        <ChevronRight className="h-4 w-4 shrink-0" />
                      </>
                    )}
                  </span>
                </div>
              </article>
            ))}
          </div>
        </div>

        {/* Shortcut to Explore Full EV Catalog */}
        {onOpenEvCatalog && !isLockedByActivePlan && (
          <div className="mt-5 px-3.5">
            <button
              type="button"
              onClick={onOpenEvCatalog}
              className="w-full rounded-2xl bg-[#E3F6EA] border border-[#C6EBD4] px-4 py-3.5 text-left flex items-center justify-between gap-3 active:scale-[0.99] transition-transform"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-[#00B14F] shadow-2xs">
                  <Car className="h-5 w-5" />
                </span>
                <div className="min-w-0">
                  <p className="text-[13.5px] font-extrabold text-[#0F1F17] truncate">
                    {language === 'km'
                      ? 'មើលរថយន្ត EV ទាំងអស់សម្រាប់កម្ចី'
                      : 'Browse All EV Models for Loan'}
                  </p>
                  <p className="text-[11.5px] font-medium text-[#2E543E] truncate">
                    BYD Dolphin · AION Y Plus · Changan Deepal S07
                  </p>
                </div>
              </div>
              <ChevronRight className="h-4.5 w-4.5 shrink-0 text-[#00873C]" />
            </button>
          </div>
        )}
      </div>
    </motion.div>
  );
};
