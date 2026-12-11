import React, { useState } from 'react';
import {
  Activity,
  ArrowLeft,
  Banknote,
  Car,
  ChevronRight,
  Crown,
  FileText,
  IdCard,
  Info,
  Landmark,
  MapPin,
  MoreHorizontal,
  QrCode,
  Receipt,
  Settings,
  Shield,
  SlidersHorizontal,
  Star,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { User } from 'firebase/auth';
import { COPY } from '../i18n';
import type { DriverProfile, Language, NavTab, ServiceClass } from '../types';
import {
  DocumentsScreen,
  DriverSettingsScreen,
  GrabAcademyScreen,
  GrabBenefitsScreen,
  ProfileDetailScreen,
  QrPartnerCardScreen,
  SafetyHelpScreen,
  VehicleInfoScreen,
  type AccountSubScreenId,
} from './AccountSubScreens';
import { EvVehicleIcon } from './EvDriverHubView';

interface AccountViewProps {
  profile: DriverProfile;
  user: User | null;
  language: Language;
  tripsCount: number;
  onBack: () => void;
  onNavigate: (tab: NavTab) => void;
  onOpenExpenses: () => void;
  onOpenEvRent: () => void;
  onOpenEvBank: () => void;
  onOpenTracking: () => void;
  trackedCount?: number;
  onToggleLanguage: () => void;
  onSignIn: () => Promise<void>;
  onSignOut: () => Promise<void>;
  onSaveProfileDetails: (updates: {
    displayName: string;
    vehicleModel: string;
    vehiclePlate: string;
    serviceClass: ServiceClass;
    documentsVerified: boolean;
  }) => Promise<void>;
  onSaveRates: (updates: {
    commissionRatePct: number;
    fuelPricePerLiter: number;
    fuelEconomyKmPerL: number;
    maintenancePerKm: number;
    khrExchangeRate: number;
  }) => Promise<void>;
}

export const AccountView: React.FC<AccountViewProps> = ({
  profile,
  user,
  language,
  tripsCount,
  onBack,
  onNavigate,
  onOpenExpenses,
  onOpenEvRent,
  onOpenEvBank,
  onOpenTracking,
  trackedCount = 0,
  onToggleLanguage,
  onSignIn,
  onSignOut,
  onSaveProfileDetails,
  onSaveRates,
}) => {
  const t = COPY[language];
  const [subScreen, setSubScreen] = useState<AccountSubScreenId>(null);
  const [showMoreSheet, setShowMoreSheet] = useState(false);

  // Render full-height native Grab Driver sub-screens when navigated into
  if (subScreen === 'profile') {
    return (
      <ProfileDetailScreen
        profile={profile}
        user={user}
        language={language}
        tripsCount={tripsCount}
        onBack={() => setSubScreen(null)}
        onOpenQr={() => setSubScreen('qr')}
        onSignIn={onSignIn}
        onSignOut={onSignOut}
        onSaveProfile={onSaveProfileDetails}
      />
    );
  }

  if (subScreen === 'documents') {
    return (
      <DocumentsScreen
        profile={profile}
        language={language}
        onBack={() => setSubScreen(null)}
      />
    );
  }

  if (subScreen === 'vehicle') {
    return (
      <VehicleInfoScreen
        profile={profile}
        language={language}
        onBack={() => setSubScreen(null)}
        onOpenDocuments={() => setSubScreen('documents')}
        onOpenProfile={() => setSubScreen('profile')}
      />
    );
  }

  if (subScreen === 'academy') {
    return <GrabAcademyScreen language={language} onBack={() => setSubScreen(null)} />;
  }

  if (subScreen === 'benefits') {
    return <GrabBenefitsScreen language={language} onBack={() => setSubScreen(null)} />;
  }

  if (subScreen === 'settings') {
    return (
      <DriverSettingsScreen
        profile={profile}
        language={language}
        onBack={() => setSubScreen(null)}
        onToggleLanguage={onToggleLanguage}
        onSaveRates={onSaveRates}
      />
    );
  }

  if (subScreen === 'qr') {
    return (
      <QrPartnerCardScreen
        profile={profile}
        language={language}
        onBack={() => setSubScreen(null)}
      />
    );
  }

  if (subScreen === 'safety' || subScreen === 'guide') {
    return (
      <SafetyHelpScreen
        language={language}
        mode={subScreen}
        onBack={() => setSubScreen(null)}
        onOpenExpenses={onOpenExpenses}
        onOpenEvRent={onOpenEvRent}
        onOpenEvBank={onOpenEvBank}
        onOpenTracking={onOpenTracking}
      />
    );
  }

  const initials = (profile.displayName || 'SV')
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="relative flex flex-col h-full bg-white overflow-hidden">
      {/* Exact Header Matching Attached Account Screenshot */}
      <div className="flex items-center justify-between px-3.5 h-[54px] shrink-0">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[#111C16] hover:bg-[#F3F5F4]"
            aria-label="Back to Home"
          >
            <ArrowLeft className="h-[22px] w-[22px]" />
          </button>
          <h1 className="text-[21px] font-extrabold text-[#111C16] tracking-tight">
            {t.navAccount}
          </h1>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setSubScreen('settings')}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[#111C16] hover:bg-[#F3F5F4]"
            title={t.rateSettings}
          >
            <Settings className="h-[21px] w-[21px] stroke-[1.9]" />
          </button>
          <button
            type="button"
            onClick={() => setSubScreen('safety')}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[#111C16] hover:bg-[#F3F5F4]"
            title="Safety & Help Centre"
          >
            <Info className="h-[21px] w-[21px] stroke-[1.9]" />
          </button>
          <button
            type="button"
            onClick={() => setSubScreen('qr')}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[#0D7C72] hover:bg-[#EDF7F6]"
            title="Driver QR Partner ID"
          >
            <QrCode className="h-[21px] w-[21px] stroke-[2]" />
          </button>
        </div>
      </div>

      {/* Scrollable Account Hub Body Matching Screenshot Layout & Proportions */}
      <div className="flex-1 overflow-y-auto pb-5 space-y-5">
        {/* Driver Profile Header Row (Avatar + San Vannak + ★ 5.0 + >) */}
        <button
          type="button"
          onClick={() => setSubScreen('profile')}
          className="w-full px-4 pt-1 flex items-center justify-between gap-3 text-left group"
        >
          <div className="flex items-center gap-3.5">
            {user?.photoURL ? (
              <img
                src={user.photoURL}
                alt={profile.displayName}
                referrerPolicy="no-referrer"
                className="h-[58px] w-[58px] rounded-full object-cover border border-[#E5ECE7]"
              />
            ) : (
              <div className="flex h-[58px] w-[58px] items-center justify-center rounded-full bg-gradient-to-br from-[#00B14F] to-[#007B37] text-lg font-extrabold text-white shadow-xs">
                {initials}
              </div>
            )}
            <div>
              <p className="text-[18px] font-extrabold text-[#111C16] leading-tight">
                {profile.displayName}
              </p>
              <p className="mt-1 inline-flex items-center gap-1.5 font-mono text-[14.5px] font-bold text-[#111C16] tabular-nums">
                <Star className="h-4 w-4 fill-[#FBBF24] text-[#FBBF24]" />
                {profile.rating.toFixed(1)}
              </p>
            </div>
          </div>
          <ChevronRight className="h-5 w-5 text-[#4A5D52] group-hover:translate-x-0.5 transition-transform" />
        </button>

        {/* Horizontal Peeking Stats Carousel (Exact Screenshot 3 Two-Card Scroll Strip) */}
        <div className="flex gap-4 overflow-x-auto px-5 py-2 scroll-px-5 snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {/* Card 1: My Stats (ស្ថិតិរបស់ខ្ញុំ) */}
          <div className="w-[82%] shrink-0 snap-start rounded-2xl bg-[#F7F8F7] px-5 py-5 text-center space-y-4 border border-[#F0F2F1]">
            <div className="space-y-1">
              <p className="text-[16px] font-extrabold text-[#111C16] leading-snug">{t.myStats}</p>
              <p className="text-[12px] text-[#5C7065] leading-snug">{t.myWork}</p>
            </div>
            <div className="grid grid-cols-3 gap-2 pt-1">
              <div>
                <p className="text-[16px] font-extrabold font-mono text-[#111C16] tabular-nums">
                  {profile.acceptanceRate.toFixed(1)}%
                </p>
                <p className="mt-1.5 text-[11px] text-[#5C7065] truncate">{t.acceptanceRate}</p>
              </div>
              <div>
                <p className="text-[16px] font-extrabold font-mono text-[#111C16] tabular-nums">
                  {profile.cancellationRate.toFixed(1)}%
                </p>
                <p className="mt-1.5 text-[11px] text-[#5C7065] truncate">{t.cancellationRate}</p>
              </div>
              <div>
                <p className="text-[16px] font-extrabold font-mono text-[#111C16] tabular-nums">
                  {profile.rating.toFixed(1)}
                </p>
                <p className="mt-1.5 text-[11px] text-[#5C7065] truncate">{t.rating}</p>
              </div>
            </div>
          </div>

          {/* Card 2 (Peeking on right edge just like Screenshot 3): Trip Activity & Points */}
          <div className="w-[82%] shrink-0 snap-start rounded-2xl bg-[#F7F8F7] px-5 py-5 text-center space-y-4 border border-[#F0F2F1]">
            <div className="space-y-1">
              <p className="text-[16px] font-extrabold text-[#111C16] leading-snug">
                {language === 'km' ? 'សកម្មភាពការងារ' : 'Trip Activity'}
              </p>
              <p className="text-[12px] text-[#5C7065] leading-snug">
                {language === 'km' ? 'សរុបសប្តាហ៍នេះ' : 'Weekly Summary'}
              </p>
            </div>
            <div className="grid grid-cols-3 gap-2 pt-1">
              <div>
                <p className="text-[16px] font-extrabold font-mono text-[#111C16] tabular-nums">
                  {tripsCount}
                </p>
                <p className="mt-1.5 text-[11px] text-[#5C7065] truncate">{t.tripsCountLabel}</p>
              </div>
              <div>
                <p className="text-[16px] font-extrabold font-mono text-[#00873C] tabular-nums">
                  96.5%
                </p>
                <p className="mt-1.5 text-[11px] text-[#5C7065] truncate">
                  {language === 'km' ? 'អត្រាបញ្ចប់' : 'Completed'}
                </p>
              </div>
              <div>
                <p className="text-[16px] font-extrabold font-mono text-[#111C16] tabular-nums">
                  1,240
                </p>
                <p className="mt-1.5 text-[11px] text-[#5C7065] truncate">
                  {language === 'km' ? 'ពិន្ទុដៃគូ' : 'Points'}
                </p>
              </div>
            </div>
          </div>

          {/* Preserve identical right-edge padding at end of horizontal scroll */}
          <div className="w-1 shrink-0" aria-hidden="true" />
        </div>

        {/* My Work (ការងាររបស់ខ្ញុំ) — Exact 5-Icon Strip */}
        <div className="px-4 pt-1 space-y-3.5">
          <h2 className="text-[17px] font-extrabold text-[#111C16]">{t.myWork}</h2>
          <div className="grid grid-cols-5 gap-1.5 text-center">
            <button
              type="button"
              onClick={() => setSubScreen('profile')}
              className="flex flex-col items-center gap-1.5 active:scale-95 transition-transform"
            >
              <span className="flex h-[52px] w-[52px] items-center justify-center rounded-full bg-[#F2F3F2] text-[#222B26]">
                <IdCard className="h-[21px] w-[21px] stroke-[1.8]" />
              </span>
              <span className="text-[11.5px] font-medium text-[#222B26] truncate max-w-full">
                {t.profile}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setSubScreen('documents')}
              className="flex flex-col items-center gap-1.5 active:scale-95 transition-transform"
            >
              <span className="flex h-[52px] w-[52px] items-center justify-center rounded-full bg-[#F2F3F2] text-[#222B26]">
                <FileText className="h-[21px] w-[21px] stroke-[1.8]" />
              </span>
              <span className="text-[11.5px] font-medium text-[#222B26] truncate max-w-full">
                {t.documents}
              </span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="flex flex-col items-center gap-1.5 active:scale-95 transition-transform"
            >
              <span className="flex h-[52px] w-[52px] items-center justify-center rounded-full bg-[#F2F3F2] text-[#222B26]">
                <MapPin className="h-[21px] w-[21px] stroke-[1.8]" />
              </span>
              <span className="text-[11.5px] font-medium text-[#222B26] truncate max-w-full">
                {t.mapLabel}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setSubScreen('settings')}
              className="flex flex-col items-center gap-1.5 active:scale-95 transition-transform"
            >
              <span className="flex h-[52px] w-[52px] items-center justify-center rounded-full bg-[#F2F3F2] text-[#222B26]">
                <SlidersHorizontal className="h-[21px] w-[21px] stroke-[1.8]" />
              </span>
              <span className="text-[11.5px] font-medium text-[#222B26] truncate max-w-full">
                {t.rateSettings}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setShowMoreSheet(true)}
              className="flex flex-col items-center gap-1.5 active:scale-95 transition-transform"
            >
              <span className="flex h-[52px] w-[52px] items-center justify-center rounded-full bg-[#F2F3F2] text-[#222B26]">
                <MoreHorizontal className="h-[21px] w-[21px] stroke-[2]" />
              </span>
              <span className="text-[11.5px] font-medium text-[#222B26] truncate max-w-full">
                {language === 'km' ? 'ផ្សេងៗ' : 'More'}
              </span>
            </button>
          </div>
        </div>

        {/* Services & Information (សេវាកម្ម និងព័ត៌មាន) — Exact Screenshot 3 Cards */}
        <div className="px-4 space-y-3.5">
          <h2 className="text-[17px] font-extrabold text-[#111C16]">{t.servicesAndInfo}</h2>

          {/* Main Combined Card: Featured Banner + GrabAcademy + Vehicle Info & Documents */}
          <div className="rounded-2xl border border-[#ECEFEF] bg-white overflow-hidden shadow-[0_2px_10px_rgba(0,0,0,0.04)]">
            {/* Top Featured Banner Matching Screenshot 3 Artwork */}
            <div className="bg-[#F2F3F3] px-4 pt-4 pb-4 flex items-center justify-between gap-2 overflow-hidden">
              <div className="space-y-3 max-w-[60%]">
                <p className="text-[15.5px] font-bold text-[#111C16] leading-snug">
                  {t.learnAcceptTitle}
                </p>
                <button
                  type="button"
                  onClick={() => setSubScreen('guide')}
                  className="min-h-[36px] rounded-full border border-[#A6B0AA] bg-transparent px-4 py-1 text-[12.5px] font-semibold text-[#111C16] hover:bg-white transition-colors whitespace-nowrap"
                >
                  {t.learnMore}
                </button>
              </div>

              {/* Custom Vector Illustration: Red-to-Green Route Pins + Hand Holding Smartphone */}
              <svg
                width="126"
                height="94"
                viewBox="0 0 132 98"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
                className="shrink-0 -mr-4 -mb-4"
              >
                <path
                  d="M36 24H90"
                  stroke="#5B6760"
                  strokeWidth="2.2"
                  strokeDasharray="4 4"
                  strokeLinecap="round"
                />
                {/* Red Origin Pin */}
                <path
                  d="M28 10C20.8 10 15 15.8 15 23C15 32.5 28 42 28 42C28 42 41 32.5 41 23C41 15.8 35.2 10 28 10Z"
                  fill="#EB6652"
                />
                <circle cx="28" cy="23" r="4.8" fill="#FFFFFF" />
                {/* Green Destination Pin */}
                <path
                  d="M98 10C90.8 10 85 15.8 85 23C85 32.5 98 42 98 42C98 42 111 32.5 111 23C111 15.8 105.2 10 98 10Z"
                  fill="#00B14F"
                />
                <circle cx="98" cy="23" r="4.8" fill="#FFFFFF" />
                {/* Stylized Phone & Hand */}
                <rect
                  x="22"
                  y="42"
                  width="6"
                  height="48"
                  rx="3"
                  transform="rotate(-34 22 42)"
                  fill="#18221D"
                />
                <path
                  d="M52 54C56 50 66 51 74 55L132 58V86H74C64 86 55 81 48 73L42 64C40 60 46 54 52 54Z"
                  fill="#ECA269"
                />
                <path d="M108 56H132V88H108V56Z" fill="#2A7A50" />
              </svg>
            </div>

            {/* GrabAcademy & Vehicle Info Rows */}
            <div className="divide-y divide-[#F1F4F2]">
              <button
                type="button"
                onClick={() => setSubScreen('academy')}
                className="w-full flex items-center justify-between gap-3 px-4 py-3.5 text-left hover:bg-[#FAFDFB] transition-colors"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <span className="relative flex h-11 w-11 items-center justify-center rounded-xl bg-[#EAECEC] text-[#FFFFFF] shrink-0">
                    <Landmark className="h-6 w-6 text-[#A3ABA7]" />
                    <span className="absolute top-2 h-1.5 w-1.5 rounded-full bg-[#00B14F]" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[15px] font-extrabold text-[#111C16]">
                      {t.grabAcademyTitle}
                    </p>
                    <p className="text-[12px] text-[#5C7065] truncate">{t.grabAcademySub}</p>
                  </div>
                </div>
                <ChevronRight className="h-5 w-5 text-[#4A5D52] shrink-0" />
              </button>

              <button
                type="button"
                onClick={() => setSubScreen('vehicle')}
                className="w-full flex items-center justify-between gap-3 px-4 py-3.5 text-left hover:bg-[#FAFDFB] transition-colors"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#ECF8F1] text-[#00873C] shrink-0">
                    <Car className="h-6 w-6" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[15px] font-extrabold text-[#111C16]">
                      {t.vehicleAndDocs}
                    </p>
                    <p className="text-[12px] text-[#5C7065] truncate">{t.vehicleAndDocsSub}</p>
                  </div>
                </div>
                <ChevronRight className="h-5 w-5 text-[#4A5D52] shrink-0" />
              </button>
            </div>
          </div>

          {/* Grab Rewards & Benefits Standalone Card (Exact Bottom Card of Screenshot 3) */}
          <button
            type="button"
            onClick={() => setSubScreen('benefits')}
            className="w-full rounded-2xl border border-[#ECEFEF] bg-white px-4 py-3.5 shadow-[0_2px_10px_rgba(0,0,0,0.04)] flex items-center justify-between gap-3 text-left hover:bg-[#FAFDFB] transition-colors"
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#FEF6D8] text-[#E59A00] shrink-0">
                <Crown className="h-6 w-6 fill-[#FBBF24] text-[#D97706]" />
              </span>
              <div className="min-w-0">
                <p className="text-[15px] font-extrabold text-[#111C16]">
                  {t.grabRewardsTitle}
                </p>
                <p className="text-[12px] text-[#5C7065] truncate">{t.grabRewardsSub}</p>
              </div>
            </div>
            <ChevronRight className="h-5 w-5 text-[#4A5D52] shrink-0" />
          </button>
        </div>
      </div>

      {/* Profile "More" Bottom Sheet with EV Driver Button */}
      <AnimatePresence>
        {showMoreSheet && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="absolute inset-0 z-40 flex items-end bg-black/45"
            onClick={() => setShowMoreSheet(false)}
          >
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', stiffness: 420, damping: 36 }}
              className="w-full rounded-t-[26px] bg-white px-4 pt-3 pb-7 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mx-auto mb-3.5 h-1 w-10 rounded-full bg-[#D5DDD8]" />
              <h2 className="px-1.5 mb-5 text-[18px] font-bold text-[#111C16]">
                {language === 'km' ? 'ផ្សេងៗ' : 'More'}
              </h2>

              <div className="grid grid-cols-4 gap-x-2 gap-y-5">
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.88 }}
                  onClick={() => {
                    setShowMoreSheet(false);
                    onOpenEvRent();
                  }}
                  className="flex flex-col items-center gap-2"
                >
                  <span className="flex h-[56px] w-[56px] items-center justify-center rounded-full bg-[#ECF8F1] border border-[#B7E4C7] text-[#00873C]">
                    <EvVehicleIcon className="h-[25px] w-[25px]" />
                  </span>
                  <span className="text-[11px] font-bold text-[#00873C] text-center leading-tight">
                    {language === 'km' ? 'យានយន្ត EV' : 'EV Vehicle'}
                  </span>
                </motion.button>

                <motion.button
                  type="button"
                  whileTap={{ scale: 0.88 }}
                  onClick={() => {
                    setShowMoreSheet(false);
                    onOpenEvBank();
                  }}
                  className="flex flex-col items-center gap-2"
                >
                  <span className="flex h-[56px] w-[56px] items-center justify-center rounded-full bg-[#EFF6FF] border border-[#BFDBFE] text-[#1D4ED8]">
                    <Banknote className="h-[23px] w-[23px]" />
                  </span>
                  <span className="text-[11px] font-bold text-[#1D4ED8] text-center leading-tight">
                    {language === 'km' ? 'កម្ចីធនាគារ' : 'Bank Loan'}
                  </span>
                </motion.button>

                <motion.button
                  type="button"
                  whileTap={{ scale: 0.88 }}
                  onClick={() => {
                    setShowMoreSheet(false);
                    onOpenTracking();
                  }}
                  className="flex flex-col items-center gap-2"
                >
                  <span className="relative flex h-[56px] w-[56px] items-center justify-center rounded-full bg-[#FFFBEB] border border-[#FDE68A] text-[#B45309]">
                    <Activity className="h-[22px] w-[22px]" />
                    {trackedCount > 0 && (
                      <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#00B14F] px-1 font-mono text-[10px] font-extrabold text-white ring-2 ring-white">
                        {trackedCount}
                      </span>
                    )}
                  </span>
                  <span className="text-[11px] font-bold text-[#B45309] text-center leading-tight">
                    {language === 'km' ? 'តាមដាន' : 'Tracking'}
                  </span>
                </motion.button>

                <motion.button
                  type="button"
                  whileTap={{ scale: 0.88 }}
                  onClick={() => {
                    setShowMoreSheet(false);
                    setSubScreen('safety');
                  }}
                  className="flex flex-col items-center gap-2"
                >
                  <span className="flex h-[56px] w-[56px] items-center justify-center rounded-full bg-[#F1FAF9] text-[#0D3B32]">
                    <Shield className="h-[22px] w-[22px]" />
                  </span>
                  <span className="text-[11px] font-semibold text-[#111C16] text-center leading-tight">
                    {language === 'km' ? 'សុវត្ថិភាព' : 'Safety'}
                  </span>
                </motion.button>

                <motion.button
                  type="button"
                  whileTap={{ scale: 0.88 }}
                  onClick={() => {
                    setShowMoreSheet(false);
                    onOpenExpenses();
                  }}
                  className="flex flex-col items-center gap-2"
                >
                  <span className="flex h-[56px] w-[56px] items-center justify-center rounded-full bg-[#F1FAF9] text-[#0D3B32]">
                    <Receipt className="h-[22px] w-[22px]" />
                  </span>
                  <span className="text-[11px] font-semibold text-[#111C16] text-center leading-tight">
                    {language === 'km' ? 'ចំណាយ' : 'Expenses'}
                  </span>
                </motion.button>

                <motion.button
                  type="button"
                  whileTap={{ scale: 0.88 }}
                  onClick={() => {
                    setShowMoreSheet(false);
                    setSubScreen('vehicle');
                  }}
                  className="flex flex-col items-center gap-2"
                >
                  <span className="flex h-[56px] w-[56px] items-center justify-center rounded-full bg-[#F1FAF9] text-[#0D3B32]">
                    <Car className="h-[22px] w-[22px]" />
                  </span>
                  <span className="text-[11px] font-semibold text-[#111C16] text-center leading-tight">
                    {language === 'km' ? 'យានយន្ត' : 'Vehicle'}
                  </span>
                </motion.button>

                <motion.button
                  type="button"
                  whileTap={{ scale: 0.88 }}
                  onClick={() => {
                    setShowMoreSheet(false);
                    setSubScreen('academy');
                  }}
                  className="flex flex-col items-center gap-2"
                >
                  <span className="flex h-[56px] w-[56px] items-center justify-center rounded-full bg-[#F1FAF9] text-[#0D3B32]">
                    <Landmark className="h-[22px] w-[22px]" />
                  </span>
                  <span className="text-[11px] font-semibold text-[#111C16] text-center leading-tight">
                    {language === 'km' ? 'សាលា Grab' : 'Academy'}
                  </span>
                </motion.button>

                <motion.button
                  type="button"
                  whileTap={{ scale: 0.88 }}
                  onClick={() => {
                    setShowMoreSheet(false);
                    setSubScreen('benefits');
                  }}
                  className="flex flex-col items-center gap-2"
                >
                  <span className="flex h-[56px] w-[56px] items-center justify-center rounded-full bg-[#FEF6D8] text-[#D97706]">
                    <Crown className="h-[22px] w-[22px]" />
                  </span>
                  <span className="text-[11px] font-semibold text-[#111C16] text-center leading-tight">
                    {language === 'km' ? 'រង្វាន់' : 'Rewards'}
                  </span>
                </motion.button>

                <motion.button
                  type="button"
                  whileTap={{ scale: 0.88 }}
                  onClick={() => {
                    setShowMoreSheet(false);
                    setSubScreen('qr');
                  }}
                  className="flex flex-col items-center gap-2"
                >
                  <span className="flex h-[56px] w-[56px] items-center justify-center rounded-full bg-[#F1FAF9] text-[#0D3B32]">
                    <QrCode className="h-[22px] w-[22px]" />
                  </span>
                  <span className="text-[11px] font-semibold text-[#111C16] text-center leading-tight">
                    {language === 'km' ? 'កាត QR' : 'QR ID'}
                  </span>
                </motion.button>

                <motion.button
                  type="button"
                  whileTap={{ scale: 0.88 }}
                  onClick={() => {
                    setShowMoreSheet(false);
                    setSubScreen('settings');
                  }}
                  className="flex flex-col items-center gap-2"
                >
                  <span className="flex h-[56px] w-[56px] items-center justify-center rounded-full bg-[#F1FAF9] text-[#0D3B32]">
                    <Settings className="h-[22px] w-[22px]" />
                  </span>
                  <span className="text-[11px] font-semibold text-[#111C16] text-center leading-tight">
                    {language === 'km' ? 'ការកំណត់' : 'Settings'}
                  </span>
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
