import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { motion } from 'motion/react';
import type { Language } from '../types';

export interface ServiceAvailabilityState {
  justGrab: boolean;
  grabCar: boolean;
  grabEv: boolean;
  grabSuv: boolean;
  grabTukTuk: boolean;
  grabRemorque: boolean;
  grabExpress: boolean;
  grabFood: boolean;
}

interface ServiceTypesViewProps {
  language: Language;
  availability: ServiceAvailabilityState;
  onToggleService: (key: keyof ServiceAvailabilityState) => void;
  onBack: () => void;
}

export const CAMBODIA_SERVICE_ROWS: Array<{
  key: keyof ServiceAvailabilityState;
  label: string;
  subKm: string;
  subEn: string;
}> = [
  {
    key: 'justGrab',
    label: 'JustGrab',
    subKm: 'តម្លៃថេរភ្លាមៗ · រថយន្តជិតបំផុត',
    subEn: 'Upfront fixed fare · Nearest car dispatch',
  },
  {
    key: 'grabCar',
    label: 'GrabCar',
    subKm: 'រថយន្ត ៤ កៅអី · ភ្នំពេញ និងសៀមរាប',
    subEn: '4-seater standard car · Phnom Penh & Siem Reap',
  },
  {
    key: 'grabEv',
    label: 'GrabEV',
    subKm: 'រថយន្តអគ្គិសនី EV · ភ្នំពេញ និងសៀមរាប',
    subEn: 'Electric vehicle rides · Eco-friendly fleet',
  },
  {
    key: 'grabSuv',
    label: 'GrabCar Plus / SUV',
    subKm: 'រថយន្ត ៦ កៅអី · ដឹកភ្ញៀវអាកាសយានដ្ឋាន',
    subEn: '6-seater comfort · Airport & group rides',
  },
  {
    key: 'grabTukTuk',
    label: 'GrabTukTuk',
    subKm: 'ម៉ូតូកង់បី (Bajaj) · តម្លៃថេរ',
    subEn: 'Three-wheeler Bajaj · Upfront fare',
  },
  {
    key: 'grabRemorque',
    label: 'GrabRemorque',
    subKm: 'រ៉ឺម៉កខ្មែរប្រពៃណី · តំបន់កណ្តាលក្រុង',
    subEn: 'Traditional Khmer remorque trailer',
  },
  {
    key: 'grabExpress',
    label: 'GrabExpress',
    subKm: 'សេវាដឹកជញ្ជូនកញ្ចប់ភ្លាមៗ',
    subEn: 'Instant parcel & document delivery',
  },
  {
    key: 'grabFood',
    label: 'GrabFood',
    subKm: 'សេវាដឹកជញ្ជូនអាហារ',
    subEn: 'On-demand food delivery',
  },
];

export const ServiceTypesView: React.FC<ServiceTypesViewProps> = ({
  language,
  availability,
  onToggleService,
  onBack,
}) => {
  const title = language === 'km' ? 'ប្រភេទសេវាកម្ម' : 'Service Types';
  const sectionLabel =
    language === 'km'
      ? 'ភាពរួចរាល់ក្នុងការបម្រើសេវាកម្ម (កម្ពុជា)'
      : 'Service availability (Cambodia)';

  return (
    <motion.div
      initial={{ x: '100%' }}
      animate={{ x: 0 }}
      exit={{ x: '100%' }}
      transition={{ type: 'spring', stiffness: 380, damping: 36, mass: 0.9 }}
      className="absolute inset-0 z-40 flex flex-col bg-white shadow-[-8px_0_24px_rgba(0,0,0,0.08)]"
    >
      {/* Top Header: Back Arrow + Centered Title */}
      <header className="flex h-[56px] shrink-0 items-center justify-between border-b border-[#ECEFEF] px-3 pt-1 bg-white">
        <button
          type="button"
          onClick={onBack}
          aria-label={language === 'km' ? 'ត្រឡប់ក្រោយ' : 'Back'}
          className="flex h-10 w-10 items-center justify-center rounded-full text-[#111C16] active:bg-[#F1F5F2]"
        >
          <ArrowLeft className="h-[22px] w-[22px] stroke-[2.2]" />
        </button>

        <h1 className="text-[16.5px] font-bold text-[#111C16] tracking-[-0.01em]">{title}</h1>

        <div className="w-10 shrink-0" aria-hidden="true" />
      </header>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto bg-white">
        <div className="px-5 pt-4 pb-2.5">
          <h2 className="text-[13.5px] font-bold text-[#111C16]">{sectionLabel}</h2>
        </div>

        <div className="divide-y divide-[#ECEFEF] border-y border-[#ECEFEF]">
          {CAMBODIA_SERVICE_ROWS.map((row) => {
            const isOn = availability[row.key];
            return (
              <div
                key={row.key}
                onClick={() => onToggleService(row.key)}
                className="flex min-h-[62px] cursor-pointer items-center justify-between gap-3 bg-white px-5 py-3 active:bg-[#F5FAF7] transition-colors select-none"
              >
                <div className="min-w-0 flex-1">
                  <p className="text-[15px] font-semibold text-[#111C16]">{row.label}</p>
                  <p className="mt-0.5 text-[12px] text-[#6E7C74] truncate">
                    {language === 'km' ? row.subKm : row.subEn}
                  </p>
                </div>

                <button
                  type="button"
                  role="switch"
                  aria-checked={isOn}
                  aria-label={row.label}
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleService(row.key);
                  }}
                  className={`relative inline-flex h-[30px] w-[52px] shrink-0 items-center rounded-full p-[3px] transition-colors duration-200 focus:outline-none ${
                    isOn ? 'bg-[#00B14F] justify-end' : 'bg-[#D5DDD8] justify-start'
                  }`}
                >
                  <motion.span
                    layout
                    transition={{ type: 'spring', stiffness: 580, damping: 32 }}
                    className="pointer-events-none inline-block h-[24px] w-[24px] rounded-full bg-white shadow-[0_1px_4px_rgba(0,0,0,0.22)]"
                  />
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
};
