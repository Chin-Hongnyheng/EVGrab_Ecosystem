import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Banknote,
  Calendar,
  Car,
  CheckCircle2,
  Clock,
  FastForward,
  Handshake,
  Lock,
  ShoppingBag,
  TrendingUp,
} from 'lucide-react';
import { motion } from 'motion/react';
import type { DriverProfile, Language, TripRecord } from '../types';
import { formatRiel } from './EvChargingFlowView';

const OFFICIAL_GRAB_LOGO_SRC = '/assets/aistudio/image_c58e3bd5.png';

export type TrackedRequestType = 'bank' | 'manufacturer';
export type TrackedStepIndex = 0 | 1 | 2;

export interface TrackedPartnerApplication {
  id: string;
  type: TrackedRequestType;
  partnerName: string;
  title: string;
  subtitle: string;
  vehicleCategory: string;
  planLabel: string;
  detailNote: string;
  estAmountLabel: string;
  createdAt: string;
  stepIndex: TrackedStepIndex; // 0: Submitted, 1: Paperwork Review, 2: Accepted & Active
}

export interface TrackedChargingRecord {
  id: string;
  stationName: string;
  partner: string;
  kwhDelivered: number;
  finalSocPct: number;
  originalPriceKhr: number;
  discountPercent: number;
  finalPriceKhr: number;
  costUsd: number;
  completedAt: string;
}

export interface TrackedWalletEvent {
  id: string;
  kind: 'topup' | 'withdraw';
  amountUsd: number;
  createdAt: string;
}

interface ActivityTrackingViewProps {
  profile: DriverProfile;
  language: Language;
  availableEarningsUsd: number;
  availableEarningsKhr: number;
  trips: TripRecord[];
  partnerApplications: TrackedPartnerApplication[];
  chargingRecords: TrackedChargingRecord[];
  walletEvents: TrackedWalletEvent[];
  rentTrialClosedForever?: boolean;
  onCloseRentTrialForever?: () => void;
  onResetRentTrialDemo?: () => void;
  onAdvanceApplicationStep: (id: string) => void;
  onOpenEvManufacturers: () => void;
  onOpenEvBanks: () => void;
  onOpenEvChargingMap: () => void;
  onOpenEarnings: () => void;
  onBack: () => void;
}

type PlanKind = 'loan' | 'rent' | 'drive_to_own' | 'buy_direct';

interface PlanHistoryEntry {
  id: string;
  labelEn: string;
  labelKm: string;
  dateLabelEn: string;
  dateLabelKm: string;
  amountUsd: number;
  cumulativePaidUsd: number;
  dailyEarnedUsd?: number;
  netKeptUsd?: number;
}

interface PlanTrackingModel {
  id: string;
  kind: PlanKind;
  partnerName: string;
  vehicleName: string;
  planBadgeEn: string;
  planBadgeKm: string;
  rateSummary: string;
  totalGoalUsd: number;
  initialPaidUsd: number;
  dailyDeductUsd: number;
  unitLabelEn: string;
  unitLabelKm: string;
  totalCycles: number;
  initialDaysPaid: number;
  initialHistory: PlanHistoryEntry[];
}

function inferVehicleInfo(app: TrackedPartnerApplication): { name: string; priceUsd: number } {
  const combined = `${app.title} ${app.detailNote}`.toLowerCase();
  if (combined.includes('aion')) {
    return { name: 'AION Y Plus', priceUsd: 29800 };
  }
  if (combined.includes('deepal') || combined.includes('changan')) {
    return { name: 'Changan Deepal S07', priceUsd: 31600 };
  }
  return { name: 'BYD Dolphin', priceUsd: 26500 };
}

function detectPlanKind(app: TrackedPartnerApplication): PlanKind {
  if (app.type === 'bank') return 'loan';
  const plan = app.planLabel.toLowerCase();
  if (plan.includes('drive to own')) return 'drive_to_own';
  if (plan.includes('buy direct')) return 'buy_direct';
  return 'rent';
}

function buildPlanModel(app: TrackedPartnerApplication): PlanTrackingModel {
  const kind = detectPlanKind(app);
  const vehicle = inferVehicleInfo(app);
  const raw = app.estAmountLabel;

  const monthlyMatch = raw.match(/\$([\d,]+(?:\.\d+)?)\s*\/mo/i);
  const weeklyMatch = raw.match(/\$([\d,]+(?:\.\d+)?)\s*\/wk/i);
  const dailyMatch = raw.match(/\$([\d,]+(?:\.\d+)?)\s*\/day/i);
  const downDollarMatch = app.planLabel.match(/\(\$([\d,]+)\)/);
  const depDollarMatch = raw.match(/Dep\s*\$([\d,]+)/i);
  const termMatch = app.planLabel.match(/(\d+)\s*m/i);

  if (kind === 'loan') {
    const monthly = monthlyMatch ? parseFloat(monthlyMatch[1].replace(/,/g, '')) : 398;
    const daily = Number((monthly / 30).toFixed(2));
    const downPaid = downDollarMatch
      ? parseFloat(downDollarMatch[1].replace(/,/g, ''))
      : Math.round(vehicle.priceUsd * 0.1);
    const totalMonths = termMatch ? parseInt(termMatch[1], 10) : 60;

    // Seed clean 5-day starter history so the beginner immediately sees how daily deduction works
    const dayAmounts = [daily, daily, daily, daily, daily];
    let running = downPaid;
    const history: PlanHistoryEntry[] = [
      {
        id: `${app.id}_down`,
        labelEn: 'Down Payment Settled',
        labelKm: 'បានបង់ប្រាក់កក់ដំបូង',
        dateLabelEn: 'Start · Signed at Bank',
        dateLabelKm: 'ចាប់ផ្តើម · ចុះហត្ថលេខានៅធនាគារ',
        amountUsd: downPaid,
        cumulativePaidUsd: running,
      },
      ...dayAmounts.map((amt, i) => {
        running = Number((running + amt).toFixed(2));
        return {
          id: `${app.id}_d${i + 1}`,
          labelEn: `Day ${i + 1} Auto-Deduct`,
          labelKm: `ថ្ងៃទី ${i + 1} កាត់ស្វ័យប្រវត្តិ`,
          dateLabelEn: i === dayAmounts.length - 1 ? `Today · ${app.createdAt}` : `${dayAmounts.length - 1 - i}d ago`,
          dateLabelKm: i === dayAmounts.length - 1 ? `ថ្ងៃនេះ · ${app.createdAt}` : `${dayAmounts.length - 1 - i} ថ្ងៃមុន`,
          amountUsd: amt,
          cumulativePaidUsd: running,
        };
      }),
    ];

    return {
      id: app.id,
      kind: 'loan',
      partnerName: app.partnerName,
      vehicleName: vehicle.name,
      planBadgeEn: 'Bank Loan',
      planBadgeKm: 'កម្ចីធនាគារ',
      rateSummary: app.planLabel,
      totalGoalUsd: vehicle.priceUsd,
      initialPaidUsd: running,
      dailyDeductUsd: daily,
      unitLabelEn: 'per day',
      unitLabelKm: 'ក្នុងមួយថ្ងៃ',
      totalCycles: totalMonths * 30,
      initialDaysPaid: dayAmounts.length,
      initialHistory: history,
    };
  }

  if (kind === 'drive_to_own') {
    const weekly = weeklyMatch ? parseFloat(weeklyMatch[1].replace(/,/g, '')) : 135;
    const daily = Number((weekly / 7).toFixed(2));
    const deposit = depDollarMatch ? parseFloat(depDollarMatch[1].replace(/,/g, '')) : 250;

    let running = deposit;
    const dayCount = 5;
    const history: PlanHistoryEntry[] = [
      {
        id: `${app.id}_dep`,
        labelEn: 'Starter Deposit Paid',
        labelKm: 'បានបង់ប្រាក់កក់ចាប់ផ្តើម',
        dateLabelEn: 'Start · Signed Paperwork',
        dateLabelKm: 'ចាប់ផ្តើម · ចុះហត្ថលេខាឯកសារ',
        amountUsd: deposit,
        cumulativePaidUsd: running,
      },
      ...Array.from({ length: dayCount }, (_, i) => {
        running = Number((running + daily).toFixed(2));
        return {
          id: `${app.id}_d${i + 1}`,
          labelEn: `Day ${i + 1} Ownership Split`,
          labelKm: `ថ្ងៃទី ${i + 1} បង់រំលស់ក្លាយជាម្ចាស់`,
          dateLabelEn: i === dayCount - 1 ? `Today · ${app.createdAt}` : `${dayCount - 1 - i}d ago`,
          dateLabelKm: i === dayCount - 1 ? `ថ្ងៃនេះ · ${app.createdAt}` : `${dayCount - 1 - i} ថ្ងៃមុន`,
          amountUsd: daily,
          cumulativePaidUsd: running,
        };
      }),
    ];

    return {
      id: app.id,
      kind: 'drive_to_own',
      partnerName: app.partnerName,
      vehicleName: vehicle.name,
      planBadgeEn: 'Drive to Own',
      planBadgeKm: 'បង់រំលស់ក្លាយជាម្ចាស់',
      rateSummary: `$${weekly}/wk · ${app.partnerName}`,
      totalGoalUsd: vehicle.priceUsd,
      initialPaidUsd: running,
      dailyDeductUsd: daily,
      unitLabelEn: 'per day',
      unitLabelKm: 'ក្នុងមួយថ្ងៃ',
      totalCycles: Math.ceil(vehicle.priceUsd / daily),
      initialDaysPaid: dayCount,
      initialHistory: history,
    };
  }

  if (kind === 'rent') {
    // Fresh Pay-as-you-go 15-Day Trial starting cleanly from Day 1 / 15.
    // System auto-cuts daily rent from end-of-day Grab earnings. ZERO debt owed.
    const daily = dailyMatch ? parseFloat(dailyMatch[1].replace(/,/g, '')) : 18;
    const starterEarnings = [43];
    let running = 0;

    const history: PlanHistoryEntry[] = starterEarnings.map((earned, i) => {
      running = Number((running + daily).toFixed(2));
      const netKept = Number((earned - daily).toFixed(2));
      return {
        id: `${app.id}_r${i + 1}`,
        labelEn: `Day ${i + 1} · Paid to ${app.partnerName}`,
        labelKm: `ថ្ងៃទី ${i + 1} · បង់ទៅ ${app.partnerName}`,
        dateLabelEn: `Today · 11:59 PM Auto-Cut · Earned $${earned.toFixed(2)}`,
        dateLabelKm: `ថ្ងៃនេះ · កាត់ស្វ័យប្រវត្តិ 11:59 PM · រកបាន $${earned.toFixed(2)}`,
        amountUsd: daily,
        cumulativePaidUsd: running,
        dailyEarnedUsd: earned,
        netKeptUsd: netKept,
      };
    });

    return {
      id: app.id,
      kind: 'rent',
      partnerName: app.partnerName,
      vehicleName: vehicle.name,
      planBadgeEn: 'EV Rental · 15-Day Trial',
      planBadgeKm: 'ជួលរថយន្ត EV · សាកល្បង ១៥ ថ្ងៃ',
      rateSummary: `$${daily}/day · End-of-day auto-cut`,
      totalGoalUsd: 0, // No debt owed on pay-as-you-go EV rental
      initialPaidUsd: running,
      dailyDeductUsd: daily,
      unitLabelEn: 'per day',
      unitLabelKm: 'ក្នុងមួយថ្ងៃ',
      totalCycles: 15,
      initialDaysPaid: starterEarnings.length,
      initialHistory: history,
    };
  }

  // Buy Direct
  const booking = 500;
  return {
    id: app.id,
    kind: 'buy_direct',
    partnerName: app.partnerName,
    vehicleName: vehicle.name,
    planBadgeEn: 'Buy Direct',
    planBadgeKm: 'ទិញផ្ទាល់សាច់ប្រាក់',
    rateSummary: app.planLabel,
    totalGoalUsd: vehicle.priceUsd,
    initialPaidUsd: booking,
    dailyDeductUsd: 1000,
    unitLabelEn: 'installment',
    unitLabelKm: 'លើក',
    totalCycles: 2,
    initialDaysPaid: 1,
    initialHistory: [
      {
        id: `${app.id}_book`,
        labelEn: 'Showroom Booking Deposit',
        labelKm: 'ប្រាក់កក់ទិញនៅសាខា',
        dateLabelEn: `Today · ${app.createdAt}`,
        dateLabelKm: `ថ្ងៃនេះ · ${app.createdAt}`,
        amountUsd: booking,
        cumulativePaidUsd: booking,
      },
    ],
  };
}

export const ActivityTrackingView: React.FC<ActivityTrackingViewProps> = ({
  profile,
  language,
  availableEarningsUsd,
  partnerApplications,
  rentTrialClosedForever = false,
  onCloseRentTrialForever,
  onResetRentTrialDemo,
  onOpenEvManufacturers,
  onOpenEvBanks,
  onBack,
}) => {
  // Only show tracking once accepted (stepIndex >= 2) and hide any closed rent trial permanently
  const acceptedApps = useMemo(
    () =>
      partnerApplications.filter((a) => {
        if (a.stepIndex < 2) return false;
        if (rentTrialClosedForever && detectPlanKind(a) === 'rent') return false;
        return true;
      }),
    [partnerApplications, rentTrialClosedForever]
  );

  const planModels = useMemo(() => acceptedApps.map(buildPlanModel), [acceptedApps]);

  const [selectedPlanId, setSelectedPlanId] = useState<string>('');
  const [extraPaymentsByPlan, setExtraPaymentsByPlan] = useState<Record<string, PlanHistoryEntry[]>>({});

  const activePlan = useMemo(() => {
    if (planModels.length === 0) return null;
    return planModels.find((p) => p.id === selectedPlanId) ?? planModels[0];
  }, [planModels, selectedPlanId]);

  const isRentPlan = activePlan?.kind === 'rent';

  const activeHistoryChronological = useMemo(() => {
    if (!activePlan) return [];
    const extras = extraPaymentsByPlan[activePlan.id] ?? [];
    return [...activePlan.initialHistory, ...extras];
  }, [activePlan, extraPaymentsByPlan]);

  const activeHistoryNewestFirst = useMemo(
    () => [...activeHistoryChronological].reverse(),
    [activeHistoryChronological]
  );

  const daysPaidCount = activePlan
    ? activePlan.initialDaysPaid + (extraPaymentsByPlan[activePlan.id]?.length ?? 0)
    : 0;

  const totalPaidUsd = useMemo(() => {
    if (!activePlan) return 0;
    const last = activeHistoryChronological[activeHistoryChronological.length - 1];
    if (activePlan.kind === 'rent') {
      return last ? last.cumulativePaidUsd : activePlan.initialPaidUsd;
    }
    return last ? Math.min(activePlan.totalGoalUsd, last.cumulativePaidUsd) : activePlan.initialPaidUsd;
  }, [activePlan, activeHistoryChronological]);

  const totalRentNetKeptUsd = useMemo(() => {
    if (!isRentPlan) return 0;
    return Number(
      activeHistoryChronological
        .reduce((sum, item) => sum + (item.netKeptUsd ?? 0), 0)
        .toFixed(2)
    );
  }, [isRentPlan, activeHistoryChronological]);

  const remainingUsd = activePlan
    ? activePlan.kind === 'rent'
      ? 0
      : Math.max(0, Number((activePlan.totalGoalUsd - totalPaidUsd).toFixed(2)))
    : 0;

  const progressPct = activePlan
    ? activePlan.kind === 'rent'
      ? Math.min(100, Number(((daysPaidCount / Math.max(1, activePlan.totalCycles)) * 100).toFixed(0)))
      : Math.min(100, Number(((totalPaidUsd / Math.max(1, activePlan.totalGoalUsd)) * 100).toFixed(1)))
    : 0;

  const trialDaysLeft = isRentPlan ? Math.max(0, 15 - daysPaidCount) : 0;

  const handleRecordNextPayment = () => {
    if (!activePlan) return;
    if (!isRentPlan && remainingUsd <= 0) return;

    const nextDay = daysPaidCount + 1;
    const nowStr = new Date().toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });

    if (isRentPlan) {
      // If finishing Day 15 (or already at 15), close the 15-day trial forever and wait for next plan
      if (nextDay >= 15) {
        onCloseRentTrialForever?.();
        return;
      }

      // Simulate realistic daily Grab earnings and automatic end-of-day rent cut (zero debt)
      const sampleDailyEarnings = [44, 47, 40, 51, 45, 42, 49, 46];
      const earnedToday = sampleDailyEarnings[(nextDay - 1) % sampleDailyEarnings.length];
      const rentCut = activePlan.dailyDeductUsd;
      const netKept = Number(Math.max(0, earnedToday - rentCut).toFixed(2));
      const nextCumulative = Number((totalPaidUsd + rentCut).toFixed(2));

      const newEntry: PlanHistoryEntry = {
        id: `${activePlan.id}_pay_${Date.now()}`,
        labelEn: `Day ${nextDay} · Paid to ${activePlan.partnerName}`,
        labelKm: `ថ្ងៃទី ${nextDay} · បង់ទៅ ${activePlan.partnerName}`,
        dateLabelEn: `Just now · ${nowStr} · Earned $${earnedToday.toFixed(2)}`,
        dateLabelKm: `ឥឡូវនេះ · ${nowStr} · រកបាន $${earnedToday.toFixed(2)}`,
        amountUsd: rentCut,
        cumulativePaidUsd: nextCumulative,
        dailyEarnedUsd: earnedToday,
        netKeptUsd: netKept,
      };

      setExtraPaymentsByPlan((prev) => ({
        ...prev,
        [activePlan.id]: [...(prev[activePlan.id] ?? []), newEntry],
      }));
      return;
    }

    const payAmt = Number(Math.min(activePlan.dailyDeductUsd, remainingUsd).toFixed(2));
    const nextCumulative = Number((totalPaidUsd + payAmt).toFixed(2));

    const newEntry: PlanHistoryEntry = {
      id: `${activePlan.id}_pay_${Date.now()}`,
      labelEn:
        activePlan.kind === 'loan'
          ? `Day ${nextDay} Loan Deduct`
          : activePlan.kind === 'drive_to_own'
          ? `Day ${nextDay} Ownership Split`
          : `Showroom Settlement #${nextDay}`,
      labelKm:
        activePlan.kind === 'loan'
          ? `ថ្ងៃទី ${nextDay} កាត់ប្រាក់កម្ចី`
          : activePlan.kind === 'drive_to_own'
          ? `ថ្ងៃទី ${nextDay} បង់រំលស់ក្លាយជាម្ចាស់`
          : `ទូទាត់សាខាលើកទី ${nextDay}`,
      dateLabelEn: `Just now · ${nowStr}`,
      dateLabelKm: `ឥឡូវនេះ · ${nowStr}`,
      amountUsd: payAmt,
      cumulativePaidUsd: nextCumulative,
    };

    setExtraPaymentsByPlan((prev) => ({
      ...prev,
      [activePlan.id]: [...(prev[activePlan.id] ?? []), newEntry],
    }));
  };

  // Rent Daily Earnings vs Auto-Cut Bars (last 7 days)
  const rentDailyBars = useMemo(() => {
    if (!isRentPlan) return [];
    const totalLen = activeHistoryChronological.length;
    const slice = activeHistoryChronological.slice(-7);
    const startDayNumber = Math.max(1, totalLen - slice.length + 1);
    const maxEarned = Math.max(55, ...slice.map((item) => item.dailyEarnedUsd ?? 45));

    return slice.map((item, idx) => {
      const earned = item.dailyEarnedUsd ?? 42;
      const cut = item.amountUsd;
      const kept = item.netKeptUsd ?? Math.max(0, earned - cut);
      return {
        id: item.id,
        dayLabel: `D${startDayNumber + idx}`,
        earned,
        cut,
        kept,
        cutHeightPct: Math.max(14, (cut / maxEarned) * 100),
        keptHeightPct: Math.max(16, (kept / maxEarned) * 100),
      };
    });
  }, [isRentPlan, activeHistoryChronological]);

  // Loan / Drive to Own / Buy Direct SVG Cumulative Payment Line Chart
  const chartPoints = useMemo(() => {
    if (isRentPlan) return [];
    const slice = activeHistoryChronological.slice(-7);
    if (slice.length === 0) return [];
    const values = slice.map((item) => item.cumulativePaidUsd);
    const minVal = Math.min(...values);
    const maxVal = Math.max(...values);
    const span = Math.max(1, maxVal - minVal);

    const width = 280;
    const height = 104;
    const padX = 18;
    const padTop = 20;
    const padBottom = 14;
    const usableW = width - padX * 2;
    const usableH = height - padTop - padBottom;

    return slice.map((item, idx) => {
      const x =
        slice.length === 1
          ? width / 2
          : padX + (idx / (slice.length - 1)) * usableW;
      const normalized = span === 0 ? 0.5 : (item.cumulativePaidUsd - minVal) / span;
      const y = height - padBottom - normalized * usableH;
      return {
        id: item.id,
        x,
        y,
        value: item.cumulativePaidUsd,
        stepAmount: item.amountUsd,
        shortLabel:
          idx === 0 && item.id.includes('down')
            ? language === 'km'
              ? 'កក់'
              : 'Down'
            : idx === 0 && item.id.includes('dep')
            ? language === 'km'
              ? 'កក់'
              : 'Dep'
            : `D${idx + 1}`,
      };
    });
  }, [isRentPlan, activeHistoryChronological, language]);

  const svgLinePath = useMemo(() => {
    if (chartPoints.length === 0) return '';
    return chartPoints
      .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`)
      .join(' ');
  }, [chartPoints]);

  const svgAreaPath = useMemo(() => {
    if (chartPoints.length === 0) return '';
    const first = chartPoints[0];
    const last = chartPoints[chartPoints.length - 1];
    return `${svgLinePath} L ${last.x.toFixed(1)} 104 L ${first.x.toFixed(1)} 104 Z`;
  }, [chartPoints, svgLinePath]);

  const getPlanIcon = (kind: PlanKind) => {
    switch (kind) {
      case 'loan':
        return Banknote;
      case 'drive_to_own':
        return Handshake;
      case 'buy_direct':
        return ShoppingBag;
      default:
        return Car;
    }
  };

  return (
    <motion.div
      initial={{ x: '100%' }}
      animate={{ x: 0 }}
      exit={{ x: '100%' }}
      transition={{ type: 'spring', stiffness: 380, damping: 36, mass: 0.9 }}
      className="absolute inset-0 z-40 flex flex-col bg-[#F4F7F5] overflow-hidden"
    >
      {/* Clean Simple Header */}
      <header className="flex h-[56px] shrink-0 items-center justify-between border-b border-[#E6EFE9] bg-white px-3.5">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={onBack}
            aria-label="Back"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[#111C16] active:bg-[#F2F6F4]"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <h1 className="text-[16.5px] font-black tracking-tight text-[#0F1F17] truncate">
            {language === 'km' ? 'តាមដានការបង់ប្រាក់ EV' : 'EV Payment Tracker'}
          </h1>
        </div>
        <img
          src={OFFICIAL_GRAB_LOGO_SRC}
          alt="Grab"
          referrerPolicy="no-referrer"
          className="h-[21px] w-auto shrink-0 object-contain"
        />
      </header>

      {/* ==================== LOCKED / TRIAL-CLOSED WAITING STATE ==================== */}
      {!activePlan ? (
        <div className="flex-1 overflow-y-auto px-4 py-6 no-scrollbar [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <div className="rounded-[24px] bg-white border border-[#E4EDE7] p-6 text-center shadow-[0_6px_20px_rgba(15,31,23,0.05)] space-y-4">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#ECF8F1] text-[#00873C]">
              {rentTrialClosedForever ? (
                <CheckCircle2 className="h-8 w-8" />
              ) : (
                <Lock className="h-8 w-8" />
              )}
            </div>

            {rentTrialClosedForever ? (
              <div className="space-y-1.5">
                <p className="text-[11.5px] font-extrabold uppercase tracking-wider text-[#00873C]">
                  {language === 'km' ? 'ការសាកល្បង ១៥ ថ្ងៃបានបិទជាអចិន្ត្រៃយ៍' : '15-Day Trial Closed Forever'}
                </p>
                <h2 className="text-[18.5px] font-black text-[#0F1F17] [text-wrap:balance]">
                  {language === 'km'
                    ? 'រង់ចាំគម្រោង EV បន្ទាប់របស់អ្នក'
                    : 'Waiting for Your Next EV Plan'}
                </h2>
                <p className="text-[12.5px] text-[#5C7065] leading-relaxed">
                  {language === 'km'
                    ? 'អ្នកបានបញ្ចប់ការសាកល្បងជួល ១៥ ថ្ងៃដោយគ្មានបំណុល ហើយកម្មវិធីសាកល្បងត្រូវបានបិទជាអចិន្ត្រៃយ៍។ សូមស្នើសុំកម្ចីធនាគារ ឬបង់រំលស់ក្លាយជាម្ចាស់ ដើម្បីចាប់ផ្តើមតាមដានរថយន្ត EV ថ្មី។'
                    : 'You finished all 15 trial days with $0 debt, so the 15-day trial is now permanently closed. Apply for a Bank Loan, Drive to Own, or Buy Direct plan to start tracking your next EV.'}
                </p>
              </div>
            ) : (
              <div className="space-y-1.5">
                <h2 className="text-[18px] font-black text-[#0F1F17] [text-wrap:balance]">
                  {language === 'km' ? 'មិនទាន់មានគម្រោង EV ទេ' : 'No Active EV Payment Yet'}
                </h2>
                <p className="text-[12.5px] text-[#5C7065] leading-relaxed">
                  {language === 'km'
                    ? 'នៅពេលសំណើជួល កម្ចីធនាគារ ឬបង់រំលស់ EV របស់អ្នកត្រូវបានអនុម័ត និងចុះហត្ថលេខាឯកសារ អ្នកអាចតាមដានការកាត់ប្រាក់ប្រចាំថ្ងៃនៅទីនេះ។'
                    : 'Once your EV Rent, Bank Loan, or Drive to Own request is accepted and paperwork is signed, your simple daily payment tracker will appear here.'}
                </p>
              </div>
            )}

            <div className="grid grid-cols-1 gap-2.5 pt-1">
              <button
                type="button"
                onClick={rentTrialClosedForever ? onOpenEvBanks : onOpenEvManufacturers}
                className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[#00B14F] px-5 text-[13.5px] font-extrabold text-white shadow-[0_8px_20px_rgba(0,177,79,0.26)] active:scale-[0.98] transition-transform"
              >
                {rentTrialClosedForever ? (
                  <Banknote className="h-4.5 w-4.5" />
                ) : (
                  <Car className="h-4.5 w-4.5" />
                )}
                <span>
                  {rentTrialClosedForever
                    ? language === 'km'
                      ? 'ស្នើសុំកម្ចីធនាគារ EV'
                      : 'Apply for EV Bank Loan'
                    : language === 'km'
                    ? 'ជ្រើសរើសរថយន្ត EV'
                    : 'Choose an EV Vehicle'}
                </span>
              </button>

              <button
                type="button"
                onClick={rentTrialClosedForever ? onOpenEvManufacturers : onOpenEvBanks}
                className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full border border-[#00B14F] bg-[#ECF8F1] px-5 text-[13px] font-extrabold text-[#007032] active:scale-[0.98] transition-transform"
              >
                {rentTrialClosedForever ? (
                  <Handshake className="h-4.5 w-4.5" />
                ) : (
                  <Banknote className="h-4.5 w-4.5" />
                )}
                <span>
                  {rentTrialClosedForever
                    ? language === 'km'
                      ? 'បង់រំលស់ក្លាយជាម្ចាស់ / ទិញផ្ទាល់'
                      : 'Drive to Own / Buy Direct'
                    : language === 'km'
                    ? 'មើលធនាគារដៃគូកម្ចី'
                    : 'View Grab Bank Partners'}
                </span>
              </button>
            </div>
          </div>

          {rentTrialClosedForever && onResetRentTrialDemo && (
            <div className="mt-4 text-center">
              <button
                type="button"
                onClick={onResetRentTrialDemo}
                className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-full border border-dashed border-[#C2D8CA] bg-white/80 px-4 text-[11.5px] font-bold text-[#496354] active:bg-[#ECF8F1] transition-colors"
              >
                <FastForward className="h-3.5 w-3.5 text-[#00873C]" />
                <span>
                  {language === 'km'
                    ? 'Demo៖ បើកការសាកល្បង ១៥ ថ្ងៃឡើងវិញ'
                    : 'Demo: Renew 15-Day Trial Option'}
                </span>
              </button>
            </div>
          )}
        </div>
      ) : (
        /* ==================== SUPER CLEAR BEGINNER-FRIENDLY TRACKER ==================== */
        <div className="flex-1 overflow-y-auto px-4 py-4 pb-8 space-y-4 no-scrollbar [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {/* Plan Switcher (Only shown if driver has 2+ accepted plans like Rent + Loan) */}
          {planModels.length > 1 && (
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar [scrollbar-width:none] [&::-webkit-scrollbar]:hidden pb-0.5">
              {planModels.map((plan) => {
                const active = plan.id === activePlan.id;
                const Icon = getPlanIcon(plan.kind);
                return (
                  <button
                    key={plan.id}
                    type="button"
                    onClick={() => setSelectedPlanId(plan.id)}
                    className={`shrink-0 inline-flex min-h-[40px] items-center gap-2 rounded-xl border px-3.5 text-[12px] font-extrabold transition-colors whitespace-nowrap ${
                      active
                        ? 'border-[#00B14F] bg-[#00B14F] text-white shadow-[0_4px_12px_rgba(0,177,79,0.22)]'
                        : 'border-[#DCE6E0] bg-white text-[#354B3E]'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>
                      {plan.vehicleName} · {language === 'km' ? plan.planBadgeKm : plan.planBadgeEn}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {/* 1. MAIN LOADING / PROGRESS CARD (TAILORED BY RENT vs LOAN / DRIVE TO OWN / BUY) */}
          <section className="rounded-[24px] bg-white border border-[#E4EDE7] p-5 shadow-[0_8px_24px_rgba(15,31,23,0.05)] space-y-4">
            {/* Top Identity Row */}
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[12px] font-extrabold text-[#00873C]">
                  {language === 'km' ? activePlan.planBadgeKm : activePlan.planBadgeEn} ·{' '}
                  {activePlan.partnerName}
                </p>
                <h2 className="mt-0.5 text-[21px] font-black tracking-tight text-[#0F1F17] leading-tight truncate">
                  {activePlan.vehicleName}
                </h2>
              </div>

              <span className="shrink-0 inline-flex items-center gap-1 text-[11.5px] font-extrabold text-[#00873C]">
                <CheckCircle2 className="h-4 w-4 text-[#00B14F]" />
                <span>{language === 'km' ? 'បានអនុម័ត' : 'Active'}</span>
              </span>
            </div>

            {/* Big Clear Numbers: RENT (15-Day Trial · $0 Debt) vs OWNERSHIP (Paid vs Remaining) */}
            {isRentPlan ? (
              <div className="flex items-end justify-between gap-3 pt-1">
                <div>
                  <p className="text-[11.5px] font-semibold text-[#64786D]">
                    {language === 'km' ? 'ការសាកល្បង ១៥ ថ្ងៃ' : '15-Day Trial Progress'}
                  </p>
                  <p className="mt-0.5 text-[28px] font-black tracking-tight text-[#00873C] leading-none tabular-nums">
                    {language === 'km' ? `ថ្ងៃទី ${daysPaidCount}` : `Day ${daysPaidCount}`}
                    <span className="text-[16px] font-bold text-[#64786D]"> / 15</span>
                  </p>
                </div>

                <div className="text-right">
                  <p className="text-[11.5px] font-semibold text-[#64786D]">
                    {language === 'km' ? 'បំណុលដែលជំពាក់' : 'Balance Owed'}
                  </p>
                  <p className="mt-0.5 text-[22px] font-black tracking-tight text-[#0F1F17] leading-none tabular-nums">
                    $0
                  </p>
                  <p className="mt-0.5 text-[10.5px] font-bold text-[#00873C]">
                    {language === 'km' ? 'គ្មានបំណុល · បង់តាមថ្ងៃ' : 'No Debt · Pay-As-You-Go'}
                  </p>
                </div>
              </div>
            ) : (
              <div className="flex items-end justify-between gap-3 pt-1">
                <div>
                  <p className="text-[11.5px] font-semibold text-[#64786D]">
                    {language === 'km' ? 'បានបង់សរុប' : 'Paid Toward Ownership'}
                  </p>
                  <p className="mt-0.5 text-[28px] font-black tracking-tight text-[#00873C] leading-none tabular-nums">
                    ${totalPaidUsd.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}
                  </p>
                </div>

                <div className="text-right">
                  <p className="text-[11.5px] font-semibold text-[#64786D]">
                    {language === 'km' ? 'នៅសល់ត្រូវបង់' : 'Remaining Balance'}
                  </p>
                  <p className="mt-0.5 text-[18px] font-black tracking-tight text-[#0F1F17] leading-none tabular-nums">
                    ${remainingUsd.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}
                  </p>
                </div>
              </div>
            )}

            {/* BIG VISUAL LOADING BAR */}
            <div className="space-y-2">
              <div className="relative h-4 w-full rounded-full bg-[#EAF2ED] overflow-hidden">
                <motion.div
                  initial={false}
                  animate={{ width: `${Math.max(6, progressPct)}%` }}
                  transition={{ type: 'spring', stiffness: 260, damping: 28 }}
                  className="h-full rounded-full bg-gradient-to-r from-[#009443] to-[#00C853]"
                />
              </div>

              <div className="flex items-center justify-between gap-2 text-[12px] font-bold">
                <span className="text-[#00873C] tabular-nums">
                  {isRentPlan
                    ? trialDaysLeft > 0
                      ? language === 'km'
                        ? `សល់ ${trialDaysLeft} ថ្ងៃសាកល្បង · ប្រគល់វិញបានគ្រប់ពេល`
                        : `${trialDaysLeft} trial days left · Return anytime`
                      : language === 'km'
                      ? 'បញ្ចប់ការសាកល្បង ១៥ ថ្ងៃ! អាចបន្ត ឬប្តូរទៅទិញ'
                      : '15-Day Trial Complete! Continue or upgrade'
                    : language === 'km'
                    ? `${progressPct}% នៃតម្លៃរថយន្ត $${activePlan.totalGoalUsd.toLocaleString('en-US')}`
                    : `${progressPct}% of $${activePlan.totalGoalUsd.toLocaleString('en-US')} car paid`}
                </span>
                <span className="shrink-0 text-[#5C7065] tabular-nums">
                  {isRentPlan
                    ? language === 'km'
                      ? `កាត់សរុប $${totalPaidUsd}`
                      : `Cut so far $${totalPaidUsd}`
                    : `${daysPaidCount} ${language === 'km' ? 'ថ្ងៃបានបង់' : 'days paid'}`}
                </span>
              </div>
            </div>

            {/* Clear Money Flow Strip: WHO it is deducted from -> WHO receives the payment */}
            <div className="flex items-center justify-between gap-2 rounded-2xl border border-[#DCEEE3] bg-[#F2FBF5] px-3.5 py-2.5">
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-wide text-[#5C7065]">
                  {language === 'km' ? 'កាត់ចេញពី' : 'Deducted From'}
                </p>
                <p className="text-[12.5px] font-extrabold text-[#0F1F17] truncate">
                  {activePlan.kind === 'buy_direct'
                    ? language === 'km'
                      ? 'សាច់ប្រាក់អ្នកបើកបរ'
                      : 'Driver Cash'
                    : language === 'km'
                    ? 'ចំណូល Grab ប្រចាំថ្ងៃ'
                    : 'Grab Earnings'}
                </p>
              </div>

              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white text-[#00B14F] shadow-2xs">
                <ArrowRight className="h-3.5 w-3.5" />
              </div>

              <div className="min-w-0 text-right">
                <p className="text-[10px] font-bold uppercase tracking-wide text-[#5C7065]">
                  {language === 'km' ? 'បង់ជូនទៅ' : 'Paid To'}
                </p>
                <p className="text-[12.5px] font-extrabold text-[#00873C] truncate">
                  {activePlan.partnerName}
                </p>
              </div>
            </div>

            {/* Clean Essential 2-Column Info Strip */}
            <div className="grid grid-cols-2 divide-x divide-[#EBF1EE] rounded-2xl bg-[#F6FAF7] py-3">
              <div className="px-3.5">
                <p className="text-[11px] font-semibold text-[#5C7065]">
                  {isRentPlan
                    ? language === 'km'
                      ? 'កាត់ស្វ័យប្រវត្តិចុងថ្ងៃ'
                      : 'End-of-Day Auto-Cut'
                    : language === 'km'
                    ? 'កាត់ប្រាក់ប្រចាំថ្ងៃ'
                    : 'Daily Auto-Deduct'}
                </p>
                <p className="mt-0.5 text-[17px] font-black text-[#0F1F17] tabular-nums leading-tight">
                  -${activePlan.dailyDeductUsd.toFixed(2)}
                  <span className="text-[11px] font-semibold text-[#5C7065]">
                    {language === 'km' ? '/ថ្ងៃ' : '/day'}
                  </span>
                </p>
                {isRentPlan && (
                  <p className="mt-0.5 text-[10px] font-semibold text-[#00873C]">
                    {language === 'km'
                      ? `បង់ទៅ ${activePlan.partnerName}`
                      : `Paid to ${activePlan.partnerName}`}
                  </p>
                )}
              </div>
              <div className="px-3.5">
                <p className="text-[11px] font-semibold text-[#5C7065]">
                  {language === 'km' ? 'កាបូបចំណូល Grab' : 'Grab Earnings Wallet'}
                </p>
                <p className="mt-0.5 text-[17px] font-black text-[#00873C] tabular-nums leading-tight">
                  ${availableEarningsUsd.toFixed(2)}
                </p>
                {isRentPlan && (
                  <p className="mt-0.5 text-[10px] font-semibold text-[#5C7065]">
                    {language === 'km' ? 'គ្មានប្រាក់ជំពាក់' : 'Zero debt owed'}
                  </p>
                )}
              </div>
            </div>

            {/* Automatic Nightly Deduction Status — Driver Never Pays Manually */}
            <div className="flex items-start gap-2.5 rounded-2xl border border-[#D4EFE0] bg-[#ECF8F1] px-3.5 py-3">
              <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#00B14F] text-white">
                {!isRentPlan && remainingUsd <= 0 ? (
                  <CheckCircle2 className="h-4 w-4" />
                ) : (
                  <Clock className="h-4 w-4" />
                )}
              </div>
              <div className="min-w-0">
                <p className="text-[12.5px] font-extrabold text-[#007032] leading-snug">
                  {!isRentPlan && remainingUsd <= 0
                    ? language === 'km'
                      ? 'បានបង់ផ្តាច់រួចរាល់!'
                      : 'Fully Paid Off!'
                    : activePlan.kind === 'buy_direct'
                    ? language === 'km'
                      ? `ទូទាត់ផ្ទាល់នៅសាខា ${activePlan.partnerName}`
                      : `Settled directly at ${activePlan.partnerName} showroom`
                    : language === 'km'
                    ? 'កាត់ស្វ័យប្រវត្តិរៀងរាល់យប់ ម៉ោង 11:59'
                    : 'Auto-Deduct Active · Every Night 11:59 PM'}
                </p>
                <p className="mt-0.5 text-[11px] font-medium text-[#355A44] leading-relaxed">
                  {!isRentPlan && remainingUsd <= 0
                    ? language === 'km'
                      ? 'ការបង់ប្រាក់ត្រូវបានបញ្ចប់ទាំងស្រុង។ មិនមានការកាត់ប្រាក់ទៀតទេ។'
                      : 'All payments are complete. Automatic deductions have stopped.'
                    : activePlan.kind === 'buy_direct'
                    ? language === 'km'
                      ? 'មិនមានការកាត់ប្រាក់ប្រចាំថ្ងៃពីចំណូល Grab ទេ។'
                      : 'No automatic daily deductions from your Grab earnings.'
                    : language === 'km'
                    ? `ប្រព័ន្ធ Grab កាត់ -$${activePlan.dailyDeductUsd.toFixed(2)} ពីចំណូលរបស់អ្នកដោយស្វ័យប្រវត្តិ និងផ្ទេរជូន ${activePlan.partnerName}។ អ្នកមិនចាំបាច់បង់ដោយខ្លួនឯងទេ។`
                    : `Grab automatically deducts -$${activePlan.dailyDeductUsd.toFixed(2)} from your daily earnings and sends it to ${activePlan.partnerName}. You don't need to pay manually.`}
                </p>
              </div>
            </div>
          </section>

          {/* 2. GRAPH: RENT (DAILY EARNINGS vs AUTO-CUT) vs OWNERSHIP (CUMULATIVE PAID LINE GRAPH) */}
          <section className="rounded-[24px] bg-white border border-[#E4EDE7] p-4 shadow-[0_4px_16px_rgba(15,31,23,0.04)] space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <TrendingUp className="h-4.5 w-4.5 text-[#00B14F]" />
                <h3 className="text-[14.5px] font-black text-[#0F1F17]">
                  {isRentPlan
                    ? language === 'km'
                      ? 'ចំណូលប្រចាំថ្ងៃ និងការកាត់ថ្លៃជួល'
                      : 'Daily Earnings vs. Auto-Cut'
                    : language === 'km'
                    ? 'ក្រាហ្វិកការបង់ប្រាក់ប្រចាំថ្ងៃ'
                    : 'Payment Progress Graph'}
                </h3>
              </div>
              <span className="text-[11.5px] font-bold text-[#00873C] tabular-nums">
                {isRentPlan
                  ? language === 'km'
                    ? `សល់ចំណូល +$${totalRentNetKeptUsd.toLocaleString('en-US')}`
                    : `Kept +$${totalRentNetKeptUsd.toLocaleString('en-US')}`
                  : language === 'km'
                  ? `សរុប $${totalPaidUsd.toLocaleString('en-US')}`
                  : `Total $${totalPaidUsd.toLocaleString('en-US')}`}
              </span>
            </div>

            {isRentPlan ? (
              /* Clean Stacked Bar Chart: Green = Net Kept Profit, Soft Slate = End-of-Day Rent Auto-Cut */
              <div className="rounded-2xl bg-[#F8FBF9] border border-[#EAF2ED] px-3 pt-3 pb-2.5 space-y-3">
                <div className="flex items-center justify-between text-[10.5px] font-bold text-[#5C7065]">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-sm bg-[#00B14F]" />
                    {language === 'km' ? 'ចំណូលសល់របស់អ្នក' : 'You Keep (Net)'}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-sm bg-[#CBD5D0]" />
                    {language === 'km'
                      ? `កាត់ថ្លៃជួល (-$${activePlan.dailyDeductUsd})`
                      : `Auto-Cut Rent (-$${activePlan.dailyDeductUsd})`}
                  </span>
                </div>

                <div className="grid grid-cols-7 gap-2 items-end h-[126px] pt-4">
                  {rentDailyBars.map((bar, idx) => {
                    const isLatest = idx === rentDailyBars.length - 1;
                    return (
                      <div key={bar.id} className="flex flex-col items-center justify-end h-full gap-1">
                        <span className="text-[9.5px] font-extrabold text-[#007032] tabular-nums leading-none">
                          +${Math.round(bar.kept)}
                        </span>
                        <div className="w-full max-w-[26px] flex-1 flex flex-col justify-end">
                          <div
                            style={{ height: `${bar.keptHeightPct}%` }}
                            className={`w-full rounded-t-md transition-all duration-300 ${
                              isLatest ? 'bg-[#00B14F]' : 'bg-[#4AD183]'
                            }`}
                          />
                          <div
                            style={{ height: `${bar.cutHeightPct}%` }}
                            className="w-full rounded-b-md bg-[#CBD5D0] border-t border-white"
                          />
                        </div>
                        <span
                          className={`text-[10px] font-bold tabular-nums leading-none ${
                            isLatest ? 'text-[#00873C]' : 'text-[#6C7F74]'
                          }`}
                        >
                          {bar.dayLabel}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              /* Clean Responsive SVG Line Graph for Loan / Drive to Own / Buy Direct */
              <div className="rounded-2xl bg-[#F8FBF9] border border-[#EAF2ED] px-2.5 pt-3 pb-2">
                <svg
                  viewBox="0 0 280 124"
                  className="w-full h-[132px] overflow-visible"
                  role="img"
                  aria-label="Daily payment progress line chart"
                >
                  <defs>
                    <linearGradient id="evTrackAreaGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#00B14F" stopOpacity="0.24" />
                      <stop offset="100%" stopColor="#00B14F" stopOpacity="0.01" />
                    </linearGradient>
                  </defs>

                  <line x1="14" y1="24" x2="266" y2="24" stroke="#E4EEE8" strokeDasharray="3 3" />
                  <line x1="14" y1="64" x2="266" y2="64" stroke="#E4EEE8" strokeDasharray="3 3" />
                  <line x1="14" y1="104" x2="266" y2="104" stroke="#DCE8E1" />

                  {svgAreaPath && <path d={svgAreaPath} fill="url(#evTrackAreaGrad)" />}

                  {svgLinePath && (
                    <path
                      d={svgLinePath}
                      fill="none"
                      stroke="#00B14F"
                      strokeWidth="2.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  )}

                  {chartPoints.map((pt, idx) => {
                    const isLast = idx === chartPoints.length - 1;
                    const showVal = isLast || idx === 0;
                    return (
                      <g key={pt.id}>
                        <circle
                          cx={pt.x}
                          cy={pt.y}
                          r={isLast ? 5 : 3.5}
                          fill={isLast ? '#00B14F' : '#FFFFFF'}
                          stroke="#00B14F"
                          strokeWidth="2.2"
                        />
                        {showVal && (
                          <text
                            x={pt.x}
                            y={pt.y - 10}
                            textAnchor={idx === 0 ? 'start' : 'end'}
                            className="fill-[#007032] text-[10px] font-extrabold"
                          >
                            ${Math.round(pt.value).toLocaleString('en-US')}
                          </text>
                        )}
                        <text
                          x={pt.x}
                          y="119"
                          textAnchor="middle"
                          className={`text-[9.5px] font-bold ${
                            isLast ? 'fill-[#00873C]' : 'fill-[#6C7F74]'
                          }`}
                        >
                          {pt.shortLabel}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>
            )}
          </section>

          {/* 3. LINE-BY-LINE DEDUCTION HISTORY */}
          <section className="rounded-[24px] bg-white border border-[#E4EDE7] p-4 shadow-[0_4px_16px_rgba(15,31,23,0.04)] space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Calendar className="h-4.5 w-4.5 text-[#00B14F]" />
                <h3 className="text-[14.5px] font-black text-[#0F1F17]">
                  {isRentPlan
                    ? language === 'km'
                      ? 'ប្រវត្តិការកាត់ប្រាក់ចុងថ្ងៃ'
                      : 'End-of-Day Auto-Cut History'
                    : language === 'km'
                    ? 'ប្រវត្តិការកាត់ប្រាក់'
                    : 'Deduction History'}
                </h3>
              </div>
              <span className="text-[11.5px] font-semibold text-[#5C7065] tabular-nums">
                {activeHistoryNewestFirst.length} {language === 'km' ? 'ថ្ងៃ' : 'days'}
              </span>
            </div>

            <div className="relative pl-5 space-y-3.5">
              {/* Vertical connecting line */}
              <div className="pointer-events-none absolute left-[7px] top-2.5 bottom-2.5 w-[1.5px] bg-[#E2ECE6]" />

              {activeHistoryNewestFirst.map((row, idx) => {
                const leftAfter = Math.max(
                  0,
                  Number((activePlan.totalGoalUsd - row.cumulativePaidUsd).toFixed(2))
                );
                const isLatest = idx === 0;

                return (
                  <div key={row.id} className="relative flex items-center justify-between gap-3">
                    <span
                      className={`absolute -left-5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 rounded-full border-2 border-white ${
                        isLatest ? 'bg-[#00B14F]' : 'bg-[#94D8AE]'
                      }`}
                    />

                    <div className="min-w-0">
                      <p className="text-[13.5px] font-extrabold text-[#0F1F17] leading-tight truncate">
                        {language === 'km' ? row.labelKm : row.labelEn}
                      </p>
                      <p className="mt-0.5 text-[11px] font-semibold text-[#00873C] truncate">
                        {activePlan.kind === 'buy_direct'
                          ? language === 'km'
                            ? `សាច់ប្រាក់ → បង់ទៅ ${activePlan.partnerName}`
                            : `Driver Cash → Paid to ${activePlan.partnerName}`
                          : language === 'km'
                          ? `ចំណូល Grab → បង់ទៅ ${activePlan.partnerName}`
                          : `Grab Earnings → Paid to ${activePlan.partnerName}`}
                      </p>
                      <p className="mt-0.5 text-[10.5px] font-medium text-[#5C7065] truncate">
                        {language === 'km' ? row.dateLabelKm : row.dateLabelEn}
                      </p>
                    </div>

                    <div className="text-right shrink-0 tabular-nums">
                      <p className="text-[14px] font-black text-[#0F1F17] leading-tight">
                        -${row.amountUsd.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </p>
                      {isRentPlan ? (
                        <p className="mt-0.5 text-[10.5px] font-bold text-[#00873C]">
                          {language === 'km' ? 'សល់ចំណូល' : 'Kept'} +$
                          {(row.netKeptUsd ?? 0).toLocaleString('en-US', {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          })}
                        </p>
                      ) : (
                        <p className="mt-0.5 text-[10.5px] font-semibold text-[#00873C]">
                          {language === 'km' ? 'នៅសល់' : 'Left'} $
                          {leftAfter.toLocaleString('en-US', {
                            minimumFractionDigits: 0,
                            maximumFractionDigits: 0,
                          })}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            <p className="border-t border-[#EFF4F1] pt-2.5 text-[11px] font-medium text-[#667A6F] text-center tabular-nums">
              {isRentPlan
                ? language === 'km'
                  ? `គ្មានបំណុលជំពាក់ · កាត់ -$${activePlan.dailyDeductUsd}/ថ្ងៃ ពីចំណូលប្រចាំថ្ងៃដោយស្វ័យប្រវត្តិ`
                  : `Zero debt · Auto-cut -$${activePlan.dailyDeductUsd}/day from daily Grab earnings`
                : language === 'km'
                ? `អត្រាប្តូរប្រាក់៖ 1 USD ≈ ${formatRiel(profile.khrExchangeRate)} · កាត់ស្វ័យប្រវត្តិដោយ Grab`
                : `1 USD ≈ ${formatRiel(profile.khrExchangeRate)} · Transparent auto-settlement by Grab`}
            </p>
          </section>

          {/* Subtle Demo-Only Time-Skip Control (clearly marked for testing nightly auto-deduct) */}
          {(isRentPlan || remainingUsd > 0) && activePlan.kind !== 'buy_direct' && (
            <div className="pt-1 text-center">
              <button
                type="button"
                onClick={handleRecordNextPayment}
                className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-full border border-dashed border-[#C2D8CA] bg-white/80 px-4 text-[11.5px] font-bold text-[#496354] active:bg-[#ECF8F1] transition-colors"
              >
                <FastForward className="h-3.5 w-3.5 text-[#00873C]" />
                <span>
                  {isRentPlan && daysPaidCount + 1 >= 15
                    ? language === 'km'
                      ? 'Demo៖ ឆ្លងទៅយប់ថ្ងៃទី 15 (បិទការសាកល្បង)'
                      : 'Demo: Simulate Night 15 Auto-Cut (Closes Trial)'
                    : language === 'km'
                    ? `Demo៖ ឆ្លងទៅម៉ោង 11:59 យប់ថ្ងៃទី ${daysPaidCount + 1}`
                    : `Demo: Fast-forward to Night ${daysPaidCount + 1} (11:59 PM Auto-Cut)`}
                </span>
              </button>
            </div>
          )}
        </div>
      )}
    </motion.div>
  );
};
