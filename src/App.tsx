import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { APIProvider } from '@vis.gl/react-google-maps';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  Activity,
  Banknote,
  Bluetooth,
  Calendar,
  Car,
  Headphones,
  History,
  Home,
  Inbox,
  Map as MapIcon,
  MapPin,
  User as UserIcon,
  Wallet,
  Wrench,
  Zap,
} from 'lucide-react';
import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import { AccountView } from './components/AccountView';
import {
  ActivityTrackingView,
  type TrackedChargingRecord,
  type TrackedPartnerApplication,
  type TrackedStepIndex,
  type TrackedWalletEvent,
} from './components/ActivityTrackingView';
import { AllSettingsView } from './components/AllSettingsView';
import { BankLoanPartnersView } from './components/BankLoanPartnersView';
import {
  DriverOnboardingView,
  type DriverRegistrationResult,
} from './components/DriverOnboardingView';
import { EarningsView } from './components/EarningsView';
import { ErrorBoundary } from './components/ErrorBoundary';
import {
  EvDriverHubView,
  EvVehicleIcon,
  type EvDriverHubTab,
} from './components/EvDriverHubView';
import { GrabMapsExplorerView } from './components/GrabMapsExplorerView';
import { InboxView } from './components/InboxView';
import { LiveMapView } from './components/LiveMapView';
import { MyDestinationView } from './components/MyDestinationView';
import { ScheduleView } from './components/ScheduleView';
import {
  ServiceTypesView,
  type ServiceAvailabilityState,
} from './components/ServiceTypesView';
import {
  DiagnosticSheet,
  SupportCentreView,
  TripHistoryView,
} from './components/ShortcutsSubViews';
import {
  addManualExpenseRecord,
  auth,
  deleteExpenseRecord,
  deleteTripRecord,
  ensureDriverProfile,
  logTripWithAutomatedExpenses,
  signInWithGooglePopup,
  signOutDriver,
  subscribeDriverExpenses,
  subscribeDriverProfile,
  subscribeDriverTrips,
  updateDriverProfileDetails,
  updateDriverRates,
  type NewTripInput,
} from './firebase';
import { COPY } from './i18n';
import {
  calculateTripFinancials,
  DEFAULT_DRIVER_PROFILE,
  getTodayIsoDate,
  INITIAL_CHAT_THREADS,
  INITIAL_INBOX_MESSAGES,
  INITIAL_SCHEDULED_BOOKINGS,
  type ChatThread,
  type DriverProfile,
  type ExpenseCategory,
  type ExpenseRecord,
  type InboxMessage,
  type Language,
  type NavTab,
  type ScheduledBooking,
  type SelectedPlacePoint,
  type ServiceClass,
  type TripRecord,
} from './types';

const MAPS_API_KEY = (import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined) || '';

function isoDateDaysAgo(daysAgo: number): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function GrabDriverMobileApp() {
  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [earningsSubTab, setEarningsSubTab] = useState<'overview' | 'expenses'>('overview');
  const [language, setLanguage] = useState<Language>('km');
  const [quotaExceeded, setQuotaExceeded] = useState(false);
  const [onboardingDone, setOnboardingDone] = useState<boolean>(false);

  // Firebase Auth state
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [firestoreError, setFirestoreError] = useState<Error | null>(null);

  // Driver state (Firestore-synced when signed in, local state in guest mode)
  const [profile, setProfile] = useState<DriverProfile>({
    ...DEFAULT_DRIVER_PROFILE,
    rating: 4.85,
  });
  const [trips, setTrips] = useState<TripRecord[]>([]);
  const [expenses, setExpenses] = useState<ExpenseRecord[]>([]);
  const [walletCreditUsd, setWalletCreditUsd] = useState<number>(15.0); // Starting balance: $15.00 (60,000 KHR)
  const [withdrawnTotalUsd, setWithdrawnTotalUsd] = useState<number>(0);

  // Schedule & Inbox state
  const [bookings, setBookings] = useState<ScheduledBooking[]>(INITIAL_SCHEDULED_BOOKINGS);
  const [inboxMessages, setInboxMessages] = useState<InboxMessage[]>(INITIAL_INBOX_MESSAGES);
  const [chatThreads, setChatThreads] = useState<ChatThread[]>(INITIAL_CHAT_THREADS);

  // Online / Auto-Accept Shift State
  const [shiftActive, setShiftActive] = useState(false);
  const [shiftSeconds, setShiftSeconds] = useState(0);
  const [autoAccept, setAutoAccept] = useState(false);

  // Full-screen Service Types screen state (Grab Driver Cambodia services)
  const [showServiceTypes, setShowServiceTypes] = useState(false);
  const [serviceAvailability, setServiceAvailability] = useState<ServiceAvailabilityState>({
    justGrab: true,
    grabCar: true,
    grabEv: false,
    grabSuv: true,
    grabTukTuk: false,
    grabRemorque: false,
    grabExpress: false,
    grabFood: false,
  });

  // Full-screen My Destination workflow state (Steps 1–4)
  const [showMyDestination, setShowMyDestination] = useState(false);
  const [activeDestination, setActiveDestination] = useState<SelectedPlacePoint | null>(null);
  const [destinationUsedCount, setDestinationUsedCount] = useState(0);

  // Full-screen All Settings / Auto Accept page state (Lightning icon)
  const [showAllSettings, setShowAllSettings] = useState(false);

  // Panel 2 Shortcuts bottom sheet & Panel 3 GrabMaps Explorer + EV Driver Hub + Activity Tracking + History / Support / Diagnostic / Bluetooth
  const [showShortcutsSheet, setShowShortcutsSheet] = useState(false);
  const [evDriverHubTab, setEvDriverHubTab] = useState<EvDriverHubTab | null>(null);
  const [evHubProgramMode, setEvHubProgramMode] = useState<'rent' | 'loan' | 'drive_to_own' | 'buy_direct'>('rent');
  const [evHubLoanBankId, setEvHubLoanBankId] = useState<string | undefined>(undefined);
  const [showTrackingView, setShowTrackingView] = useState(false);
  const [rentTrialClosedForever, setRentTrialClosedForever] = useState<boolean>(() => {
    try {
      localStorage.removeItem('grab_ev_rent_trial_closed_v1');
      localStorage.removeItem('grab_ev_rent_trial_closed_v2');
      return localStorage.getItem('grab_ev_rent_trial_closed_v3') === 'true';
    } catch {
      return false;
    }
  });
  const [partnerApplications, setPartnerApplications] = useState<TrackedPartnerApplication[]>([]);
  const [chargingRecords, setChargingRecords] = useState<TrackedChargingRecord[]>([]);
  const [walletEvents, setWalletEvents] = useState<TrackedWalletEvent[]>([]);
  const [showGrabMapsExplorer, setShowGrabMapsExplorer] = useState(false);
  const [explorerInitialPos, setExplorerInitialPos] = useState<{ lat: number; lng: number } | null>(null);
  const [explorerInitialCategory, setExplorerInitialCategory] = useState<'ev' | null>(null);
  const [explorerInitialRoamingStationId, setExplorerInitialRoamingStationId] = useState<string | null>(null);
  const [showTripHistory, setShowTripHistory] = useState(false);
  const [showSupportCentre, setShowSupportCentre] = useState(false);
  const [showDiagnostic, setShowDiagnostic] = useState(false);
  const [bluetoothConnected, setBluetoothConnected] = useState(false);
  const [globalToast, setGlobalToast] = useState<string | null>(null);

  const [inspectedRoute, setInspectedRoute] = useState<{
    pickup: SelectedPlacePoint;
    dropoff: SelectedPlacePoint;
    serviceType: ServiceClass;
  } | null>(null);

  const [loadingSample, setLoadingSample] = useState(false);

  const t = COPY[language];

  if (firestoreError) {
    throw firestoreError;
  }

  useEffect(() => {
    const handleQuota = () => setQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', handleQuota);
    return () => window.removeEventListener('gmp-quota-exceeded', handleQuota);
  }, []);

  useEffect(() => {
    if (!shiftActive) return;
    const id = window.setInterval(() => {
      setShiftSeconds((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [shiftActive]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  const uid = user?.uid ?? null;
  useEffect(() => {
    if (!authReady || !uid || !user) return;

    let unsubProfile: (() => void) | undefined;
    let unsubTrips: (() => void) | undefined;
    let unsubExpenses: (() => void) | undefined;
    let cancelled = false;

    void ensureDriverProfile(user)
      .then((initialProfile) => {
        if (cancelled) return;
        setProfile(initialProfile);

        unsubProfile = subscribeDriverProfile(
          uid,
          (data) => setProfile(data),
          (err) => setFirestoreError(err)
        );
        unsubTrips = subscribeDriverTrips(
          uid,
          (rows) => setTrips(rows),
          (err) => setFirestoreError(err)
        );
        unsubExpenses = subscribeDriverExpenses(
          uid,
          (rows) => setExpenses(rows),
          (err) => setFirestoreError(err)
        );
      })
      .catch((err) => {
        if (!cancelled) {
          setFirestoreError(err instanceof Error ? err : new Error(String(err)));
        }
      });

    return () => {
      cancelled = true;
      unsubProfile?.();
      unsubTrips?.();
      unsubExpenses?.();
    };
  }, [authReady, uid, user]);

  const handleSignIn = useCallback(async () => {
    try {
      return await signInWithGooglePopup();
    } catch {
      // User dismissed sign-in popup
      return null;
    }
  }, []);

  const handleSignOut = useCallback(async () => {
    try {
      await signOutDriver();
    } catch {
      // Ignore if not signed into Firebase
    }
    try {
      window.localStorage.removeItem('grab_driver_kh_onboarding_done_v1');
    } catch {
      // Ignore storage restrictions
    }
    setProfile({ ...DEFAULT_DRIVER_PROFILE, rating: 4.85 });
    setTrips([]);
    setExpenses([]);
    setShowAllSettings(false);
    setOnboardingDone(false);
  }, []);

  const handleCompleteOnboarding = useCallback(
    (reg: DriverRegistrationResult) => {
      try {
        window.localStorage.setItem('grab_driver_kh_onboarding_done_v1', 'true');
      } catch {
        // Ignore storage restrictions
      }
      setServiceAvailability(reg.serviceAvailability);
      setProfile((prev) => ({
        ...prev,
        displayName: reg.displayName,
        serviceClass: reg.serviceClass,
      }));
      if (uid) {
        void updateDriverProfileDetails(uid, {
          displayName: reg.displayName,
          vehicleModel: profile.vehicleModel,
          vehiclePlate: profile.vehiclePlate,
          serviceClass: reg.serviceClass,
          documentsVerified: profile.documentsVerified,
        });
      }
      setActiveTab('home');
      setOnboardingDone(true);
      setGlobalToast(
        language === 'km'
          ? `សូមស្វាគមន៍ ${reg.displayName} · ${reg.city}`
          : `Welcome ${reg.displayName} · ${reg.city}`
      );
      window.setTimeout(() => setGlobalToast(null), 2800);
    },
    [uid, profile.vehicleModel, profile.vehiclePlate, profile.documentsVerified, language]
  );

  const handleQuickLoginExisting = useCallback(() => {
    try {
      window.localStorage.setItem('grab_driver_kh_onboarding_done_v1', 'true');
    } catch {
      // Ignore storage restrictions
    }
    setActiveTab('home');
    setOnboardingDone(true);
  }, []);

  const handleLogTrip = useCallback(
    async (input: NewTripInput) => {
      if (uid) {
        await logTripWithAutomatedExpenses(uid, input);
        return;
      }

      const tripId = `local_trip_${Date.now()}`;
      const now = Date.now();
      const localTrip: TripRecord = {
        id: tripId,
        ownerId: 'local-preview',
        ...input,
        createdAtMs: now,
      };
      setTrips((prev) => [localTrip, ...prev]);

      if (input.status === 'completed') {
        const rawAutoEntries: ExpenseRecord[] = [
          {
            id: `local_exp_comm_${now}`,
            ownerId: 'local-preview',
            category: 'commission',
            description: `Grab commission · ${input.pickupLabel.slice(0, 32)} → ${input.dropoffLabel.slice(0, 32)}`,
            amountUsd: input.commissionAmount,
            isAutomated: true,
            taxDeductible: true,
            expenseDate: input.tripDate,
            tripId,
            createdAtMs: now,
          },
          {
            id: `local_exp_fuel_${now + 1}`,
            ownerId: 'local-preview',
            category: 'fuel',
            description: `Auto fuel (${input.distanceKm.toFixed(1)} km) · ${input.serviceType}`,
            amountUsd: input.fuelCost,
            isAutomated: true,
            taxDeductible: true,
            expenseDate: input.tripDate,
            tripId,
            createdAtMs: now + 1,
          },
          {
            id: `local_exp_maint_${now + 2}`,
            ownerId: 'local-preview',
            category: 'maintenance',
            description: `Auto maintenance (${input.distanceKm.toFixed(1)} km)`,
            amountUsd: input.maintenanceCost,
            isAutomated: true,
            taxDeductible: true,
            expenseDate: input.tripDate,
            tripId,
            createdAtMs: now + 2,
          },
        ];
        const autoEntries = rawAutoEntries.filter((e) => e.amountUsd > 0);
        setExpenses((prev) => [...autoEntries, ...prev]);
      }
    },
    [uid]
  );

  const handleDeleteTrip = useCallback(
    async (tripId: string) => {
      if (uid) {
        await deleteTripRecord(uid, tripId);
        return;
      }
      setTrips((prev) => prev.filter((tr) => tr.id !== tripId));
    },
    [uid]
  );

  const handleAddManualExpense = useCallback(
    async (input: {
      category: ExpenseCategory;
      description: string;
      amountUsd: number;
      taxDeductible: boolean;
      expenseDate: string;
    }) => {
      if (uid) {
        await addManualExpenseRecord(uid, input);
        return;
      }
      const now = Date.now();
      const localExp: ExpenseRecord = {
        id: `local_exp_${now}`,
        ownerId: 'local-preview',
        ...input,
        isAutomated: false,
        tripId: '',
        createdAtMs: now,
      };
      setExpenses((prev) => [localExp, ...prev]);
    },
    [uid]
  );

  const handleDeleteExpense = useCallback(
    async (expenseId: string) => {
      if (uid) {
        await deleteExpenseRecord(uid, expenseId);
        return;
      }
      setExpenses((prev) => prev.filter((ex) => ex.id !== expenseId));
    },
    [uid]
  );

  const handleSaveProfileDetails = useCallback(
    async (updates: {
      displayName: string;
      vehicleModel: string;
      vehiclePlate: string;
      serviceClass: ServiceClass;
      documentsVerified: boolean;
    }) => {
      if (uid) {
        await updateDriverProfileDetails(uid, updates);
        return;
      }
      setProfile((prev) => ({ ...prev, ...updates }));
    },
    [uid]
  );

  const handleSaveRates = useCallback(
    async (updates: {
      commissionRatePct: number;
      fuelPricePerLiter: number;
      fuelEconomyKmPerL: number;
      maintenancePerKm: number;
      khrExchangeRate: number;
    }) => {
      if (uid) {
        await updateDriverRates(uid, updates);
        return;
      }
      setProfile((prev) => ({ ...prev, ...updates }));
    },
    [uid]
  );

  const handleAcceptBooking = useCallback((bookingId: string) => {
    setBookings((prev) =>
      prev.map((b) => (b.id === bookingId ? { ...b, status: 'accepted' } : b))
    );
  }, []);

  const handleCompleteBooking = useCallback(
    async (booking: ScheduledBooking) => {
      const calc = calculateTripFinancials(
        booking.distanceKm,
        booking.durationMin,
        booking.serviceType,
        profile,
        booking.fareUsd
      );
      await handleLogTrip({
        pickupLabel: language === 'km' ? booking.pickupKm : booking.pickupEn,
        dropoffLabel: language === 'km' ? booking.dropoffKm : booking.dropoffEn,
        pickupLat: 0,
        pickupLng: 0,
        dropoffLat: 0,
        dropoffLng: 0,
        serviceType: booking.serviceType,
        distanceKm: booking.distanceKm,
        durationMin: booking.durationMin,
        grossFare: calc.grossFare,
        tipAmount: 0,
        commissionAmount: calc.commissionAmount,
        fuelCost: calc.fuelCost,
        maintenanceCost: calc.maintenanceCost,
        netProfit: calc.netProfit,
        status: 'completed',
        tripDate: getTodayIsoDate(),
      });
      setBookings((prev) =>
        prev.map((b) => (b.id === booking.id ? { ...b, status: 'completed' } : b))
      );
    },
    [profile, language, handleLogTrip]
  );

  const handleMarkMessageRead = useCallback((messageId: string) => {
    setInboxMessages((prev) =>
      prev.map((m) => (m.id === messageId ? { ...m, unread: false } : m))
    );
  }, []);

  const handleMarkAllRead = useCallback(() => {
    setInboxMessages((prev) => prev.map((m) => ({ ...m, unread: false })));
  }, []);

  const handleSendChatReply = useCallback((threadId: string, text: string) => {
    const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setChatThreads((prev) =>
      prev.map((th) =>
        th.id === threadId
          ? {
              ...th,
              lastTime: timeStr,
              messages: [
                ...th.messages,
                { id: `msg_${Date.now()}`, from: 'driver', text, time: timeStr },
              ],
            }
          : th
      )
    );
  }, []);

  const handleLoadSampleShift = useCallback(async () => {
    setLoadingSample(true);
    try {
      const sampleDefs = [
        { pickup: 'Zone A', dropoff: 'Zone B', tier: 'GrabCar' as ServiceClass, km: 7.4, min: 19, fare: 5.2, daysAgo: 0 },
        { pickup: 'Zone C', dropoff: 'Zone D', tier: 'GrabCar' as ServiceClass, km: 6.2, min: 16, fare: 4.8, daysAgo: 0 },
        { pickup: 'Zone E', dropoff: 'Zone F', tier: 'GrabCar' as ServiceClass, km: 14.5, min: 35, fare: 18.4, daysAgo: 0 },
        { pickup: 'Zone G', dropoff: 'Zone H', tier: 'GrabCar' as ServiceClass, km: 12.1, min: 28, fare: 19.6, daysAgo: 1 },
        { pickup: 'Zone I', dropoff: 'Zone J', tier: 'GrabCar' as ServiceClass, km: 16.0, min: 36, fare: 24.5, daysAgo: 2 },
        { pickup: 'Zone K', dropoff: 'Zone L', tier: 'GrabCar' as ServiceClass, km: 18.4, min: 42, fare: 29.0, daysAgo: 4 },
        { pickup: 'Zone M', dropoff: 'Zone N', tier: 'GrabCar' as ServiceClass, km: 19.0, min: 44, fare: 32.0, daysAgo: 5 },
      ];

      for (const s of sampleDefs) {
        const calc = calculateTripFinancials(s.km, s.min, s.tier, profile, s.fare, 0, 1.0);
        await handleLogTrip({
          pickupLabel: s.pickup,
          dropoffLabel: s.dropoff,
          pickupLat: 0,
          pickupLng: 0,
          dropoffLat: 0,
          dropoffLng: 0,
          serviceType: s.tier,
          distanceKm: s.km,
          durationMin: s.min,
          grossFare: calc.grossFare,
          tipAmount: 0,
          commissionAmount: calc.commissionAmount,
          fuelCost: calc.fuelCost,
          maintenanceCost: calc.maintenanceCost,
          netProfit: calc.netProfit,
          status: 'completed',
          tripDate: isoDateDaysAgo(s.daysAgo),
        });
      }
    } finally {
      setLoadingSample(false);
    }
  }, [profile, handleLogTrip]);

  const handleInspectTripOnMap = useCallback((trip: TripRecord) => {
    setInspectedRoute({
      pickup: { label: trip.pickupLabel, lat: trip.pickupLat, lng: trip.pickupLng },
      dropoff: { label: trip.dropoffLabel, lat: trip.dropoffLat, lng: trip.dropoffLng },
      serviceType: trip.serviceType,
    });
    setActiveTab('home');
  }, []);

  const openExpensesHub = useCallback(() => {
    setEarningsSubTab('expenses');
    setActiveTab('earnings');
  }, []);

  const unreadInboxCount = useMemo(
    () => inboxMessages.filter((m) => m.unread).length,
    [inboxMessages]
  );

  // Live driver earnings balance in USD & KHR (synced with EarningsView cash wallet)
  const availableEarningsUsd = useMemo(() => {
    const completedTrips = trips.filter((tr) => tr.status === 'completed');
    const gross = completedTrips.reduce((sum, tr) => sum + tr.grossFare + tr.tipAmount, 0);
    const autoCosts = completedTrips.reduce(
      (sum, tr) => sum + tr.commissionAmount + tr.fuelCost + tr.maintenanceCost,
      0
    );
    const manualCosts = expenses
      .filter((ex) => !ex.isAutomated)
      .reduce((sum, ex) => sum + ex.amountUsd, 0);
    const bonusEarned = completedTrips.length >= 5 ? 15.0 : completedTrips.length >= 2 ? 3.0 : 0;
    return Math.max(
      0,
      Number(
        (walletCreditUsd + gross - autoCosts - manualCosts + bonusEarned - withdrawnTotalUsd).toFixed(2)
      )
    );
  }, [trips, expenses, walletCreditUsd, withdrawnTotalUsd]);

  const availableEarningsKhr = useMemo(() => {
    const rate = profile.khrExchangeRate > 0 ? profile.khrExchangeRate : 4000;
    return Math.round(availableEarningsUsd * rate);
  }, [availableEarningsUsd, profile.khrExchangeRate]);

  const handleTopUpWallet = useCallback((amountUsd: number) => {
    setWalletCreditUsd((prev) => Number((prev + amountUsd).toFixed(2)));
    const nowStr = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    setWalletEvents((prev) => [
      { id: `topup_${Date.now()}`, kind: 'topup', amountUsd, createdAt: nowStr },
      ...prev,
    ]);
  }, []);

  const handleWithdrawWallet = useCallback((amountUsd: number) => {
    setWithdrawnTotalUsd((prev) => Number((prev + amountUsd).toFixed(2)));
    const nowStr = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    setWalletEvents((prev) => [
      { id: `wd_${Date.now()}`, kind: 'withdraw', amountUsd, createdAt: nowStr },
      ...prev,
    ]);
  }, []);

  const activeTrackedPlan = useMemo(
    () => partnerApplications.find((app) => app.stepIndex >= 2) ?? null,
    [partnerApplications]
  );

  const handleCloseRentTrialForever = useCallback(() => {
    setRentTrialClosedForever(true);
    try {
      localStorage.setItem('grab_ev_rent_trial_closed_v3', 'true');
    } catch {
      // Ignore storage quota errors
    }
    // Permanently remove the finished 15-day rental trial so tracker waits for a non-trial plan
    setPartnerApplications((prev) =>
      prev.filter((app) => {
        const isRentTrial =
          app.type === 'manufacturer' &&
          !app.planLabel.toLowerCase().includes('drive to own') &&
          !app.planLabel.toLowerCase().includes('buy direct');
        return !isRentTrial;
      })
    );
  }, []);

  const handleResetRentTrialDemo = useCallback(() => {
    setRentTrialClosedForever(false);
    try {
      localStorage.removeItem('grab_ev_rent_trial_closed_v3');
    } catch {
      // Ignore storage errors
    }
  }, []);

  const handleTrackPartnerApplication = useCallback(
    (entry: {
      type: 'bank' | 'manufacturer';
      partnerName: string;
      title: string;
      subtitle: string;
      vehicleCategory: string;
      planLabel: string;
      detailNote: string;
      estAmountLabel: string;
    }) => {
      // Disable creating any other option while tracking is active for an existing plan
      if (activeTrackedPlan) {
        return;
      }

      const isRentTrial =
        entry.type === 'manufacturer' &&
        !entry.planLabel.toLowerCase().includes('drive to own') &&
        !entry.planLabel.toLowerCase().includes('buy direct');
      if (isRentTrial && rentTrialClosedForever) {
        return;
      }

      const prefix = entry.type === 'bank' ? 'BNK' : 'MFG';
      const id = `${prefix}-${Math.floor(10000 + Math.random() * 89999)}`;
      const createdAt = new Date().toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
      });
      setPartnerApplications((prev) => [
        {
          id,
          ...entry,
          createdAt,
          stepIndex: 2,
        },
        ...prev,
      ]);
    },
    [activeTrackedPlan, rentTrialClosedForever]
  );

  const handleAdvanceApplicationStep = useCallback((id: string) => {
    setPartnerApplications((prev) =>
      prev.map((app) => {
        if (app.id !== id) return app;
        const nextStep = Math.min(2, app.stepIndex + 1) as TrackedStepIndex;
        return { ...app, stepIndex: nextStep };
      })
    );
  }, []);

  const trackedBadgeCount = partnerApplications.length + chargingRecords.length;

  // Exact 5 Grab Driver Bottom Tabs matching attached screenshot
  const navItems: Array<{
    id: NavTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    hasDot?: boolean;
  }> = [
    { id: 'home', label: t.navHome, icon: Home },
    { id: 'earnings', label: t.navEarnings, icon: Wallet },
    { id: 'inbox', label: t.navInbox, icon: Inbox, hasDot: unreadInboxCount > 0 },
    { id: 'schedule', label: t.navSchedule, icon: Calendar },
    { id: 'account', label: t.navAccount, icon: UserIcon },
  ];

  return (
    <div className="min-h-dvh w-full bg-[#ECEFEF] flex items-center justify-center sm:py-6 overflow-y-auto">
      {/* Exact iPhone 18 Pro Max Logical Viewport Proportions (440px × 956px) */}
      <div className="relative w-full h-dvh sm:w-[440px] sm:h-[956px] shrink-0 bg-white sm:rounded-[52px] sm:shadow-2xl sm:border sm:border-[#D5DDD8] overflow-hidden flex flex-col">
        {/* Required Google Maps Platform Demo Key Quota Banner */}
        {quotaExceeded && (
          <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-3 py-2 text-[11px] text-center z-50 shrink-0">
            <span>
              Google Maps Platform quota reached. Visit{' '}
              <a
                href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
                target="_blank"
                rel="noopener noreferrer"
                className="underline font-semibold text-amber-950"
              >
                maps developer site
              </a>
              .
            </span>
          </div>
        )}

        {/* Active Screen Viewport + Full-Screen Overlays inside Google Maps APIProvider */}
        <APIProvider
          apiKey={MAPS_API_KEY}
          libraries={['places', 'routes', 'marker']}
          language={language === 'km' ? 'km' : 'en'}
          region="KH"
        >
          {!onboardingDone ? (
            <DriverOnboardingView
              language={language}
              user={user}
              onToggleLanguage={() => setLanguage((prev) => (prev === 'km' ? 'en' : 'km'))}
              onGoogleSignIn={handleSignIn}
              onSignOut={handleSignOut}
              onCompleteOnboarding={handleCompleteOnboarding}
              onQuickLoginExisting={handleQuickLoginExisting}
            />
          ) : (
          <>
          <div className="relative flex-1 min-h-0 w-full overflow-hidden flex flex-col">
            <AnimatePresence mode="wait" initial={false}>
              {activeTab === 'home' && (
                <motion.div
                  key="tab_home"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.14 }}
                  className="flex-1 min-h-0 flex flex-col w-full h-full"
                >
                  <LiveMapView
                    profile={profile}
                    user={user}
                    language={language}
                    shiftActive={shiftActive}
                    shiftSeconds={shiftSeconds}
                    autoAccept={autoAccept}
                    serviceAvailability={serviceAvailability}
                    onToggleShift={() => setShiftActive((prev) => !prev)}
                    onToggleAutoAccept={() => setAutoAccept((prev) => !prev)}
                    onToggleLanguage={() => setLanguage((prev) => (prev === 'km' ? 'en' : 'km'))}
                    onNavigate={setActiveTab}
                    onOpenServices={() => setShowServiceTypes(true)}
                    onOpenDestination={() => setShowMyDestination(true)}
                    onOpenAutoAcceptSettings={() => setShowAllSettings(true)}
                    onOpenShortcuts={() => setShowShortcutsSheet(true)}
                    onOpenExplorer={(pos) => {
                      setExplorerInitialPos(pos);
                      setExplorerInitialCategory(null);
                      setExplorerInitialRoamingStationId(null);
                      setShowGrabMapsExplorer(true);
                    }}
                    activeDestination={activeDestination}
                    onClearDestination={() => setActiveDestination(null)}
                    onLogTrip={handleLogTrip}
                    inspectedRoute={inspectedRoute}
                    onClearInspectedRoute={() => setInspectedRoute(null)}
                  />
                </motion.div>
              )}

              {activeTab === 'earnings' && (
                <motion.div
                  key="tab_earnings"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.16, ease: 'easeOut' }}
                  className="flex-1 min-h-0 flex flex-col w-full h-full"
                >
                  <EarningsView
                    profile={profile}
                    trips={trips}
                    expenses={expenses}
                    language={language}
                    initialSubTab={earningsSubTab}
                    walletCreditUsd={walletCreditUsd}
                    withdrawnTotalUsd={withdrawnTotalUsd}
                    partnerApplications={partnerApplications}
                    chargingRecords={chargingRecords}
                    walletEvents={walletEvents}
                    onTopUpWallet={handleTopUpWallet}
                    onWithdrawWallet={handleWithdrawWallet}
                    onGoToMap={() => setActiveTab('home')}
                    onInspectTripOnMap={handleInspectTripOnMap}
                    onDeleteTrip={handleDeleteTrip}
                    onAddManualExpense={handleAddManualExpense}
                    onDeleteExpense={handleDeleteExpense}
                    onLoadSampleShift={handleLoadSampleShift}
                    loadingSample={loadingSample}
                  />
                </motion.div>
              )}

              {activeTab === 'inbox' && (
                <motion.div
                  key="tab_inbox"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.16, ease: 'easeOut' }}
                  className="flex-1 min-h-0 flex flex-col w-full h-full"
                >
                  <InboxView
                    language={language}
                    messages={inboxMessages}
                    chatThreads={chatThreads}
                    onBack={() => setActiveTab('home')}
                    onMarkRead={handleMarkMessageRead}
                    onMarkAllRead={handleMarkAllRead}
                    onSendChatReply={handleSendChatReply}
                  />
                </motion.div>
              )}

              {activeTab === 'schedule' && (
                <motion.div
                  key="tab_schedule"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.16, ease: 'easeOut' }}
                  className="flex-1 min-h-0 flex flex-col w-full h-full"
                >
                  <ScheduleView
                    profile={profile}
                    language={language}
                    bookings={bookings}
                    onBack={() => setActiveTab('home')}
                    onAcceptBooking={handleAcceptBooking}
                    onCompleteBooking={handleCompleteBooking}
                  />
                </motion.div>
              )}

              {activeTab === 'account' && (
                <motion.div
                  key="tab_account"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.16, ease: 'easeOut' }}
                  className="flex-1 min-h-0 flex flex-col w-full h-full"
                >
                  <AccountView
                    profile={profile}
                    user={user}
                    language={language}
                    tripsCount={trips.length}
                    onBack={() => setActiveTab('home')}
                    onNavigate={setActiveTab}
                    onOpenExpenses={openExpensesHub}
                    onOpenEvRent={() => {
                      setEvHubProgramMode('rent');
                      setEvHubLoanBankId(undefined);
                      setEvDriverHubTab('manufacturers');
                    }}
                    onOpenEvBank={() => setEvDriverHubTab('banks')}
                    onOpenTracking={() => setShowTrackingView(true)}
                    trackedCount={trackedBadgeCount}
                    onToggleLanguage={() => setLanguage((prev) => (prev === 'km' ? 'en' : 'km'))}
                    onSignIn={async () => {
                      await handleSignIn();
                    }}
                    onSignOut={handleSignOut}
                    onSaveProfileDetails={handleSaveProfileDetails}
                    onSaveRates={handleSaveRates}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Exact Bottom 5-Tab Navigation Bar Matching Attached Screenshot */}
          <nav
            aria-label="Grab Driver Navigation"
            className="h-[64px] shrink-0 border-t border-[#ECEFEF] bg-white px-1 grid grid-cols-5 items-center z-30 no-print"
          >
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <motion.button
                  key={item.id}
                  type="button"
                  whileTap={{ scale: 0.88 }}
                  transition={{ type: 'spring', stiffness: 520, damping: 28 }}
                  onClick={() => {
                    if (item.id === 'earnings') setEarningsSubTab('overview');
                    setActiveTab(item.id);
                  }}
                  className={`relative flex h-full min-h-[48px] flex-col items-center justify-center gap-1 transition-colors ${
                    isActive ? 'text-[#00B14F]' : 'text-[#222B26]'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="grab-nav-indicator"
                      transition={{ type: 'spring', stiffness: 500, damping: 34 }}
                      className="absolute top-0 h-[2.5px] w-8 rounded-full bg-[#00B14F]"
                    />
                  )}
                  <span className="relative flex items-center justify-center">
                    <Icon
                      className={`h-[22px] w-[22px] transition-transform duration-150 ${
                        isActive && item.id === 'home' ? 'fill-[#00B14F] text-[#00B14F]' : ''
                      }`}
                    />
                    {item.hasDot && (
                      <span className="absolute -right-1.5 -top-1 h-2.5 w-2.5 rounded-full bg-[#E11D48] ring-2 ring-white" />
                    )}
                  </span>
                  <span
                    className={`text-[10.5px] leading-none whitespace-nowrap truncate max-w-full px-0.5 ${
                      isActive ? 'font-bold text-[#00B14F]' : 'font-medium text-[#37413B]'
                    }`}
                  >
                    {item.label}
                  </span>
                </motion.button>
              );
            })}
          </nav>

          {/* Full-Screen Push Overlays with Native Slide-In / Slide-Out Animations */}
          <AnimatePresence>
            {showServiceTypes && (
              <ServiceTypesView
                key="overlay_services"
                language={language}
                availability={serviceAvailability}
                onToggleService={(key) =>
                  setServiceAvailability((prev) => ({
                    ...prev,
                    [key]: !prev[key],
                  }))
                }
                onBack={() => setShowServiceTypes(false)}
              />
            )}
          </AnimatePresence>

          <AnimatePresence>
            {showMyDestination && (
              <MyDestinationView
                key="overlay_destination"
                language={language}
                usedCount={destinationUsedCount}
                maxUses={2}
                onConfirmDestination={(destination) => {
                  setActiveDestination(destination);
                  setDestinationUsedCount((c) => Math.min(2, c + 1));
                  setShiftActive(true);
                  setShowMyDestination(false);
                }}
                onBack={() => setShowMyDestination(false)}
              />
            )}
          </AnimatePresence>

          <AnimatePresence>
            {showAllSettings && (
              <AllSettingsView
                key="overlay_all_settings"
                profile={profile}
                language={language}
                autoAccept={autoAccept}
                serviceAvailability={serviceAvailability}
                isSignedIn={Boolean(user)}
                onToggleAutoAccept={() => setAutoAccept((prev) => !prev)}
                onToggleLanguage={() => setLanguage((prev) => (prev === 'km' ? 'en' : 'km'))}
                onOpenServiceTypes={() => {
                  setShowAllSettings(false);
                  setShowServiceTypes(true);
                }}
                onOpenMyDestination={() => {
                  setShowAllSettings(false);
                  setShowMyDestination(true);
                }}
                onOpenAccount={() => {
                  setShowAllSettings(false);
                  setActiveTab('account');
                }}
                onOpenInbox={() => {
                  setShowAllSettings(false);
                  setActiveTab('inbox');
                }}
                onSignOut={handleSignOut}
                onBack={() => setShowAllSettings(false)}
              />
            )}
          </AnimatePresence>

          {/* Panel 2: Shortcuts ("ម៉ឺនុយផ្លូវកាត់") Bottom Sheet with Spring Slide-Up */}
          <AnimatePresence>
            {showShortcutsSheet && (
              <motion.div
                key="overlay_shortcuts"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18 }}
                className="absolute inset-0 z-40 flex items-end bg-black/45"
                onClick={() => setShowShortcutsSheet(false)}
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
                    {language === 'km' ? 'ម៉ឺនុយផ្លូវកាត់' : 'Shortcuts'}
                  </h2>

                  <div className="grid grid-cols-4 gap-x-2 gap-y-5">
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.88 }}
                      onClick={() => {
                        setShowShortcutsSheet(false);
                        setShowServiceTypes(true);
                      }}
                      className="flex flex-col items-center gap-2"
                    >
                      <span className="flex h-[56px] w-[56px] items-center justify-center rounded-full bg-[#F1FAF9] text-[#0D3B32]">
                        <Car className="h-[23px] w-[23px]" />
                      </span>
                      <span className="text-[11px] font-semibold text-[#111C16] text-center leading-tight">
                        {t.serviceTypes}
                      </span>
                    </motion.button>

                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.88 }}
                      onClick={() => {
                        setShowShortcutsSheet(false);
                        setShowMyDestination(true);
                      }}
                      className="flex flex-col items-center gap-2"
                    >
                      <span className="flex h-[56px] w-[56px] items-center justify-center rounded-full bg-[#F1FAF9] text-[#0D3B32]">
                        <MapPin className="h-[23px] w-[23px]" />
                      </span>
                      <span className="text-[11px] font-semibold text-[#111C16] text-center leading-tight">
                        {t.myDestination}
                      </span>
                    </motion.button>

                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.88 }}
                      onClick={() => {
                        setShowShortcutsSheet(false);
                        setShowAllSettings(true);
                      }}
                      className="flex flex-col items-center gap-2"
                    >
                      <span
                        className={`flex h-[56px] w-[56px] items-center justify-center rounded-full transition-colors ${
                          autoAccept ? 'bg-[#00B14F] text-white' : 'bg-[#F1FAF9] text-[#0D3B32]'
                        }`}
                      >
                        <Zap className="h-[23px] w-[23px]" />
                      </span>
                      <span className="text-[11px] font-semibold text-[#111C16] text-center leading-tight">
                        {language === 'km' ? 'ស្វ័យប្រវត្តិ' : 'Auto Accept'}
                      </span>
                    </motion.button>

                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.88 }}
                      onClick={() => {
                        setShowShortcutsSheet(false);
                        setShowDiagnostic(true);
                      }}
                      className="flex flex-col items-center gap-2"
                    >
                      <span className="flex h-[56px] w-[56px] items-center justify-center rounded-full bg-[#F1FAF9] text-[#0D3B32]">
                        <Wrench className="h-[22px] w-[22px]" />
                      </span>
                      <span className="text-[11px] font-semibold text-[#111C16] text-center leading-tight">
                        {language === 'km' ? 'ពិនិត្យប្រព័ន្ធ' : 'Diagnostic'}
                      </span>
                    </motion.button>

                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.88 }}
                      onClick={() => {
                        const next = !bluetoothConnected;
                        setBluetoothConnected(next);
                        setShowShortcutsSheet(false);
                        setGlobalToast(
                          next
                            ? language === 'km'
                              ? 'បានភ្ជាប់ Bluetooth Car Audio'
                              : 'Bluetooth Car Audio connected'
                            : language === 'km'
                            ? 'បានផ្តាច់ Bluetooth'
                            : 'Bluetooth disconnected'
                        );
                        window.setTimeout(() => setGlobalToast(null), 2400);
                      }}
                      className="flex flex-col items-center gap-2"
                    >
                      <span
                        className={`flex h-[56px] w-[56px] items-center justify-center rounded-full transition-colors ${
                          bluetoothConnected
                            ? 'bg-[#00B14F] text-white'
                            : 'bg-[#F1FAF9] text-[#0D3B32]'
                        }`}
                      >
                        <Bluetooth className="h-[22px] w-[22px]" />
                      </span>
                      <span className="text-[11px] font-semibold text-[#111C16] text-center leading-tight">
                        {language === 'km' ? 'ប៊្លូធូស' : 'Bluetooth'}
                      </span>
                    </motion.button>

                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.88 }}
                      onClick={() => {
                        setShowShortcutsSheet(false);
                        setExplorerInitialCategory(null);
                        setExplorerInitialRoamingStationId(null);
                        setShowGrabMapsExplorer(true);
                      }}
                      className="flex flex-col items-center gap-2"
                    >
                      <span className="flex h-[56px] w-[56px] items-center justify-center rounded-full bg-[#F1FAF9] text-[#0D3B32]">
                        <MapIcon className="h-[22px] w-[22px]" />
                      </span>
                      <span className="text-[11px] font-semibold text-[#111C16] text-center leading-tight">
                        {language === 'km' ? 'ផែនទី' : 'Map'}
                      </span>
                    </motion.button>

                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.88 }}
                      onClick={() => {
                        setShowShortcutsSheet(false);
                        setShowTripHistory(true);
                      }}
                      className="flex flex-col items-center gap-2"
                    >
                      <span className="flex h-[56px] w-[56px] items-center justify-center rounded-full bg-[#F1FAF9] text-[#0D3B32]">
                        <History className="h-[22px] w-[22px]" />
                      </span>
                      <span className="text-[11px] font-semibold text-[#111C16] text-center leading-tight">
                        {language === 'km' ? 'ប្រវត្តិ' : 'History'}
                      </span>
                    </motion.button>

                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.88 }}
                      onClick={() => {
                        setShowShortcutsSheet(false);
                        setShowSupportCentre(true);
                      }}
                      className="flex flex-col items-center gap-2"
                    >
                      <span className="flex h-[56px] w-[56px] items-center justify-center rounded-full bg-[#F1FAF9] text-[#0D3B32]">
                        <Headphones className="h-[22px] w-[22px]" />
                      </span>
                      <span className="text-[11px] font-semibold text-[#111C16] text-center leading-tight">
                        {language === 'km' ? 'ជំនួយ' : 'Support'}
                      </span>
                    </motion.button>

                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.88 }}
                      onClick={() => {
                        setShowShortcutsSheet(false);
                        setEvHubProgramMode('rent');
                        setEvHubLoanBankId(undefined);
                        setEvDriverHubTab('manufacturers');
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
                        setShowShortcutsSheet(false);
                        setEvDriverHubTab('banks');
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
                        setShowShortcutsSheet(false);
                        setShowTrackingView(true);
                      }}
                      className="flex flex-col items-center gap-2"
                    >
                      <span className="relative flex h-[56px] w-[56px] items-center justify-center rounded-full bg-[#FFFBEB] border border-[#FDE68A] text-[#B45309]">
                        <Activity className="h-[22px] w-[22px]" />
                        {trackedBadgeCount > 0 && (
                          <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#00B14F] px-1 font-mono text-[10px] font-extrabold text-white ring-2 ring-white">
                            {trackedBadgeCount}
                          </span>
                        )}
                      </span>
                      <span className="text-[11px] font-bold text-[#B45309] text-center leading-tight">
                        {language === 'km' ? 'តាមដាន' : 'Tracking'}
                      </span>
                    </motion.button>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Full-Screen Activity Tracking Overlay (Banking, Manufacturer, Earnings, EV Charging) */}
          <AnimatePresence>
            {showTrackingView && (
              <ActivityTrackingView
                key="overlay_tracking"
                profile={profile}
                language={language}
                availableEarningsUsd={availableEarningsUsd}
                availableEarningsKhr={availableEarningsKhr}
                trips={trips}
                partnerApplications={partnerApplications}
                chargingRecords={chargingRecords}
                walletEvents={walletEvents}
                rentTrialClosedForever={rentTrialClosedForever}
                onCloseRentTrialForever={handleCloseRentTrialForever}
                onResetRentTrialDemo={handleResetRentTrialDemo}
                onAdvanceApplicationStep={handleAdvanceApplicationStep}
                onOpenEvManufacturers={() => {
                  setShowTrackingView(false);
                  setEvHubProgramMode(rentTrialClosedForever ? 'drive_to_own' : 'rent');
                  setEvHubLoanBankId(undefined);
                  setEvDriverHubTab('manufacturers');
                }}
                onOpenEvBanks={() => {
                  setShowTrackingView(false);
                  setEvDriverHubTab('banks');
                }}
                onOpenEvChargingMap={() => {
                  setShowTrackingView(false);
                  setExplorerInitialCategory('ev');
                  setExplorerInitialRoamingStationId(null);
                  setShowGrabMapsExplorer(true);
                }}
                onOpenEarnings={() => {
                  setShowTrackingView(false);
                  setEarningsSubTab('overview');
                  setActiveTab('earnings');
                }}
                onBack={() => setShowTrackingView(false)}
              />
            )}
          </AnimatePresence>

          {/* Full-Screen Bank Loan Partners Overlay (កម្ចីធនាគារ) */}
          <AnimatePresence>
            {evDriverHubTab === 'banks' && (
              <BankLoanPartnersView
                key="overlay_bank_loan_partners"
                language={language}
                activeTrackedPlan={activeTrackedPlan}
                onOpenTracking={() => {
                  setEvDriverHubTab(null);
                  setShowTrackingView(true);
                }}
                onSelectBankForEvLoan={(bankId) => {
                  if (activeTrackedPlan) return;
                  setEvHubLoanBankId(bankId);
                  setEvHubProgramMode('loan');
                  setEvDriverHubTab('manufacturers');
                }}
                onOpenEvCatalog={() => {
                  if (activeTrackedPlan) return;
                  setEvHubLoanBankId(undefined);
                  setEvHubProgramMode('loan');
                  setEvDriverHubTab('manufacturers');
                }}
                onBack={() => setEvDriverHubTab(null)}
              />
            )}
          </AnimatePresence>

          {/* Full-Screen EV Driver Partners Hub Overlay (យានយន្ត EV) */}
          <AnimatePresence>
            {evDriverHubTab && evDriverHubTab !== 'banks' && (
              <EvDriverHubView
                key={`overlay_ev_driver_${evDriverHubTab}_${evHubProgramMode}_${evHubLoanBankId ?? 'default'}`}
                profile={profile}
                language={language}
                driverEarningsKhr={availableEarningsKhr}
                initialTab={evDriverHubTab}
                initialProgramMode={
                  rentTrialClosedForever && evHubProgramMode === 'rent'
                    ? 'loan'
                    : evHubProgramMode
                }
                initialBankId={evHubLoanBankId}
                rentTrialClosedForever={rentTrialClosedForever}
                activeTrackedPlan={activeTrackedPlan}
                onTrackApplication={handleTrackPartnerApplication}
                onOpenTracking={() => {
                  setEvDriverHubTab(null);
                  setShowTrackingView(true);
                }}
                onOpenEvMap={(stationId) => {
                  setEvDriverHubTab(null);
                  setExplorerInitialCategory('ev');
                  setExplorerInitialRoamingStationId(stationId ?? null);
                  setShowGrabMapsExplorer(true);
                }}
                onOpenEarnings={() => {
                  setEvDriverHubTab(null);
                  setEarningsSubTab('overview');
                  setActiveTab('earnings');
                }}
                onBack={() => setEvDriverHubTab(null)}
              />
            )}
          </AnimatePresence>

          {/* Panel 3: Full-Screen GrabMaps Explorer */}
          <AnimatePresence>
            {showGrabMapsExplorer && (
              <GrabMapsExplorerView
                key="overlay_explorer"
                language={language}
                khrExchangeRate={profile.khrExchangeRate}
                driverEarningsKhr={availableEarningsKhr}
                initialDriverPos={explorerInitialPos}
                initialCategory={explorerInitialCategory}
                initialRoamingStationId={explorerInitialRoamingStationId}
                onSelectDestination={(place) => {
                  setActiveDestination(place);
                  setShiftActive(true);
                  setShowGrabMapsExplorer(false);
                  setExplorerInitialCategory(null);
                  setExplorerInitialRoamingStationId(null);
                }}
                onOpenEarnings={() => {
                  setShowGrabMapsExplorer(false);
                  setExplorerInitialCategory(null);
                  setExplorerInitialRoamingStationId(null);
                  setEarningsSubTab('overview');
                  setActiveTab('earnings');
                }}
                onLogChargingExpense={(summary) => {
                  const completedAt = new Date().toLocaleTimeString('en-US', {
                    hour: '2-digit',
                    minute: '2-digit',
                  });
                  setChargingRecords((prev) => [
                    {
                      id: `chg_${Date.now()}`,
                      stationName: summary.stationName,
                      partner: summary.partner,
                      kwhDelivered: summary.kwhDelivered,
                      finalSocPct: summary.finalSocPct,
                      originalPriceKhr: summary.originalPriceKhr,
                      discountPercent: summary.discountPercent,
                      finalPriceKhr: summary.costKhr,
                      costUsd: summary.costUsd,
                      completedAt,
                    },
                    ...prev,
                  ]);
                  void handleAddManualExpense({
                    category: 'fuel',
                    description: `EV Charge · ${summary.partner} — ${summary.stationName} (${summary.kwhDelivered.toFixed(1)} kWh · ${summary.finalSocPct}%)`,
                    amountUsd: summary.costUsd,
                    taxDeductible: true,
                    expenseDate: getTodayIsoDate(),
                  });
                }}
                onBack={() => {
                  setShowGrabMapsExplorer(false);
                  setExplorerInitialCategory(null);
                  setExplorerInitialRoamingStationId(null);
                }}
              />
            )}
          </AnimatePresence>

          {/* Full-Screen Trip History View */}
          <AnimatePresence>
            {showTripHistory && (
              <TripHistoryView
                key="overlay_history"
                language={language}
                profile={profile}
                trips={trips}
                onInspectTrip={handleInspectTripOnMap}
                onBack={() => setShowTripHistory(false)}
              />
            )}
          </AnimatePresence>

          {/* Full-Screen Support Centre View */}
          <AnimatePresence>
            {showSupportCentre && (
              <SupportCentreView
                key="overlay_support"
                language={language}
                onOpenInbox={() => setActiveTab('inbox')}
                onBack={() => setShowSupportCentre(false)}
              />
            )}
          </AnimatePresence>

          {/* Diagnostic Check Bottom Sheet */}
          <AnimatePresence>
            {showDiagnostic && (
              <DiagnosticSheet
                key="overlay_diagnostic"
                language={language}
                onClose={() => setShowDiagnostic(false)}
              />
            )}
          </AnimatePresence>

          {/* Global Toast Feedback (Bluetooth etc.) */}
          <AnimatePresence>
            {globalToast && (
              <motion.div
                key="global_toast"
                initial={{ opacity: 0, y: -16, scale: 0.94 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -12, scale: 0.94 }}
                transition={{ type: 'spring', stiffness: 460, damping: 32 }}
                className="pointer-events-none absolute top-16 left-5 right-5 z-50 flex justify-center"
              >
                <div className="rounded-full bg-[#111C16] px-4 py-2 text-xs font-semibold text-white shadow-lg">
                  {globalToast}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          </>
          )}
        </APIProvider>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <GrabDriverMobileApp />
      </MotionConfig>
    </ErrorBoundary>
  );
}
