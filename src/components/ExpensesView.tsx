import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Banknote,
  Camera,
  Car,
  CheckCircle2,
  Download,
  FileText,
  Receipt,
  Trash2,
  Upload,
  Wallet,
  X,
  Zap,
} from 'lucide-react';
import { COPY } from '../i18n';
import {
  formatKhr,
  formatUsd,
  getTodayIsoDate,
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

interface ExpensesViewProps {
  profile: DriverProfile;
  trips: TripRecord[];
  expenses: ExpenseRecord[];
  language: Language;
  partnerApplications?: TrackedPartnerApplication[];
  chargingRecords?: TrackedChargingRecord[];
  walletEvents?: TrackedWalletEvent[];
  onAddManualExpense: (input: {
    category: ExpenseCategory;
    description: string;
    amountUsd: number;
    taxDeductible: boolean;
    expenseDate: string;
  }) => Promise<void>;
  onDeleteExpense: (expenseId: string) => Promise<void>;
}

type HistoryFilter = 'all' | 'earned' | 'deducted' | 'paid';

interface UploadedReceiptRecord {
  id: string;
  fileName: string;
  fileSizeLabel: string;
  mimeType: string;
  dataUrl: string;
  uploadedDate: string;
  uploadedTime: string;
}

interface UnifiedHistoryItem {
  id: string;
  kind: 'earned' | 'deducted' | 'paid';
  tagEn: string;
  tagKm: string;
  titleEn: string;
  titleKm: string;
  subtitleEn: string;
  subtitleKm: string;
  dateLabel: string;
  sortKey: string;
  amountUsd: number | null; // null for direct uploaded receipts with no manual form
  iconType: 'trip' | 'topup' | 'ev_auto' | 'commission' | 'charging' | 'withdraw' | 'receipt';
  deletableExpenseId?: string;
  deletableReceiptId?: string;
  receiptAttachment?: UploadedReceiptRecord;
}

const DIRECT_RECEIPTS_STORAGE_KEY = 'grab_driver_direct_receipts_v1';

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function inferDailyEvCut(app: TrackedPartnerApplication): number {
  const dailyMatch = app.estAmountLabel.match(/\$([\d,]+(?:\.\d+)?)\s*\/day/i);
  if (dailyMatch) return parseFloat(dailyMatch[1].replace(/,/g, ''));
  const weeklyMatch = app.estAmountLabel.match(/\$([\d,]+(?:\.\d+)?)\s*\/wk/i);
  if (weeklyMatch) return Number((parseFloat(weeklyMatch[1].replace(/,/g, '')) / 7).toFixed(2));
  const monthlyMatch = app.estAmountLabel.match(/\$([\d,]+(?:\.\d+)?)\s*\/mo/i);
  if (monthlyMatch) return Number((parseFloat(monthlyMatch[1].replace(/,/g, '')) / 30).toFixed(2));
  return 18;
}

export const ExpensesView: React.FC<ExpensesViewProps> = ({
  profile,
  trips,
  expenses,
  language,
  partnerApplications = [],
  chargingRecords = [],
  walletEvents = [],
  onDeleteExpense,
}) => {
  const t = COPY[language];

  const [filter, setFilter] = useState<HistoryFilter>('all');
  const [showUploadSheet, setShowUploadSheet] = useState(false);
  const [draftReceipt, setDraftReceipt] = useState<Omit<
    UploadedReceiptRecord,
    'id' | 'uploadedDate' | 'uploadedTime'
  > | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadToast, setUploadToast] = useState<string | null>(null);
  const [viewingReceipt, setViewingReceipt] = useState<UploadedReceiptRecord | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [uploadedReceipts, setUploadedReceipts] = useState<UploadedReceiptRecord[]>(() => {
    try {
      const raw = localStorage.getItem(DIRECT_RECEIPTS_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as UploadedReceiptRecord[]) : [];
    } catch {
      return [];
    }
  });

  // Build unified transaction history telling the complete story: Earned, Deducted, Spent, Paid & Receipts
  const unifiedHistory = useMemo<UnifiedHistoryItem[]>(() => {
    const items: UnifiedHistoryItem[] = [];
    const todayIso = getTodayIsoDate();

    // 0. Directly Uploaded Receipts (zero form filling required)
    for (const rec of uploadedReceipts) {
      const cleanName = rec.fileName.replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' ').trim();
      items.push({
        id: `uploaded_${rec.id}`,
        kind: 'paid',
        tagEn: 'Receipt',
        tagKm: 'វិក្កយបត្រ',
        titleEn: cleanName.length > 2 ? cleanName : 'Uploaded Receipt',
        titleKm: cleanName.length > 2 ? cleanName : 'វិក្កយបត្របានបង្ហោះ',
        subtitleEn: `${rec.fileSizeLabel} · Uploaded ${rec.uploadedTime}`,
        subtitleKm: `${rec.fileSizeLabel} · បានបង្ហោះម៉ោង ${rec.uploadedTime}`,
        dateLabel: rec.uploadedDate,
        sortKey: `${rec.uploadedDate}_9_${rec.id}`,
        amountUsd: null,
        iconType: 'receipt',
        deletableReceiptId: rec.id,
        receiptAttachment: rec,
      });
    }

    // 1. Completed Trips (EARNED)
    for (const tr of trips) {
      if (tr.status !== 'completed') continue;
      const earned = Number((tr.grossFare + tr.tipAmount).toFixed(2));
      items.push({
        id: `trip_${tr.id}`,
        kind: 'earned',
        tagEn: 'Earned',
        tagKm: 'ចំណូល',
        titleEn: `${tr.serviceType} Trip Fare`,
        titleKm: `ចំណូលដឹកភ្ញៀវ ${tr.serviceType}`,
        subtitleEn: `${tr.pickupLabel} → ${tr.dropoffLabel}`,
        subtitleKm: `${tr.pickupLabel} → ${tr.dropoffLabel}`,
        dateLabel: tr.tripDate,
        sortKey: `${tr.tripDate}_2_trip`,
        amountUsd: earned,
        iconType: 'trip',
      });
    }

    // 2. Wallet Top-Ups (EARNED) & Withdrawals (PAID)
    for (const ev of walletEvents) {
      if (ev.kind === 'topup') {
        items.push({
          id: `wallet_${ev.id}`,
          kind: 'earned',
          tagEn: 'Top-Up',
          tagKm: 'បញ្ចូលប្រាក់',
          titleEn: 'Grab Wallet Top-Up',
          titleKm: 'បញ្ចូលប្រាក់ចូលកាបូប Grab',
          subtitleEn: `Added to Grab Wallet · ${ev.createdAt}`,
          subtitleKm: `បានបញ្ចូលក្នុងកាបូប · ${ev.createdAt}`,
          dateLabel: todayIso,
          sortKey: `${todayIso}_5_topup`,
          amountUsd: ev.amountUsd,
          iconType: 'topup',
        });
      } else {
        items.push({
          id: `wallet_${ev.id}`,
          kind: 'paid',
          tagEn: 'Cash Out',
          tagKm: 'ដកប្រាក់',
          titleEn: 'Cash Out',
          titleKm: 'ដកប្រាក់ទៅគណនីធនាគារ',
          subtitleEn: `Transferred from Grab Wallet · ${ev.createdAt}`,
          subtitleKm: `ផ្ទេរចេញពីកាបូប Grab · ${ev.createdAt}`,
          dateLabel: todayIso,
          sortKey: `${todayIso}_4_withdraw`,
          amountUsd: -ev.amountUsd,
          iconType: 'withdraw',
        });
      }
    }

    // 3. Active EV Auto-Deductions (DEDUCTED -> Paid to Partner)
    for (const app of partnerApplications) {
      if (app.stepIndex < 2) continue;
      const dailyCut = inferDailyEvCut(app);
      const isBank = app.type === 'bank';
      items.push({
        id: `ev_auto_${app.id}`,
        kind: 'deducted',
        tagEn: 'Auto-Deduct',
        tagKm: 'កាត់ស្វ័យប្រវត្តិ',
        titleEn: isBank
          ? `EV Loan Cut → ${app.partnerName}`
          : `EV Program Cut → ${app.partnerName}`,
        titleKm: isBank
          ? `កាត់ប្រាក់កម្ចី EV → ${app.partnerName}`
          : `កាត់ថ្លៃកម្មវិធី EV → ${app.partnerName}`,
        subtitleEn: `Grab Earnings → Paid to ${app.partnerName} · ${app.title}`,
        subtitleKm: `ចំណូល Grab → បង់ទៅ ${app.partnerName} · ${app.title}`,
        dateLabel: todayIso,
        sortKey: `${todayIso}_6_ev`,
        amountUsd: -dailyCut,
        iconType: 'ev_auto',
      });
    }

    // 4. EV Charging Station Payments (PAID)
    for (const chg of chargingRecords) {
      items.push({
        id: `chg_${chg.id}`,
        kind: 'paid',
        tagEn: 'Paid',
        tagKm: 'បានបង់',
        titleEn: `EV Charging · ${chg.stationName}`,
        titleKm: `សាកភ្លើង EV · ${chg.stationName}`,
        subtitleEn: `${chg.kwhDelivered.toFixed(1)} kWh · ${chg.discountPercent}% Grab EV discount`,
        subtitleKm: `${chg.kwhDelivered.toFixed(1)} kWh · បញ្ចុះតម្លៃ Grab ${chg.discountPercent}%`,
        dateLabel: todayIso,
        sortKey: `${todayIso}_3_chg`,
        amountUsd: -chg.costUsd,
        iconType: 'charging',
      });
    }

    // 5. Automated Trip Deductions (DEDUCTED) & Existing Manual Expenses (SPENT)
    for (const exp of expenses) {
      const catLabel = t.categories[exp.category] || exp.category;
      if (exp.isAutomated) {
        items.push({
          id: `exp_${exp.id}`,
          kind: 'deducted',
          tagEn: 'Deducted',
          tagKm: 'កាត់ប្រាក់',
          titleEn: exp.description,
          titleKm: `${catLabel} · ${exp.description}`,
          subtitleEn: `Auto-deducted from trip · ${catLabel}`,
          subtitleKm: `កាត់ស្វ័យប្រវត្តិពីជើងដឹក · ${catLabel}`,
          dateLabel: exp.expenseDate,
          sortKey: `${exp.expenseDate}_1_auto`,
          amountUsd: -exp.amountUsd,
          iconType: 'commission',
        });
      } else {
        items.push({
          id: `exp_${exp.id}`,
          kind: 'paid',
          tagEn: 'Spent',
          tagKm: 'ចំណាយ',
          titleEn: exp.description,
          titleKm: exp.description,
          subtitleEn: `${catLabel} · Logged expense`,
          subtitleKm: `${catLabel} · ចំណាយបានកត់ត្រា`,
          dateLabel: exp.expenseDate,
          sortKey: `${exp.expenseDate}_1_manual`,
          amountUsd: -exp.amountUsd,
          iconType: 'receipt',
          deletableExpenseId: exp.id,
        });
      }
    }

    return items.sort((a, b) => b.sortKey.localeCompare(a.sortKey));
  }, [uploadedReceipts, trips, walletEvents, partnerApplications, chargingRecords, expenses, t.categories]);

  const filteredItems = useMemo(() => {
    if (filter === 'all') return unifiedHistory;
    return unifiedHistory.filter((item) => item.kind === filter);
  }, [unifiedHistory, filter]);

  const summary = useMemo(() => {
    let earnedTotal = 0;
    let deductedTotal = 0;
    let paidTotal = 0;

    for (const item of unifiedHistory) {
      if (item.amountUsd === null) continue;
      if (item.kind === 'earned') {
        earnedTotal += item.amountUsd;
      } else if (item.kind === 'deducted') {
        deductedTotal += Math.abs(item.amountUsd);
      } else {
        paidTotal += Math.abs(item.amountUsd);
      }
    }

    const totalOut = deductedTotal + paidTotal;
    const netKept = earnedTotal - totalOut;
    const keptPct = earnedTotal > 0 ? Math.max(0, Math.min(100, (netKept / earnedTotal) * 100)) : 0;

    return {
      earnedTotal,
      deductedTotal,
      paidTotal,
      totalOut,
      netKept,
      keptPct,
    };
  }, [unifiedHistory]);

  const handleReceiptFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError(null);

    if (file.size > 6 * 1024 * 1024) {
      setUploadError(
        language === 'km'
          ? 'ទំហំឯកសារធំពេក (អតិបរមា 6MB)'
          : 'File is too large (max 6 MB).'
      );
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      if (!result) return;
      setDraftReceipt({
        fileName: file.name,
        fileSizeLabel: formatBytes(file.size),
        mimeType: file.type || 'image/jpeg',
        dataUrl: result,
      });
    };
    reader.readAsDataURL(file);
  };

  const handleConfirmUploadReceipt = () => {
    if (!draftReceipt) return;
    const now = new Date();
    const timeLabel = now.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });
    const newRecord: UploadedReceiptRecord = {
      id: `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      ...draftReceipt,
      uploadedDate: getTodayIsoDate(),
      uploadedTime: timeLabel,
    };

    setUploadedReceipts((prev) => {
      const next = [newRecord, ...prev];
      try {
        localStorage.setItem(DIRECT_RECEIPTS_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Keep in memory if localStorage quota is full
      }
      return next;
    });

    setDraftReceipt(null);
    setUploadError(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
    setShowUploadSheet(false);
    setUploadToast(
      language === 'km'
        ? `បានបង្ហោះវិក្កយបត្រ "${newRecord.fileName}" ជោគជ័យ`
        : `Uploaded receipt "${newRecord.fileName}"`
    );
    window.setTimeout(() => setUploadToast(null), 3500);
  };

  const handleDeleteUploadedReceipt = (receiptId: string) => {
    setUploadedReceipts((prev) => {
      const next = prev.filter((r) => r.id !== receiptId);
      try {
        localStorage.setItem(DIRECT_RECEIPTS_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  const handleExportCsv = () => {
    const header = ['Date', 'Type', 'Title', 'Details', 'Amount_USD', 'Amount_KHR'];
    const rows = filteredItems.map((item) => [
      item.dateLabel,
      item.tagEn,
      `"${item.titleEn.replace(/"/g, '""')}"`,
      `"${item.subtitleEn.replace(/"/g, '""')}"`,
      item.amountUsd !== null ? item.amountUsd.toFixed(2) : '',
      item.amountUsd !== null ? Math.round(item.amountUsd * profile.khrExchangeRate) : '',
    ]);

    const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `grab-driver-history-${getTodayIsoDate()}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const renderItemIcon = (item: UnifiedHistoryItem) => {
    switch (item.iconType) {
      case 'trip':
        return {
          bg: 'bg-[#ECF8F1] text-[#00873C]',
          icon: <ArrowDownLeft className="h-4.5 w-4.5" />,
        };
      case 'topup':
        return {
          bg: 'bg-[#ECF8F1] text-[#00873C]',
          icon: <Wallet className="h-4.5 w-4.5" />,
        };
      case 'ev_auto':
        return {
          bg: 'bg-[#FFF7ED] text-[#C2410C]',
          icon: <Car className="h-4.5 w-4.5" />,
        };
      case 'charging':
        return {
          bg: 'bg-[#EFF6FF] text-[#1D4ED8]',
          icon: <Zap className="h-4.5 w-4.5" />,
        };
      case 'withdraw':
        return {
          bg: 'bg-[#F0FDF4] text-[#0F766E]',
          icon: <Banknote className="h-4.5 w-4.5" />,
        };
      case 'receipt':
        return {
          bg: 'bg-[#FEF3C7] text-[#B45309]',
          icon: <Receipt className="h-4.5 w-4.5" />,
        };
      default:
        return {
          bg: 'bg-[#F3F6F4] text-[#4B5E53]',
          icon: <ArrowUpRight className="h-4.5 w-4.5" />,
        };
    }
  };

  return (
    <div className="space-y-4 pb-6">
      {uploadToast && (
        <div className="flex items-center gap-2 rounded-2xl bg-[#ECF8F1] border border-[#C6EBD4] px-3.5 py-2.5 text-[12px] font-bold text-[#007032]">
          <CheckCircle2 className="h-4 w-4 text-[#00B14F] shrink-0" />
          <span className="truncate">{uploadToast}</span>
        </div>
      )}

      {/* 1. MOBILE-FIRST CASHFLOW SUMMARY CARD (ZERO OVERFLOW) */}
      <section className="rounded-[22px] bg-white border border-[#E4EDE7] p-4 shadow-[0_6px_20px_rgba(15,31,23,0.04)] space-y-3.5">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-[11.5px] font-semibold text-[#5C7065]">
              {language === 'km' ? 'សមតុល្យសុទ្ធ (ចំណូលដកចំណាយ)' : 'Net Cashflow Summary'}
            </p>
            <p className="mt-0.5 text-[26px] font-black tracking-tight text-[#00873C] leading-none tabular-nums">
              {formatUsd(Math.max(0, summary.netKept))}
            </p>
            <p className="mt-1 text-[11px] font-semibold text-[#64786D] tabular-nums">
              {formatKhr(Math.max(0, summary.netKept), profile.khrExchangeRate)}
            </p>
          </div>
          <span className="shrink-0 text-[11px] font-extrabold text-[#00873C] bg-[#ECF8F1] rounded-lg px-2.5 py-1 tabular-nums">
            {summary.keptPct.toFixed(0)}% {language === 'km' ? 'សល់សុទ្ធ' : 'kept'}
          </span>
        </div>

        {/* Clean visual split bar: Earned Kept vs Deducted/Spent */}
        <div className="h-2.5 w-full rounded-full bg-[#EEF3F0] overflow-hidden">
          <div
            style={{ width: `${Math.max(6, summary.keptPct)}%` }}
            className="h-full rounded-full bg-gradient-to-r from-[#009443] to-[#00C853] transition-all duration-300"
          />
        </div>

        {/* 3 Clean Equal Metrics (Earn · Deduct · Paid/Spent) */}
        <div className="grid grid-cols-3 divide-x divide-[#EDF2EE] rounded-2xl bg-[#F7FAF8] py-2.5 text-center">
          <div className="px-1.5">
            <p className="text-[10.5px] font-semibold text-[#5C7065]">
              {language === 'km' ? 'ចំណូលសរុប' : 'Earned'}
            </p>
            <p className="mt-0.5 text-[14.5px] font-black text-[#00873C] tabular-nums">
              +{formatUsd(summary.earnedTotal)}
            </p>
          </div>
          <div className="px-1.5">
            <p className="text-[10.5px] font-semibold text-[#5C7065]">
              {language === 'km' ? 'កាត់ប្រាក់' : 'Deducted'}
            </p>
            <p className="mt-0.5 text-[14.5px] font-black text-[#0F1F17] tabular-nums">
              -{formatUsd(summary.deductedTotal)}
            </p>
          </div>
          <div className="px-1.5">
            <p className="text-[10.5px] font-semibold text-[#5C7065]">
              {language === 'km' ? 'បានបង់/ចំណាយ' : 'Paid/Spent'}
            </p>
            <p className="mt-0.5 text-[14.5px] font-black text-[#B45309] tabular-nums">
              -{formatUsd(summary.paidTotal)}
            </p>
          </div>
        </div>

        {/* Clean 2-Button Action Row (Upload Receipt Primary + White Export) */}
        <div className="grid grid-cols-2 gap-2.5 pt-0.5">
          <button
            type="button"
            onClick={() => {
              setUploadError(null);
              setShowUploadSheet(true);
            }}
            className="min-h-[42px] inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#00B14F] px-3 text-[12.5px] font-extrabold text-white shadow-[0_6px_14px_rgba(0,177,79,0.22)] active:scale-[0.98] transition-transform whitespace-nowrap"
          >
            <Upload className="h-4 w-4 stroke-[2.5]" />
            <span>{language === 'km' ? 'បង្ហោះវិក្កយបត្រ' : 'Upload Receipt'}</span>
          </button>

          <button
            type="button"
            onClick={handleExportCsv}
            disabled={filteredItems.length === 0}
            className="min-h-[42px] inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#DCE5DF] bg-white px-3 text-[12.5px] font-extrabold text-[#111C16] active:bg-[#F5F8F6] disabled:opacity-50 transition-colors whitespace-nowrap"
          >
            <Download className="h-4 w-4 text-[#00873C]" />
            <span>{language === 'km' ? 'ទាញយក CSV' : 'Export CSV'}</span>
          </button>
        </div>
      </section>

      {/* 2. FILTER TABS: ALL / EARNED / DEDUCTED / PAID & SPENT */}
      <div className="grid grid-cols-4 gap-1.5 rounded-2xl bg-[#E9F1EC] p-1">
        {(
          [
            { id: 'all', en: 'All', km: 'ទាំងអស់' },
            { id: 'earned', en: 'Earned', km: 'ចំណូល' },
            { id: 'deducted', en: 'Deducted', km: 'កាត់ប្រាក់' },
            { id: 'paid', en: 'Paid/Spent', km: 'ចំណាយ' },
          ] as const
        ).map((tab) => {
          const active = filter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`min-h-[38px] rounded-xl px-1.5 text-[11.5px] font-extrabold transition-all whitespace-nowrap ${
                active
                  ? 'bg-[#00B14F] text-white shadow-2xs'
                  : 'text-[#496154]'
              }`}
            >
              {language === 'km' ? tab.km : tab.en}
            </button>
          );
        })}
      </div>

      {/* 3. LINE-BY-LINE TRANSACTION HISTORY (EARN · DEDUCT · SPENT · PAID · RECEIPTS) */}
      <section className="rounded-[22px] bg-white border border-[#E4EDE7] overflow-hidden shadow-[0_4px_16px_rgba(15,31,23,0.04)]">
        <div className="flex items-center justify-between border-b border-[#EEF3F0] px-4 py-3">
          <h3 className="text-[14.5px] font-black text-[#0F1F17]">
            {language === 'km' ? 'ប្រវត្តិប្រតិបត្តិការលម្អិត' : 'Money Activity History'}
          </h3>
          <span className="text-[11.5px] font-semibold text-[#5C7065] tabular-nums">
            {filteredItems.length} {language === 'km' ? 'ប្រតិបត្តិការ' : 'records'}
          </span>
        </div>

        {filteredItems.length === 0 ? (
          <div className="px-5 py-10 text-center space-y-2">
            <Receipt className="mx-auto h-8 w-8 text-[#B6C5BC]" />
            <p className="text-[13.5px] font-extrabold text-[#111C16]">
              {language === 'km' ? 'មិនមានប្រតិបត្តិការនៅឡើយទេ' : 'No transactions in this view'}
            </p>
            <p className="text-[12px] text-[#5C7065]">
              {language === 'km'
                ? 'ចំណូលដឹកភ្ញៀវ ការកាត់ប្រាក់ EV និងវិក្កយបត្រដែលអ្នកបង្ហោះនឹងបង្ហាញនៅទីនេះ។'
                : 'Your trip earnings, EV auto-deductions, charging payments, and uploaded receipts will show here.'}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[#F0F4F1]">
            {filteredItems.map((item) => {
              const iconCfg = renderItemIcon(item);
              const isPositive = (item.amountUsd ?? 0) >= 0;
              return (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-3 px-4 py-3.5"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {item.receiptAttachment && item.receiptAttachment.mimeType.startsWith('image/') ? (
                      <button
                        type="button"
                        onClick={() => setViewingReceipt(item.receiptAttachment!)}
                        className="relative h-11 w-11 shrink-0 overflow-hidden rounded-2xl border border-[#CBEAD7] bg-[#F4FBF7] shadow-2xs active:scale-95 transition-transform"
                        title={language === 'km' ? 'មើលវិក្កយបត្រ' : 'View Receipt'}
                      >
                        <img
                          src={item.receiptAttachment.dataUrl}
                          alt={item.receiptAttachment.fileName}
                          className="h-full w-full object-cover"
                        />
                      </button>
                    ) : (
                      <span
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ${iconCfg.bg}`}
                      >
                        {iconCfg.icon}
                      </span>
                    )}

                    <div className="min-w-0">
                      <p className="text-[13.5px] font-extrabold text-[#0F1F17] leading-tight truncate">
                        {language === 'km' ? item.titleKm : item.titleEn}
                      </p>
                      <p className="mt-0.5 text-[11px] font-medium text-[#5C7065] truncate">
                        {language === 'km' ? item.subtitleKm : item.subtitleEn}
                      </p>
                      <div className="mt-0.5 flex items-center gap-1.5 text-[10.5px] font-bold text-[#758A7E] tabular-nums">
                        <span
                          className={
                            item.amountUsd === null
                              ? 'text-[#00873C]'
                              : isPositive
                              ? 'text-[#00873C]'
                              : item.kind === 'deducted'
                              ? 'text-[#C2410C]'
                              : 'text-[#B45309]'
                          }
                        >
                          {language === 'km' ? item.tagKm : item.tagEn}
                        </span>
                        <span>· {item.dateLabel}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {item.amountUsd !== null ? (
                      <div className="text-right tabular-nums">
                        <p
                          className={`text-[14px] font-black leading-tight ${
                            isPositive ? 'text-[#00873C]' : 'text-[#0F1F17]'
                          }`}
                        >
                          {isPositive ? '+' : '-'}
                          {formatUsd(Math.abs(item.amountUsd))}
                        </p>
                        <p className="mt-0.5 text-[10.5px] font-semibold text-[#758A7E]">
                          {formatKhr(Math.abs(item.amountUsd), profile.khrExchangeRate)}
                        </p>
                      </div>
                    ) : item.receiptAttachment ? (
                      <button
                        type="button"
                        onClick={() => setViewingReceipt(item.receiptAttachment!)}
                        className="rounded-lg bg-[#ECF8F1] px-2.5 py-1.5 text-[11.5px] font-extrabold text-[#00873C] active:scale-95 transition-transform"
                      >
                        {language === 'km' ? 'មើលរូប' : 'View'}
                      </button>
                    ) : null}

                    {item.deletableExpenseId && (
                      <button
                        type="button"
                        onClick={() => void onDeleteExpense(item.deletableExpenseId!)}
                        aria-label="Delete expense"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#86978D] active:bg-[#FEF2F2] active:text-[#DC2626]"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}

                    {item.deletableReceiptId && (
                      <button
                        type="button"
                        onClick={() => handleDeleteUploadedReceipt(item.deletableReceiptId!)}
                        aria-label="Delete uploaded receipt"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#86978D] active:bg-[#FEF2F2] active:text-[#DC2626]"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* 4. DIRECT UPLOAD RECEIPT BOTTOM SHEET (ZERO FORM FILLING) */}
      {showUploadSheet && (
        <div
          className="fixed inset-0 z-50 bg-black/45 flex items-end justify-center"
          onClick={() => setShowUploadSheet(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[430px] rounded-t-3xl bg-white p-5 pb-7 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-[16px] font-black text-[#0F1F17]">
                  {language === 'km' ? 'បង្ហោះវិក្កយបត្រ' : 'Upload Receipt'}
                </h3>
                <p className="text-[11.5px] text-[#5C7065]">
                  {language === 'km'
                    ? 'ជ្រើសរើសរូបភាព ឬ PDF វិក្កយបត្រ រួចបង្ហោះភ្លាមៗ'
                    : 'Choose a receipt photo or PDF — no form needed'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowUploadSheet(false)}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F1F5F2] text-[#111C16]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*,application/pdf"
              onChange={handleReceiptFileChange}
              className="hidden"
            />

            {draftReceipt ? (
              <div className="rounded-2xl border border-[#CBEAD7] bg-[#F4FBF7] p-3 space-y-2.5">
                {draftReceipt.mimeType.startsWith('image/') ? (
                  <div className="relative h-56 w-full overflow-hidden rounded-xl bg-white border border-[#E4EDE7]">
                    <img
                      src={draftReceipt.dataUrl}
                      alt={draftReceipt.fileName}
                      className="h-full w-full object-contain"
                    />
                  </div>
                ) : (
                  <div className="flex items-center gap-3 rounded-xl bg-white border border-[#E4EDE7] p-4">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#ECF8F1] text-[#00873C]">
                      <FileText className="h-5 w-5" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-[13px] font-extrabold text-[#0F1F17] truncate">
                        {draftReceipt.fileName}
                      </p>
                      <p className="text-[11.5px] font-semibold text-[#5C7065]">
                        PDF · {draftReceipt.fileSizeLabel}
                      </p>
                    </div>
                  </div>
                )}

                <div className="flex items-center justify-between gap-2 text-[11.5px]">
                  <span className="font-bold text-[#007032] truncate">
                    {draftReceipt.fileName} ({draftReceipt.fileSizeLabel})
                  </span>
                  <div className="flex items-center gap-2.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="font-extrabold text-[#00873C]"
                    >
                      {language === 'km' ? 'ប្តូររូប' : 'Change'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setDraftReceipt(null);
                        if (fileInputRef.current) fileInputRef.current.value = '';
                      }}
                      className="font-bold text-[#DC2626]"
                    >
                      {language === 'km' ? 'លុប' : 'Remove'}
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex w-full flex-col items-center justify-center gap-2.5 rounded-2xl border-2 border-dashed border-[#B7E4C7] bg-[#F5FBF7] px-4 py-10 text-center active:bg-[#EAF7EF] transition-colors"
              >
                <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#ECF8F1] text-[#00873C]">
                  <Camera className="h-7 w-7" />
                </span>
                <div>
                  <p className="text-[14px] font-extrabold text-[#007032]">
                    {language === 'km'
                      ? 'ចុចដើម្បីជ្រើសរើសរូបភាពវិក្កយបត្រ'
                      : 'Tap to Upload Receipt Photo or PDF'}
                  </p>
                  <p className="mt-0.5 text-[11.5px] font-medium text-[#5C7065]">
                    {language === 'km'
                      ? 'គាំទ្រ JPG, PNG, PDF (អតិបរមា 6MB)'
                      : 'Supports JPG, PNG, PDF (up to 6 MB)'}
                  </p>
                </div>
              </button>
            )}

            {uploadError && (
              <p className="text-[12px] font-bold text-[#DC2626]">{uploadError}</p>
            )}

            <button
              type="button"
              disabled={!draftReceipt}
              onClick={handleConfirmUploadReceipt}
              className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 rounded-full bg-[#00B14F] px-5 text-[14px] font-extrabold text-white shadow-[0_8px_18px_rgba(0,177,79,0.25)] disabled:bg-[#C6D4CB] transition-colors"
            >
              <Upload className="h-4.5 w-4.5" />
              <span>{language === 'km' ? 'បង្ហោះវិក្កយបត្រ' : 'Upload Receipt'}</span>
            </button>
          </div>
        </div>
      )}

      {/* 5. FULL-SIZE RECEIPT VIEWER MODAL */}
      {viewingReceipt && (
        <div
          className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4"
          onClick={() => setViewingReceipt(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[390px] rounded-3xl bg-white p-4 shadow-2xl space-y-3"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[14.5px] font-black text-[#0F1F17] truncate">
                  {viewingReceipt.fileName}
                </p>
                <p className="text-[11.5px] font-semibold text-[#5C7065] tabular-nums">
                  {viewingReceipt.uploadedDate} · {viewingReceipt.uploadedTime} ·{' '}
                  {viewingReceipt.fileSizeLabel}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setViewingReceipt(null)}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#F1F5F2] text-[#111C16]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {viewingReceipt.mimeType.startsWith('image/') ? (
              <div className="max-h-[65vh] overflow-hidden rounded-2xl border border-[#E4EDE7] bg-[#F7FAF8]">
                <img
                  src={viewingReceipt.dataUrl}
                  alt={viewingReceipt.fileName}
                  className="max-h-[65vh] w-full object-contain"
                />
              </div>
            ) : (
              <div className="rounded-2xl border border-[#E4EDE7] bg-[#F7FAF8] p-5 text-center space-y-2">
                <FileText className="mx-auto h-10 w-10 text-[#00873C]" />
                <p className="text-[13px] font-extrabold text-[#0F1F17]">
                  {viewingReceipt.fileName}
                </p>
                <p className="text-[11.5px] text-[#5C7065]">
                  PDF · {viewingReceipt.fileSizeLabel}
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
