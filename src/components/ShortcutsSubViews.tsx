import React, { useState } from 'react';
import {
  ArrowLeft,
  Building2,
  CheckCircle2,
  ChevronRight,
  Clock,
  Headphones,
  Loader2,
  MapPin,
  MessageSquare,
  PhoneCall,
  RefreshCw,
  ShieldAlert,
  Wallet,
  Wifi,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  formatKhr,
  formatUsd,
  type DriverProfile,
  type Language,
  type TripRecord,
} from '../types';

/* -------------------------------------------------------------------------- */
/* 1. TRIP HISTORY FULL-SCREEN VIEW ("ប្រវត្តិ" / "History")                   */
/* -------------------------------------------------------------------------- */

interface TripHistoryViewProps {
  language: Language;
  profile: DriverProfile;
  trips: TripRecord[];
  onInspectTrip: (trip: TripRecord) => void;
  onBack: () => void;
}

const FALLBACK_CAMBODIA_HISTORY = [
  {
    id: 'demo_hist_1',
    serviceType: 'GrabCar',
    pickupLabel: 'AEON Mall Phnom Penh',
    dropoffLabel: 'Phnom Penh Intl Airport (PNH)',
    distanceKm: 12.6,
    durationMin: 34,
    grossFare: 12.5,
    timeLabelKm: 'ថ្ងៃនេះ · ១១:៤៥ ព្រឹក',
    timeLabelEn: 'Today · 11:45 AM',
    payment: 'ABA KHQR',
  },
  {
    id: 'demo_hist_2',
    serviceType: 'JustGrab',
    pickupLabel: 'NagaWorld Hotel',
    dropoffLabel: 'Central Market (Phsar Thmei)',
    distanceKm: 4.1,
    durationMin: 15,
    grossFare: 4.25,
    timeLabelKm: 'ថ្ងៃនេះ · ១០:១៥ ព្រឹក',
    timeLabelEn: 'Today · 10:15 AM',
    payment: 'Cash',
  },
  {
    id: 'demo_hist_3',
    serviceType: 'GrabCar',
    pickupLabel: 'Vattanac Capital Tower',
    dropoffLabel: 'BKK1 · Street 310',
    distanceKm: 3.8,
    durationMin: 14,
    grossFare: 3.75,
    timeLabelKm: 'ម្សិលមិញ · ០៦:២០ ល្ងាច',
    timeLabelEn: 'Yesterday · 6:20 PM',
    payment: 'ABA KHQR',
  },
];

export const TripHistoryView: React.FC<TripHistoryViewProps> = ({
  language,
  profile,
  trips,
  onInspectTrip,
  onBack,
}) => {
  const [filter, setFilter] = useState<'all' | 'today'>('all');
  const todayIso = new Date().toISOString().slice(0, 10);

  const filteredTrips =
    filter === 'today' ? trips.filter((tr) => tr.tripDate === todayIso) : trips;

  return (
    <motion.div
      initial={{ x: '100%' }}
      animate={{ x: 0 }}
      exit={{ x: '100%' }}
      transition={{ type: 'spring', stiffness: 380, damping: 36, mass: 0.9 }}
      className="absolute inset-0 z-40 flex flex-col bg-[#F6F8F7] shadow-[-8px_0_24px_rgba(0,0,0,0.08)]"
    >
      <header className="flex h-[56px] shrink-0 items-center justify-between border-b border-[#ECEFEF] bg-white px-3 pt-1">
        <button
          type="button"
          onClick={onBack}
          aria-label={language === 'km' ? 'ត្រឡប់ក្រោយ' : 'Back'}
          className="flex h-10 w-10 items-center justify-center rounded-full text-[#111C16] active:bg-[#F1F5F2]"
        >
          <ArrowLeft className="h-[22px] w-[22px] stroke-[2.2]" />
        </button>
        <h1 className="text-[16px] font-bold text-[#111C16]">
          {language === 'km' ? 'ប្រវត្តិការធ្វើដំណើរ' : 'Trip History'}
        </h1>
        <div className="w-10 shrink-0" />
      </header>

      <div className="flex gap-2 bg-white px-4 py-3 border-b border-[#ECEFEF]">
        <button
          type="button"
          onClick={() => setFilter('all')}
          className={`rounded-full px-4 py-1.5 text-[13px] font-bold transition-colors ${
            filter === 'all'
              ? 'bg-[#00B14F] text-white'
              : 'bg-[#F1F5F2] text-[#4A5D52]'
          }`}
        >
          {language === 'km' ? 'ទាំងអស់' : 'All Trips'}
        </button>
        <button
          type="button"
          onClick={() => setFilter('today')}
          className={`rounded-full px-4 py-1.5 text-[13px] font-bold transition-colors ${
            filter === 'today'
              ? 'bg-[#00B14F] text-white'
              : 'bg-[#F1F5F2] text-[#4A5D52]'
          }`}
        >
          {language === 'km' ? 'ថ្ងៃនេះ' : 'Today'}
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {filteredTrips.length > 0
          ? filteredTrips.map((trip) => (
              <button
                key={trip.id}
                type="button"
                onClick={() => {
                  onBack();
                  onInspectTrip(trip);
                }}
                className="w-full rounded-2xl bg-white p-4 text-left shadow-[0_2px_10px_rgba(0,0,0,0.04)] border border-[#ECEFEF] active:scale-[0.99] transition-transform"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-[12px] font-bold text-[#00873C]">
                    <Clock className="h-3.5 w-3.5" />
                    {trip.tripDate} · {trip.serviceType}
                  </span>
                  <span className="font-mono text-[15px] font-extrabold text-[#111C16] tabular-nums">
                    +{formatUsd(trip.grossFare)}
                  </span>
                </div>
                <div className="mt-2.5 space-y-1.5 text-[13px]">
                  <p className="flex items-center gap-2 font-semibold text-[#111C16] truncate">
                    <span className="h-2 w-2 rounded-full bg-[#00B14F] shrink-0" />
                    <span className="truncate">{trip.pickupLabel}</span>
                  </p>
                  <p className="flex items-center gap-2 text-[#5C7065] truncate">
                    <span className="h-2 w-2 rounded-full bg-[#EF4444] shrink-0" />
                    <span className="truncate">{trip.dropoffLabel}</span>
                  </p>
                </div>
                <div className="mt-2.5 flex items-center justify-between border-t border-[#F0F4F1] pt-2 text-[11.5px] text-[#6E7C74]">
                  <span>
                    {trip.distanceKm.toFixed(1)} km · {trip.durationMin}{' '}
                    {language === 'km' ? 'នាទី' : 'min'}
                  </span>
                  <span className="font-mono font-semibold text-[#00873C]">
                    {formatKhr(trip.grossFare, profile.khrExchangeRate)}
                  </span>
                </div>
              </button>
            ))
          : FALLBACK_CAMBODIA_HISTORY.map((item) => (
              <div
                key={item.id}
                className="w-full rounded-2xl bg-white p-4 shadow-[0_2px_10px_rgba(0,0,0,0.04)] border border-[#ECEFEF]"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-[12px] font-bold text-[#00873C]">
                    <Clock className="h-3.5 w-3.5" />
                    {language === 'km' ? item.timeLabelKm : item.timeLabelEn}
                  </span>
                  <span className="font-mono text-[15px] font-extrabold text-[#111C16] tabular-nums">
                    +{formatUsd(item.grossFare)}
                  </span>
                </div>
                <div className="mt-2.5 space-y-1.5 text-[13px]">
                  <p className="flex items-center gap-2 font-semibold text-[#111C16] truncate">
                    <span className="h-2 w-2 rounded-full bg-[#00B14F] shrink-0" />
                    <span className="truncate">{item.pickupLabel}</span>
                  </p>
                  <p className="flex items-center gap-2 text-[#5C7065] truncate">
                    <span className="h-2 w-2 rounded-full bg-[#EF4444] shrink-0" />
                    <span className="truncate">{item.dropoffLabel}</span>
                  </p>
                </div>
                <div className="mt-2.5 flex items-center justify-between border-t border-[#F0F4F1] pt-2 text-[11.5px] text-[#6E7C74]">
                  <span>
                    {item.serviceType} · {item.distanceKm} km · {item.payment}
                  </span>
                  <span className="font-mono font-semibold text-[#00873C]">
                    {formatKhr(item.grossFare, profile.khrExchangeRate)}
                  </span>
                </div>
              </div>
            ))}
      </div>
    </motion.div>
  );
};

/* -------------------------------------------------------------------------- */
/* 2. GRAB DRIVER CAMBODIA SUPPORT VIEW ("ជំនួយ" / "Support")                 */
/* -------------------------------------------------------------------------- */

interface SupportCentreViewProps {
  language: Language;
  onOpenInbox: () => void;
  onBack: () => void;
}

export const SupportCentreView: React.FC<SupportCentreViewProps> = ({
  language,
  onOpenInbox,
  onBack,
}) => {
  const [notice, setNotice] = useState<string | null>(null);

  const triggerNotice = (msg: string) => {
    setNotice(msg);
    window.setTimeout(() => setNotice(null), 2600);
  };

  const helpTopics = [
    {
      km: 'បញ្ហាការទូទាត់ប្រាក់ និងដកប្រាក់ ABA / Wing',
      en: 'Earnings payout & ABA / Wing cash-out issues',
    },
    {
      km: 'ភ្ញៀវភ្លេចរបស់របរក្នុងរថយន្ត',
      en: 'Report passenger lost item in vehicle',
    },
    {
      km: 'រាយការណ៍បញ្ហាផែនទី GrabMaps ឬការកំណត់ទីតាំង',
      en: 'Report GrabMaps route or pin issue',
    },
    {
      km: 'ការផ្ទៀងផ្ទាត់ឯកសារ និងបន្តប័ណ្ណបើកបរ',
      en: 'Document verification & license renewal',
    },
  ];

  return (
    <motion.div
      initial={{ x: '100%' }}
      animate={{ x: 0 }}
      exit={{ x: '100%' }}
      transition={{ type: 'spring', stiffness: 380, damping: 36, mass: 0.9 }}
      className="absolute inset-0 z-40 flex flex-col bg-[#F6F8F7] shadow-[-8px_0_24px_rgba(0,0,0,0.08)]"
    >
      <header className="flex h-[56px] shrink-0 items-center justify-between border-b border-[#ECEFEF] bg-white px-3 pt-1">
        <button
          type="button"
          onClick={onBack}
          aria-label={language === 'km' ? 'ត្រឡប់ក្រោយ' : 'Back'}
          className="flex h-10 w-10 items-center justify-center rounded-full text-[#111C16] active:bg-[#F1F5F2]"
        >
          <ArrowLeft className="h-[22px] w-[22px] stroke-[2.2]" />
        </button>
        <h1 className="text-[16px] font-bold text-[#111C16]">
          {language === 'km' ? 'មជ្ឈមណ្ឌលជំនួយ' : 'Help & Support'}
        </h1>
        <div className="w-10 shrink-0" />
      </header>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* Emergency & Safety Banner (Cambodia 117 / 119 / Grab Safety) */}
        <div className="rounded-2xl bg-white p-4 border border-[#FEE2E2] shadow-[0_2px_10px_rgba(0,0,0,0.04)] space-y-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#FEF2F2] text-[#DC2626]">
              <ShieldAlert className="h-5 w-5" />
            </span>
            <div>
              <p className="text-[14.5px] font-bold text-[#111C16]">
                {language === 'km' ? 'ជំនួយបន្ទាន់ ២៤ ម៉ោង (កម្ពុជា)' : '24/7 Emergency Support (Cambodia)'}
              </p>
              <p className="text-[12px] text-[#6E7C74]">
                {language === 'km'
                  ? 'ប៉ូលីស 117 · រថយន្តសង្គ្រោះ 119 · សុវត្ថិភាព Grab'
                  : 'Police 117 · Ambulance 119 · Grab Safety Line'}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() =>
                triggerNotice(
                  language === 'km'
                    ? 'កំពុងភ្ជាប់ទៅខ្សែទូរស័ព្ទសុវត្ថិភាព Grab Cambodia (24/7)...'
                    : 'Connecting to Grab Cambodia 24/7 Safety Line...'
                )
              }
              className="flex min-h-[42px] items-center justify-center gap-2 rounded-full bg-[#DC2626] px-3 py-2 text-[13px] font-bold text-white"
            >
              <PhoneCall className="h-4 w-4" />
              <span>{language === 'km' ? 'ហៅបន្ទាន់' : 'Emergency Call'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onBack();
                onOpenInbox();
              }}
              className="flex min-h-[42px] items-center justify-center gap-2 rounded-full bg-[#00B14F] px-3 py-2 text-[13px] font-bold text-white"
            >
              <MessageSquare className="h-4 w-4" />
              <span>{language === 'km' ? 'ជជែកផ្ទាល់' : 'Live Chat'}</span>
            </button>
          </div>
        </div>

        {/* Common Support Topics */}
        <div className="rounded-2xl bg-white border border-[#ECEFEF] overflow-hidden">
          <div className="px-4 py-3 border-b border-[#ECEFEF] flex items-center gap-2">
            <Headphones className="h-4 w-4 text-[#00B14F]" />
            <h2 className="text-[14px] font-bold text-[#111C16]">
              {language === 'km' ? 'ប្រធានបទជំនួយពេញនិយម' : 'Common Support Topics'}
            </h2>
          </div>
          <div className="divide-y divide-[#ECEFEF]">
            {helpTopics.map((topic, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() =>
                  triggerNotice(
                    language === 'km'
                      ? 'បានបើកសំណើជំនួយទៅកាន់ក្រុមការងារ Grab Cambodia'
                      : 'Support ticket opened with Grab Cambodia team'
                  )
                }
                className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left active:bg-[#F6FAF7]"
              >
                <span className="text-[13.5px] font-medium text-[#111C16]">
                  {language === 'km' ? topic.km : topic.en}
                </span>
                <ChevronRight className="h-4 w-4 shrink-0 text-[#8B9890]" />
              </button>
            ))}
          </div>
        </div>

        {/* Grab Driver Centre Cambodia Locations */}
        <div className="rounded-2xl bg-white p-4 border border-[#ECEFEF] space-y-2.5">
          <div className="flex items-center gap-2">
            <Building2 className="h-4 w-4 text-[#00B14F]" />
            <h2 className="text-[14px] font-bold text-[#111C16]">
              {language === 'km' ? 'មជ្ឈមណ្ឌលដៃគូ Grab កម្ពុជា' : 'Grab Driver Centres Cambodia'}
            </h2>
          </div>
          <div className="text-[12.5px] text-[#4A5D52] space-y-1.5">
            <p>
              <span className="font-bold text-[#111C16]">Phnom Penh (Tuol Kork):</span> Mon–Sat,
              8:00 AM – 5:30 PM
            </p>
            <p>
              <span className="font-bold text-[#111C16]">Siem Reap Hub:</span> Mon–Fri, 8:30 AM –
              5:00 PM
            </p>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {notice && (
          <motion.div
            initial={{ opacity: 0, y: 14, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.94 }}
            transition={{ type: 'spring', stiffness: 460, damping: 32 }}
            className="pointer-events-none absolute bottom-6 left-5 right-5 z-50 flex justify-center"
          >
            <div className="rounded-full bg-[#111C16] px-4 py-2 text-xs font-semibold text-white shadow-lg text-center">
              {notice}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

/* -------------------------------------------------------------------------- */
/* 3. DRIVER DIAGNOSTIC SHEET ("ពិនិត្យប្រព័ន្ធ" / "Diagnostic")               */
/* -------------------------------------------------------------------------- */

interface DiagnosticSheetProps {
  language: Language;
  onClose: () => void;
}

export const DiagnosticSheet: React.FC<DiagnosticSheetProps> = ({ language, onClose }) => {
  const [checking, setChecking] = useState(false);

  const runCheck = () => {
    setChecking(true);
    window.setTimeout(() => setChecking(false), 900);
  };

  const checks = [
    {
      icon: MapPin,
      titleKm: 'សញ្ញា GPS និងទីតាំង',
      titleEn: 'GPS & Location Accuracy',
      statusKm: 'ល្អប្រសើរ (ភ្នំពេញ)',
      statusEn: 'High Accuracy (Phnom Penh)',
    },
    {
      icon: Wifi,
      titleKm: 'ការតភ្ជាប់អ៊ីនធឺណិត',
      titleEn: 'Network & Server Connection',
      statusKm: 'ភ្ជាប់បានល្អ · 24ms',
      statusEn: 'Connected · 24ms',
    },
    {
      icon: Wallet,
      titleKm: 'កាបូបក្រេឌីតអ្នកបើកបរ',
      titleEn: 'Driver Credit Wallet',
      statusKm: '$32.40 · គ្រប់គ្រាន់សម្រាប់ទទួលការងារ',
      statusEn: '$32.40 · Ready for bookings',
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.18 }}
      className="absolute inset-0 z-50 flex items-end bg-black/45"
      onClick={onClose}
    >
      <motion.div
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        exit={{ y: '100%' }}
        transition={{ type: 'spring', stiffness: 420, damping: 36 }}
        className="w-full rounded-t-3xl bg-white p-5 shadow-2xl space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mx-auto h-1 w-10 rounded-full bg-[#D5DDD8]" />
        <div className="flex items-center justify-between">
          <h3 className="text-[16px] font-bold text-[#111C16]">
            {language === 'km' ? 'ពិនិត្យប្រព័ន្ធ (Diagnostic)' : 'Job Diagnostics'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F1F5F2]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="divide-y divide-[#ECEFEF] rounded-2xl border border-[#ECEFEF]">
          {checks.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div key={idx} className="flex items-center justify-between gap-3 px-4 py-3.5">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#F1FAF9] text-[#0D3B32]">
                    <Icon className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[13.5px] font-semibold text-[#111C16] truncate">
                      {language === 'km' ? item.titleKm : item.titleEn}
                    </p>
                    <p className="text-[12px] text-[#00873C] font-medium truncate">
                      {checking
                        ? language === 'km'
                          ? 'កំពុងពិនិត្យ...'
                          : 'Checking...'
                        : language === 'km'
                        ? item.statusKm
                        : item.statusEn}
                    </p>
                  </div>
                </div>
                {checking ? (
                  <Loader2 className="h-4 w-4 animate-spin text-[#00B14F] shrink-0" />
                ) : (
                  <CheckCircle2 className="h-5 w-5 text-[#00B14F] shrink-0" />
                )}
              </div>
            );
          })}
        </div>

        <button
          type="button"
          disabled={checking}
          onClick={runCheck}
          className="flex w-full min-h-[46px] items-center justify-center gap-2 rounded-full bg-[#00B14F] text-[14px] font-bold text-white"
        >
          <RefreshCw className={`h-4 w-4 ${checking ? 'animate-spin' : ''}`} />
          <span>{language === 'km' ? 'ពិនិត្យម្តងទៀត' : 'Run Diagnostic Again'}</span>
        </button>
      </motion.div>
    </motion.div>
  );
};
