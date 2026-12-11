import React, { useState } from 'react';
import { ArrowLeft, Check, ChevronRight, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { DriverProfile, Language } from '../types';
import {
  CAMBODIA_SERVICE_ROWS,
  type ServiceAvailabilityState,
} from './ServiceTypesView';

interface AllSettingsViewProps {
  profile: DriverProfile;
  language: Language;
  autoAccept: boolean;
  serviceAvailability: ServiceAvailabilityState;
  isSignedIn: boolean;
  onToggleAutoAccept: () => void;
  onToggleLanguage: () => void;
  onOpenServiceTypes: () => void;
  onOpenMyDestination: () => void;
  onOpenAccount: () => void;
  onOpenInbox: () => void;
  onSignOut: () => Promise<void>;
  onBack: () => void;
}

const CASH_LIMIT_OPTIONS = [
  { usd: 15, km: '$15.00 (៦០,០០០៛)', en: '$15.00 (60,000៛)' },
  { usd: 25, km: '$25.00 (១០០,០០០៛)', en: '$25.00 (100,000៛)' },
  { usd: 50, km: '$50.00 (២០០,០០០៛)', en: '$50.00 (200,000៛)' },
  { usd: 0, km: 'គ្មានដែនកំណត់', en: 'No limit' },
];

const KH_QUICK_REPLIES = [
  { km: 'ខ្ញុំកំពុងធ្វើដំណើរទៅទទួលបងហើយ', en: "I'm on my way to pick you up" },
  { km: 'ខ្ញុំបានមកដល់ទីតាំងទទួលហើយ', en: 'I have arrived at the pickup point' },
  { km: 'ផ្លូវរាងស្ទះបន្តិច សូមរង់ចាំ ៣ នាទី', en: 'Slight traffic ahead, please wait 3 mins' },
  { km: 'បងអាចបង់តាម ABA KHQR ឬប្រាក់សុទ្ធបាន', en: 'You can pay via ABA KHQR or Cash' },
];

export const AllSettingsView: React.FC<AllSettingsViewProps> = ({
  profile,
  language,
  autoAccept,
  serviceAvailability,
  isSignedIn,
  onToggleAutoAccept,
  onToggleLanguage,
  onOpenServiceTypes,
  onOpenMyDestination,
  onOpenAccount,
  onOpenInbox,
  onSignOut,
  onBack,
}) => {
  const [navProvider, setNavProvider] = useState<'GrabMaps' | 'Google Maps'>('GrabMaps');
  const [cashLimitIdx, setCashLimitIdx] = useState(1);
  const [autoTranslateChat, setAutoTranslateChat] = useState(true);
  const [showQuickReplies, setShowQuickReplies] = useState(false);
  const [infoNotice, setInfoNotice] = useState<string | null>(null);

  const showNotice = (msg: string) => {
    setInfoNotice(msg);
    window.setTimeout(() => setInfoNotice(null), 2400);
  };

  const activeServiceNames = CAMBODIA_SERVICE_ROWS.filter((r) => serviceAvailability[r.key])
    .map((r) => r.label)
    .slice(0, 3);
  const activeServicesSummary =
    activeServiceNames.length > 0
      ? activeServiceNames.join(', ')
      : language === 'km'
      ? 'មិនទាន់ជ្រើសរើស'
      : 'None selected';

  const currentCashLimit = CASH_LIMIT_OPTIONS[cashLimitIdx];

  return (
    <motion.div
      initial={{ x: '100%' }}
      animate={{ x: 0 }}
      exit={{ x: '100%' }}
      transition={{ type: 'spring', stiffness: 380, damping: 36, mass: 0.9 }}
      className="absolute inset-0 z-40 flex flex-col bg-white shadow-[-8px_0_24px_rgba(0,0,0,0.08)]"
    >
      {/* Top Header: Back Arrow + Centered Title ("ការកំណត់ទាំងអស់" / "All Settings") */}
      <header className="flex h-[56px] shrink-0 items-center justify-between border-b border-[#ECEFEF] bg-white px-3 pt-1">
        <button
          type="button"
          onClick={onBack}
          aria-label={language === 'km' ? 'ត្រឡប់ក្រោយ' : 'Back'}
          className="flex h-10 w-10 items-center justify-center rounded-full text-[#111C16] active:bg-[#F1F5F2] transition-colors"
        >
          <ArrowLeft className="h-[22px] w-[22px] stroke-[2.2]" />
        </button>

        <h1 className="text-[16px] font-bold text-[#111C16] tracking-[-0.01em]">
          {language === 'km' ? 'ការកំណត់ទាំងអស់' : 'All Settings'}
        </h1>

        <div className="w-10 shrink-0" aria-hidden="true" />
      </header>

      {/* Scrollable Settings Content tailored to Grab Driver Cambodia */}
      <div className="flex-1 overflow-y-auto bg-white pb-8">
        {/* Account Section */}
        <div className="px-5 pt-4 pb-1.5">
          <h2 className="text-[13px] font-bold text-[#111C16]">
            {language === 'km' ? 'គណនី' : 'Account'}
          </h2>
        </div>

        <div className="divide-y divide-[#ECEFEF] border-b border-[#ECEFEF]">
          <button
            type="button"
            onClick={onOpenAccount}
            className="flex w-full items-center justify-between px-5 py-3.5 text-left active:bg-[#F6FAF7] transition-colors"
          >
            <div className="min-w-0">
              <p className="text-[14.5px] font-medium text-[#111C16] truncate">
                {profile.displayName}
              </p>
              <p className="mt-0.5 text-[12px] text-[#7A8880] font-mono tabular-nums">
                +855 12 345 678 · Phnom Penh
              </p>
            </div>
            <ChevronRight className="h-4 w-4 shrink-0 text-[#8B9890]" />
          </button>

          <button
            type="button"
            onClick={() => {
              setAutoTranslateChat((prev) => !prev);
              showNotice(
                !autoTranslateChat
                  ? language === 'km'
                    ? 'បានបើកការបកប្រែ GrabChat ស្វ័យប្រវត្តិ (ខ្មែរ ⇄ EN)'
                    : 'GrabChat Auto-Translate (KH ⇄ EN) turned ON'
                  : language === 'km'
                  ? 'បានបិទការបកប្រែ GrabChat ស្វ័យប្រវត្តិ'
                  : 'GrabChat Auto-Translate turned OFF'
              );
            }}
            className="flex w-full items-center justify-between px-5 py-3.5 text-left active:bg-[#F6FAF7] transition-colors"
          >
            <div className="min-w-0">
              <p className="text-[14.5px] font-medium text-[#111C16]">
                {language === 'km' ? 'ការទំនាក់ទំនង និងបកប្រែសារ' : 'Communication & Translation'}
              </p>
              <p className="mt-0.5 text-[12px] text-[#7A8880]">
                {autoTranslateChat
                  ? language === 'km'
                    ? 'បកប្រែ GrabChat ខ្មែរ ⇄ English បើក'
                    : 'GrabChat KH ⇄ EN auto-translate ON'
                  : language === 'km'
                  ? 'បកប្រែសារបិទ'
                  : 'Auto-translate OFF'}
              </p>
            </div>
            <ChevronRight className="h-4 w-4 shrink-0 text-[#8B9890]" />
          </button>

          <button
            type="button"
            onClick={() =>
              showNotice(
                language === 'km'
                  ? 'បានភ្ជាប់គណនីធនាគារ ABA (KHQR) និង Wing'
                  : 'Linked with ABA Bank (KHQR) & Wing'
              )
            }
            className="flex w-full items-center justify-between px-5 py-3.5 text-left active:bg-[#F6FAF7] transition-colors"
          >
            <div className="min-w-0">
              <p className="text-[14.5px] font-medium text-[#111C16]">
                {language === 'km' ? 'គណនីធនាគារ និងការទូទាត់' : 'Linked Bank & Payouts'}
              </p>
              <p className="mt-0.5 text-[12px] text-[#7A8880]">ABA Bank · KHQR · Wing</p>
            </div>
            <ChevronRight className="h-4 w-4 shrink-0 text-[#8B9890]" />
          </button>
        </div>

        {/* Highlighted Auto Accept Card (Exact Step 2 -> Step 3 Focal Switch) */}
        <div className="px-4 py-3.5 bg-[#F7FAF8] border-b border-[#ECEFEF]">
          <div
            onClick={onToggleAutoAccept}
            className={`flex cursor-pointer items-center justify-between gap-3 rounded-2xl border-2 bg-white px-4 py-4 shadow-[0_2px_10px_rgba(0,0,0,0.05)] transition-colors select-none ${
              autoAccept ? 'border-[#00B14F]' : 'border-[#00B14F]/65'
            }`}
          >
            <div className="min-w-0 flex-1">
              <p className="text-[16px] font-bold text-[#111C16] leading-snug">
                {language === 'km' ? 'ទទួលដោយស្វ័យប្រវត្តិ' : 'Auto Accept'}
              </p>
              <p className="mt-1 text-[12.5px] text-[#6E7C74] leading-snug">
                {language === 'km'
                  ? 'ការកក់ដែលចូលមកនឹងត្រូវបានទទួលដោយស្វ័យប្រវត្តិ (មិនបាត់បង់ការងារ និងបើកបរមានសុវត្ថិភាព)'
                  : 'Incoming bookings will be accepted automatically for safer driving & higher acceptance rate'}
              </p>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={autoAccept}
              aria-label={language === 'km' ? 'ទទួលដោយស្វ័យប្រវត្តិ' : 'Auto Accept'}
              onClick={(e) => {
                e.stopPropagation();
                onToggleAutoAccept();
              }}
              className={`relative inline-flex h-[30px] w-[52px] shrink-0 items-center rounded-full p-[3px] transition-colors duration-200 focus:outline-none ${
                autoAccept ? 'bg-[#00B14F] justify-end' : 'bg-[#8E9A94] justify-start'
              }`}
            >
              <motion.span
                layout
                transition={{ type: 'spring', stiffness: 580, damping: 32 }}
                className="pointer-events-none inline-block h-[24px] w-[24px] rounded-full bg-white shadow-[0_1px_4px_rgba(0,0,0,0.24)]"
              />
            </button>
          </div>

          <AnimatePresence>
            {autoAccept && (
              <motion.div
                initial={{ opacity: 0, height: 0, y: -4 }}
                animate={{ opacity: 1, height: 'auto', y: 0 }}
                exit={{ opacity: 0, height: 0, y: -4 }}
                transition={{ duration: 0.2 }}
                className="mt-2 flex items-center gap-1.5 px-1 text-[12px] font-semibold text-[#00873C] overflow-hidden"
              >
                <Check className="h-3.5 w-3.5 stroke-[2.8] shrink-0" />
                <span>
                  {language === 'km'
                    ? 'បានបើកការទទួលដោយស្វ័យប្រវត្តិរួចរាល់ · ត្រឡប់ទៅផែនទីដើម្បីបើកអនឡាញ'
                    : 'Auto Accept enabled · Go online on Home Map to auto-accept jobs'}
                </span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Driving & Cambodia Job Preferences */}
        <div className="divide-y divide-[#ECEFEF] border-b border-[#ECEFEF]">
          <button
            type="button"
            onClick={onOpenServiceTypes}
            className="flex w-full items-center justify-between px-5 py-3.5 text-left active:bg-[#F6FAF7] transition-colors"
          >
            <div className="min-w-0 pr-2">
              <p className="text-[14.5px] font-medium text-[#111C16]">
                {language === 'km' ? 'ប្រភេទសេវាកម្ម' : 'Service Types'}
              </p>
              <p className="mt-0.5 text-[12px] text-[#7A8880] truncate">{activeServicesSummary}</p>
            </div>
            <ChevronRight className="h-4 w-4 shrink-0 text-[#8B9890]" />
          </button>

          <button
            type="button"
            onClick={onOpenMyDestination}
            className="flex w-full items-center justify-between px-5 py-3.5 text-left active:bg-[#F6FAF7] transition-colors"
          >
            <span className="text-[14.5px] font-medium text-[#111C16]">
              {language === 'km' ? 'គោលដៅរបស់ខ្ញុំ' : 'My Destination'}
            </span>
            <ChevronRight className="h-4 w-4 shrink-0 text-[#8B9890]" />
          </button>

          <button
            type="button"
            onClick={() => {
              const nextIdx = (cashLimitIdx + 1) % CASH_LIMIT_OPTIONS.length;
              setCashLimitIdx(nextIdx);
              const opt = CASH_LIMIT_OPTIONS[nextIdx];
              showNotice(
                language === 'km'
                  ? `ដែនកំណត់ការកក់ប្រាក់សុទ្ធ៖ ${opt.km}`
                  : `Cash booking limit: ${opt.en}`
              );
            }}
            className="flex w-full items-center justify-between px-5 py-3.5 text-left active:bg-[#F6FAF7] transition-colors"
          >
            <div className="min-w-0">
              <p className="text-[14.5px] font-medium text-[#111C16]">
                {language === 'km' ? 'ដែនកំណត់ការកក់ប្រាក់សុទ្ធ' : 'Cash Job Limit'}
              </p>
              <p className="mt-0.5 text-[12px] text-[#7A8880]">
                {language === 'km' ? currentCashLimit.km : currentCashLimit.en}
              </p>
            </div>
            <ChevronRight className="h-4 w-4 shrink-0 text-[#8B9890]" />
          </button>

          <button
            type="button"
            onClick={() => {
              const next = navProvider === 'GrabMaps' ? 'Google Maps' : 'GrabMaps';
              setNavProvider(next);
              showNotice(
                language === 'km'
                  ? `បានប្តូរអ្នកផ្តល់សេវាបង្ហាញផ្លូវទៅ ${next}`
                  : `Navigation provider switched to ${next}`
              );
            }}
            className="flex w-full items-center justify-between px-5 py-3.5 text-left active:bg-[#F6FAF7] transition-colors"
          >
            <div className="min-w-0">
              <p className="text-[14.5px] font-medium text-[#111C16]">
                {language === 'km' ? 'អ្នកផ្តល់សេវាបង្ហាញផ្លូវ' : 'Navigation Provider'}
              </p>
              <p className="mt-0.5 text-[12px] text-[#7A8880]">{navProvider}</p>
            </div>
            <ChevronRight className="h-4 w-4 shrink-0 text-[#8B9890]" />
          </button>

          <button
            type="button"
            onClick={() => setShowQuickReplies(true)}
            className="flex w-full items-center justify-between px-5 py-3.5 text-left active:bg-[#F6FAF7] transition-colors"
          >
            <span className="text-[14.5px] font-medium text-[#111C16]">
              {language === 'km' ? 'សារឆ្លើយតបរហ័សក្នុង GrabChat' : 'GrabChat Quick Replies'}
            </span>
            <ChevronRight className="h-4 w-4 shrink-0 text-[#8B9890]" />
          </button>
        </div>

        {/* App Settings Section */}
        <div className="px-5 pt-4 pb-1.5">
          <h2 className="text-[13px] font-bold text-[#111C16]">
            {language === 'km' ? 'ការកំណត់កម្មវិធី' : 'App Settings'}
          </h2>
        </div>

        <div className="divide-y divide-[#ECEFEF] border-b border-[#ECEFEF]">
          <button
            type="button"
            onClick={onToggleLanguage}
            className="flex w-full items-center justify-between px-5 py-3.5 text-left active:bg-[#F6FAF7] transition-colors"
          >
            <div className="min-w-0">
              <p className="text-[14.5px] font-medium text-[#111C16]">
                {language === 'km' ? 'ភាសា (Language)' : 'Language (ភាសា)'}
              </p>
              <p className="mt-0.5 text-[12px] text-[#7A8880]">
                {language === 'km' ? 'ភាសាខ្មែរ (Cambodia)' : 'English (Cambodia)'}
              </p>
            </div>
            <ChevronRight className="h-4 w-4 shrink-0 text-[#8B9890]" />
          </button>

          <button
            type="button"
            onClick={() =>
              showNotice(
                language === 'km'
                  ? 'Grab Driver កម្ពុជា · មជ្ឈមណ្ឌលដៃគូទួលគោក (GPS ត្រឹមត្រូវ)'
                  : 'Grab Driver Cambodia · Tuol Kork Driver Centre · GPS Ready'
              )
            }
            className="flex w-full items-center justify-between px-5 py-3.5 text-left active:bg-[#F6FAF7] transition-colors"
          >
            <div className="min-w-0">
              <p className="text-[14.5px] font-medium text-[#111C16]">
                {language === 'km' ? 'ព័ត៌មានឧបករណ៍' : 'Device Info'}
              </p>
              <p className="mt-0.5 text-[12px] text-[#7A8880]">
                GrabDriver KH · Tuol Kork Centre
              </p>
            </div>
            <ChevronRight className="h-4 w-4 shrink-0 text-[#8B9890]" />
          </button>

          <button
            type="button"
            onClick={() => {
              void onSignOut().then(onBack);
            }}
            className="flex w-full items-center justify-between px-5 py-3.5 text-left active:bg-[#FEF2F2] transition-colors"
          >
            <span className="text-[14.5px] font-semibold text-[#D92D20]">
              {language === 'km' ? 'ចាកចេញពីគណនី' : 'Log Out'}
            </span>
          </button>
        </div>
      </div>

      {/* GrabChat Cambodia Quick Replies Sheet */}
      <AnimatePresence>
        {showQuickReplies && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="absolute inset-0 z-50 flex items-end bg-black/40"
            onClick={() => setShowQuickReplies(false)}
          >
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', stiffness: 420, damping: 36 }}
              className="w-full rounded-t-3xl bg-white p-5 shadow-2xl space-y-3"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mx-auto h-1 w-10 rounded-full bg-[#D5DDD8]" />
              <div className="flex items-center justify-between">
                <h3 className="text-[15.5px] font-bold text-[#111C16]">
                  {language === 'km' ? 'សារឆ្លើយតបរហ័ស GrabChat' : 'GrabChat Quick Replies'}
                </h3>
                <button
                  type="button"
                  onClick={() => setShowQuickReplies(false)}
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F1F5F2]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="divide-y divide-[#ECEFEF] rounded-2xl border border-[#ECEFEF] overflow-hidden">
                {KH_QUICK_REPLIES.map((item, idx) => (
                  <div key={idx} className="px-4 py-3 bg-white">
                    <p className="text-[13.5px] font-semibold text-[#111C16]">{item.km}</p>
                    <p className="text-[12px] text-[#6E7C74] mt-0.5">{item.en}</p>
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={() => {
                  setShowQuickReplies(false);
                  onOpenInbox();
                }}
                className="w-full min-h-[44px] rounded-full bg-[#00B14F] text-sm font-bold text-white"
              >
                {language === 'km' ? 'បើក GrabChat' : 'Open GrabChat'}
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Subtle feedback toast */}
      <AnimatePresence>
        {infoNotice && (
          <motion.div
            initial={{ opacity: 0, y: 14, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.94 }}
            transition={{ type: 'spring', stiffness: 460, damping: 32 }}
            className="pointer-events-none absolute bottom-6 left-5 right-5 z-50 flex justify-center"
          >
            <div className="rounded-full bg-[#111C16] px-4 py-2 text-xs font-semibold text-white shadow-lg text-center">
              {infoNotice}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};
