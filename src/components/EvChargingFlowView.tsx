import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  BatteryCharging,
  Building2,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronUp,
  ChevronsRight,
  Clock,
  Coins,
  Globe,
  Headphones,
  Heart,
  Info,
  Leaf,
  LifeBuoy,
  Loader2,
  MapPin,
  Navigation,
  PlugZap,
  Receipt,
  Share2,
  Tag,
  Wallet,
  X,
  Zap,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { Language } from '../types';

export type EvPartnerNetwork = 'Charge+' | 'UnifyCharge';
export type ConnectorStandard = 'GB/T' | 'CCS2' | 'Type 2';

export interface EvConnector {
  id: string;
  slotNumber: number;
  standard: ConnectorStandard;
  currentType: 'DC' | 'AC';
  maxPowerKw: number;
  status: 'available' | 'in_use' | 'maintenance';
  inUseSocPct?: number;
}

export interface PartnerEvStation {
  id: string;
  partner: EvPartnerNetwork;
  operatorLabel: string;
  chargerId: string;
  shortName: string;
  name: string;
  nameKm: string;
  address: string;
  addressShort: string;
  district: string;
  lat: number;
  lng: number;
  isPublic: boolean;
  isRoaming: boolean;
  openHoursEn: string;
  openHoursKm: string;
  rateKhrPerKwh: number;
  publicRateKhrPerKwh: number;
  tempAuthHoldKhr: number;
  parkingNoteEn: string;
  parkingNoteKm: string;
  connectors: EvConnector[];
}

export function formatRiel(amountKhr: number): string {
  return `${Math.max(0, Math.round(amountKhr)).toLocaleString('en-US')} KHR`;
}

export function formatUsdFromKhr(amountKhr: number, khrRate = 4000): string {
  const rate = khrRate > 0 ? khrRate : 4000;
  return `$${(Math.max(0, amountKhr) / rate).toFixed(2)}`;
}

export function formatDistanceLabel(distanceKm: number): string {
  if (distanceKm < 1) {
    return `${Math.max(10, Math.round(distanceKm * 1000))} m`;
  }
  return `${distanceKm.toFixed(1)} km`;
}

export const GRAB_EV_DISCOUNT_PERCENT = 10;

export function getPartnerDiscountPercent(station: PartnerEvStation): number {
  if (station.publicRateKhrPerKwh <= 0 || station.rateKhrPerKwh >= station.publicRateKhrPerKwh) {
    return 0;
  }
  return GRAB_EV_DISCOUNT_PERCENT;
}

export const CAMBODIA_PARTNER_EV_STATIONS: PartnerEvStation[] = [
  {
    id: 'ev_chargeplus_olympia',
    partner: 'Charge+',
    operatorLabel: 'CHARGE+ (EMSP)',
    chargerId: '7800199801',
    shortName: 'The Olympia Medical Hub',
    name: 'Charge+ — The Olympia Medical Hub',
    nameKm: 'Charge+ — មជ្ឈមណ្ឌលវេជ្ជសាស្ត្រ អូឡាំព្យា',
    address: 'អូឡាំព្យា ស៊ីធី, ផ្លូវ ១៦១, សង្កាត់វាលវង់, ខណ្ឌ៧មករា, រាជធានីភ្នំពេញ, Phnom Penh',
    addressShort: 'Olympia City, St 161, Veal Vong, 7 Makara',
    district: '7 Makara',
    lat: 11.5582,
    lng: 104.9128,
    isPublic: true,
    isRoaming: true,
    openHoursEn: 'Open 24 Hours',
    openHoursKm: 'បើក ២៤ ម៉ោង',
    rateKhrPerKwh: 1260,
    publicRateKhrPerKwh: 1400,
    tempAuthHoldKhr: 20000,
    parkingNoteEn: 'Ground EV Bays · Free 30 min parking for GrabEV',
    parkingNoteKm: 'ចំណត EV ជាន់ផ្ទាល់ដី · ឥតគិតថ្លៃចំណត ៣០នាទី',
    connectors: [
      { id: 'cp_oly_1', slotNumber: 1, standard: 'GB/T', currentType: 'DC', maxPowerKw: 60, status: 'available' },
      { id: 'cp_oly_2', slotNumber: 2, standard: 'GB/T', currentType: 'DC', maxPowerKw: 60, status: 'available' },
    ],
  },
  {
    id: 'ev_chargeplus_royal_palace',
    partner: 'Charge+',
    operatorLabel: 'CHARGE+ (EMSP)',
    chargerId: '7800199805',
    shortName: 'Royal Palace Charging Hub',
    name: 'Charge+ — Royal Palace Charging Hub',
    nameKm: 'Charge+ — មជ្ឈមណ្ឌលសាកភ្លើង ព្រះបរមរាជវាំង',
    address: 'សម្តេចសុធារស, សង្កាត់ចតុមុខ, ខណ្ឌដូនពេញ, រាជធានីភ្នំពេញ, Phnom Penh',
    addressShort: 'Samdach Sothearos Blvd, Chaktomuk, Daun Penh',
    district: 'Daun Penh',
    lat: 11.5618,
    lng: 104.9306,
    isPublic: true,
    isRoaming: true,
    openHoursEn: 'Open 24 Hours',
    openHoursKm: 'បើក ២៤ ម៉ោង',
    rateKhrPerKwh: 1305,
    publicRateKhrPerKwh: 1450,
    tempAuthHoldKhr: 20000,
    parkingNoteEn: 'Riverside EV Bay · Direct Access for Grab Drivers',
    parkingNoteKm: 'ចំណត EV មាត់ទន្លេ · ងាយស្រួលចូលសាកសម្រាប់អ្នកបើកបរ Grab',
    connectors: [
      { id: 'cp_rp_1', slotNumber: 1, standard: 'CCS2', currentType: 'DC', maxPowerKw: 120, status: 'available' },
      { id: 'cp_rp_2', slotNumber: 2, standard: 'GB/T', currentType: 'DC', maxPowerKw: 60, status: 'available' },
      { id: 'cp_rp_3', slotNumber: 3, standard: 'CCS2', currentType: 'DC', maxPowerKw: 120, status: 'in_use', inUseSocPct: 68 },
    ],
  },
  {
    id: 'ev_unify_bkk1',
    partner: 'UnifyCharge',
    operatorLabel: 'UNIFYCHARGE (EMSP)',
    chargerId: '8800241102',
    shortName: 'BKK1 Norodom Hub',
    name: 'UnifyCharge — BKK1 Norodom Hub',
    nameKm: 'UnifyCharge — មជ្ឈមណ្ឌល BKK1 នរោត្តម',
    address: 'មហាវិថីព្រះនរោត្តម និងផ្លូវ ៣១០, បឹងកេងកង១, រាជធានីភ្នំពេញ, Phnom Penh',
    addressShort: 'Preah Norodom Blvd & St 310, BKK1',
    district: 'Boeng Keng Kang',
    lat: 11.5515,
    lng: 104.9255,
    isPublic: true,
    isRoaming: true,
    openHoursEn: 'Open 24 Hours',
    openHoursKm: 'បើក ២៤ ម៉ោង',
    rateKhrPerKwh: 1215,
    publicRateKhrPerKwh: 1350,
    tempAuthHoldKhr: 20000,
    parkingNoteEn: 'Ground EV Bays 1–4 · Driver Rest Area',
    parkingNoteKm: 'ចំណត EV ជាន់ផ្ទាល់ដី ១–៤ · កន្លែងសម្រាកអ្នកបើកបរ',
    connectors: [
      { id: 'uc_bkk_1', slotNumber: 1, standard: 'CCS2', currentType: 'DC', maxPowerKw: 120, status: 'available' },
      { id: 'uc_bkk_2', slotNumber: 2, standard: 'GB/T', currentType: 'DC', maxPowerKw: 120, status: 'available' },
      { id: 'uc_bkk_3', slotNumber: 3, standard: 'Type 2', currentType: 'AC', maxPowerKw: 22, status: 'available' },
    ],
  },
  {
    id: 'ev_chargeplus_aeon1',
    partner: 'Charge+',
    operatorLabel: 'CHARGE+ (EMSP)',
    chargerId: '7800199812',
    shortName: 'AEON Mall Phnom Penh',
    name: 'Charge+ — AEON Mall Phnom Penh',
    nameKm: 'Charge+ — ផ្សារទំនើប AEON Mall ភ្នំពេញ',
    address: 'លេខ ១៣២ មហាវិថីសម្តេចសុធារស, សង្កាត់ទន្លេបាសាក់, ចំការមន, Phnom Penh',
    addressShort: 'No. 132 Samdach Sothearos Blvd, Tonle Bassac',
    district: 'Chamkarmon',
    lat: 11.5477,
    lng: 104.9334,
    isPublic: true,
    isRoaming: true,
    openHoursEn: 'Open 24 Hours',
    openHoursKm: 'បើក ២៤ ម៉ោង',
    rateKhrPerKwh: 1278,
    publicRateKhrPerKwh: 1420,
    tempAuthHoldKhr: 20000,
    parkingNoteEn: 'Basement P1 · Zone B (Free 30 min)',
    parkingNoteKm: 'ចំណតក្រោមដី P1 · តំបន់ B',
    connectors: [
      { id: 'cp_a1_1', slotNumber: 1, standard: 'CCS2', currentType: 'DC', maxPowerKw: 120, status: 'available' },
      { id: 'cp_a1_2', slotNumber: 2, standard: 'GB/T', currentType: 'DC', maxPowerKw: 60, status: 'available' },
      { id: 'cp_a1_3', slotNumber: 3, standard: 'Type 2', currentType: 'AC', maxPowerKw: 22, status: 'in_use', inUseSocPct: 79 },
    ],
  },
  {
    id: 'ev_unify_kohpich',
    partner: 'UnifyCharge',
    operatorLabel: 'UNIFYCHARGE (EMSP)',
    chargerId: '8800241109',
    shortName: 'Koh Pich Fast Hub',
    name: 'UnifyCharge — Koh Pich Fast Hub',
    nameKm: 'UnifyCharge — ស្ថានីយ៍សាកលឿន កោះពេជ្រ',
    address: 'មហាវិថីកោះពេជ្រ, សង្កាត់ទន្លេបាសាក់, ខណ្ឌចំការមន, Phnom Penh',
    addressShort: 'Koh Pich Blvd, Diamond Island',
    district: 'Koh Pich',
    lat: 11.5535,
    lng: 104.9422,
    isPublic: true,
    isRoaming: true,
    openHoursEn: 'Open 24 Hours',
    openHoursKm: 'បើក ២៤ ម៉ោង',
    rateKhrPerKwh: 1170,
    publicRateKhrPerKwh: 1300,
    tempAuthHoldKhr: 20000,
    parkingNoteEn: 'Open-Air Canopy · Ultra-Fast Bays',
    parkingNoteKm: 'ដំបូលការពារកម្តៅ · ចំណតសាកលឿនពិសេស',
    connectors: [
      { id: 'uc_kp_1', slotNumber: 1, standard: 'CCS2', currentType: 'DC', maxPowerKw: 150, status: 'available' },
      { id: 'uc_kp_2', slotNumber: 2, standard: 'GB/T', currentType: 'DC', maxPowerKw: 120, status: 'available' },
    ],
  },
  {
    id: 'ev_chargeplus_exchange',
    partner: 'Charge+',
    operatorLabel: 'CHARGE+ (EMSP)',
    chargerId: '7800199820',
    shortName: 'Exchange Square Hub',
    name: 'Charge+ — Exchange Square Hub',
    nameKm: 'Charge+ — អគារ Exchange Square',
    address: 'ផ្លូវ ១០៦, សង្កាត់វត្តភ្នំ, ខណ្ឌដូនពេញ, រាជធានីភ្នំពេញ, Phnom Penh',
    addressShort: 'Street 106, Wat Phnom, Daun Penh',
    district: 'Daun Penh',
    lat: 11.5732,
    lng: 104.9211,
    isPublic: true,
    isRoaming: true,
    openHoursEn: '06:00 AM – 11:30 PM',
    openHoursKm: '០៦:០០ ព្រឹក – ១១:៣០ យប់',
    rateKhrPerKwh: 1350,
    publicRateKhrPerKwh: 1500,
    tempAuthHoldKhr: 20000,
    parkingNoteEn: 'Level B1 · Pillar C4',
    parkingNoteKm: 'ជាន់ក្រោមដី B1 · សសរ C4',
    connectors: [
      { id: 'cp_ex_1', slotNumber: 1, standard: 'GB/T', currentType: 'DC', maxPowerKw: 60, status: 'available' },
      { id: 'cp_ex_2', slotNumber: 2, standard: 'Type 2', currentType: 'AC', maxPowerKw: 22, status: 'available' },
    ],
  },
];

export function getStationAvailability(station: PartnerEvStation): {
  available: number;
  total: number;
  maxKw: number;
  hasFastDc: boolean;
} {
  const available = station.connectors.filter((c) => c.status === 'available').length;
  const maxKw = Math.max(...station.connectors.map((c) => c.maxPowerKw));
  const hasFastDc = station.connectors.some((c) => c.currentType === 'DC' && c.maxPowerKw >= 60);
  return { available, total: station.connectors.length, maxKw, hasFastDc };
}

/* ==================== CONNECTOR SOCKET PIN ICON (MATCHING REFERENCE SCREEN 3) ==================== */
const ConnectorSocketIcon: React.FC<{ standard: ConnectorStandard; available: boolean }> = ({
  standard,
  available,
}) => {
  const strokeColor = available ? '#00873C' : '#94A3B8';
  const ringBg = available ? '#ECF8F1' : '#F1F5F3';
  const ringBorder = available ? '#00B14F' : '#CBD5E1';

  return (
    <div
      className="flex h-11 w-11 items-center justify-center rounded-full border-2"
      style={{ backgroundColor: ringBg, borderColor: ringBorder }}
    >
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        {standard === 'GB/T' ? (
          <>
            <circle cx="12" cy="12" r="9.5" stroke={strokeColor} strokeWidth="1.4" />
            <circle cx="9" cy="8.5" r="1.4" fill={strokeColor} />
            <circle cx="15" cy="8.5" r="1.4" fill={strokeColor} />
            <circle cx="7.5" cy="12.5" r="1.1" fill={strokeColor} />
            <circle cx="12" cy="12.5" r="1.3" fill={strokeColor} />
            <circle cx="16.5" cy="12.5" r="1.1" fill={strokeColor} />
            <circle cx="9.5" cy="16.2" r="1.6" stroke={strokeColor} strokeWidth="1.3" />
            <circle cx="14.5" cy="16.2" r="1.6" stroke={strokeColor} strokeWidth="1.3" />
          </>
        ) : standard === 'CCS2' ? (
          <>
            <rect x="6" y="4" width="12" height="9" rx="4.5" stroke={strokeColor} strokeWidth="1.4" />
            <circle cx="9.5" cy="7.5" r="1.1" fill={strokeColor} />
            <circle cx="14.5" cy="7.5" r="1.1" fill={strokeColor} />
            <circle cx="12" cy="10.2" r="1.1" fill={strokeColor} />
            <rect x="7" y="14.2" width="10" height="5.5" rx="2.75" stroke={strokeColor} strokeWidth="1.4" />
            <circle cx="10" cy="17" r="1.2" fill={strokeColor} />
            <circle cx="14" cy="17" r="1.2" fill={strokeColor} />
          </>
        ) : (
          <>
            <circle cx="12" cy="12" r="9" stroke={strokeColor} strokeWidth="1.5" />
            <circle cx="9" cy="9" r="1.3" fill={strokeColor} />
            <circle cx="15" cy="9" r="1.3" fill={strokeColor} />
            <circle cx="8" cy="13.5" r="1.3" fill={strokeColor} />
            <circle cx="12" cy="13.5" r="1.3" fill={strokeColor} />
            <circle cx="16" cy="13.5" r="1.3" fill={strokeColor} />
          </>
        )}
      </svg>
    </div>
  );
};

/* ==================== INTERACTIVE SLIDE-TO-ACTION BAR (SCREENS 4 & 5) ==================== */
interface SlideActionBarProps {
  label: string;
  variant: 'start' | 'stop';
  disabled?: boolean;
  onDisabledAttempt?: () => void;
  onComplete: () => void;
}

const SlideActionBar: React.FC<SlideActionBarProps> = ({
  label,
  variant,
  disabled = false,
  onDisabledAttempt,
  onComplete,
}) => {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [dragX, setDragX] = useState(0);
  const [maxTravel, setMaxTravel] = useState(240);
  const [isDragging, setIsDragging] = useState(false);
  const startClientXRef = useRef(0);
  const movedDistanceRef = useRef(0);
  const completedRef = useRef(false);

  const thumbSize = 48;
  const padding = 4;

  const measureTravel = () => {
    const width = trackRef.current?.getBoundingClientRect().width ?? 320;
    const travel = Math.max(80, width - thumbSize - padding * 2);
    setMaxTravel(travel);
    return travel;
  };

  useEffect(() => {
    measureTravel();
    const onResize = () => measureTravel();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const triggerComplete = (travel: number) => {
    if (completedRef.current) return;
    completedRef.current = true;
    setIsDragging(false);
    setDragX(travel);
    window.setTimeout(() => {
      onComplete();
    }, 180);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (disabled) {
      onDisabledAttempt?.();
      return;
    }
    completedRef.current = false;
    const travel = measureTravel();
    setMaxTravel(travel);
    startClientXRef.current = e.clientX;
    movedDistanceRef.current = 0;
    setIsDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging || disabled || completedRef.current) return;
    const dx = Math.max(0, Math.min(maxTravel, e.clientX - startClientXRef.current));
    movedDistanceRef.current = Math.max(movedDistanceRef.current, dx);
    setDragX(dx);
    if (dx >= maxTravel * 0.72) {
      triggerComplete(maxTravel);
    }
  };

  const handlePointerUp = () => {
    if (!isDragging || completedRef.current) return;
    setIsDragging(false);
    // Support both dragging (>= 50%) and clean direct tap on the enabled slider for smooth web/touch testing
    if (dragX >= maxTravel * 0.5 || movedDistanceRef.current < 6) {
      triggerComplete(maxTravel);
    } else {
      setDragX(0);
    }
  };

  const progressRatio = maxTravel > 0 ? Math.min(1, dragX / maxTravel) : 0;
  const trackBg = disabled
    ? 'bg-[#C7D4CC]'
    : variant === 'start'
    ? 'bg-[#00B14F] shadow-[0_6px_18px_rgba(0,177,79,0.28)]'
    : 'bg-[#EF4444] shadow-[0_6px_18px_rgba(239,68,68,0.28)]';

  const thumbIconColor = disabled
    ? 'text-[#94A39B]'
    : variant === 'start'
    ? 'text-[#00873C]'
    : 'text-[#DC2626]';

  return (
    <div
      ref={trackRef}
      role="button"
      tabIndex={0}
      aria-disabled={disabled}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          if (disabled) {
            onDisabledAttempt?.();
          } else {
            triggerComplete(measureTravel());
          }
        }
      }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={() => {
        setIsDragging(false);
        if (!completedRef.current) setDragX(0);
      }}
      className={`relative flex h-[56px] w-full select-none touch-none items-center rounded-full p-1 transition-colors cursor-pointer ${trackBg}`}
    >
      {/* Centered Label */}
      <span
        className="pointer-events-none w-full text-center text-[15px] font-extrabold text-white pl-8 pr-4 transition-opacity"
        style={{ opacity: Math.max(0.25, 1 - progressRatio * 0.9) }}
      >
        {label}
      </span>

      {/* Draggable Circular Thumb */}
      <div
        className="absolute left-1 top-1 flex h-[48px] w-[48px] items-center justify-center rounded-full bg-white shadow-md"
        style={{
          transform: `translateX(${dragX}px)`,
          transition: isDragging ? 'none' : 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      >
        <ChevronsRight className={`h-6 w-6 stroke-[2.5] ${thumbIconColor}`} />
      </div>
    </div>
  );
};

/* ==================== MAP ROAMING STATION SHEET (MATCHING IMAGES 2 & 3 IN GRAB LIGHT DESIGN) ==================== */
interface PartnerEvRoamingSheetProps {
  station: PartnerEvStation;
  distanceKm: number;
  language: Language;
  isFavorite?: boolean;
  onToggleFavorite?: () => void;
  onDirections: () => void;
  onStartConnector: (station: PartnerEvStation, connector: EvConnector) => void;
  onClose: () => void;
}

export const PartnerEvRoamingSheet: React.FC<PartnerEvRoamingSheetProps> = ({
  station,
  distanceKm,
  language,
  isFavorite = false,
  onToggleFavorite,
  onDirections,
  onStartConnector,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'pricing' | 'hours'>('overview');
  const [helpToast, setHelpToast] = useState<string | null>(null);
  const avail = getStationAvailability(station);

  // Group connectors by standard for the Overview availability progress bars (Image 2)
  const connectorGroups = useMemo(() => {
    const map = new Map<ConnectorStandard, { total: number; available: number }>();
    for (const c of station.connectors) {
      const curr = map.get(c.standard) ?? { total: 0, available: 0 };
      curr.total += 1;
      if (c.status === 'available') curr.available += 1;
      map.set(c.standard, curr);
    }
    return Array.from(map.entries()).map(([standard, counts]) => ({
      standard,
      ...counts,
    }));
  }, [station.connectors]);

  const showTempNotice = (msg: string) => {
    setHelpToast(msg);
    window.setTimeout(() => setHelpToast(null), 2400);
  };

  return (
    <motion.div
      initial={{ y: '100%' }}
      animate={{ y: 0 }}
      exit={{ y: '100%' }}
      transition={{ type: 'spring', stiffness: 390, damping: 36 }}
      className="absolute left-0 right-0 bottom-0 z-30 flex max-h-[84%] flex-col rounded-t-[26px] bg-white shadow-[0_-10px_36px_rgba(0,0,0,0.2)] overflow-hidden"
    >
      {/* Top Drag Handle & Header (Image 2 Structure in Grab Light Theme) */}
      <div className="shrink-0 px-4 pt-2.5 pb-3">
        <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-[#D5DDD8]" />

        {/* Station Icon + Name + Operator + Heart/Share/Close */}
        <div className="flex items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#ECF8F1] border border-[#CDEBD8] text-[#00873C]">
            <Building2 className="h-5 w-5" />
          </div>

          <div className="min-w-0 flex-1">
            <h3 className="text-[16.5px] font-extrabold text-[#111C16] leading-snug">
              {language === 'km' ? station.nameKm : station.name}
            </h3>
            <p className="mt-0.5 text-[12px] font-semibold text-[#5C7065]">
              {language === 'km' ? 'ប្រតិបត្តិករ៖' : 'Operator:'}{' '}
              <span className="font-bold text-[#00873C]">{station.operatorLabel}</span>
            </p>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={onToggleFavorite}
              aria-label="Save station"
              className={`flex h-9 w-9 items-center justify-center rounded-full border transition-colors ${
                isFavorite
                  ? 'border-[#FECACA] bg-[#FEF2F2] text-[#EF4444]'
                  : 'border-[#E5ECE8] bg-[#F5F8F6] text-[#37413B]'
              }`}
            >
              <Heart className={`h-4 w-4 ${isFavorite ? 'fill-[#EF4444]' : ''}`} />
            </button>
            <button
              type="button"
              onClick={() =>
                showTempNotice(
                  language === 'km'
                    ? 'បានចម្លងតំណស្ថានីយ៍រ៉ូមីង'
                    : 'Roaming station link copied'
                )
              }
              aria-label="Share station"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E5ECE8] bg-[#F5F8F6] text-[#37413B]"
            >
              <Share2 className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F2F6F4] text-[#37413B]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Meta Row: 1 chargers · 2 connectors | Help */}
        <div className="mt-3 flex items-center justify-between gap-2 text-[12.5px]">
          <p className="text-[#5C7065]">
            <span className="font-mono font-extrabold text-[#111C16] tabular-nums">1</span>{' '}
            {language === 'km' ? 'ម៉ាស៊ីនសាក' : 'chargers'}
            {' · '}
            <span className="font-mono font-extrabold text-[#111C16] tabular-nums">
              {avail.total}
            </span>{' '}
            {language === 'km' ? 'ក្បាលសាក' : 'connectors'}
          </p>

          <button
            type="button"
            onClick={() =>
              showTempNotice(
                language === 'km'
                  ? 'ជំនួយ Grab EV ២៤ម៉ោង៖ 023 900 888'
                  : 'Grab EV Roaming Support 24/7: 023 900 888'
              )
            }
            className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[12.5px] font-bold text-[#00873C] active:bg-[#ECF8F1]"
          >
            <Headphones className="h-3.5 w-3.5" />
            <span>{language === 'km' ? 'ជំនួយ' : 'Help'}</span>
          </button>
        </div>

        {/* Address + Distance Badge */}
        <div className="mt-2.5 flex items-start justify-between gap-2.5">
          <div className="flex items-start gap-2 min-w-0">
            <MapPin className="h-4 w-4 shrink-0 text-[#5C7065] mt-0.5" />
            <p className="text-[12.5px] leading-snug text-[#4A5D52]">{station.address}</p>
          </div>
          <span className="shrink-0 rounded-lg bg-[#F2F6F4] px-2.5 py-1 font-mono text-[11.5px] font-bold text-[#37413B] tabular-nums">
            {formatDistanceLabel(distanceKm)}
          </span>
        </div>

        {/* Public | Available Status Strip */}
        <div className="mt-3 flex items-center justify-between rounded-xl bg-[#F5F8F6] border border-[#E5ECE8] px-3.5 py-2.5">
          <div className="flex items-center gap-2.5 text-[12.5px]">
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#37413B]">
              <Globe className="h-4 w-4 text-[#5C7065]" />
              {station.isPublic
                ? language === 'km'
                  ? 'សាធារណៈ'
                  : 'Public'
                : language === 'km'
                ? 'ឯកជន'
                : 'Private'}
            </span>
            <span className="h-3.5 w-[1px] bg-[#D5DDD8]" aria-hidden="true" />
            <span className="inline-flex items-center gap-1.5 font-bold text-[#00873C]">
              <span className="h-2 w-2 rounded-full bg-[#00B14F]" />
              {avail.available > 0
                ? language === 'km'
                  ? 'ទំនេរ'
                  : 'Available'
                : language === 'km'
                ? 'កំពុងប្រើប្រាស់'
                : 'Busy'}
            </span>
          </div>
          <span className="font-mono text-[12px] font-bold text-[#00873C] tabular-nums">
            {formatRiel(station.rateKhrPerKwh)}/kWh
          </span>
        </div>

        {/* Inline Help/Share Toast */}
        <AnimatePresence>
          {helpToast && (
            <motion.div
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              className="mt-2 rounded-xl bg-[#111C16] px-3 py-2 text-[12px] font-semibold text-white text-center"
            >
              {helpToast}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* 3-Tab Underline Navigation (Overview | Pricing | Hours — Image 2) */}
      <div className="shrink-0 grid grid-cols-3 border-b border-[#ECEFEF] px-4">
        {(
          [
            { id: 'overview', en: 'Overview', km: 'ទូទៅ' },
            { id: 'pricing', en: 'Pricing', km: 'តម្លៃ' },
            { id: 'hours', en: 'Hours', km: 'ម៉ោងបើក' },
          ] as const
        ).map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`relative py-2.5 text-[13.5px] font-bold transition-colors ${
                active ? 'text-[#00873C]' : 'text-[#6E7C74]'
              }`}
            >
              {language === 'km' ? tab.km : tab.en}
              {active && (
                <motion.span
                  layoutId="roaming_sheet_tab_bar"
                  className="absolute left-2 right-2 bottom-0 h-[2.5px] rounded-full bg-[#00B14F]"
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Scrollable Tab Content */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
        {activeTab === 'overview' && (
          <>
            {/* Connectors Availability Bar Section (Image 2) */}
            <div className="space-y-2.5">
              <h4 className="text-[13.5px] font-extrabold text-[#111C16]">
                {language === 'km' ? 'ក្បាលសាក (Connectors)' : 'Connectors'}
              </h4>
              <div className="space-y-3 rounded-2xl border border-[#ECEFEF] bg-[#FAFDFB] p-3.5">
                {connectorGroups.map((grp) => {
                  const pct = grp.total > 0 ? Math.round((grp.available / grp.total) * 100) : 0;
                  return (
                    <div key={grp.standard} className="space-y-1.5">
                      <div className="flex items-center justify-between text-[13.5px]">
                        <span className="font-extrabold text-[#111C16]">{grp.standard}</span>
                        <span className="text-[12px] font-semibold text-[#5C7065] font-mono tabular-nums">
                          {grp.available} {language === 'km' ? 'ក្នុងចំណោម' : 'of'} {grp.total}{' '}
                          {language === 'km' ? 'ទំនេរ' : 'available'}
                        </span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#E3EBE6]">
                        <div
                          className="h-full rounded-full bg-[#00B14F] transition-all"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Roaming Partner Chargers Info Callout (Images 2 & 3) */}
            <div className="flex items-start gap-3 rounded-2xl border border-[#FDE68A] bg-[#FFFBEB] px-3.5 py-3">
              <Info className="h-5 w-5 shrink-0 text-[#D97706] mt-0.5" />
              <div className="min-w-0">
                <p className="text-[13px] font-extrabold text-[#92400E]">
                  {language === 'km' ? 'ម៉ាស៊ីនសាកដៃគូរ៉ូមីង' : 'Roaming partner chargers'}
                </p>
                <p className="mt-0.5 text-[12px] leading-relaxed text-[#78350F]">
                  {language === 'km'
                    ? 'សម្រាប់ម៉ាស៊ីនសាករ៉ូមីង សូមចុច «ចាប់ផ្តើម» លើក្បាលសាកខាងក្រោម។ ប្រើការស្កេនសម្រាប់ម៉ាស៊ីន UnifyCharge។'
                    : 'For roaming chargers, tap Start on a connector below. Use Scan to charge for UnifyCharge chargers.'}
                </p>
              </div>
            </div>

            {/* Chargers Unit & Connector Start Rows (Image 3) */}
            <div className="space-y-2.5">
              <div className="flex items-center gap-2">
                <h4 className="text-[13.5px] font-extrabold text-[#111C16]">
                  {language === 'km' ? 'ម៉ាស៊ីនសាក' : 'Chargers'}
                </h4>
                <span className="rounded-md bg-[#F2F6F4] px-2 py-0.5 text-[11px] font-bold text-[#5C7065]">
                  1 {language === 'km' ? 'ម៉ាស៊ីន' : 'charger'}
                </span>
              </div>

              <div className="rounded-2xl border border-[#E5ECE8] bg-white overflow-hidden">
                {/* Charger ID Header */}
                <div className="flex items-center justify-between border-b border-[#F0F4F1] bg-[#F8FBF9] px-3.5 py-3">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#ECF8F1] text-[#00873C]">
                      <Zap className="h-4.5 w-4.5" />
                    </span>
                    <div>
                      <p className="text-[11px] font-semibold text-[#6E7C74]">
                        {language === 'km' ? 'លេខម៉ាស៊ីនសាក' : 'Charger'}
                      </p>
                      <p className="font-mono text-[14.5px] font-extrabold text-[#111C16] tabular-nums">
                        {station.chargerId}
                      </p>
                    </div>
                  </div>
                  <span className="rounded-lg bg-[#ECF8F1] border border-[#CDEBD8] px-2.5 py-1 text-[11.5px] font-bold text-[#00873C]">
                    {language === 'km' ? 'រ៉ូមីង' : 'Roaming'}
                  </span>
                </div>

                {/* Individual Connectors (#1, #2, ...) with Start Buttons */}
                <div className="divide-y divide-[#F0F4F1]">
                  {station.connectors.map((conn) => {
                    const isAvailable = conn.status === 'available';
                    return (
                      <div
                        key={conn.id}
                        className="flex items-center justify-between gap-3 px-3.5 py-3.5"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="flex flex-col items-center gap-1 shrink-0">
                            <ConnectorSocketIcon
                              standard={conn.standard}
                              available={isAvailable}
                            />
                            <span className="font-mono text-[11px] font-bold text-[#6E7C74] tabular-nums">
                              #{conn.slotNumber}
                            </span>
                          </div>
                          <div className="min-w-0">
                            <p className="text-[15px] font-extrabold text-[#111C16]">
                              {conn.standard}
                            </p>
                            <p className="text-[12.5px] font-medium text-[#5C7065] font-mono tabular-nums">
                              {conn.currentType} · {conn.maxPowerKw} kW
                            </p>
                            {!isAvailable && (
                              <p className="mt-0.5 text-[11px] font-bold text-[#B45309]">
                                {language === 'km'
                                  ? `កំពុងសាក (${conn.inUseSocPct ?? 68}%)`
                                  : `In Use (${conn.inUseSocPct ?? 68}%)`}
                              </p>
                            )}
                          </div>
                        </div>

                        <motion.button
                          type="button"
                          whileTap={{ scale: 0.95 }}
                          disabled={!isAvailable}
                          onClick={() => onStartConnector(station, conn)}
                          className={`inline-flex min-h-[42px] shrink-0 items-center justify-center gap-1.5 rounded-xl px-4 text-[13.5px] font-extrabold transition-colors ${
                            isAvailable
                              ? 'bg-[#00B14F] text-white shadow-[0_4px_12px_rgba(0,177,79,0.25)] active:bg-[#009944]'
                              : 'bg-[#EEF2EF] text-[#94A39B] cursor-not-allowed'
                          }`}
                        >
                          <Zap className="h-4 w-4 fill-current" />
                          <span>{language === 'km' ? 'ចាប់ផ្តើម' : 'Start'}</span>
                        </motion.button>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </>
        )}

        {activeTab === 'pricing' && (
          <div className="space-y-3">
            <div className="rounded-2xl border border-[#CDEBD8] bg-[#F4FBF7] p-4 space-y-2">
              <p className="text-[12px] font-bold text-[#00873C]">
                {language === 'km'
                  ? 'តម្លៃដៃគូរ៉ូមីង Grab (គិតជារៀល)'
                  : 'Grab Partner Roaming Rate (KHR)'}
              </p>
              <div className="flex flex-wrap items-baseline gap-2">
                <span className="font-mono text-[22px] font-black text-[#111C16] tabular-nums">
                  {formatRiel(station.rateKhrPerKwh)}
                  <span className="text-[12.5px] font-semibold text-[#5C7065]"> / kWh</span>
                </span>
                <span className="font-mono text-[13px] text-[#8B9890] line-through tabular-nums">
                  {formatRiel(station.publicRateKhrPerKwh)}
                </span>
                {getPartnerDiscountPercent(station) > 0 && (
                  <span className="rounded-md bg-[#00B14F] px-2 py-0.5 font-mono text-[11px] font-extrabold text-white tabular-nums">
                    -{getPartnerDiscountPercent(station)}%
                  </span>
                )}
              </div>
              <p className="text-[12px] text-[#4A5D52]">
                {language === 'km'
                  ? 'តម្លៃកំណត់ដោយប្រតិបត្តិកររ៉ូមីង · ទូទាត់បន្ទាប់ពីបញ្ចប់ការសាក'
                  : 'Pricing is set by the roaming operator · Pay after charging ends'}
              </p>
            </div>

            <div className="rounded-2xl border border-[#E5ECE8] bg-white divide-y divide-[#F0F4F1] text-[13px]">
              <div className="flex items-center justify-between px-4 py-3">
                <span className="text-[#5C7065]">
                  {language === 'km' ? 'ថ្លៃសេវារ៉ូមីង' : 'Roaming Fee'}
                </span>
                <span className="font-mono font-bold text-[#00873C] tabular-nums">0 KHR</span>
              </div>
              <div className="flex items-center justify-between px-4 py-3">
                <span className="text-[#5C7065]">
                  {language === 'km' ? 'ការអនុញ្ញាតទូទាត់បណ្តោះអាសន្ន' : 'Temporary Payment Auth'}
                </span>
                <span className="font-mono font-bold text-[#111C16] tabular-nums">
                  {formatRiel(station.tempAuthHoldKhr)}
                </span>
              </div>
              <div className="flex items-center justify-between px-4 py-3">
                <span className="text-[#5C7065]">
                  {language === 'km' ? 'ថ្លៃចតបន្ទាប់ពីសាកពេញ' : 'Idle Fee (after 15 min grace)'}
                </span>
                <span className="font-mono font-bold text-[#111C16] tabular-nums">
                  500 KHR / min
                </span>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'hours' && (
          <div className="space-y-3">
            <div className="rounded-2xl border border-[#E5ECE8] bg-white p-4 space-y-2.5">
              <div className="flex items-center gap-2 text-[#00873C]">
                <Clock className="h-4.5 w-4.5" />
                <span className="text-[14px] font-extrabold">
                  {language === 'km' ? station.openHoursKm : station.openHoursEn}
                </span>
              </div>
              <div className="divide-y divide-[#F0F4F1] text-[13px]">
                {['Monday – Friday', 'Saturday', 'Sunday'].map((day) => (
                  <div key={day} className="flex items-center justify-between py-2.5">
                    <span className="text-[#5C7065] font-medium">{day}</span>
                    <span className="font-mono font-bold text-[#111C16]">
                      {station.openHoursEn === 'Open 24 Hours' ? '00:00 – 24:00' : '06:00 – 23:30'}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-[#E5ECE8] bg-[#F8FBF9] p-3.5 text-[12.5px] text-[#4A5D52]">
              <p className="font-bold text-[#111C16]">
                {language === 'km' ? 'ព័ត៌មានចំណត' : 'Parking & Access'}
              </p>
              <p className="mt-1">
                {language === 'km' ? station.parkingNoteKm : station.parkingNoteEn}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Sticky Go Navigation CTA (Matches Image 2 & 3 Bottom Button in Grab Green) */}
      <div className="shrink-0 border-t border-[#ECEFEF] bg-white px-4 pt-3 pb-4">
        <motion.button
          type="button"
          whileTap={{ scale: 0.97 }}
          onClick={onDirections}
          className="flex min-h-[50px] w-full items-center justify-center gap-2 rounded-full bg-[#00B14F] px-5 text-[15px] font-extrabold text-white shadow-[0_6px_16px_rgba(0,177,79,0.28)]"
        >
          <Navigation className="h-4.5 w-4.5 fill-current" />
          <span>{language === 'km' ? 'ទៅកាន់ស្ថានីយ៍ (Go)' : 'Go'}</span>
        </motion.button>
      </div>
    </motion.div>
  );
};

/* ==================== FULL-SCREEN CHARGING FLOW (EARNINGS DEPOSIT CHECK -> LIVE CHARGING -> DIRECT RECEIPT IN KHR) ==================== */
type ChargingStage = 'ready' | 'connecting' | 'charging' | 'receipt';

interface ReceiptSnapshot {
  receiptNo: string;
  completedAt: string;
  kwhDelivered: number;
  finalSocPct: number;
  durationSeconds: number;
  originalPriceKhr: number;
  discountPercent: number;
  discountAmountKhr: number;
  finalPriceKhr: number;
  earningsBeforeKhr: number;
  earningsAfterKhr: number;
}

const EV_CHARGING_TIPS = [
  {
    en: 'Engage regenerative braking on downhill stretches to recapture energy and extend your range.',
    km: 'ប្រើប្រព័ន្ធហ្វ្រាំងបង្កើតថាមពលឡើងវិញ ដើម្បីសន្សំសំចៃថ្ម និងបង្កើនចម្ងាយបើកបរ។',
  },
  {
    en: 'Charging up to 80% on DC fast chargers keeps turnaround fastest between Grab rides.',
    km: 'សាកថ្មត្រឹម ៨០% លើម៉ាស៊ីនសាកលឿន DC ជួយសន្សំពេលវេលា និងការពារអាយុកាលថ្ម។',
  },
  {
    en: 'Pre-cool the cabin while plugged in so your A/C draws station power instead of battery.',
    km: 'បើកម៉ាស៊ីនត្រជាក់ពេលកំពុងដោតសាក ដើម្បីរក្សាថាមពលថ្មសម្រាប់ការដឹកភ្ញៀវ។',
  },
  {
    en: 'Smooth acceleration in city traffic can add up to 15% more driving range per charge.',
    km: 'ការបង្កើនល្បឿនថ្នមៗក្នុងទីក្រុង អាចបង្កើនចម្ងាយបើកបររហូតដល់ ១៥% ក្នុងមួយដងសាក។',
  },
];

interface EvChargingFlowViewProps {
  station: PartnerEvStation;
  initialConnector: EvConnector;
  language: Language;
  khrExchangeRate: number;
  driverEarningsKhr: number;
  onOpenEarnings?: () => void;
  onCompleteSession: (summary: {
    stationName: string;
    partner: EvPartnerNetwork;
    kwhDelivered: number;
    originalPriceKhr: number;
    discountPercent: number;
    costKhr: number;
    costUsd: number;
    finalSocPct: number;
    durationSeconds: number;
    paymentMethodLabel: string;
  }) => void;
  onClose: () => void;
}

function formatClock(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const EvChargingFlowView: React.FC<EvChargingFlowViewProps> = ({
  station,
  initialConnector,
  language,
  khrExchangeRate,
  driverEarningsKhr,
  onOpenEarnings,
  onCompleteSession,
  onClose,
}) => {
  const [stage, setStage] = useState<ChargingStage>('ready');
  const [connector, setConnector] = useState<EvConnector>(initialConnector);
  const [showOtherConnectors, setShowOtherConnectors] = useState<boolean>(false);

  // Deposit check against live driver earnings + required temporary authorization checkbox
  const requiredDepositKhr = station.tempAuthHoldKhr;
  const hasEnoughEarnings = driverEarningsKhr >= requiredDepositKhr;
  const shortfallKhr = Math.max(0, requiredDepositKhr - driverEarningsKhr);

  const [agreedTempAuth, setAgreedTempAuth] = useState<boolean>(false);
  const [authWarningShake, setAuthWarningShake] = useState<boolean>(false);
  const [depositWarningShake, setDepositWarningShake] = useState<boolean>(false);
  const [supportNotice, setSupportNotice] = useState<string | null>(null);

  // Session telemetry (Image 5)
  const [sessionId] = useState<string>(() => `1690${Math.floor(100000 + Math.random() * 899999)}`);
  const [socPct, setSocPct] = useState<number>(0);
  const [kwhDelivered, setKwhDelivered] = useState<number>(0);
  const [elapsedSec, setElapsedSec] = useState<number>(0);
  const [livePowerKw, setLivePowerKw] = useState<number>(0);
  const [tipIndex, setTipIndex] = useState<number>(0);
  const [showSessionDetails, setShowSessionDetails] = useState<boolean>(false);

  // Direct receipt snapshot captured at exact moment driver swipes Slide to Stop
  const [receiptSnapshot, setReceiptSnapshot] = useState<ReceiptSnapshot | null>(null);
  const deductedRef = useRef<boolean>(false);
  const sessionStartEarningsRef = useRef<number>(driverEarningsKhr);

  const otherConnectors = useMemo(
    () => station.connectors.filter((c) => c.id !== connector.id),
    [station.connectors, connector.id]
  );

  const estCostKhr = Math.min(
    sessionStartEarningsRef.current,
    Math.round(kwhDelivered * station.rateKhrPerKwh)
  );

  const finalizeAndGenerateReceipt = (
    finalKwhInput: number,
    finalSocInput: number,
    finalDurationInput: number
  ) => {
    if (deductedRef.current) {
      setStage('receipt');
      return;
    }
    deductedRef.current = true;

    const earningsBeforeKhr = sessionStartEarningsRef.current;
    const effectiveKwh = finalKwhInput < 0.5 ? 1.2 : finalKwhInput;
    const effectiveSoc = Math.max(Math.round(finalSocInput), finalKwhInput < 0.5 ? 4 : Math.round(finalSocInput));
    const discountPercent = GRAB_EV_DISCOUNT_PERCENT;
    const originalPriceKhr = Math.max(
      station.publicRateKhrPerKwh,
      Math.round(effectiveKwh * station.publicRateKhrPerKwh)
    );
    const baseDiscountKhr = Math.round(originalPriceKhr * (discountPercent / 100));
    const rawFinalPriceKhr = Math.max(station.rateKhrPerKwh, originalPriceKhr - baseDiscountKhr);
    // Deduct strictly within the driver's actual available earnings
    const finalPriceKhr = Math.min(earningsBeforeKhr, rawFinalPriceKhr);
    const discountAmountKhr = Math.max(0, originalPriceKhr - finalPriceKhr);
    const earningsAfterKhr = Math.max(0, earningsBeforeKhr - finalPriceKhr);
    const completedAt = new Date().toLocaleString('en-US', {
      month: 'short',
      day: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });

    setReceiptSnapshot({
      receiptNo: `REC-${sessionId}`,
      completedAt,
      kwhDelivered: effectiveKwh,
      finalSocPct: effectiveSoc,
      durationSeconds: Math.max(1, finalDurationInput),
      originalPriceKhr,
      discountPercent,
      discountAmountKhr,
      finalPriceKhr,
      earningsBeforeKhr,
      earningsAfterKhr,
    });

    const rate = khrExchangeRate > 0 ? khrExchangeRate : 4000;
    onCompleteSession({
      stationName: station.name,
      partner: station.partner,
      kwhDelivered: effectiveKwh,
      originalPriceKhr,
      discountPercent,
      costKhr: finalPriceKhr,
      costUsd: Number((finalPriceKhr / rate).toFixed(2)),
      finalSocPct: effectiveSoc,
      durationSeconds: Math.max(1, finalDurationInput),
      paymentMethodLabel:
        language === 'km' ? 'កាត់ពីប្រាក់ចំណូលអ្នកបើកបរ Grab' : 'Grab Driver Earnings',
    });

    setStage('receipt');
  };

  // Brief connecting transition after sliding to start
  useEffect(() => {
    if (stage !== 'connecting') return;
    sessionStartEarningsRef.current = driverEarningsKhr;
    deductedRef.current = false;
    const t = window.setTimeout(() => {
      setSocPct(0);
      setKwhDelivered(0);
      setElapsedSec(0);
      setLivePowerKw(0);
      setStage('charging');
    }, 1150);
    return () => window.clearTimeout(t);
  }, [stage, driverEarningsKhr]);

  // Live charging session simulation (Image 5)
  useEffect(() => {
    if (stage !== 'charging') return;
    const batteryCapacityKwh = 50;

    const timer = window.setInterval(() => {
      setElapsedSec((prev) => prev + 1);

      setSocPct((prevSoc) => {
        if (prevSoc >= 100) return 100;
        const stepPct = connector.maxPowerKw >= 120 ? 2 : connector.maxPowerKw >= 60 ? 1.5 : 0.8;
        const nextSoc = Math.min(100, Number((prevSoc + stepPct).toFixed(1)));
        const deltaKwh = ((nextSoc - prevSoc) / 100) * batteryCapacityKwh;
        setKwhDelivered((prevKwh) => Number((prevKwh + deltaKwh).toFixed(2)));

        const baseKw =
          connector.maxPowerKw >= 120 ? 96.4 : connector.maxPowerKw >= 60 ? 54.2 : 19.6;
        const taper = nextSoc > 80 ? 0.65 : 1;
        const jitter = (Math.sin(nextSoc * 2.4) + 1) * 1.1 - 1.1;
        setLivePowerKw(Number((baseKw * taper + jitter).toFixed(1)));
        return nextSoc;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [stage, connector.maxPowerKw]);

  // Auto-stop and generate receipt if charging cost reaches driver's available earnings or 100% SoC
  useEffect(() => {
    if (stage !== 'charging') return;
    const rawCost = Math.round(kwhDelivered * station.rateKhrPerKwh);
    if (socPct >= 100 || (rawCost > 0 && rawCost >= sessionStartEarningsRef.current)) {
      finalizeAndGenerateReceipt(kwhDelivered, socPct, elapsedSec);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage, kwhDelivered, socPct, elapsedSec, station.rateKhrPerKwh]);

  // Auto-rotate EV driving tip every 6 seconds while charging
  useEffect(() => {
    if (stage !== 'charging') return;
    const tipTimer = window.setInterval(() => {
      setTipIndex((prev) => (prev + 1) % EV_CHARGING_TIPS.length);
    }, 6000);
    return () => window.clearInterval(tipTimer);
  }, [stage]);

  const handleDisabledSliderAttempt = () => {
    if (!hasEnoughEarnings) {
      setDepositWarningShake(true);
      window.setTimeout(() => setDepositWarningShake(false), 600);
      return;
    }
    setAuthWarningShake(true);
    window.setTimeout(() => setAuthWarningShake(false), 600);
  };

  const handleStopCharging = () => {
    finalizeAndGenerateReceipt(kwhDelivered, socPct, elapsedSec);
  };

  // Circular gauge math (Image 5)
  const ringRadius = 86;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const displayArcPct = Math.max(18, Math.min(100, socPct)); // Visible starting emerald arc at 0% just like Image 5
  const ringOffset = ringCircumference - (displayArcPct / 100) * ringCircumference;

  return (
    <motion.div
      initial={{ x: '100%' }}
      animate={{ x: 0 }}
      exit={{ x: '100%' }}
      transition={{ type: 'spring', stiffness: 380, damping: 36, mass: 0.9 }}
      className="absolute inset-0 z-50 flex flex-col bg-[#F5F8F6] overflow-hidden"
    >
      {/* ==================== STAGE 1: CONNECTOR READY & TEMP PAYMENT AUTH (IMAGE 4 IN GRAB LIGHT DESIGN) ==================== */}
      {stage === 'ready' && (
        <>
          {/* Header */}
          <div className="shrink-0 bg-white px-4 pt-3 pb-3 border-b border-[#ECEFEF]">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                aria-label="Back"
                className="flex h-10 w-10 -ml-2 items-center justify-center rounded-full text-[#111C16] active:bg-[#F2F6F4]"
              >
                <ChevronLeft className="h-6 w-6 stroke-[2.5]" />
              </button>
              <h2 className="font-mono text-[19px] font-black text-[#111C16] tabular-nums">
                {station.chargerId}
              </h2>
            </div>

            <div className="mt-2 flex items-center justify-between">
              <p className="font-mono text-[12.5px] font-semibold text-[#5C7065] tabular-nums">
                {station.chargerId} ·{' '}
                {language === 'km'
                  ? `ក្បាលសាក ${connector.slotNumber}`
                  : `Connector ${connector.slotNumber}`}
              </p>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#ECF8F1] border border-[#CDEBD8] px-3 py-1 text-[12px] font-bold text-[#00873C]">
                <span className="h-2 w-2 rounded-full bg-[#00B14F]" />
                {language === 'km' ? 'រួចរាល់' : 'Ready'}
              </span>
            </div>
          </div>

          {/* Scrollable Body */}
          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3.5">
            {/* Highlighted Station Card (Grab Deep Emerald Card — Aligning Image 4 Blue Card to Current Design) */}
            <div className="rounded-2xl bg-[#007032] p-4 text-white shadow-[0_8px_20px_rgba(0,112,50,0.2)]">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/15 text-white">
                  <MapPin className="h-5 w-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[10.5px] font-bold uppercase tracking-wider text-[#A7F3D0]">
                    {language === 'km' ? 'ស្ថានីយ៍សាក' : 'STATION'}
                  </p>
                  <h3 className="mt-0.5 text-[16px] font-extrabold leading-snug text-white">
                    {station.shortName}
                  </h3>
                  <p className="mt-1 text-[11.5px] leading-snug text-[#D1FAE5]/90">
                    {station.address}
                  </p>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-3 gap-2 border-t border-white/15 pt-3">
                <div>
                  <p className="text-[11px] font-medium text-[#A7F3D0]">
                    {language === 'km' ? 'ម៉ាស៊ីនសាក' : 'Charger'}
                  </p>
                  <p className="mt-0.5 font-mono text-[13px] font-extrabold text-white tabular-nums">
                    {station.chargerId}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] font-medium text-[#A7F3D0]">
                    {language === 'km' ? 'ក្បាលសាក' : 'Connector'}
                  </p>
                  <p className="mt-0.5 inline-flex items-center gap-1 text-[13px] font-extrabold text-white">
                    <Zap className="h-3.5 w-3.5 fill-current text-[#6EE7B7]" />
                    <span>{connector.standard}</span>
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-[11px] font-medium text-[#A7F3D0]">
                    {language === 'km' ? 'កម្លាំងអតិបរមា' : 'Max Power'}
                  </p>
                  <p className="mt-0.5 font-mono text-[13px] font-extrabold text-white tabular-nums">
                    {connector.maxPowerKw} kW
                  </p>
                </div>
              </div>
            </div>

            {/* OTHER CONNECTORS Collapsible Row (Image 4) */}
            {otherConnectors.length > 0 && (
              <div className="rounded-2xl border border-[#E5ECE8] bg-white overflow-hidden">
                <button
                  type="button"
                  onClick={() => setShowOtherConnectors((prev) => !prev)}
                  className="flex w-full items-center justify-between px-4 py-3 text-left"
                >
                  <span className="text-[12px] font-extrabold uppercase tracking-wide text-[#5C7065]">
                    {language === 'km'
                      ? `ក្បាលសាកផ្សេងទៀត (${otherConnectors.length})`
                      : `OTHER CONNECTORS (${otherConnectors.length})`}
                  </span>
                  {showOtherConnectors ? (
                    <ChevronUp className="h-4.5 w-4.5 text-[#5C7065]" />
                  ) : (
                    <ChevronDown className="h-4.5 w-4.5 text-[#5C7065]" />
                  )}
                </button>

                {showOtherConnectors && (
                  <div className="divide-y divide-[#F0F4F1] border-t border-[#F0F4F1]">
                    {otherConnectors.map((alt) => {
                      const avail = alt.status === 'available';
                      return (
                        <button
                          key={alt.id}
                          type="button"
                          disabled={!avail}
                          onClick={() => {
                            setConnector(alt);
                            setShowOtherConnectors(false);
                          }}
                          className="flex w-full items-center justify-between px-4 py-3 text-left active:bg-[#F5F9F7] disabled:opacity-55"
                        >
                          <div>
                            <p className="text-[13.5px] font-bold text-[#111C16]">
                              Connector #{alt.slotNumber} · {alt.standard}
                            </p>
                            <p className="font-mono text-[12px] text-[#5C7065] tabular-nums">
                              {alt.currentType} · {alt.maxPowerKw} kW
                            </p>
                          </div>
                          <span
                            className={`text-[12px] font-bold ${
                              avail ? 'text-[#00873C]' : 'text-[#B45309]'
                            }`}
                          >
                            {avail
                              ? language === 'km'
                                ? 'ជ្រើសរើស'
                                : 'Switch'
                              : language === 'km'
                              ? 'កំពុងប្រើ'
                              : 'In Use'}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* PRICING Card (Image 4, Currency strictly in Riel) */}
            <div className="rounded-2xl border border-[#E5ECE8] bg-white p-4 space-y-2">
              <div className="flex items-center gap-2 text-[#5C7065]">
                <Coins className="h-4.5 w-4.5 text-[#00873C]" />
                <span className="text-[11.5px] font-extrabold uppercase tracking-wider">
                  {language === 'km' ? 'តម្លៃសេវា' : 'PRICING'}
                </span>
              </div>
              <p className="text-[14.5px] font-extrabold text-[#111C16]">
                {language === 'km'
                  ? 'តម្លៃត្រូវបានកំណត់ដោយប្រតិបត្តិកររ៉ូមីង'
                  : 'Pricing is set by the roaming operator'}
              </p>
              <div className="flex items-center justify-between pt-1 text-[12.5px]">
                <span className="text-[#5C7065]">
                  {language === 'km' ? 'តម្លៃដើម' : 'Original Rate'}
                </span>
                <span className="font-mono font-semibold text-[#8B9890] line-through tabular-nums">
                  {formatRiel(station.publicRateKhrPerKwh)} / kWh
                </span>
              </div>
              <div className="flex items-center justify-between text-[12.5px]">
                <span className="inline-flex items-center gap-1.5 text-[#5C7065]">
                  <span>{language === 'km' ? 'អត្រាដៃគូ Grab' : 'Grab Roaming Tariff'}</span>
                  {getPartnerDiscountPercent(station) > 0 && (
                    <span className="rounded bg-[#ECF8F1] border border-[#CDEBD8] px-1.5 py-0.5 font-mono text-[10.5px] font-extrabold text-[#00873C] tabular-nums">
                      -{getPartnerDiscountPercent(station)}%
                    </span>
                  )}
                </span>
                <span className="font-mono font-extrabold text-[#00873C] tabular-nums">
                  {formatRiel(station.rateKhrPerKwh)} / kWh
                </span>
              </div>
              <p className="text-[11.5px] text-[#6E7C74]">
                {language === 'km'
                  ? 'ទូទាត់ប្រាក់ជារៀល (KHR) បន្ទាប់ពីបញ្ចប់ការសាក។'
                  : 'Charged in Cambodian Riel (KHR) after your session finishes.'}
              </p>
            </div>

            {/* EARNINGS & REQUIRED DEPOSIT CHECK (Blocks charging if driver earnings < deposit) */}
            <motion.div
              animate={depositWarningShake ? { x: [0, -6, 6, -4, 4, 0] } : { x: 0 }}
              transition={{ duration: 0.35 }}
              className={`rounded-2xl border p-4 space-y-2.5 ${
                hasEnoughEarnings
                  ? 'border-[#CDEBD8] bg-white'
                  : 'border-[#FCA5A5] bg-[#FEF2F2]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Wallet
                    className={`h-4.5 w-4.5 ${
                      hasEnoughEarnings ? 'text-[#00873C]' : 'text-[#DC2626]'
                    }`}
                  />
                  <span className="text-[12px] font-extrabold uppercase tracking-wide text-[#111C16]">
                    {language === 'km' ? 'ប្រាក់ចំណូល និងប្រាក់កក់' : 'EARNINGS & DEPOSIT CHECK'}
                  </span>
                </div>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                    hasEnoughEarnings
                      ? 'bg-[#ECF8F1] text-[#00873C]'
                      : 'bg-[#FEE2E2] text-[#B91C1C]'
                  }`}
                >
                  {hasEnoughEarnings
                    ? language === 'km'
                      ? 'គ្រប់គ្រាន់'
                      : 'Eligible'
                    : language === 'km'
                    ? 'មិនគ្រប់គ្រាន់'
                    : 'Below Deposit'}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2.5 pt-0.5">
                <div className="rounded-xl bg-[#F8FAF9] border border-[#E5ECE8] px-3 py-2.5">
                  <p className="text-[11px] font-semibold text-[#5C7065]">
                    {language === 'km' ? 'ប្រាក់ចំណូលរបស់អ្នក' : 'Your Balance'}
                  </p>
                  <p
                    className={`mt-0.5 font-mono text-[14.5px] font-black tabular-nums ${
                      hasEnoughEarnings ? 'text-[#00873C]' : 'text-[#DC2626]'
                    }`}
                  >
                    {formatRiel(driverEarningsKhr)}
                  </p>
                  <p className="font-mono text-[11.5px] font-bold text-[#5C7065] tabular-nums">
                    {formatUsdFromKhr(driverEarningsKhr, khrExchangeRate)}
                  </p>
                </div>

                <div className="rounded-xl bg-[#F8FAF9] border border-[#E5ECE8] px-3 py-2.5">
                  <p className="text-[11px] font-semibold text-[#5C7065]">
                    {language === 'km' ? 'ប្រាក់កក់ត្រូវការ' : 'Required Deposit'}
                  </p>
                  <p className="mt-0.5 font-mono text-[14.5px] font-black text-[#111C16] tabular-nums">
                    {formatRiel(requiredDepositKhr)}
                  </p>
                  <p className="font-mono text-[11.5px] font-bold text-[#5C7065] tabular-nums">
                    {formatUsdFromKhr(requiredDepositKhr, khrExchangeRate)}
                  </p>
                </div>
              </div>

              {!hasEnoughEarnings && (
                <div className="flex items-start gap-2 pt-1 text-[12px] text-[#991B1B]">
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-[#DC2626]" />
                  <div className="space-y-2 flex-1">
                    <p className="leading-snug font-medium">
                      {language === 'km'
                        ? `ប្រាក់ចំណូលរបស់អ្នកទាបជាងប្រាក់កក់ ${formatRiel(requiredDepositKhr)} (ខ្វះ ${formatRiel(shortfallKhr)})។ អ្នកមិនអាចសាកភ្លើងបានទេ។`
                        : `Your earnings are below the ${formatRiel(requiredDepositKhr)} deposit (short by ${formatRiel(shortfallKhr)}). You cannot start charging until your earnings meet the deposit.`}
                    </p>
                    {onOpenEarnings && (
                      <button
                        type="button"
                        onClick={onOpenEarnings}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#DC2626] px-3.5 py-1.5 text-[12px] font-bold text-white active:scale-95 transition-transform"
                      >
                        <Wallet className="h-3.5 w-3.5" />
                        <span>
                          {language === 'km' ? 'មើលប្រាក់ចំណូលរបស់អ្នក' : 'View Driver Earnings'}
                        </span>
                      </button>
                    )}
                  </div>
                </div>
              )}
            </motion.div>

            {/* Ready to charge Card (Image 4) */}
            <div className="flex items-start gap-3.5 rounded-2xl border border-[#CDEBD8] bg-[#ECF8F1] p-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-[#00873C] shadow-xs">
                <PlugZap className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <p className="text-[14.5px] font-extrabold text-[#0B4A27]">
                  {language === 'km' ? 'រួចរាល់សម្រាប់ការសាក' : 'Ready to charge'}
                </p>
                <p className="mt-0.5 text-[12.5px] leading-snug text-[#276140]">
                  {language === 'km'
                    ? 'សូមដោតខ្សែសាកចូលរថយន្តរបស់អ្នក រួចអូសដើម្បីចាប់ផ្តើម។ ថ្លៃសាកនឹងកាត់ចេញពីប្រាក់ចំណូលដោយស្វ័យប្រវត្តិ។'
                    : 'Plug your cable into the vehicle and slide to start. Final cost is deducted automatically from your earnings.'}
                </p>
              </div>
            </div>

            {/* REQUIRED CHECKBOX BEFORE CHARGING: "I agree to the temporary payment authorization." */}
            <motion.label
              animate={authWarningShake ? { x: [0, -6, 6, -4, 4, 0] } : { x: 0 }}
              transition={{ duration: 0.35 }}
              className={`flex items-start gap-3 rounded-2xl border p-3.5 transition-colors ${
                !hasEnoughEarnings
                  ? 'border-[#E5ECE8] bg-[#F3F6F4] opacity-60 cursor-not-allowed'
                  : authWarningShake
                  ? 'border-[#EF4444] bg-[#FEF2F2] cursor-pointer'
                  : agreedTempAuth
                  ? 'border-[#00B14F] bg-[#F4FBF7] cursor-pointer'
                  : 'border-[#DCE5DF] bg-white cursor-pointer'
              }`}
            >
              <input
                type="checkbox"
                disabled={!hasEnoughEarnings}
                checked={hasEnoughEarnings && agreedTempAuth}
                onChange={(e) => setAgreedTempAuth(e.target.checked)}
                className="sr-only"
              />
              <span
                className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border-2 transition-colors ${
                  hasEnoughEarnings && agreedTempAuth
                    ? 'border-[#00B14F] bg-[#00B14F] text-white'
                    : authWarningShake
                    ? 'border-[#EF4444] bg-white'
                    : 'border-[#94A39B] bg-white'
                }`}
              >
                {hasEnoughEarnings && agreedTempAuth && <Check className="h-3.5 w-3.5 stroke-[3]" />}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[13.5px] font-bold text-[#111C16] leading-snug">
                  I agree to the temporary payment authorization.
                </p>
                <p className="mt-1 text-[11.5px] text-[#5C7065] leading-relaxed">
                  {language === 'km'
                    ? `រក្សាទុកប្រាក់កក់បណ្តោះអាសន្ន ${formatRiel(requiredDepositKhr)} ពីប្រាក់ចំណូលរបស់អ្នក។ ពេលបញ្ឈប់ការសាក ប្រព័ន្ធនឹងកាត់ថ្លៃជាក់ស្តែងជារៀល និងចេញវិក្កយបត្រភ្លាមៗ។`
                    : `Temporary deposit hold of ${formatRiel(requiredDepositKhr)} from your earnings. When you swipe to stop, the actual KHR cost is deducted automatically and your receipt is generated.`}
                </p>
              </div>
            </motion.label>

            {supportNotice && (
              <div className="rounded-xl bg-[#111C16] px-3.5 py-2.5 text-center text-[12px] font-semibold text-white">
                {supportNotice}
              </div>
            )}
          </div>

          {/* Sticky Bottom Slide to Start Charging (Image 4 — Locked until earnings >= deposit AND checkbox checked) */}
          <div className="shrink-0 border-t border-[#ECEFEF] bg-white px-4 pt-3 pb-4 space-y-2.5">
            <SlideActionBar
              label={
                !hasEnoughEarnings
                  ? language === 'km'
                    ? `ប្រាក់ចំណូលមិនគ្រប់ប្រាក់កក់ (${formatRiel(requiredDepositKhr)})`
                    : `Earnings below ${formatRiel(requiredDepositKhr)} deposit`
                  : language === 'km'
                  ? 'អូសដើម្បីចាប់ផ្តើមសាក'
                  : 'Slide to start charging'
              }
              variant="start"
              disabled={!hasEnoughEarnings || !agreedTempAuth}
              onDisabledAttempt={handleDisabledSliderAttempt}
              onComplete={() => setStage('connecting')}
            />

            <button
              type="button"
              onClick={() => {
                setSupportNotice(
                  language === 'km'
                    ? 'ទាក់ទងជំនួយ Grab EV ២៤ម៉ោង៖ 023 900 888'
                    : 'Grab EV Roaming Support 24/7: 023 900 888'
                );
                window.setTimeout(() => setSupportNotice(null), 2600);
              }}
              className="mx-auto flex items-center justify-center gap-1.5 py-1 text-[12.5px] font-semibold text-[#5C7065] active:text-[#00873C]"
            >
              <LifeBuoy className="h-4 w-4" />
              <span>
                {language === 'km'
                  ? 'ត្រូវការជំនួយ? ទាក់ទងផ្នែកគាំទ្រ'
                  : 'Need help? Contact support'}
              </span>
            </button>
          </div>
        </>
      )}

      {/* ==================== STAGE 2: CONNECTING HANDSHAKE ==================== */}
      {stage === 'connecting' && (
        <div className="flex h-full w-full flex-col items-center justify-center bg-white px-6 text-center">
          <div className="relative flex h-24 w-24 items-center justify-center rounded-full bg-[#ECF8F1] border-2 border-[#CDEBD8]">
            <Loader2 className="h-11 w-11 animate-spin text-[#00B14F]" />
            <Zap className="absolute h-5 w-5 text-[#00873C] fill-[#00873C]" />
          </div>
          <h3 className="mt-5 text-[18px] font-extrabold text-[#111C16]">
            {language === 'km' ? 'កំពុងភ្ជាប់ទៅម៉ាស៊ីនសាក...' : 'Connecting to Roaming Charger...'}
          </h3>
          <p className="mt-1.5 font-mono text-[13px] font-semibold text-[#5C7065] tabular-nums">
            {station.chargerId} · Connector #{connector.slotNumber} ({connector.standard})
          </p>
          <p className="mt-3 rounded-full bg-[#F4FBF7] border border-[#CDEBD8] px-3.5 py-1 text-[12px] font-bold text-[#00873C]">
            {language === 'km'
              ? `បានអនុញ្ញាតបណ្តោះអាសន្ន ${formatRiel(station.tempAuthHoldKhr)}`
              : `Temp auth approved · ${formatRiel(station.tempAuthHoldKhr)}`}
          </p>
        </div>
      )}

      {/* ==================== STAGE 3: LIVE CHARGING SESSION (IMAGE 5 IN GRAB LIGHT DESIGN) ==================== */}
      {stage === 'charging' && (
        <div className="flex h-full w-full flex-col bg-[#F5F8F6] overflow-hidden">
          {/* Header */}
          <div className="shrink-0 bg-white px-4 pt-3 pb-3 border-b border-[#ECEFEF]">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleStopCharging}
                aria-label="Back"
                className="flex h-10 w-10 -ml-2 items-center justify-center rounded-full text-[#111C16] active:bg-[#F2F6F4]"
              >
                <ChevronLeft className="h-6 w-6 stroke-[2.5]" />
              </button>
              <h2 className="text-[18px] font-extrabold text-[#111C16]">
                {language === 'km' ? 'កំពុងសាកភ្លើង' : 'Charging Session'}
              </h2>
            </div>

            <div className="mt-2 flex items-center justify-between">
              <p className="font-mono text-[12.5px] font-semibold text-[#5C7065] tabular-nums">
                Session #{sessionId}
              </p>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#ECF8F1] border border-[#CDEBD8] px-3 py-1 text-[12px] font-bold text-[#00873C]">
                <span className="h-2 w-2 rounded-full bg-[#00B14F] animate-pulse" />
                {language === 'km' ? 'កំពុងសាក' : 'Charging'}
              </span>
            </div>
          </div>

          {/* Scrollable Main Content */}
          <div className="flex-1 overflow-y-auto px-4 py-5 flex flex-col items-center justify-between gap-5">
            {/* Circular Battery Percentage Ring (Image 5) */}
            <div className="relative flex h-[216px] w-[216px] items-center justify-center rounded-full bg-white shadow-[0_10px_28px_rgba(0,177,79,0.08)]">
              <svg
                width="216"
                height="216"
                viewBox="0 0 216 216"
                className="-rotate-90"
                aria-hidden="true"
              >
                <circle
                  cx="108"
                  cy="108"
                  r={ringRadius}
                  stroke="#E6EFE9"
                  strokeWidth="12"
                  fill="none"
                />
                <circle
                  cx="108"
                  cy="108"
                  r={ringRadius}
                  stroke="#00B14F"
                  strokeWidth="12"
                  strokeLinecap="round"
                  fill="none"
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={ringOffset}
                  style={{ transition: 'stroke-dashoffset 0.7s ease-out' }}
                />
              </svg>

              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <BatteryCharging className="h-7 w-7 text-[#00B14F]" />
                <p className="mt-1.5 text-[12.5px] font-semibold text-[#5C7065]">
                  {language === 'km' ? 'ថាមពលថ្ម' : 'Battery'}
                </p>
                <p className="mt-0.5 font-mono text-[42px] font-black leading-none text-[#111C16] tabular-nums">
                  {Math.round(socPct)}
                  <span className="text-[22px] font-extrabold text-[#5C7065]">%</span>
                </p>
              </div>
            </div>

            {/* 3-Column Metrics Row: kW Speed | Duration | Est. Cost in KHR (Image 5) */}
            <div className="grid w-full grid-cols-3 divide-x divide-[#DCE5DF] rounded-2xl border border-[#E5ECE8] bg-white py-3.5 text-center shadow-xs">
              <div className="px-2">
                <p className="text-[11.5px] font-semibold text-[#6E7C74]">
                  {language === 'km' ? 'ល្បឿន kW' : 'kW Speed'}
                </p>
                <p className="mt-1 font-mono text-[19px] font-black text-[#111C16] tabular-nums">
                  {livePowerKw.toFixed(1)}
                </p>
              </div>

              <div className="px-2">
                <p className="text-[11.5px] font-semibold text-[#6E7C74]">
                  {language === 'km' ? 'រយៈពេល' : 'Duration'}
                </p>
                <p className="mt-1 font-mono text-[19px] font-black text-[#111C16] tabular-nums">
                  {formatClock(elapsedSec)}
                </p>
              </div>

              <div className="px-2">
                <p className="text-[11.5px] font-semibold text-[#6E7C74]">
                  {language === 'km' ? 'តម្លៃប៉ាន់ស្មាន' : 'Est. Cost'}
                </p>
                <p className="mt-1 font-mono text-[15px] font-black text-[#00873C] tabular-nums leading-tight">
                  {estCostKhr.toLocaleString('en-US')}{' '}
                  <span className="text-[10.5px] font-bold">KHR</span>
                </p>
                <p className="font-mono text-[11px] font-semibold text-[#5C7065] tabular-nums">
                  {formatUsdFromKhr(estCostKhr, khrExchangeRate)}
                </p>
              </div>
            </div>

            {/* EV Tip Carousel Card (Image 5) */}
            <div className="w-full rounded-2xl border border-[#E5ECE8] bg-white p-4 space-y-3">
              <div className="flex items-start gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#ECF8F1] text-[#00873C]">
                  <Leaf className="h-5 w-5" />
                </span>
                <p className="text-[13px] font-medium leading-relaxed text-[#2C3E34]">
                  {language === 'km'
                    ? EV_CHARGING_TIPS[tipIndex].km
                    : EV_CHARGING_TIPS[tipIndex].en}
                </p>
              </div>

              <div className="flex items-center gap-1.5 pl-1">
                {EV_CHARGING_TIPS.map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    aria-label={`Tip ${idx + 1}`}
                    onClick={() => setTipIndex(idx)}
                    className={`h-2 rounded-full transition-all ${
                      tipIndex === idx ? 'w-6 bg-[#00B14F]' : 'w-2 bg-[#D5DDD8]'
                    }`}
                  />
                ))}
              </div>
            </div>

            {/* Expandable "^ Show details" Pill (Image 5) */}
            <div className="w-full flex flex-col items-center">
              <button
                type="button"
                onClick={() => setShowSessionDetails((prev) => !prev)}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#DCE5DF] bg-white px-4 py-2 text-[12.5px] font-bold text-[#37413B] shadow-xs"
              >
                {showSessionDetails ? (
                  <ChevronDown className="h-4 w-4 text-[#00873C]" />
                ) : (
                  <ChevronUp className="h-4 w-4 text-[#00873C]" />
                )}
                <span>
                  {showSessionDetails
                    ? language === 'km'
                      ? 'លាក់ព័ត៌មានលម្អិត'
                      : 'Hide details'
                    : language === 'km'
                    ? 'បង្ហាញព័ត៌មានលម្អិត'
                    : 'Show details'}
                </span>
              </button>

              <AnimatePresence>
                {showSessionDetails && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="mt-2.5 w-full overflow-hidden rounded-2xl border border-[#E5ECE8] bg-white divide-y divide-[#F0F4F1] text-[12.5px]"
                  >
                    <div className="flex justify-between px-4 py-2.5">
                      <span className="text-[#5C7065]">Station</span>
                      <span className="font-bold text-[#111C16] truncate max-w-[200px]">
                        {station.shortName}
                      </span>
                    </div>
                    <div className="flex justify-between px-4 py-2.5">
                      <span className="text-[#5C7065]">Charger & Gun</span>
                      <span className="font-mono font-bold text-[#111C16] tabular-nums">
                        {station.chargerId} · #{connector.slotNumber} ({connector.standard})
                      </span>
                    </div>
                    <div className="flex justify-between px-4 py-2.5">
                      <span className="text-[#5C7065]">Energy Delivered</span>
                      <span className="font-mono font-bold text-[#111C16] tabular-nums">
                        {kwhDelivered.toFixed(2)} kWh
                      </span>
                    </div>
                    <div className="flex justify-between px-4 py-2.5">
                      <span className="text-[#5C7065]">Roaming Tariff</span>
                      <span className="font-mono font-bold text-[#00873C] tabular-nums">
                        {formatRiel(station.rateKhrPerKwh)} / kWh
                      </span>
                    </div>
                    <div className="flex justify-between px-4 py-2.5">
                      <span className="text-[#5C7065]">Temp Auth Hold</span>
                      <span className="font-mono font-bold text-[#111C16] tabular-nums">
                        {formatRiel(station.tempAuthHoldKhr)}
                      </span>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Sticky Bottom Red "Slide to Stop" Slider (Image 5) */}
          <div className="shrink-0 border-t border-[#ECEFEF] bg-white px-4 pt-3 pb-5">
            <SlideActionBar
              label={language === 'km' ? 'អូសដើម្បីបញ្ឈប់ការសាក' : 'Slide to Stop'}
              variant="stop"
              onComplete={handleStopCharging}
            />
          </div>
        </div>
      )}

      {/* ==================== STAGE 4: ITEMIZED CHARGING RECEIPT (ORIGINAL PRICE + DISCOUNT % -> FINAL PRICE) ==================== */}
      {stage === 'receipt' && receiptSnapshot && (
        <div className="flex h-full w-full flex-col bg-[#F5F8F6] overflow-hidden">
          <div className="flex-1 overflow-y-auto px-4 pt-6 pb-6 flex flex-col items-center">
            {/* Top Status Badge */}
            <div className="flex h-15 w-15 items-center justify-center rounded-full bg-[#ECF8F1] border-2 border-[#00B14F] text-[#00B14F]">
              <CheckCircle2 className="h-8 w-8" />
            </div>

            <h2 className="mt-3 text-[21px] font-black text-[#111C16]">
              {language === 'km' ? 'វិក្កយបត្រសាកភ្លើង' : 'Charging Receipt'}
            </h2>
            <p className="mt-0.5 text-[12.5px] font-medium text-[#5C7065] text-center">
              {station.name} · #{connector.slotNumber}
            </p>

            {/* Main Itemized Digital Receipt Card */}
            <div className="mt-4 w-full overflow-hidden rounded-2xl border border-[#DCE6E0] bg-white shadow-[0_8px_24px_rgba(17,28,22,0.06)]">
              {/* Green Top Receipt Strip */}
              <div className="flex items-center justify-between bg-[#007032] px-4 py-2.5 text-white">
                <div className="flex items-center gap-2">
                  <Receipt className="h-4 w-4 text-[#A7F3D0]" />
                  <span className="font-mono text-[12px] font-extrabold tracking-wide">
                    {receiptSnapshot.receiptNo}
                  </span>
                </div>
                <span className="font-mono text-[11px] font-semibold text-[#D1FAE5] tabular-nums">
                  {receiptSnapshot.completedAt}
                </span>
              </div>

              <div className="p-5 space-y-4">
                {/* Hero Final Price + Original Strikethrough + Discount Badge */}
                <div className="text-center pb-4 border-b border-dashed border-[#D3E0D8]">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#6E7C74]">
                    {language === 'km' ? 'តម្លៃចុងក្រោយបានទូទាត់' : 'Final Price Paid'}
                  </p>

                  {receiptSnapshot.discountAmountKhr > 0 && (
                    <div className="mt-1.5 flex items-center justify-center gap-2">
                      <span className="font-mono text-[13.5px] font-semibold text-[#8B9890] line-through tabular-nums">
                        {formatRiel(receiptSnapshot.originalPriceKhr)}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#ECF8F1] border border-[#B7E4C7] px-2.5 py-0.5 font-mono text-[11.5px] font-extrabold text-[#00873C] tabular-nums">
                        <Tag className="h-3 w-3" />
                        -{receiptSnapshot.discountPercent}%{' '}
                        {language === 'km' ? 'បញ្ចុះតម្លៃ' : 'OFF'}
                      </span>
                    </div>
                  )}

                  <p className="mt-1 font-mono text-[32px] font-black leading-tight text-[#111C16] tabular-nums">
                    {formatRiel(receiptSnapshot.finalPriceKhr)}
                  </p>
                  <p className="font-mono text-[14px] font-bold text-[#5C7065] tabular-nums">
                    {formatUsdFromKhr(receiptSnapshot.finalPriceKhr, khrExchangeRate)}
                  </p>
                  <p className="mt-1.5 text-[11.5px] font-semibold text-[#00873C]">
                    {language === 'km'
                      ? `ប្រាក់កក់បណ្តោះអាសន្ន ${formatRiel(requiredDepositKhr)} ត្រូវបានដោះលែង`
                      : `Temporary deposit ${formatRiel(requiredDepositKhr)} released`}
                  </p>
                </div>

                {/* Itemized Price Calculation: Original Price - Discount (%) = Final Price */}
                <div className="space-y-2.5">
                  <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#6E7C74]">
                    {language === 'km' ? 'ការគណនាតម្លៃវិក្កយបត្រ' : 'Price Breakdown'}
                  </p>

                  <div className="rounded-xl bg-[#F8FBF9] border border-[#E6EFEA] p-3.5 space-y-2.5 text-[13px]">
                    {/* Original Price Row */}
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-semibold text-[#37413B]">
                          {language === 'km' ? 'តម្លៃដើម (Original Price)' : 'Original Price'}
                        </p>
                        <p className="font-mono text-[11px] text-[#6E7C74] tabular-nums">
                          {receiptSnapshot.kwhDelivered.toFixed(2)} kWh ×{' '}
                          {formatRiel(station.publicRateKhrPerKwh)}
                        </p>
                      </div>
                      <div className="text-right font-mono tabular-nums">
                        <p className="font-bold text-[#111C16]">
                          {formatRiel(receiptSnapshot.originalPriceKhr)}
                        </p>
                        <p className="text-[11px] font-semibold text-[#6E7C74]">
                          {formatUsdFromKhr(receiptSnapshot.originalPriceKhr, khrExchangeRate)}
                        </p>
                      </div>
                    </div>

                    {/* Discount Percentage & Amount Row */}
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="font-semibold text-[#00873C]">
                          {language === 'km' ? 'បញ្ចុះតម្លៃដៃគូ Grab' : 'Grab Partner Discount'}
                        </span>
                        <span className="rounded bg-[#00B14F] px-1.5 py-0.5 font-mono text-[10.5px] font-extrabold text-white tabular-nums">
                          -{receiptSnapshot.discountPercent}%
                        </span>
                      </div>
                      <div className="text-right font-mono tabular-nums">
                        <p className="font-extrabold text-[#00873C]">
                          -{formatRiel(receiptSnapshot.discountAmountKhr)}
                        </p>
                        <p className="text-[11px] font-semibold text-[#00873C]/80">
                          -{formatUsdFromKhr(receiptSnapshot.discountAmountKhr, khrExchangeRate)}
                        </p>
                      </div>
                    </div>

                    {/* Roaming Fee Row */}
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[#5C7065]">
                        {language === 'km' ? 'ថ្លៃសេវារ៉ូមីង' : 'Roaming Service Fee'}
                      </span>
                      <span className="font-mono font-bold text-[#00873C] tabular-nums">
                        0 KHR ({language === 'km' ? 'ឥតគិតថ្លៃ' : 'Free'})
                      </span>
                    </div>

                    {/* Final Price Total Row */}
                    <div className="flex items-baseline justify-between gap-2 border-t border-dashed border-[#C9DBD0] pt-2.5">
                      <span className="text-[14px] font-black text-[#111C16]">
                        {language === 'km' ? 'តម្លៃចុងក្រោយ (Final Price)' : 'Final Price'}
                      </span>
                      <div className="text-right font-mono tabular-nums">
                        <p className="text-[16px] font-black text-[#111C16]">
                          {formatRiel(receiptSnapshot.finalPriceKhr)}
                        </p>
                        <p className="text-[12px] font-extrabold text-[#00873C]">
                          {formatUsdFromKhr(receiptSnapshot.finalPriceKhr, khrExchangeRate)}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Driver Earnings Deduction Ledger (Dual Currency: KHR + USD) */}
                <div className="space-y-2">
                  <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#6E7C74]">
                    {language === 'km' ? 'ការកាត់ពីប្រាក់ចំណូលអ្នកបើកបរ' : 'Driver Earnings Deduction'}
                  </p>
                  <div className="rounded-xl bg-[#F4FBF7] border border-[#CDEBD8] p-3.5 space-y-2 text-[13px]">
                    <div className="flex justify-between items-baseline gap-2">
                      <span className="text-[#4A5D52]">
                        {language === 'km' ? 'សមតុល្យមុនសាក' : 'Previous Balance'}
                      </span>
                      <div className="text-right font-mono tabular-nums">
                        <p className="font-bold text-[#111C16]">
                          {formatRiel(receiptSnapshot.earningsBeforeKhr)}
                        </p>
                        <p className="text-[11px] font-semibold text-[#5C7065]">
                          {formatUsdFromKhr(receiptSnapshot.earningsBeforeKhr, khrExchangeRate)}
                        </p>
                      </div>
                    </div>
                    <div className="flex justify-between items-baseline gap-2">
                      <span className="text-[#4A5D52]">
                        {language === 'km' ? 'ថ្លៃសាកភ្លើងកាត់ចេញ' : 'Final Price Deducted'}
                      </span>
                      <div className="text-right font-mono tabular-nums">
                        <p className="font-bold text-[#DC2626]">
                          -{formatRiel(receiptSnapshot.finalPriceKhr)}
                        </p>
                        <p className="text-[11px] font-semibold text-[#DC2626]/80">
                          -{formatUsdFromKhr(receiptSnapshot.finalPriceKhr, khrExchangeRate)}
                        </p>
                      </div>
                    </div>
                    <div className="flex justify-between items-baseline gap-2 border-t border-[#CDEBD8] pt-2">
                      <span className="font-extrabold text-[#0B4A27]">
                        {language === 'km' ? 'សមតុល្យនៅសល់' : 'Remaining Balance'}
                      </span>
                      <div className="text-right font-mono tabular-nums">
                        <p className="text-[15px] font-black text-[#00873C]">
                          {formatRiel(receiptSnapshot.earningsAfterKhr)}
                        </p>
                        <p className="text-[12px] font-extrabold text-[#00873C]">
                          {formatUsdFromKhr(receiptSnapshot.earningsAfterKhr, khrExchangeRate)}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Session Technical Details */}
                <div className="border-t border-dashed border-[#D3E0D8] pt-3.5 space-y-2 text-[12.5px]">
                  <div className="flex justify-between gap-2">
                    <span className="text-[#5C7065]">Session ID</span>
                    <span className="font-mono font-bold text-[#111C16]">#{sessionId}</span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-[#5C7065]">
                      {language === 'km' ? 'ប្រតិបត្តិករ' : 'Operator'}
                    </span>
                    <span className="font-bold text-[#111C16]">{station.operatorLabel}</span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-[#5C7065]">
                      {language === 'km' ? 'ម៉ាស៊ីនសាក និងក្បាលសាក' : 'Charger & Connector'}
                    </span>
                    <span className="font-mono font-bold text-[#111C16] tabular-nums">
                      {station.chargerId} · {connector.standard}
                    </span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-[#5C7065]">
                      {language === 'km' ? 'ថាមពលបានសាក' : 'Energy Delivered'}
                    </span>
                    <span className="font-mono font-bold text-[#111C16] tabular-nums">
                      {receiptSnapshot.kwhDelivered.toFixed(2)} kWh ({receiptSnapshot.finalSocPct}%)
                    </span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-[#5C7065]">
                      {language === 'km' ? 'រយៈពេលសាក' : 'Duration'}
                    </span>
                    <span className="font-mono font-bold text-[#111C16] tabular-nums">
                      {formatClock(receiptSnapshot.durationSeconds)}
                    </span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-[#5C7065]">
                      {language === 'km' ? 'អត្រាតម្លៃ / kWh' : 'Rate / kWh'}
                    </span>
                    <span className="font-mono font-bold text-[#111C16] tabular-nums">
                      <span className="text-[#8B9890] line-through mr-1.5 font-normal">
                        {formatRiel(station.publicRateKhrPerKwh)}
                      </span>
                      <span className="text-[#00873C]">{formatRiel(station.rateKhrPerKwh)}</span>
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="shrink-0 border-t border-[#ECEFEF] bg-white px-4 pt-3 pb-5">
            <motion.button
              type="button"
              whileTap={{ scale: 0.98 }}
              onClick={onClose}
              className="flex min-h-[52px] w-full items-center justify-center rounded-full bg-[#00B14F] px-5 text-[15px] font-extrabold text-white shadow-[0_6px_18px_rgba(0,177,79,0.28)]"
            >
              {language === 'km' ? 'រួចរាល់ និងត្រឡប់ទៅផែនទី' : 'Done & Return to Map'}
            </motion.button>
          </div>
        </div>
      )}
    </motion.div>
  );
};
