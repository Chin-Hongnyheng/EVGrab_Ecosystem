import React, { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  Cell,
  LabelList,
  ResponsiveContainer,
  Tooltip,
  XAxis,
} from 'recharts';
import {
  ArrowLeft,
  CheckCircle2,
  ChevronRight,
  Coins,
  Gift,
  History,
  MapPin,
  Plus,
  Receipt,
  Sparkles,
  Trash2,
  X,
  Zap,
} from 'lucide-react';
import { COPY } from '../i18n';
import {
  formatKhr,
  formatUsd,
  type DriverProfile,
  type ExpenseCategory,
  type ExpenseRecord,
  type Language,
  type TripRecord,
} from '../types';
import type {
  TrackedChargingRecord,
  TrackedPartnerApplication,
  TrackedWalletEvent,
} from './ActivityTrackingView';
import { ExpensesView } from './ExpensesView';

interface EarningsViewProps {
  profile: DriverProfile;
  trips: TripRecord[];
  expenses: ExpenseRecord[];
  language: Language;
  initialSubTab?: 'overview' | 'expenses';
  walletCreditUsd?: number;
  withdrawnTotalUsd?: number;
  partnerApplications?: TrackedPartnerApplication[];
  chargingRecords?: TrackedChargingRecord[];
  walletEvents?: TrackedWalletEvent[];
  onTopUpWallet?: (amountUsd: number) => void;
  onWithdrawWallet?: (amountUsd: number) => void;
  onGoToMap: () => void;
  onInspectTripOnMap: (trip: TripRecord) => void;
  onDeleteTrip: (tripId: string) => Promise<void>;
  onAddManualExpense: (input: {
    category: ExpenseCategory;
    description: string;
    amountUsd: number;
    taxDeductible: boolean;
    expenseDate: string;
  }) => Promise<void>;
  onDeleteExpense: (expenseId: string) => Promise<void>;
  onLoadSampleShift: () => Promise<void>;
  loadingSample: boolean;
}

interface GrabCoinReward {
  id: string;
  costCoins: number;
  titleEn: string;
  titleKm: string;
  descEn: string;
  descKm: string;
  walletBonusUsd?: number;
}

const GRAB_COIN_REWARDS: GrabCoinReward[] = [
  {
    id: 'reward_car_wash',
    costCoins: 250,
    titleEn: 'Free Express Car Wash',
    titleKm: 'លាងរថយន្តឥតគិតថ្លៃ ១ ដង',
    descEn: 'Redeem at any Grab Partner EV Hub in Phnom Penh',
    descKm: 'ប្តូរប្រើនៅមជ្ឈមណ្ឌលដៃគូ Grab EV ភ្នំពេញ',
  },
  {
    id: 'reward_ev_charge',
    costCoins: 300,
    titleEn: '$3 EV Fast-Charge Voucher',
    titleKm: 'ប័ណ្ណសាកភ្លើង EV ឥតគិតថ្លៃ $3',
    descEn: 'Valid at every partner EV charging station',
    descKm: 'ប្រើបានគ្រប់ស្ថានីយ៍សាកភ្លើងដៃគូទាំងអស់',
  },
  {
    id: 'reward_zero_comm',
    costCoins: 500,
    titleEn: '0% Commission Pass (24h)',
    titleKm: 'ប័ណ្ណ 0% កម្រៃជើងសារ (២៤ ម៉ោង)',
    descEn: 'Keep 100% of every trip fare for a full day',
    descKm: 'ទទួលចំណូល ១០០% ពេញ ១ ថ្ងៃដោយមិនកាត់កម្រៃជើងសារ',
  },
  {
    id: 'reward_cash_5',
    costCoins: 800,
    titleEn: '$5.00 Wallet Cash Bonus',
    titleKm: 'ប្រាក់រង្វាន់ $5.00 ចូលកាបូបផ្ទាល់',
    descEn: 'Credited instantly into your Grab Earnings balance',
    descKm: 'បញ្ចូលផ្ទាល់ភ្លាមៗទៅក្នុងសមតុល្យប្រាក់ចំណូល Grab',
    walletBonusUsd: 5,
  },
];

function getLast7IsoDays(): Array<{ iso: string; labelEn: string; labelKm: string; isToday: boolean }> {
  const daysEn = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const daysKm = ['អាទិត្យ', 'ច័ន្ទ', 'អង្គារ', 'ពុធ', 'ព្រហ', 'សុក្រ', 'សៅរ៍'];
  const list: Array<{ iso: string; labelEn: string; labelKm: string; isToday: boolean }> = [];
  for (let offset = 6; offset >= 0; offset -= 1) {
    const d = new Date();
    d.setDate(d.getDate() - offset);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    const dow = d.getDay();
    list.push({
      iso: `${y}-${m}-${day}`,
      labelEn: offset === 0 ? 'Today' : daysEn[dow],
      labelKm: offset === 0 ? 'ថ្ងៃនេះ' : daysKm[dow],
      isToday: offset === 0,
    });
  }
  return list;
}

const TOP_UP_PRESETS_USD = [5, 10, 20, 50] as const;

export const EarningsView: React.FC<EarningsViewProps> = ({
  profile,
  trips,
  expenses,
  language,
  initialSubTab = 'overview',
  walletCreditUsd = 0,
  withdrawnTotalUsd = 0,
  partnerApplications = [],
  chargingRecords = [],
  walletEvents = [],
  onTopUpWallet,
  onWithdrawWallet,
  onInspectTripOnMap,
  onDeleteTrip,
  onAddManualExpense,
  onDeleteExpense,
  onLoadSampleShift,
  loadingSample,
}) => {
  const t = COPY[language];
  const [subTab, setSubTab] = useState<'overview' | 'expenses'>(initialSubTab);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [showCashOut, setShowCashOut] = useState(false);
  const [showTopUp, setShowTopUp] = useState(false);
  const [showCoinsSheet, setShowCoinsSheet] = useState(false);
  const [topUpAmountUsd, setTopUpAmountUsd] = useState<number>(10);
  const [selectedBank, setSelectedBank] = useState<'ABA Bank' | 'Wing Bank' | 'ACLEDA Bank'>('ABA Bank');
  const [cashOutSuccess, setCashOutSuccess] = useState<string | null>(null);
  const [spentCoins, setSpentCoins] = useState<number>(() => {
    try {
      const saved = Number(localStorage.getItem('grab_driver_coins_spent_v1') ?? '0');
      return Number.isFinite(saved) && saved >= 0 ? saved : 0;
    } catch {
      return 0;
    }
  });
  const [redeemedIds, setRedeemedIds] = useState<string[]>([]);

  React.useEffect(() => {
    setSubTab(initialSubTab);
  }, [initialSubTab]);

  const completedTrips = useMemo(
    () => trips.filter((tr) => tr.status === 'completed'),
    [trips]
  );

  // Live GrabCoins balance earned from completed trips + EV charging + starter EV tier bonus
  const grabCoinsSummary = useMemo(() => {
    const tripCoins = completedTrips.length * 50;
    const chargingCoins = chargingRecords.length * 40;
    const streakBonus = completedTrips.length >= 5 ? 200 : 0;
    const baseStarterCoins = 650;
    const earnedTotal = baseStarterCoins + tripCoins + chargingCoins + streakBonus;
    const balance = Math.max(0, earnedTotal - spentCoins);
    const nextGoal = 1500;
    const progressPct = Math.min(100, Math.round((balance / nextGoal) * 100));
    const coinsToGoal = Math.max(0, nextGoal - balance);
    return {
      balance,
      earnedTotal,
      tripCoins,
      chargingCoins,
      nextGoal,
      progressPct,
      coinsToGoal,
    };
  }, [completedTrips.length, chargingRecords.length, spentCoins]);

  const weeklySummary = useMemo(() => {
    const gross = completedTrips.reduce((sum, tr) => sum + tr.grossFare + tr.tipAmount, 0);
    const autoCosts = completedTrips.reduce(
      (sum, tr) => sum + tr.commissionAmount + tr.fuelCost + tr.maintenanceCost,
      0
    );
    const manualCosts = expenses
      .filter((ex) => !ex.isAutomated)
      .reduce((sum, ex) => sum + ex.amountUsd, 0);
    const totalExpenses = autoCosts + manualCosts;
    const netTakeHome = gross - totalExpenses;
    const totalMinutes = completedTrips.reduce((sum, tr) => sum + tr.durationMin, 0);
    const drivingHours = totalMinutes / 60;
    const bonusEarned = completedTrips.length >= 5 ? 15.0 : completedTrips.length >= 2 ? 3.0 : 0;
    const cashWallet = Math.max(
      0,
      Number((walletCreditUsd + netTakeHome + bonusEarned - withdrawnTotalUsd).toFixed(2))
    );

    return {
      count: completedTrips.length,
      gross,
      totalExpenses,
      netTakeHome,
      drivingHours,
      bonusEarned,
      cashWallet,
    };
  }, [completedTrips, expenses, walletCreditUsd, withdrawnTotalUsd]);

  const sevenDayData = useMemo(() => {
    const slots = getLast7IsoDays();
    const totalsByDate: Record<string, number> = {};
    for (const tr of completedTrips) {
      totalsByDate[tr.tripDate] = Number(
        ((totalsByDate[tr.tripDate] ?? 0) + tr.grossFare + tr.tipAmount).toFixed(2)
      );
    }
    return slots.map((slot) => ({
      date: slot.iso,
      label: language === 'km' ? slot.labelKm : slot.labelEn,
      amount: totalsByDate[slot.iso] ?? 0,
      isToday: slot.isToday,
    }));
  }, [completedTrips, language]);

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    try {
      await onDeleteTrip(id);
    } finally {
      setDeletingId(null);
    }
  };

  const handleConfirmCashOut = () => {
    if (weeklySummary.cashWallet <= 0) return;
    const payoutAmount = weeklySummary.cashWallet;
    onWithdrawWallet?.(payoutAmount);
    setShowCashOut(false);
    setCashOutSuccess(
      language === 'km'
        ? `បានផ្ទេរ ${formatUsd(payoutAmount)} (${formatKhr(payoutAmount, profile.khrExchangeRate)}) ទៅ ${selectedBank}`
        : `Transferred ${formatUsd(payoutAmount)} (${formatKhr(payoutAmount, profile.khrExchangeRate)}) to ${selectedBank}`
    );
    window.setTimeout(() => setCashOutSuccess(null), 4000);
  };

  const handleConfirmTopUp = () => {
    if (topUpAmountUsd <= 0) return;
    onTopUpWallet?.(topUpAmountUsd);
    setShowTopUp(false);
    setCashOutSuccess(
      language === 'km'
        ? `បានបញ្ចូលប្រាក់ ${formatUsd(topUpAmountUsd)} (${formatKhr(topUpAmountUsd, profile.khrExchangeRate)}) ជោគជ័យ`
        : `Added ${formatUsd(topUpAmountUsd)} (${formatKhr(topUpAmountUsd, profile.khrExchangeRate)}) to balance`
    );
    window.setTimeout(() => setCashOutSuccess(null), 4000);
  };

  const handleRedeemReward = (reward: GrabCoinReward) => {
    if (grabCoinsSummary.balance < reward.costCoins) return;
    const nextSpent = spentCoins + reward.costCoins;
    setSpentCoins(nextSpent);
    try {
      localStorage.setItem('grab_driver_coins_spent_v1', String(nextSpent));
    } catch {
      // Ignore storage quota errors
    }
    setRedeemedIds((prev) => [reward.id, ...prev]);
    if (reward.walletBonusUsd) {
      onTopUpWallet?.(reward.walletBonusUsd);
    }
    setShowCoinsSheet(false);
    setCashOutSuccess(
      language === 'km'
        ? `បានប្តូរ ${reward.costCoins} GrabCoins → ${reward.titleKm}`
        : `Redeemed ${reward.costCoins} GrabCoins → ${reward.titleEn}`
    );
    window.setTimeout(() => setCashOutSuccess(null), 4000);
  };

  if (subTab === 'expenses') {
    return (
      <div className="flex flex-col h-full bg-[#F4F7F5] overflow-hidden">
        <div className="flex items-center justify-between px-3.5 h-[54px] bg-white border-b border-[#E6EFE9] shrink-0">
          <button
            type="button"
            onClick={() => setSubTab('overview')}
            className="inline-flex items-center gap-2.5 text-[16px] font-black tracking-tight text-[#0F1F17]"
          >
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-full active:bg-[#F2F6F4]">
              <ArrowLeft className="h-5 w-5" />
            </span>
            <span>{language === 'km' ? 'ប្រវត្តិចំណូល-ចំណាយ' : 'Transaction History'}</span>
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-3.5 pt-3.5 pb-6 no-scrollbar [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <ExpensesView
            profile={profile}
            trips={trips}
            expenses={expenses}
            language={language}
            partnerApplications={partnerApplications}
            chargingRecords={chargingRecords}
            walletEvents={walletEvents}
            onAddManualExpense={onAddManualExpense}
            onDeleteExpense={onDeleteExpense}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-white overflow-hidden">
      {/* Clean Mobile Header */}
      <div className="flex items-center justify-between px-4 h-[52px] shrink-0">
        <h1 className="text-[20px] font-black tracking-tight text-[#0F1F17]">{t.navEarnings}</h1>
        <button
          type="button"
          onClick={() => setSubTab('expenses')}
          title={language === 'km' ? 'ប្រវត្តិចំណូល-ចំណាយ' : 'Transaction History'}
          className="inline-flex h-10 w-10 items-center justify-center rounded-full text-[#111C16] active:bg-[#F1F5F2] transition-colors"
        >
          <History className="h-5 w-5" />
        </button>
      </div>

      {/* Scrollable Body (Hidden Scrollbar for Native Mobile Feel) */}
      <div className="flex-1 overflow-y-auto px-4 pb-6 space-y-4 no-scrollbar [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {cashOutSuccess && (
          <div className="flex items-center gap-2 rounded-2xl bg-[#ECF8F1] border border-[#C6EBD4] px-3.5 py-2.5 text-[12px] font-bold text-[#007032]">
            <CheckCircle2 className="h-4 w-4 text-[#00B14F] shrink-0" />
            <span>{cashOutSuccess}</span>
          </div>
        )}

        {/* Signature Grab Green Hero Wallet Card */}
        <div className="rounded-[24px] bg-gradient-to-b from-[#00C056] to-[#009443] p-5 text-white text-center shadow-[0_10px_26px_rgba(0,153,68,0.22)] space-y-3.5">
          <div className="space-y-1">
            <p className="text-[12.5px] font-semibold text-white/95">
              {language === 'km' ? 'សមតុល្យប្រាក់ចំណូលបច្ចុប្បន្ន' : 'Available Earnings Balance'}
            </p>
            <p className="text-[36px] leading-none font-black tracking-tight tabular-nums">
              {formatUsd(weeklySummary.cashWallet)}
            </p>
            <p className="text-[15px] font-extrabold text-white/95 tabular-nums">
              {Math.round(weeklySummary.cashWallet * profile.khrExchangeRate).toLocaleString('en-US')} KHR
            </p>
          </div>

          {/* Dual Currency Breakdown */}
          <div className="grid grid-cols-2 gap-2 rounded-2xl bg-white/15 p-2 text-left">
            <div className="rounded-xl bg-white/12 px-3 py-2">
              <p className="text-[10.5px] font-semibold text-white/85">
                {language === 'km' ? 'សមតុល្យដុល្លារ (USD)' : 'Balance (USD)'}
              </p>
              <p className="mt-0.5 text-[15px] font-black text-white tabular-nums">
                {formatUsd(weeklySummary.cashWallet)}
              </p>
            </div>
            <div className="rounded-xl bg-white/12 px-3 py-2">
              <p className="text-[10.5px] font-semibold text-white/85">
                {language === 'km' ? 'សមតុល្យប្រាក់រៀល (KHR)' : 'Balance (Riel)'}
              </p>
              <p className="mt-0.5 text-[15px] font-black text-white tabular-nums">
                {Math.round(weeklySummary.cashWallet * profile.khrExchangeRate).toLocaleString('en-US')} ៛
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => setShowTopUp(true)}
              className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-white/20 border border-white/35 px-3 py-2.5 text-[13px] font-extrabold text-white active:scale-[0.98] transition-transform whitespace-nowrap"
            >
              <Plus className="h-4 w-4 stroke-[2.8]" />
              <span>{language === 'km' ? 'បញ្ចូលប្រាក់' : 'Add Money'}</span>
            </button>
            <button
              type="button"
              onClick={() => setShowCashOut(true)}
              className="min-h-[44px] rounded-xl bg-white px-3 py-2.5 text-[13px] font-extrabold text-[#00873C] shadow-xs active:scale-[0.98] transition-transform whitespace-nowrap"
            >
              {language === 'km' ? 'ដកប្រាក់' : 'Cash Out'}
            </button>
          </div>
        </div>

        {/* GRABCOINS REWARDS & POINTS CARD */}
        <section
          role="button"
          tabIndex={0}
          onClick={() => setShowCoinsSheet(true)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              setShowCoinsSheet(true);
            }
          }}
          className="cursor-pointer rounded-[22px] border border-[#F2DF9B] bg-gradient-to-br from-[#FFFDF5] via-[#FFF9E6] to-[#F3FBF6] p-4 shadow-[0_6px_18px_rgba(180,130,10,0.08)] space-y-3 active:scale-[0.99] transition-transform"
        >
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              {/* Signature GrabCoin Medallion */}
              <div className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#FACC15] via-[#F59E0B] to-[#D97706] text-white shadow-[0_6px_14px_rgba(217,119,6,0.28)]">
                <Coins className="h-6 w-6 stroke-[2.3]" />
                <span className="absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-[#00B14F] text-[9px] font-black text-white border-2 border-white">
                  G
                </span>
              </div>

              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <p className="text-[11.5px] font-extrabold text-[#9A6700] uppercase tracking-wide">
                    GrabCoins
                  </p>
                  <span className="text-[10.5px] font-bold text-[#00873C]">
                    · {language === 'km' ? 'កម្រិតមាស EV' : 'EV Gold'}
                  </span>
                </div>
                <p className="mt-0.5 text-[22px] font-black tracking-tight text-[#0F1F17] leading-none tabular-nums">
                  {grabCoinsSummary.balance.toLocaleString('en-US')}{' '}
                  <span className="text-[12.5px] font-bold text-[#9A6700]">
                    {language === 'km' ? 'កាក់' : 'Coins'}
                  </span>
                </p>
              </div>
            </div>

            <span className="inline-flex min-h-[36px] shrink-0 items-center gap-1 rounded-xl bg-[#00B14F] px-3 text-[12px] font-extrabold text-white shadow-[0_4px_10px_rgba(0,177,79,0.22)]">
              <Gift className="h-3.5 w-3.5" />
              <span>{language === 'km' ? 'ប្តូររង្វាន់' : 'Redeem'}</span>
              <ChevronRight className="h-3.5 w-3.5" />
            </span>
          </div>

          {/* GrabCoins Progress to Next Milestone */}
          <div className="space-y-1.5">
            <div className="h-2 w-full rounded-full bg-[#F3E7BC] overflow-hidden">
              <div
                style={{ width: `${Math.max(8, grabCoinsSummary.progressPct)}%` }}
                className="h-full rounded-full bg-gradient-to-r from-[#F59E0B] via-[#EAB308] to-[#00B14F] transition-all duration-300"
              />
            </div>
            <div className="flex items-center justify-between text-[11px] font-bold">
              <span className="text-[#855800]">
                {language === 'km'
                  ? '+50 កាក់/ជើងដឹក · +40 កាក់/សាកភ្លើង EV'
                  : '+50 Coins / trip · +40 / EV charge'}
              </span>
              <span className="text-[#00873C] tabular-nums">
                {grabCoinsSummary.coinsToGoal > 0
                  ? language === 'km'
                    ? `សល់ ${grabCoinsSummary.coinsToGoal} កាក់ → VIP`
                    : `${grabCoinsSummary.coinsToGoal} to VIP`
                  : language === 'km'
                  ? 'កម្រិត VIP ពេញលេញ!'
                  : 'VIP Unlocked!'}
              </span>
            </div>
          </div>
        </section>

        {/* 7-Day Minimal Bar Chart */}
        <div className="pt-0.5">
          <div className="h-[150px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={sevenDayData} margin={{ top: 20, right: 2, left: 2, bottom: 0 }}>
                <XAxis
                  dataKey="label"
                  axisLine={{ stroke: '#E5EBE7' }}
                  tickLine={false}
                  tick={{ fontSize: 11, fill: '#5C7065', fontWeight: 600 }}
                />
                <Tooltip
                  cursor={{ fill: '#F4F8F5' }}
                  formatter={(val: unknown) => [formatUsd(Number(val ?? 0)), t.navEarnings]}
                  contentStyle={{ borderRadius: '10px', border: '1px solid #DCE5DF', fontSize: '11px' }}
                />
                <Bar dataKey="amount" radius={[6, 6, 0, 0]} maxBarSize={26}>
                  {sevenDayData.map((entry) => (
                    <Cell key={entry.date} fill={entry.isToday ? '#00B14F' : '#E5EAE7'} />
                  ))}
                  <LabelList
                    dataKey="amount"
                    position="top"
                    formatter={(val: unknown) => {
                      const num = Number(val ?? 0);
                      return num > 0 ? `$${num.toFixed(2)}` : '';
                    }}
                    style={{
                      fontSize: 10,
                      fontWeight: 700,
                      fill: '#111C16',
                    }}
                  />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* 3-Column Metrics Row */}
          <div className="grid grid-cols-3 border-y border-[#EDF2EE] py-3 mt-1 text-center">
            <div>
              <p className="text-[11px] font-medium text-[#5C7065]">{t.tripsCountLabel}</p>
              <p className="mt-0.5 text-[16px] font-black text-[#0F1F17] tabular-nums">
                {weeklySummary.count}
              </p>
            </div>
            <div className="border-x border-[#EDF2EE]">
              <p className="text-[11px] font-medium text-[#5C7065]">{t.drivingHoursLabel}</p>
              <p className="mt-0.5 text-[16px] font-black text-[#0F1F17] tabular-nums">
                {weeklySummary.drivingHours.toFixed(1)}h
              </p>
            </div>
            <div>
              <p className="text-[11px] font-medium text-[#5C7065]">{t.incentivesLabel}</p>
              <p className="mt-0.5 text-[16px] font-black text-[#0F1F17] tabular-nums">
                {formatUsd(weeklySummary.bonusEarned)}
              </p>
            </div>
          </div>
        </div>

        {/* Recent Trip History + Link to Unified Transaction History */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <h2 className="text-[15.5px] font-black text-[#0F1F17]">{t.recentTrips}</h2>
            <button
              type="button"
              onClick={() => setSubTab('expenses')}
              className="inline-flex items-center gap-1 text-[12px] font-extrabold text-[#00873C]"
            >
              <Receipt className="h-3.5 w-3.5" />
              <span>{language === 'km' ? 'ប្រវត្តិចំណូល-ចំណាយ' : 'Full History'}</span>
            </button>
          </div>

          {completedTrips.length === 0 ? (
            <div className="rounded-2xl border border-[#EDF2EE] bg-[#FAFBF9] p-4 text-center space-y-2.5">
              <p className="text-xs text-[#5C7065]">{t.emptyTripsTitle}</p>
              <button
                type="button"
                disabled={loadingSample}
                onClick={() => void onLoadSampleShift()}
                className="min-h-[38px] rounded-xl bg-[#00B14F] px-4 py-2 text-xs font-bold text-white"
              >
                {loadingSample ? '...' : t.loadSampleShift}
              </button>
            </div>
          ) : (
            <div className="divide-y divide-[#F0F4F1]">
              {completedTrips.slice(0, 6).map((trip) => {
                const hasCoords =
                  (trip.pickupLat !== 0 || trip.pickupLng !== 0) &&
                  (trip.dropoffLat !== 0 || trip.dropoffLng !== 0);
                return (
                  <div key={trip.id} className="flex items-center justify-between py-2.5 gap-2">
                    <div className="min-w-0">
                      <p className="text-[13.5px] font-extrabold text-[#0F1F17] truncate">
                        {trip.serviceType} · {trip.tripDate.slice(5)}
                      </p>
                      <p className="text-[11px] font-medium text-[#6B7E73] truncate">
                        {trip.pickupLabel} → {trip.dropoffLabel}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <div className="text-right tabular-nums">
                        <p className="text-[14px] font-black text-[#00873C] leading-tight">
                          +{formatUsd(trip.grossFare + trip.tipAmount)}
                        </p>
                        <p className="text-[10px] font-bold text-[#9A6700]">+50 Coins</p>
                      </div>
                      {hasCoords && (
                        <button
                          type="button"
                          onClick={() => onInspectTripOnMap(trip)}
                          className="h-7 w-7 inline-flex items-center justify-center rounded-lg text-[#00873C]"
                        >
                          <MapPin className="h-3.5 w-3.5" />
                        </button>
                      )}
                      <button
                        type="button"
                        disabled={deletingId === trip.id}
                        onClick={() => void handleDelete(trip.id)}
                        className="h-7 w-7 inline-flex items-center justify-center rounded-lg text-[#86978D] hover:text-[#DC2626]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Daily Goal Bonus Footer Row */}
          <div className="flex items-center justify-between pt-2.5 border-t border-[#EDF2EE]">
            <span className="text-[13.5px] font-extrabold text-[#0F1F17]">{t.dailyGoalBonus}:</span>
            <span className="rounded-lg bg-[#00B14F] px-3 py-1 text-[12px] font-extrabold text-white tabular-nums">
              +{formatUsd(weeklySummary.bonusEarned > 0 ? 3.0 : 0)}
            </span>
          </div>
        </div>
      </div>

      {/* GRABCOINS REWARDS & EARN POINTS SHEET */}
      {showCoinsSheet && (
        <div
          className="absolute inset-0 z-40 bg-black/45 flex items-end"
          onClick={() => setShowCoinsSheet(false)}
        >
          <div
            className="w-full max-h-[85%] overflow-y-auto no-scrollbar [scrollbar-width:none] [&::-webkit-scrollbar]:hidden rounded-t-[28px] bg-white p-5 pb-7 space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-[#FACC15] to-[#D97706] text-white shadow-xs">
                  <Coins className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="text-[16px] font-black text-[#0F1F17]">
                    {language === 'km' ? 'រង្វាន់ GrabCoins អ្នកបើកបរ' : 'GrabCoins Driver Rewards'}
                  </h3>
                  <p className="text-[11.5px] font-bold text-[#9A6700] tabular-nums">
                    {grabCoinsSummary.balance.toLocaleString('en-US')}{' '}
                    {language === 'km' ? 'កាក់អាចប្រើបាន' : 'Coins available'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowCoinsSheet(false)}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F1F5F2] text-[#111C16]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* How to Earn GrabCoins Strip */}
            <div className="grid grid-cols-3 gap-2 rounded-2xl bg-[#FFFDF4] border border-[#F2DF9B] p-3 text-center">
              <div>
                <p className="text-[13px] font-black text-[#B45309] tabular-nums">+50</p>
                <p className="mt-0.5 text-[10px] font-bold text-[#5C7065]">
                  {language === 'km' ? 'រៀងរាល់ជើងដឹក' : 'Per Trip'}
                </p>
              </div>
              <div className="border-x border-[#F2DF9B]">
                <p className="text-[13px] font-black text-[#00873C] tabular-nums">+40</p>
                <p className="mt-0.5 text-[10px] font-bold text-[#5C7065]">
                  {language === 'km' ? 'សាកភ្លើង EV' : 'EV Charge'}
                </p>
              </div>
              <div>
                <p className="text-[13px] font-black text-[#B45309] tabular-nums">+200</p>
                <p className="mt-0.5 text-[10px] font-bold text-[#5C7065]">
                  {language === 'km' ? '៥ ជើងជាប់គ្នា' : '5-Trip Streak'}
                </p>
              </div>
            </div>

            {/* Redeemable Driver Rewards List */}
            <div className="space-y-2.5">
              <p className="flex items-center gap-1.5 text-[12.5px] font-extrabold text-[#0F1F17]">
                <Sparkles className="h-4 w-4 text-[#F59E0B]" />
                <span>{language === 'km' ? 'ប្តូរយកអត្ថប្រយោជន៍ពិសេស' : 'Redeem for Driver Perks'}</span>
              </p>

              {GRAB_COIN_REWARDS.map((reward) => {
                const canAfford = grabCoinsSummary.balance >= reward.costCoins;
                const isRedeemed = redeemedIds.includes(reward.id);
                return (
                  <div
                    key={reward.id}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-[#E6EFE9] bg-[#FAFDFB] p-3.5"
                  >
                    <div className="min-w-0">
                      <p className="text-[13.5px] font-extrabold text-[#0F1F17] leading-tight">
                        {language === 'km' ? reward.titleKm : reward.titleEn}
                      </p>
                      <p className="mt-0.5 text-[11px] font-medium text-[#5C7065] leading-snug">
                        {language === 'km' ? reward.descKm : reward.descEn}
                      </p>
                      <p className="mt-1 inline-flex items-center gap-1 text-[11.5px] font-black text-[#B45309] tabular-nums">
                        <Zap className="h-3.5 w-3.5 text-[#F59E0B]" />
                        <span>
                          {reward.costCoins.toLocaleString('en-US')}{' '}
                          {language === 'km' ? 'កាក់ Grab' : 'GrabCoins'}
                        </span>
                      </p>
                    </div>

                    <button
                      type="button"
                      disabled={!canAfford}
                      onClick={() => handleRedeemReward(reward)}
                      className={`shrink-0 min-h-[40px] rounded-xl px-3.5 text-[12px] font-extrabold transition-all whitespace-nowrap ${
                        canAfford
                          ? 'bg-[#00B14F] text-white shadow-[0_4px_12px_rgba(0,177,79,0.22)] active:scale-[0.97]'
                          : 'bg-[#E9EFEA] text-[#83968B] cursor-not-allowed'
                      }`}
                    >
                      {isRedeemed
                        ? language === 'km'
                          ? 'ប្តូរម្តងទៀត'
                          : 'Redeem Again'
                        : language === 'km'
                        ? 'ប្តូរឥឡូវ'
                        : 'Redeem'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Mobile Bottom Sheet for Bank Cash Out */}
      {showCashOut && (
        <div
          className="absolute inset-0 z-40 bg-black/40 flex items-end"
          onClick={() => setShowCashOut(false)}
        >
          <div
            className="w-full rounded-t-3xl bg-white p-5 space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-[#111C16]">{t.cashOutBank}</h3>
              <button
                type="button"
                onClick={() => setShowCashOut(false)}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F1F5F2]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="rounded-2xl bg-[#F5FAF7] p-3.5 text-center space-y-0.5">
              <p className="text-xs text-[#5C7065]">{t.cashWalletLabel}</p>
              <p className="text-2xl font-black text-[#00873C] tabular-nums">
                {formatUsd(weeklySummary.cashWallet)}
              </p>
              <p className="text-sm font-bold text-[#4A5D52] tabular-nums">
                {Math.round(weeklySummary.cashWallet * profile.khrExchangeRate).toLocaleString('en-US')} KHR
              </p>
            </div>

            <div className="space-y-2">
              {(['ABA Bank', 'Wing Bank', 'ACLEDA Bank'] as const).map((bank) => (
                <button
                  key={bank}
                  type="button"
                  onClick={() => setSelectedBank(bank)}
                  className={`flex w-full min-h-[44px] items-center justify-between rounded-xl border px-3.5 py-2.5 text-sm font-bold ${
                    selectedBank === bank
                      ? 'border-[#00B14F] bg-[#ECF8F1] text-[#007B37]'
                      : 'border-[#DCE5DF] text-[#111C16]'
                  }`}
                >
                  <span>{bank}</span>
                  <span className="text-xs text-[#5C7065] tabular-nums">••• 4829</span>
                </button>
              ))}
            </div>

            <button
              type="button"
              disabled={weeklySummary.cashWallet <= 0}
              onClick={handleConfirmCashOut}
              className="w-full min-h-[46px] rounded-xl bg-[#00B14F] text-sm font-bold text-white disabled:bg-[#C6D4CB]"
            >
              {t.cashOutBank}
            </button>
          </div>
        </div>
      )}

      {/* Mobile Bottom Sheet for Add Money / Top Up Wallet */}
      {showTopUp && (
        <div
          className="absolute inset-0 z-40 bg-black/40 flex items-end"
          onClick={() => setShowTopUp(false)}
        >
          <div
            className="w-full rounded-t-3xl bg-white p-5 space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-[#111C16]">
                {language === 'km' ? 'បញ្ចូលប្រាក់ចូលកាបូប' : 'Add Money to Balance'}
              </h3>
              <button
                type="button"
                onClick={() => setShowTopUp(false)}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F1F5F2]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {TOP_UP_PRESETS_USD.map((amt) => {
                const selected = topUpAmountUsd === amt;
                const khrVal = Math.round(amt * profile.khrExchangeRate);
                return (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => setTopUpAmountUsd(amt)}
                    className={`rounded-2xl border p-3 text-left transition-colors ${
                      selected
                        ? 'border-[#00B14F] bg-[#ECF8F1]'
                        : 'border-[#DCE5DF] bg-white'
                    }`}
                  >
                    <p
                      className={`text-[16px] font-black tabular-nums ${
                        selected ? 'text-[#00873C]' : 'text-[#111C16]'
                      }`}
                    >
                      +{formatUsd(amt)}
                    </p>
                    <p className="mt-0.5 text-[12px] font-semibold text-[#5C7065] tabular-nums">
                      +{khrVal.toLocaleString('en-US')} KHR
                    </p>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={handleConfirmTopUp}
              className="w-full min-h-[48px] rounded-xl bg-[#00B14F] text-sm font-extrabold text-white shadow-sm"
            >
              {language === 'km'
                ? `បញ្ចូល ${formatUsd(topUpAmountUsd)} (${Math.round(topUpAmountUsd * profile.khrExchangeRate).toLocaleString('en-US')} KHR)`
                : `Add ${formatUsd(topUpAmountUsd)} (${Math.round(topUpAmountUsd * profile.khrExchangeRate).toLocaleString('en-US')} KHR)`}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
