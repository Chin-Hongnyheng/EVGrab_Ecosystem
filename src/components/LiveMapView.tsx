import React, { useCallback, useEffect, useState } from 'react';
import {
  AdvancedMarker,
  InfoWindow,
  Map as GoogleMap,
  Pin,
  useMap,
  type MapMouseEvent,
} from '@vis.gl/react-google-maps';
import {
  BarChart3,
  Car,
  CheckCircle2,
  CloudRain,
  Compass,
  Loader2,
  MapPin,
  MoreHorizontal,
  Navigation,
  Power,
  Star,
  TrendingUp,
  X,
  Zap,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { User } from 'firebase/auth';
import { COPY } from '../i18n';
import {
  calculateTripFinancials,
  formatKhr,
  formatUsd,
  getTodayIsoDate,
  type DriverProfile,
  type Language,
  type NavTab,
  type RouteCalculationSummary,
  type SelectedPlacePoint,
  type ServiceClass,
} from '../types';
import type { NewTripInput } from '../firebase';
import { PlaceSearchInput } from './PlaceSearchInput';
import { RouteOverlay } from './RouteOverlay';
import type { ServiceAvailabilityState } from './ServiceTypesView';

interface CambodiaDispatchJob {
  id: string;
  passengerName: string;
  serviceLabel: string;
  serviceClass: ServiceClass;
  paymentMethod: 'ABA KHQR' | 'Cash';
  pickup: SelectedPlacePoint;
  dropoff: SelectedPlacePoint;
  distanceKm: number;
  durationMin: number;
  fareUsd: number;
}

const PHNOM_PENH_DISPATCH_POOL: CambodiaDispatchJob[] = [
  {
    id: 'kh_job_1',
    passengerName: 'Sokha Meas',
    serviceLabel: 'JustGrab',
    serviceClass: 'GrabCar',
    paymentMethod: 'ABA KHQR',
    pickup: { label: 'AEON Mall Phnom Penh', lat: 11.5477, lng: 104.9334 },
    dropoff: { label: 'BKK1 · Street 278', lat: 11.5535, lng: 104.9255 },
    distanceKm: 3.4,
    durationMin: 12,
    fareUsd: 3.25,
  },
  {
    id: 'kh_job_2',
    passengerName: 'Dara Chhim',
    serviceLabel: 'GrabCar',
    serviceClass: 'GrabCar',
    paymentMethod: 'Cash',
    pickup: { label: 'Vattanac Capital Tower', lat: 11.5729, lng: 104.9201 },
    dropoff: { label: 'Phnom Penh Intl Airport (PNH)', lat: 11.5466, lng: 104.8441 },
    distanceKm: 11.8,
    durationMin: 31,
    fareUsd: 9.5,
  },
  {
    id: 'kh_job_3',
    passengerName: 'Sreymom Keo',
    serviceLabel: 'GrabTukTuk',
    serviceClass: 'GrabTukTuk',
    paymentMethod: 'ABA KHQR',
    pickup: { label: 'Central Market (Phsar Thmei)', lat: 11.5695, lng: 104.9212 },
    dropoff: { label: 'Riverside · Sisowath Quay', lat: 11.5681, lng: 104.9314 },
    distanceKm: 2.1,
    durationMin: 9,
    fareUsd: 1.75,
  },
];

interface LiveMapViewProps {
  profile: DriverProfile;
  user: User | null;
  language: Language;
  shiftActive: boolean;
  shiftSeconds: number;
  autoAccept: boolean;
  serviceAvailability: ServiceAvailabilityState;
  onToggleShift: () => void;
  onToggleAutoAccept: () => void;
  onToggleLanguage: () => void;
  onNavigate: (tab: NavTab) => void;
  onOpenServices: () => void;
  onOpenDestination: () => void;
  onOpenAutoAcceptSettings: () => void;
  onOpenShortcuts: () => void;
  onOpenExplorer: (driverPos: { lat: number; lng: number } | null) => void;
  activeDestination: SelectedPlacePoint | null;
  onClearDestination: () => void;
  onLogTrip: (trip: NewTripInput) => Promise<void>;
  inspectedRoute: {
    pickup: SelectedPlacePoint;
    dropoff: SelectedPlacePoint;
    serviceType: ServiceClass;
  } | null;
  onClearInspectedRoute: () => void;
}

const DEFAULT_CENTER = { lat: 11.5564, lng: 104.9282 };

function formatDurationClock(totalSeconds: number): string {
  const hrs = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = totalSeconds % 60;
  return [hrs, mins, secs].map((n) => String(n).padStart(2, '0')).join(':');
}

const MapRecenterController: React.FC<{ target: { lat: number; lng: number } | null }> = ({
  target,
}) => {
  const map = useMap();
  const targetLat = target?.lat ?? null;
  const targetLng = target?.lng ?? null;

  useEffect(() => {
    if (map && targetLat !== null && targetLng !== null) {
      map.panTo({ lat: targetLat, lng: targetLng });
      map.setZoom(14);
    }
  }, [map, targetLat, targetLng]);

  return null;
};

/**
 * Exact Homepage matching the attached Grab Driver screenshot (image_487b401f.png).
 * Zero extra panels on the map canvas — Route Planner, Service Types, and More tools
 * open cleanly as native mobile bottom sheets when tapped.
 */
export const LiveMapView: React.FC<LiveMapViewProps> = ({
  profile,
  user,
  language,
  shiftActive,
  shiftSeconds,
  autoAccept,
  serviceAvailability,
  onToggleShift,
  onToggleAutoAccept,
  onToggleLanguage,
  onNavigate,
  onOpenServices,
  onOpenDestination,
  onOpenAutoAcceptSettings,
  onOpenShortcuts,
  onOpenExplorer,
  activeDestination,
  onClearDestination,
  onLogTrip,
  inspectedRoute,
  onClearInspectedRoute,
}) => {
  const t = COPY[language];

  const [driverPos, setDriverPos] = useState<{ lat: number; lng: number } | null>(null);
  const [gpsTracking, setGpsTracking] = useState(false);
  const [recenterTarget, setRecenterTarget] = useState<{ lat: number; lng: number } | null>(null);

  const [pickup, setPickup] = useState<SelectedPlacePoint | null>(null);
  const [dropoff, setDropoff] = useState<SelectedPlacePoint | null>(null);
  const [activeInfoWindow, setActiveInfoWindow] = useState<'driver' | 'pickup' | 'dropoff' | null>(
    null
  );

  const [serviceType, setServiceType] = useState<ServiceClass>(profile.serviceClass);
  const [surgeMultiplier, setSurgeMultiplier] = useState<number>(1.0);
  const [customFareInput, setCustomFareInput] = useState<string>('');
  const [tipInput, setTipInput] = useState<string>('0');

  const [routeSummary, setRouteSummary] = useState<RouteCalculationSummary | null>(null);
  const [routeLoading, setRouteLoading] = useState(false);
  const [routeError, setRouteError] = useState<string | null>(null);

  const [savingTrip, setSavingTrip] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Live Cambodia Auto Accept job state (only active when driver is Online + Auto Accept ON)
  const [incomingJob, setIncomingJob] = useState<CambodiaDispatchJob | null>(null);
  const [autoAcceptCountdown, setAutoAcceptCountdown] = useState<number>(3);
  const [activeJob, setActiveJob] = useState<CambodiaDispatchJob | null>(null);
  const [dispatchIdx, setDispatchIdx] = useState<number>(0);

  // Native mobile slide-up sheets (only open when user taps destination logger or weather icon)
  const [activeSheet, setActiveSheet] = useState<'destination' | 'weather' | null>(null);

  useEffect(() => {
    setServiceType(profile.serviceClass);
  }, [profile.serviceClass]);

  // Clear live job states if driver goes offline
  useEffect(() => {
    if (!shiftActive) {
      setIncomingJob(null);
      setActiveJob(null);
    }
  }, [shiftActive]);

  // When Online + Auto Accept is ON (and no current job), dispatch a realistic Phnom Penh booking
  useEffect(() => {
    if (!shiftActive || !autoAccept || incomingJob || activeJob || activeDestination) return;
    const timer = window.setTimeout(() => {
      const candidate = PHNOM_PENH_DISPATCH_POOL[dispatchIdx % PHNOM_PENH_DISPATCH_POOL.length];
      const activeTierLabel = serviceAvailability.grabEv
        ? 'GrabEV'
        : serviceAvailability.justGrab
        ? 'JustGrab'
        : serviceAvailability.grabCar
        ? 'GrabCar'
        : serviceAvailability.grabSuv
        ? 'GrabCar Plus / SUV'
        : serviceAvailability.grabTukTuk
        ? 'GrabTukTuk'
        : serviceAvailability.grabRemorque
        ? 'GrabRemorque'
        : candidate.serviceLabel;
      const mappedClass: ServiceClass =
        activeTierLabel === 'GrabTukTuk' || activeTierLabel === 'GrabRemorque'
          ? 'GrabTukTuk'
          : 'GrabCar';

      setIncomingJob({
        ...candidate,
        id: `${candidate.id}_${Date.now()}`,
        serviceLabel: activeTierLabel,
        serviceClass: mappedClass,
      });
      setAutoAcceptCountdown(3);
      setDispatchIdx((prev) => prev + 1);
    }, 2400);

    return () => window.clearTimeout(timer);
  }, [shiftActive, autoAccept, incomingJob, activeJob, activeDestination, dispatchIdx, serviceAvailability]);

  // Auto-accept 3-second countdown
  useEffect(() => {
    if (!incomingJob) return;
    if (autoAcceptCountdown <= 0) {
      setActiveJob(incomingJob);
      setIncomingJob(null);
      setToastMessage(
        language === 'km'
          ? `បានទទួលការកក់ ${incomingJob.serviceLabel} ដោយស្វ័យប្រវត្តិ`
          : `Auto-accepted ${incomingJob.serviceLabel} booking`
      );
      window.setTimeout(() => setToastMessage(null), 3000);
      return;
    }
    const tick = window.setTimeout(() => {
      setAutoAcceptCountdown((c) => c - 1);
    }, 1000);
    return () => window.clearTimeout(tick);
  }, [incomingJob, autoAcceptCountdown, language]);

  const handleCompleteActiveJob = useCallback(async () => {
    if (!activeJob) return;
    setSavingTrip(true);
    try {
      const calc = calculateTripFinancials(
        activeJob.distanceKm,
        activeJob.durationMin,
        activeJob.serviceClass,
        profile,
        activeJob.fareUsd
      );
      await onLogTrip({
        pickupLabel: activeJob.pickup.label,
        dropoffLabel: activeJob.dropoff.label,
        pickupLat: activeJob.pickup.lat,
        pickupLng: activeJob.pickup.lng,
        dropoffLat: activeJob.dropoff.lat,
        dropoffLng: activeJob.dropoff.lng,
        serviceType: activeJob.serviceClass,
        distanceKm: activeJob.distanceKm,
        durationMin: activeJob.durationMin,
        grossFare: calc.grossFare,
        tipAmount: 0,
        commissionAmount: calc.commissionAmount,
        fuelCost: calc.fuelCost,
        maintenanceCost: calc.maintenanceCost,
        netProfit: calc.netProfit,
        status: 'completed',
        tripDate: getTodayIsoDate(),
      });
      setToastMessage(
        language === 'km'
          ? `បញ្ចប់ជើងជោគជ័យ +${formatUsd(calc.netProfit)} (${formatKhr(calc.netProfit, profile.khrExchangeRate)})`
          : `Trip completed +${formatUsd(calc.netProfit)} net`
      );
      window.setTimeout(() => setToastMessage(null), 3500);
      setActiveJob(null);
    } finally {
      setSavingTrip(false);
    }
  }, [activeJob, profile, onLogTrip, language]);

  useEffect(() => {
    if (inspectedRoute) {
      setPickup(inspectedRoute.pickup);
      setDropoff(inspectedRoute.dropoff);
      setServiceType(inspectedRoute.serviceType);
      setCustomFareInput('');
      setActiveSheet('destination');
      onClearInspectedRoute();
    }
  }, [inspectedRoute, onClearInspectedRoute]);

  const effectiveOrigin: SelectedPlacePoint | null =
    pickup ??
    activeJob?.pickup ??
    (activeDestination
      ? {
          label: language === 'km' ? 'ទីតាំងបច្ចុប្បន្ន' : 'Current Location',
          lat: (driverPos ?? DEFAULT_CENTER).lat,
          lng: (driverPos ?? DEFAULT_CENTER).lng,
        }
      : null);

  const effectiveDestination: SelectedPlacePoint | null =
    dropoff ?? activeJob?.dropoff ?? activeDestination;

  useEffect(() => {
    if (!gpsTracking) return;
    if (!navigator.geolocation) {
      setGpsTracking(false);
      return;
    }

    const watchId = navigator.geolocation.watchPosition(
      (position) => {
        setDriverPos({
          lat: Number(position.coords.latitude.toFixed(6)),
          lng: Number(position.coords.longitude.toFixed(6)),
        });
      },
      () => {
        setGpsTracking(false);
      },
      { enableHighAccuracy: true, maximumAge: 5000, timeout: 10000 }
    );

    return () => {
      navigator.geolocation.clearWatch(watchId);
    };
  }, [gpsTracking]);

  const handleUseCurrentGps = useCallback((asPickup: boolean) => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const coords = {
          lat: Number(position.coords.latitude.toFixed(6)),
          lng: Number(position.coords.longitude.toFixed(6)),
        };
        setDriverPos(coords);
        setRecenterTarget(coords);
        setGpsTracking(true);
        if (asPickup) {
          setPickup({
            label: `GPS (${coords.lat.toFixed(4)}, ${coords.lng.toFixed(4)})`,
            lat: coords.lat,
            lng: coords.lng,
          });
        }
      },
      () => {
        setRecenterTarget(DEFAULT_CENTER);
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  }, []);

  const handleMapClick = useCallback(
    (event: MapMouseEvent) => {
      if (activeSheet !== 'destination') return;
      const latLng = event.detail.latLng;
      if (!latLng) return;
      const lat = Number(latLng.lat.toFixed(6));
      const lng = Number(latLng.lng.toFixed(6));
      const label = `Pinned (${lat.toFixed(4)}, ${lng.toFixed(4)})`;
      if (!pickup) {
        setPickup({ label, lat, lng });
      } else {
        setDropoff({ label, lat, lng });
      }
    },
    [activeSheet, pickup]
  );

  const distanceKm = routeSummary ? Number((routeSummary.distanceMeters / 1000).toFixed(2)) : 0;
  const durationMin = routeSummary ? Math.max(1, Math.round(routeSummary.durationMillis / 60000)) : 0;

  const parsedCustomFare =
    customFareInput.trim() !== '' && Number.isFinite(Number(customFareInput))
      ? Number(customFareInput)
      : undefined;
  const parsedTip = Number.isFinite(Number(tipInput)) ? Math.max(0, Number(tipInput)) : 0;

  const financials = calculateTripFinancials(
    distanceKm,
    durationMin,
    serviceType,
    profile,
    parsedCustomFare,
    parsedTip,
    surgeMultiplier
  );

  const handleCompleteTrip = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pickup || !dropoff || distanceKm <= 0) return;

    setSavingTrip(true);
    try {
      await onLogTrip({
        pickupLabel: pickup.label,
        dropoffLabel: dropoff.label,
        pickupLat: pickup.lat,
        pickupLng: pickup.lng,
        dropoffLat: dropoff.lat,
        dropoffLng: dropoff.lng,
        serviceType,
        distanceKm,
        durationMin,
        grossFare: financials.grossFare,
        tipAmount: financials.tipAmount,
        commissionAmount: financials.commissionAmount,
        fuelCost: financials.fuelCost,
        maintenanceCost: financials.maintenanceCost,
        netProfit: financials.netProfit,
        status: 'completed',
        tripDate: getTodayIsoDate(),
      });

      setToastMessage(
        language === 'km'
          ? `បានកត់ត្រាជើង +${formatUsd(financials.netProfit)}`
          : `Trip logged (+${formatUsd(financials.netProfit)} net)`
      );
      window.setTimeout(() => setToastMessage(null), 3500);
      setPickup(null);
      setDropoff(null);
      setCustomFareInput('');
      setTipInput('0');
      setSurgeMultiplier(1.0);
      setRouteSummary(null);
      setActiveSheet(null);
    } finally {
      setSavingTrip(false);
    }
  };

  const initials = (profile.displayName || 'SV')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="relative w-full h-full flex-1 overflow-hidden bg-[#EAF1EC]">
      {/* Full-Bleed Live Google Map */}
      <GoogleMap
        defaultCenter={DEFAULT_CENTER}
        defaultZoom={12.8}
        mapId="DEMO_MAP_ID"
        gestureHandling="greedy"
        streetViewControl={false}
        mapTypeControl={false}
        fullscreenControl={false}
        zoomControl={false}
        onClick={handleMapClick}
        internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
        style={{ width: '100%', height: '100%' }}
      >
        <MapRecenterController target={recenterTarget} />

        <RouteOverlay
          origin={effectiveOrigin}
          destination={effectiveDestination}
          travelMode="DRIVING"
          onRouteSummary={setRouteSummary}
          onLoadingChange={setRouteLoading}
          onErrorChange={setRouteError}
        />

        {/* Exact Blue-Bordered White Navigation Arrow Marker from Screenshot */}
        <AdvancedMarker
          position={driverPos ?? DEFAULT_CENTER}
          title={profile.displayName}
          onClick={() => setActiveInfoWindow('driver')}
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-full border-[2.5px] border-[#007AFF] bg-white shadow-lg">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M12 2L4.5 20.5L12 16.5L19.5 20.5L12 2Z" fill="#007AFF" />
            </svg>
          </div>
        </AdvancedMarker>

        {pickup && (
          <AdvancedMarker
            position={{ lat: pickup.lat, lng: pickup.lng }}
            title={`Pickup: ${pickup.label}`}
            onClick={() => setActiveInfoWindow('pickup')}
          >
            <Pin background="#00B14F" borderColor="#006837" glyphColor="#FFFFFF" glyphText="A" />
          </AdvancedMarker>
        )}

        {effectiveDestination && (
          <AdvancedMarker
            position={{ lat: effectiveDestination.lat, lng: effectiveDestination.lng }}
            title={`Dropoff: ${effectiveDestination.label}`}
            onClick={() => setActiveInfoWindow('dropoff')}
          >
            <Pin background="#EF4444" borderColor="#991B1B" glyphColor="#FFFFFF" glyphText="B" />
          </AdvancedMarker>
        )}

        {activeInfoWindow === 'driver' && (
          <InfoWindow
            position={driverPos ?? DEFAULT_CENTER}
            onCloseClick={() => setActiveInfoWindow(null)}
          >
            <div className="p-1 text-xs text-[#111C16]">
              <p className="font-bold">{profile.displayName}</p>
              <p className="text-[#5C7065]">{profile.vehiclePlate}</p>
            </div>
          </InfoWindow>
        )}
      </GoogleMap>

      {/* Top Overlay: Exact Left Earnings Pill + Exact Right Driver Avatar & Star Rating Pill */}
      <div className="pointer-events-none absolute top-3.5 left-3.5 right-3.5 flex items-start justify-between z-10">
        <button
          type="button"
          onClick={() => onNavigate('earnings')}
          className="pointer-events-auto inline-flex min-h-[44px] items-center gap-2 rounded-full bg-white px-4 py-2 text-[15px] font-bold text-[#111C16] shadow-[0_3px_12px_rgba(0,0,0,0.14)] active:scale-[0.98] transition-transform whitespace-nowrap"
        >
          <BarChart3 className="h-4 w-4 text-[#111C16] stroke-[2.5]" />
          <span>{t.navEarnings}</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('account')}
          className="pointer-events-auto flex flex-col items-center active:scale-[0.98] transition-transform"
          aria-label="Driver Account"
        >
          {user?.photoURL ? (
            <img
              src={user.photoURL}
              alt={profile.displayName}
              referrerPolicy="no-referrer"
              className="h-[54px] w-[54px] rounded-full border-2 border-white object-cover shadow-md"
            />
          ) : (
            <div className="flex h-[54px] w-[54px] items-center justify-center rounded-full border-2 border-white bg-[#00B14F] text-base font-extrabold text-white shadow-md">
              {initials}
            </div>
          )}
          <span className="-mt-2.5 inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-0.5 text-[13px] font-bold text-[#111C16] shadow-md font-mono tabular-nums">
            <Star className="h-3.5 w-3.5 fill-[#F59E0B] text-[#F59E0B]" />
            {profile.rating.toFixed(2)}
          </span>
        </button>
      </div>

      {/* Toast confirmation after trip logged */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -14, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.94 }}
            transition={{ type: 'spring', stiffness: 460, damping: 32 }}
            className="pointer-events-none absolute top-[74px] left-4 right-4 z-20 flex items-center justify-center"
          >
            <div className="inline-flex items-center gap-2 rounded-full bg-[#111C16] px-4 py-2 text-xs font-bold text-white shadow-lg">
              <CheckCircle2 className="h-4 w-4 text-[#00B14F]" />
              <span>{toastMessage}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Right-Side Floating Circular Weather & GPS Buttons (Exact Position above bottom cards) */}
      <div
        className={`pointer-events-none absolute right-3.5 flex flex-col items-center gap-3 z-10 transition-all ${
          activeDestination || incomingJob || activeJob ? 'bottom-[265px]' : 'bottom-[206px]'
        }`}
      >
        <button
          type="button"
          onClick={() => setActiveSheet(activeSheet === 'weather' ? null : 'weather')}
          aria-label="Weather alert"
          className={`pointer-events-auto flex h-[48px] w-[48px] items-center justify-center rounded-full shadow-[0_3px_12px_rgba(0,0,0,0.16)] transition-colors ${
            activeSheet === 'weather' ? 'bg-[#111C16] text-white' : 'bg-white text-[#111C16]'
          }`}
        >
          <CloudRain className="h-5 w-5" />
        </button>

        <motion.button
          type="button"
          whileTap={{ scale: 0.9 }}
          onClick={() => onOpenExplorer(driverPos)}
          aria-label={language === 'km' ? 'រុករកក្នុង GrabMaps' : 'Explore GrabMaps'}
          className="pointer-events-auto flex h-[48px] w-[48px] items-center justify-center rounded-full bg-white text-[#111C16] shadow-[0_3px_12px_rgba(0,0,0,0.16)] active:bg-[#F5FAF7] transition-colors"
        >
          <Navigation className="h-5 w-5 fill-current" />
        </motion.button>
      </div>

      {/* Bottom Stack Matching Attached Screenshots Pixel-for-Pixel */}
      <div className="pointer-events-none absolute bottom-2 left-2.5 right-2.5 flex flex-col items-center gap-2.5 z-10">
        {/* 1. Power Control: Circular Left Green Power Button in Step 4 My Destination mode, or Centered Pill normally */}
        <AnimatePresence mode="wait">
          {activeDestination ? (
            <motion.div
              key="power_circle"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              transition={{ type: 'spring', stiffness: 440, damping: 30 }}
              className="w-full flex items-center justify-start px-1"
            >
              <button
                type="button"
                onClick={() => {
                  onClearDestination();
                  if (shiftActive) onToggleShift();
                }}
                aria-label={t.goOffline}
                className="pointer-events-auto flex h-[48px] w-[48px] items-center justify-center rounded-full bg-[#00B14F] text-white shadow-[0_4px_14px_rgba(0,177,79,0.4)]"
              >
                <Power className="h-5 w-5 stroke-[2.5]" />
              </button>
            </motion.div>
          ) : (
            <motion.button
              key="power_pill"
              layout
              type="button"
              onClick={onToggleShift}
              whileTap={{ scale: 0.94 }}
              transition={{ type: 'spring', stiffness: 480, damping: 30 }}
              className={`pointer-events-auto inline-flex min-h-[52px] items-center justify-center gap-2.5 rounded-full px-8 py-3 text-[17px] font-bold text-white shadow-[0_6px_18px_rgba(0,0,0,0.28)] whitespace-nowrap ${
                shiftActive
                  ? 'bg-[#00B14F] shadow-[0_6px_20px_rgba(0,177,79,0.38)]'
                  : 'bg-[#181B1A]'
              }`}
            >
              <Power className="h-5 w-5 stroke-[2.4]" />
              <span>{shiftActive ? t.goOffline : t.goOnline}</span>
              {shiftActive && (
                <span className="font-mono text-xs font-semibold text-white/90 tabular-nums">
                  {formatDurationClock(shiftSeconds)}
                </span>
              )}
            </motion.button>
          )}
        </AnimatePresence>

        {/* 2. Separate White Status Card: Incoming Auto-Accept / Active Job / Active Destination / Normal Strip */}
        <AnimatePresence mode="wait">
          {incomingJob ? (
            <motion.div
              key="card_incoming"
              initial={{ opacity: 0, y: 18, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.96 }}
              transition={{ type: 'spring', stiffness: 420, damping: 32 }}
              className="pointer-events-auto w-full rounded-2xl bg-white p-3.5 shadow-[0_6px_22px_rgba(0,0,0,0.18)] border-2 border-[#00B14F]"
            >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <span className="inline-flex items-center gap-1 rounded-full bg-[#ECF8F1] px-2.5 py-0.5 text-[11px] font-bold text-[#00873C]">
                  <Zap className="h-3 w-3 fill-[#00B14F] text-[#00B14F]" />
                  {language === 'km'
                    ? `ទទួលស្វ័យប្រវត្តិ (${autoAcceptCountdown}វ)`
                    : `Auto-accepting (${autoAcceptCountdown}s)`}
                </span>
                <span className="text-[12px] font-bold text-[#111C16] truncate">
                  {incomingJob.serviceLabel}
                </span>
              </div>
              <span className="font-mono text-[14px] font-extrabold text-[#00873C] tabular-nums shrink-0">
                {formatUsd(incomingJob.fareUsd)}
              </span>
            </div>

            <div className="mt-2 space-y-1 text-[12.5px] text-[#37413B]">
              <p className="truncate font-semibold text-[#111C16]">
                ● {incomingJob.pickup.label}
              </p>
              <p className="truncate text-[#5C7065]">
                → {incomingJob.dropoff.label} · {incomingJob.paymentMethod}
              </p>
            </div>

            <div className="mt-2.5 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setIncomingJob(null)}
                className="rounded-full bg-[#F1F5F2] px-3.5 py-1.5 text-[12px] font-bold text-[#4A5D52]"
              >
                {language === 'km' ? 'បោះបង់' : 'Skip'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveJob(incomingJob);
                  setIncomingJob(null);
                }}
                className="rounded-full bg-[#00B14F] px-4 py-1.5 text-[12px] font-bold text-white"
              >
                {language === 'km' ? 'ទទួលភ្លាម' : 'Accept Now'}
              </button>
            </div>
          </motion.div>
        ) : activeJob ? (
          <motion.div
            key="card_active_job"
            initial={{ opacity: 0, y: 14, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
            className="pointer-events-auto w-full rounded-2xl bg-white shadow-[0_4px_18px_rgba(0,0,0,0.16)] overflow-hidden border border-[#DCE5DF]"
          >
            <div className="px-4 py-3 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="relative flex h-2.5 w-2.5 shrink-0">
                    <span className="animate-grab-ping absolute inline-flex h-full w-full rounded-full bg-[#00B14F]" />
                    <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#00B14F]" />
                  </span>
                  <span className="text-[13.5px] font-bold text-[#111C16] truncate">
                    {activeJob.passengerName} · {activeJob.serviceLabel}
                  </span>
                </div>
                <span className="font-mono text-[13.5px] font-extrabold text-[#00873C] tabular-nums shrink-0">
                  {formatUsd(activeJob.fareUsd)} ({formatKhr(activeJob.fareUsd, profile.khrExchangeRate)})
                </span>
              </div>
              <p className="text-[12px] text-[#5C7065] truncate">
                {activeJob.pickup.label} → {activeJob.dropoff.label} · {activeJob.paymentMethod}
              </p>
            </div>
            <div className="grid grid-cols-2 divide-x divide-[#ECEFEF] border-t border-[#ECEFEF]">
              <button
                type="button"
                onClick={() => setActiveJob(null)}
                className="py-2.5 text-center text-[13.5px] font-semibold text-[#5C7065] active:bg-[#F5F7F6]"
              >
                {language === 'km' ? 'លុបចោល' : 'Cancel'}
              </button>
              <button
                type="button"
                disabled={savingTrip}
                onClick={() => void handleCompleteActiveJob()}
                className="py-2.5 text-center text-[13.5px] font-bold text-[#00873C] active:bg-[#ECF8F1]"
              >
                {savingTrip
                  ? language === 'km'
                    ? 'កំពុងរក្សាទុក...'
                    : 'Saving...'
                  : language === 'km'
                  ? 'បញ្ចប់ជើង'
                  : 'Complete Trip'}
              </button>
            </div>
          </motion.div>
        ) : activeDestination ? (
          <motion.div
            key="card_destination"
            initial={{ opacity: 0, y: 14, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
            className="pointer-events-auto w-full rounded-2xl bg-white shadow-[0_2px_12px_rgba(0,0,0,0.12)] overflow-hidden"
          >
            <div className="flex items-center gap-2.5 px-4 py-3.5">
              <span className="relative flex h-3 w-3 shrink-0">
                <span className="animate-grab-ping absolute inline-flex h-full w-full rounded-full bg-[#00B14F]" />
                <span className="relative inline-flex h-3 w-3 rounded-full bg-[#00B14F]" />
              </span>
              <span className="text-[14.5px] font-bold text-[#111C16] truncate">
                {language === 'km'
                  ? `កំពុងស្វែងរកការងារឆ្ពោះទៅ៖ ${activeDestination.label}`
                  : `Finding jobs towards: ${activeDestination.label}`}
              </span>
            </div>
            <div className="grid grid-cols-2 divide-x divide-[#ECEFEF] border-t border-[#ECEFEF]">
              <button
                type="button"
                onClick={onClearDestination}
                className="py-3 text-center text-[14px] font-semibold text-[#0066CC] active:bg-[#F5F9FF]"
              >
                {language === 'km' ? 'បិទ' : 'Turn off'}
              </button>
              <button
                type="button"
                onClick={() => {
                  const originCoords = driverPos ?? DEFAULT_CENTER;
                  setPickup({
                    label: language === 'km' ? 'ទីតាំងបច្ចុប្បន្ន' : 'Current Location',
                    lat: originCoords.lat,
                    lng: originCoords.lng,
                  });
                  setDropoff(activeDestination);
                  setRecenterTarget({
                    lat: activeDestination.lat,
                    lng: activeDestination.lng,
                  });
                  setActiveSheet('destination');
                }}
                className="py-3 text-center text-[14px] font-semibold text-[#0066CC] active:bg-[#F5F9FF]"
              >
                {language === 'km' ? 'ដំណើរទៅកាន់' : 'Navigate to'}
              </button>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="card_status_strip"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.16 }}
            className="pointer-events-auto w-full rounded-2xl bg-white px-4 py-3.5 shadow-[0_2px_12px_rgba(0,0,0,0.1)] flex items-center justify-between gap-2"
          >
            <div className="flex items-center gap-3 min-w-0">
              <span className="relative flex h-3.5 w-3.5 shrink-0">
                {shiftActive && (
                  <span className="animate-grab-ping absolute inline-flex h-full w-full rounded-full bg-[#00B14F]" />
                )}
                <span
                  className={`relative inline-flex h-3.5 w-3.5 rounded-full transition-colors ${
                    shiftActive ? 'bg-[#00B14F]' : 'bg-[#D92D20]'
                  }`}
                />
              </span>
              <span className="text-[16px] font-bold text-[#111C16] truncate">
                {shiftActive ? t.youAreOnline : t.youAreOffline}
              </span>
            </div>
            {autoAccept && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#ECF8F1] px-2.5 py-0.5 text-[11px] font-bold text-[#00873C] shrink-0">
                <Zap className="h-3 w-3 fill-[#00B14F] text-[#00B14F]" />
                {language === 'km' ? 'ស្វ័យប្រវត្តិ' : 'Auto'}
              </span>
            )}
          </motion.div>
        )}
        </AnimatePresence>

        {/* 3. Separate White 4-Icon Quick-Action Tray Card */}
        <div className="pointer-events-auto w-full rounded-2xl bg-white px-2 py-3.5 shadow-[0_2px_12px_rgba(0,0,0,0.08)] grid grid-cols-4 gap-1">
          <button
            type="button"
            onClick={onOpenServices}
            className="flex flex-col items-center gap-2 active:scale-95 transition-transform"
          >
            <span className="flex h-[52px] w-[52px] items-center justify-center rounded-full bg-[#F1FAF9] text-[#0D3B32]">
              <Car className="h-[22px] w-[22px]" />
            </span>
            <span className="text-[11px] font-semibold text-[#111C16] text-center leading-tight truncate max-w-full px-0.5">
              {t.serviceTypes}
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenDestination}
            className="flex flex-col items-center gap-2 active:scale-95 transition-transform"
          >
            <span
              className={`flex h-[52px] w-[52px] items-center justify-center rounded-full transition-colors ${
                activeDestination
                  ? 'bg-[#00B14F] text-white'
                  : 'bg-[#F1FAF9] text-[#0D3B32]'
              }`}
            >
              <MapPin className="h-[22px] w-[22px]" />
            </span>
            <span className="text-[11px] font-semibold text-[#111C16] text-center leading-tight truncate max-w-full px-0.5">
              {t.myDestination}
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenAutoAcceptSettings}
            className="flex flex-col items-center gap-2 active:scale-95 transition-transform"
          >
            <span
              className={`flex h-[52px] w-[52px] items-center justify-center rounded-full transition-colors ${
                autoAccept ? 'bg-[#00B14F] text-white' : 'bg-[#F1FAF9] text-[#0D3B32]'
              }`}
            >
              <Zap className="h-[22px] w-[22px]" />
            </span>
            <span className="text-[11px] font-semibold text-[#111C16] text-center leading-tight truncate max-w-full px-0.5">
              {t.autoAccept}
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenShortcuts}
            className="flex flex-col items-center gap-2 active:scale-95 transition-transform"
          >
            <span className="flex h-[52px] w-[52px] items-center justify-center rounded-full bg-[#F1FAF9] text-[#0D3B32]">
              <MoreHorizontal className="h-[22px] w-[22px]" />
            </span>
            <span className="text-[11px] font-semibold text-[#111C16] text-center leading-tight truncate max-w-full px-0.5">
              {language === 'km' ? 'ផ្សេងៗ' : 'More'}
            </span>
          </button>
        </div>
      </div>

      {/* Native Mobile Bottom Sheets (Only visible when user taps one of the controls) */}
      <AnimatePresence>
        {activeSheet && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="absolute inset-0 z-30 bg-black/35 flex items-end"
            onClick={() => setActiveSheet(null)}
          >
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', stiffness: 420, damping: 36 }}
              className="w-full max-h-[82%] overflow-y-auto rounded-t-3xl bg-white p-5 shadow-2xl space-y-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mx-auto h-1 w-10 rounded-full bg-[#D5DDD8]" />

            {activeSheet === 'weather' && (
              <>
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-extrabold text-[#111C16]">
                    {language === 'km' ? 'អាកាសធាតុ និងសុវត្ថិភាពផ្លូវ' : 'Weather & Road Advisory'}
                  </h3>
                  <button
                    type="button"
                    onClick={() => setActiveSheet(null)}
                    className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F1F5F2]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <p className="text-sm text-[#4A5D52] leading-relaxed">
                  {language === 'km'
                    ? 'ភ្លៀងធ្លាក់ស្រាលនៅរាជធានីភ្នំពេញ។ តម្រូវការការកក់កើនឡើងនៅតំបន់កណ្តាល។ សូមបើកបរដោយប្រុងប្រយ័ត្ន។'
                    : 'Light showers forecast in Phnom Penh. Passenger demand is elevated in central districts. Drive safely.'}
                </p>
              </>
            )}

            {activeSheet === 'destination' && (
              <form onSubmit={handleCompleteTrip} className="space-y-3.5">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-extrabold text-[#111C16]">{t.routeSummary}</h3>
                  <button
                    type="button"
                    onClick={() => setActiveSheet(null)}
                    className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F1F5F2]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <PlaceSearchInput
                  label={language === 'km' ? 'ទីតាំងទទួលភ្ញៀវ (A)' : 'Pickup (A)'}
                  placeholder={t.pickupPlaceholder}
                  value={pickup}
                  onSelect={setPickup}
                  language={language}
                  markerVariant="pickup"
                  rightAction={
                    <button
                      type="button"
                      onClick={() => handleUseCurrentGps(true)}
                      className="inline-flex items-center gap-1 text-xs font-bold text-[#00873C]"
                    >
                      <Compass className="h-3 w-3" />
                      {t.useMyLocation}
                    </button>
                  }
                />

                <PlaceSearchInput
                  label={language === 'km' ? 'ទីតាំងទម្លាក់ភ្ញៀវ (B)' : 'Dropoff (B)'}
                  placeholder={t.dropoffPlaceholder}
                  value={dropoff}
                  onSelect={setDropoff}
                  language={language}
                  markerVariant="dropoff"
                />

                {routeLoading && (
                  <div className="flex items-center gap-2 text-xs text-[#4A5D52]">
                    <Loader2 className="h-4 w-4 animate-spin text-[#00B14F]" />
                    <span>Computing route...</span>
                  </div>
                )}

                {routeError && (
                  <p className="text-xs text-[#B91C1C] bg-[#FEF2F2] rounded-xl px-3 py-2">
                    {routeError}
                  </p>
                )}

                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-[11px] font-semibold text-[#5C7065] mb-1">
                      {t.actualFareUsd}
                    </label>
                    <input
                      type="number"
                      step="0.05"
                      min="0"
                      value={customFareInput}
                      onChange={(e) => setCustomFareInput(e.target.value)}
                      placeholder={distanceKm > 0 ? financials.suggestedFare.toFixed(2) : '0.00'}
                      className="w-full min-h-[40px] rounded-xl border border-[#DCE5DF] px-2.5 font-mono text-sm tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-[#5C7065] mb-1">
                      {t.tipUsd}
                    </label>
                    <input
                      type="number"
                      step="0.25"
                      min="0"
                      value={tipInput}
                      onChange={(e) => setTipInput(e.target.value)}
                      className="w-full min-h-[40px] rounded-xl border border-[#DCE5DF] px-2.5 font-mono text-sm tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-[#5C7065] mb-1">
                      {t.surge}
                    </label>
                    <select
                      value={surgeMultiplier}
                      onChange={(e) => {
                        setSurgeMultiplier(Number(e.target.value));
                        setCustomFareInput('');
                      }}
                      className="w-full min-h-[40px] rounded-xl border border-[#DCE5DF] px-2 font-mono text-sm"
                    >
                      <option value={1.0}>1.0x</option>
                      <option value={1.2}>1.2x</option>
                      <option value={1.5}>1.5x</option>
                      <option value={2.0}>2.0x</option>
                    </select>
                  </div>
                </div>

                {distanceKm > 0 && (
                  <div className="rounded-2xl bg-[#F5FAF7] p-3 text-xs space-y-1">
                    <div className="flex justify-between">
                      <span className="text-[#5C7065]">
                        {distanceKm.toFixed(1)} km · {durationMin} min
                      </span>
                      <span className="font-mono font-semibold text-[#B45309] tabular-nums">
                        Auto -{formatUsd(financials.totalAutoExpenses)}
                      </span>
                    </div>
                    <div className="flex justify-between items-baseline pt-1">
                      <span className="font-bold text-[#111C16]">{t.projectedNetProfit}</span>
                      <span className="font-mono text-base font-extrabold text-[#00873C] tabular-nums">
                        {formatUsd(financials.netProfit)} ({formatKhr(financials.netProfit, profile.khrExchangeRate)})
                      </span>
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={!pickup || !dropoff || distanceKm <= 0 || savingTrip}
                  className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 rounded-2xl bg-[#00B14F] px-4 py-3 text-sm font-bold text-white disabled:bg-[#C6D4CB]"
                >
                  {savingTrip ? <Loader2 className="h-4 w-4 animate-spin" /> : <TrendingUp className="h-4 w-4" />}
                  {t.completeAndLogTrip}
                </button>
              </form>
            )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
