import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AdvancedMarker,
  Map as GoogleMap,
  useMap,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import {
  ArrowLeft,
  Car,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Crosshair,
  Fuel,
  Heart,
  History,
  Layers,
  Loader2,
  Map as MapIcon,
  Navigation,
  Search,
  Send,
  Utensils,
  X,
  Zap,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useAutocompleteSuggestions } from '../hooks/useAutocompleteSuggestions';
import type { Language, RouteCalculationSummary, SelectedPlacePoint } from '../types';
import { RouteOverlay } from './RouteOverlay';
import {
  CAMBODIA_PARTNER_EV_STATIONS,
  EvChargingFlowView,
  formatDistanceLabel,
  formatRiel,
  getStationAvailability,
  PartnerEvRoamingSheet,
  type ConnectorStandard,
  type EvConnector,
  type EvPartnerNetwork,
  type PartnerEvStation,
} from './EvChargingFlowView';

interface GrabMapsExplorerViewProps {
  language: Language;
  khrExchangeRate?: number;
  driverEarningsKhr?: number;
  initialDriverPos?: { lat: number; lng: number } | null;
  initialCategory?: CategoryId | null;
  initialRoamingStationId?: string | null;
  onSelectDestination: (place: SelectedPlacePoint) => void;
  onOpenEarnings?: () => void;
  onLogChargingExpense?: (summary: {
    stationName: string;
    partner: EvPartnerNetwork;
    kwhDelivered: number;
    originalPriceKhr: number;
    discountPercent: number;
    costKhr: number;
    costUsd: number;
    finalSocPct: number;
  }) => void;
  onBack: () => void;
}

type CategoryId = 'parking' | 'ev' | 'gas' | 'food';
type EvPartnerFilter = 'all' | EvPartnerNetwork;
type EvDropdownMenu = 'all_stations' | 'roaming' | 'more' | null;

interface ExplorerPoi {
  id: string;
  name: string;
  address: string;
  lat: number;
  lng: number;
  category?: CategoryId;
  placeTypeLabel: string;
  distanceKm: number;
}

const DEFAULT_CENTER = { lat: 11.5564, lng: 104.9282 };
const STORAGE_RECENT_KEY = 'grab_driver_kh_explorer_recent_v1';
const STORAGE_SAVED_KEY = 'grab_driver_kh_explorer_saved_v1';

function isQuotaError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  return (
    msg.includes('RESOURCE_EXHAUSTED') ||
    msg.includes('OVER_QUERY_LIMIT') ||
    msg.includes('QuotaExceeded') ||
    msg.includes('429')
  );
}

function haversineKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const lat1 = (a.lat * Math.PI) / 180;
  const lat2 = (b.lat * Math.PI) / 180;
  const h =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  return 2 * R * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

function readStoredPois(storageKey: string): ExplorerPoi[] {
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeStoredPois(storageKey: string, items: ExplorerPoi[]): void {
  try {
    window.localStorage.setItem(storageKey, JSON.stringify(items));
  } catch {
    // Ignore storage quota issues
  }
}

const CATEGORY_CONFIG: Array<{
  id: CategoryId;
  labelKm: string;
  labelEn: string;
  searchQuery: string;
  typeTag: string;
}> = [
  {
    id: 'parking',
    labelKm: 'ចំណតរថយន្ត',
    labelEn: 'Parking',
    searchQuery: 'parking lot',
    typeTag: 'parking',
  },
  {
    id: 'ev',
    labelKm: 'ឆ្នាំងសាក EV',
    labelEn: 'EV Charger',
    searchQuery: 'EV charging station',
    typeTag: 'ev charger',
  },
  {
    id: 'gas',
    labelKm: 'ប្រេងឥន្ធនៈ',
    labelEn: 'Gas Station',
    searchQuery: 'gas station',
    typeTag: 'gas station',
  },
  {
    id: 'food',
    labelKm: 'ភោជនីយដ្ឋាន',
    labelEn: 'Food',
    searchQuery: 'restaurant',
    typeTag: 'restaurant',
  },
];

const CategoryGlyph: React.FC<{ category?: CategoryId; className?: string }> = ({
  category,
  className = 'h-3.5 w-3.5',
}) => {
  switch (category) {
    case 'ev':
      return <Zap className={className} />;
    case 'gas':
      return <Fuel className={className} />;
    case 'food':
      return <Utensils className={className} />;
    case 'parking':
    default:
      return <span className="text-[11px] font-black leading-none">P</span>;
  }
};

const ExplorerCameraController: React.FC<{
  target: { lat: number; lng: number } | null;
  zoom?: number;
  is3D: boolean;
}> = ({ target, zoom = 14, is3D }) => {
  const map = useMap();
  const lat = target?.lat ?? null;
  const lng = target?.lng ?? null;

  useEffect(() => {
    if (!map) return;
    if (lat !== null && lng !== null) {
      map.panTo({ lat, lng });
      map.setZoom(zoom);
    }
  }, [map, lat, lng, zoom]);

  useEffect(() => {
    if (!map) return;
    map.setTilt(is3D ? 45 : 0);
  }, [map, is3D]);

  return null;
};

export const GrabMapsExplorerView: React.FC<GrabMapsExplorerViewProps> = ({
  language,
  khrExchangeRate = 4000,
  driverEarningsKhr = 0,
  initialDriverPos,
  initialCategory = null,
  initialRoamingStationId = null,
  onSelectDestination,
  onOpenEarnings,
  onLogChargingExpense,
  onBack,
}) => {
  const placesLib = useMapsLibrary('places');

  const [driverPos, setDriverPos] = useState<{ lat: number; lng: number }>(
    initialDriverPos ?? DEFAULT_CENTER
  );
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<CategoryId | null>(initialCategory);
  const [searchResults, setSearchResults] = useState<ExplorerPoi[]>([]);
  const [searchingPlaces, setSearchingPlaces] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);

  // Partner-Only EV Roaming Mode state (Matches Image 1 filters + callout pin)
  const [evSearchQuery, setEvSearchQuery] = useState<string>('');
  const [evPartnerFilter, setEvPartnerFilter] = useState<EvPartnerFilter>('all');
  const [evFastOnly, setEvFastOnly] = useState<boolean>(false);
  const [evAvailableOnly, setEvAvailableOnly] = useState<boolean>(false);
  const [evConnectorFilter, setEvConnectorFilter] = useState<'all' | ConnectorStandard>('all');
  const [openEvDropdown, setOpenEvDropdown] = useState<EvDropdownMenu>(null);
  const [selectedEvPinId, setSelectedEvPinId] = useState<string>(
    initialRoamingStationId ?? 'ev_chargeplus_royal_palace'
  );
  const [roamingStationId, setRoamingStationId] = useState<string | null>(initialRoamingStationId);
  const [evFavoriteIds, setEvFavoriteIds] = useState<Set<string>>(() => new Set());
  const [activeChargingSession, setActiveChargingSession] = useState<{
    station: PartnerEvStation;
    connector: EvConnector;
  } | null>(null);

  const [recentPlaces, setRecentPlaces] = useState<ExplorerPoi[]>(() =>
    readStoredPois(STORAGE_RECENT_KEY)
  );
  const [savedIds, setSavedIds] = useState<Set<string>>(() => {
    const saved = readStoredPois(STORAGE_SAVED_KEY);
    return new Set(saved.map((p) => p.id));
  });

  const [selectedPoi, setSelectedPoi] = useState<ExplorerPoi | null>(null);
  const [routeDestinationPoi, setRouteDestinationPoi] = useState<ExplorerPoi | null>(null);
  const [routeSummary, setRouteSummary] = useState<RouteCalculationSummary | null>(null);
  const [routeLoading, setRouteLoading] = useState(false);
  const [routeError, setRouteError] = useState<string | null>(null);

  const [sheetExpanded, setSheetExpanded] = useState(false);
  const [cameraTarget, setCameraTarget] = useState<{ lat: number; lng: number } | null>(null);
  const [cameraZoom, setCameraZoom] = useState<number>(14);
  const [is3D, setIs3D] = useState(false);
  const [mapTypeId, setMapTypeId] = useState<'roadmap' | 'hybrid'>('roadmap');
  const [resolvingPlace, setResolvingPlace] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const activeSearchKeyRef = useRef<string | null>(null);
  const requestSeqRef = useRef<number>(0);

  const isEvPartnerMode = selectedCategory === 'ev';

  const partnerEvStationsWithDist = useMemo(() => {
    const q = evSearchQuery.trim().toLowerCase();
    return CAMBODIA_PARTNER_EV_STATIONS.filter((s) => {
      if (evPartnerFilter !== 'all' && s.partner !== evPartnerFilter) return false;
      const avail = getStationAvailability(s);
      if (evFastOnly && !avail.hasFastDc) return false;
      if (evAvailableOnly && avail.available === 0) return false;
      if (
        evConnectorFilter !== 'all' &&
        !s.connectors.some((c) => c.standard === evConnectorFilter)
      ) {
        return false;
      }
      if (q) {
        const hay = `${s.name} ${s.shortName} ${s.address} ${s.district} ${s.partner}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    })
      .map((station) => ({
        station,
        distanceKm: Number(haversineKm(driverPos, { lat: station.lat, lng: station.lng }).toFixed(2)),
      }))
      .sort((a, b) => a.distanceKm - b.distanceKm);
  }, [driverPos, evPartnerFilter, evFastOnly, evAvailableOnly, evConnectorFilter, evSearchQuery]);

  const activeRoamingEntry = useMemo(
    () =>
      roamingStationId
        ? partnerEvStationsWithDist.find((item) => item.station.id === roamingStationId) ?? null
        : null,
    [roamingStationId, partnerEvStationsWithDist]
  );

  const openPartnerStationRoaming = useCallback((station: PartnerEvStation) => {
    setSelectedEvPinId(station.id);
    setRoamingStationId(station.id);
    setOpenEvDropdown(null);
    setSheetExpanded(false);
    setCameraTarget({ lat: station.lat, lng: station.lng });
    setCameraZoom(15);
  }, []);

  const activeCategoryMeta = useMemo(
    () => CATEGORY_CONFIG.find((c) => c.id === selectedCategory) ?? null,
    [selectedCategory]
  );

  // Only show autocomplete suggestions when typing a free-text query (not when chip label locked in)
  const shouldSuggest =
    query.trim().length >= 2 &&
    (!activeCategoryMeta ||
      (query.trim() !== activeCategoryMeta.labelKm &&
        query.trim() !== activeCategoryMeta.labelEn));

  const { suggestions, isLoading: autocompleteLoading, resetSession } =
    useAutocompleteSuggestions(
      shouldSuggest ? query : '',
      'KH',
      language === 'km' ? 'km' : 'en'
    );

  // Passive GPS centering when opening Explorer
  useEffect(() => {
    if (initialDriverPos) {
      setDriverPos(initialDriverPos);
      return;
    }
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const coords = {
          lat: Number(position.coords.latitude.toFixed(6)),
          lng: Number(position.coords.longitude.toFixed(6)),
        };
        setDriverPos(coords);
        setCameraTarget(coords);
      },
      () => {
        // Keep Phnom Penh default center if GPS unavailable
      },
      { enableHighAccuracy: true, timeout: 6000 }
    );
  }, [initialDriverPos]);

  const showQuickToast = useCallback((msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => {
      setToastMsg((curr) => (curr === msg ? null : curr));
    }, 2200);
  }, []);

  const recordRecentPlace = useCallback((poi: ExplorerPoi) => {
    setRecentPlaces((prev) => {
      const next = [poi, ...prev.filter((p) => p.id !== poi.id)].slice(0, 8);
      writeStoredPois(STORAGE_RECENT_KEY, next);
      return next;
    });
  }, []);

  const toggleSavePoi = useCallback(
    (poi: ExplorerPoi) => {
      const existing = readStoredPois(STORAGE_SAVED_KEY);
      const alreadySaved = existing.some((p) => p.id === poi.id);
      const nextSaved = alreadySaved
        ? existing.filter((p) => p.id !== poi.id)
        : [poi, ...existing];
      writeStoredPois(STORAGE_SAVED_KEY, nextSaved);
      setSavedIds(new Set(nextSaved.map((p) => p.id)));
      showQuickToast(
        alreadySaved
          ? language === 'km'
            ? 'បានដកចេញពីទីតាំងរក្សាទុក'
            : 'Removed from saved'
          : language === 'km'
          ? 'បានរក្សាទុកទីតាំង'
          : 'Saved place'
      );
    },
    [language, showQuickToast]
  );

  const runPlacesSearch = useCallback(
    async (textQuery: string, category?: CategoryId) => {
      if (!placesLib) return;
      const trimmed = textQuery.trim();
      if (!trimmed) return;

      const reqKey = `${category ?? 'text'}:${trimmed}:${driverPos.lat.toFixed(3)},${driverPos.lng.toFixed(3)}`;
      if (activeSearchKeyRef.current === reqKey && searchingPlaces) return;

      activeSearchKeyRef.current = reqKey;
      const seq = ++requestSeqRef.current;

      setSearchingPlaces(true);
      setSearchError(null);
      setRouteDestinationPoi(null);
      setRouteSummary(null);
      setRouteError(null);

      try {
        const meta = CATEGORY_CONFIG.find((c) => c.id === category);
        const { places } = await placesLib.Place.searchByText({
          textQuery: meta ? `${meta.searchQuery} Phnom Penh` : trimmed,
          fields: ['id', 'displayName', 'formattedAddress', 'location', 'primaryType'],
          locationBias: {
            center: driverPos,
            radius: 15000,
          },
          maxResultCount: 16,
          rankPreference: placesLib.SearchByTextRankPreference.DISTANCE,
          language: language === 'km' ? 'km' : 'en',
          region: 'kh',
          internalUsageAttributionIds: ['gmp_mcp_codeassist_v1_aistudio'],
        });

        if (seq !== requestSeqRef.current) return;

        const mapped: ExplorerPoi[] = places
          .filter((place) => Boolean(place.location))
          .map((place, idx) => {
            const loc = place.location!;
            const lat = typeof loc.lat === 'function' ? loc.lat() : Number(loc.lat);
            const lng = typeof loc.lng === 'function' ? loc.lng() : Number(loc.lng);
            const distanceKm = Number(haversineKm(driverPos, { lat, lng }).toFixed(1));
            const rawType = meta?.typeTag ?? (place.primaryType ? place.primaryType.replace(/_/g, ' ') : 'place');
            return {
              id: place.id || `place_${seq}_${idx}`,
              name: place.displayName || trimmed,
              address: place.formattedAddress || 'Phnom Penh, Cambodia',
              lat,
              lng,
              category,
              placeTypeLabel: rawType,
              distanceKm,
            };
          })
          .sort((a, b) => a.distanceKm - b.distanceKm);

        setSearchResults(mapped);
        if (mapped.length > 0) {
          setSelectedPoi(mapped[0]);
          setCameraTarget({ lat: mapped[0].lat, lng: mapped[0].lng });
          setCameraZoom(13.5);
        } else {
          setSelectedPoi(null);
        }
      } catch (err) {
        if (seq !== requestSeqRef.current) return;
        if (isQuotaError(err)) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
        setSearchError(
          language === 'km'
            ? 'មិនអាចទាញយកទីតាំងបានទេ សូមព្យាយាមម្តងទៀត'
            : 'Unable to load places right now. Please try again.'
        );
      } finally {
        if (seq === requestSeqRef.current) {
          setSearchingPlaces(false);
        }
      }
    },
    [placesLib, driverPos, language, searchingPlaces]
  );

  const handleTapCategory = useCallback(
    (categoryId: CategoryId) => {
      const meta = CATEGORY_CONFIG.find((c) => c.id === categoryId);
      if (!meta) return;
      setSelectedCategory(categoryId);
      setQuery(language === 'km' ? meta.labelKm : meta.labelEn);
      setSheetExpanded(false);
      resetSession();

      // Partner-only EV Roaming stations (Image 1 map search view)
      if (categoryId === 'ev') {
        requestSeqRef.current += 1;
        activeSearchKeyRef.current = null;
        setSearchingPlaces(false);
        setSearchError(null);
        setSearchResults([]);
        setSelectedPoi(null);
        setEvSearchQuery('');
        setEvPartnerFilter('all');
        setEvFastOnly(false);
        setEvAvailableOnly(false);
        setEvConnectorFilter('all');
        setOpenEvDropdown(null);
        setSelectedEvPinId('ev_chargeplus_royal_palace');
        setRoamingStationId(null);
        setCameraTarget({ lat: 11.5575, lng: 104.926 });
        setCameraZoom(13.5);
        return;
      }

      setRoamingStationId(null);
      void runPlacesSearch(meta.searchQuery, categoryId);
    },
    [language, resetSession, runPlacesSearch]
  );

  const handleClearSearch = useCallback(() => {
    requestSeqRef.current += 1;
    activeSearchKeyRef.current = null;
    setSelectedCategory(null);
    setQuery('');
    setEvSearchQuery('');
    setSearchResults([]);
    setSelectedPoi(null);
    setRoamingStationId(null);
    setEvPartnerFilter('all');
    setEvFastOnly(false);
    setEvAvailableOnly(false);
    setEvConnectorFilter('all');
    setOpenEvDropdown(null);
    setRouteDestinationPoi(null);
    setRouteSummary(null);
    setRouteError(null);
    setSearchError(null);
    setSheetExpanded(false);
    setCameraTarget(driverPos);
    setCameraZoom(14);
    resetSession();
  }, [driverPos, resetSession]);

  const handleSelectAutocomplete = useCallback(
    async (suggestion: google.maps.places.AutocompleteSuggestion) => {
      if (!placesLib || !suggestion.placePrediction) return;
      setResolvingPlace(true);
      setSearchError(null);
      try {
        const place = suggestion.placePrediction.toPlace();
        await place.fetchFields({
          fields: ['id', 'displayName', 'formattedAddress', 'location', 'primaryType'],
        });
        const loc = place.location;
        const lat = loc ? (typeof loc.lat === 'function' ? loc.lat() : Number(loc.lat)) : driverPos.lat;
        const lng = loc ? (typeof loc.lng === 'function' ? loc.lng() : Number(loc.lng)) : driverPos.lng;
        const name = place.displayName || suggestion.placePrediction.text.text;
        const poi: ExplorerPoi = {
          id: place.id || suggestion.placePrediction.placeId || `ac_${Date.now()}`,
          name,
          address: place.formattedAddress || 'Phnom Penh, Cambodia',
          lat,
          lng,
          placeTypeLabel: place.primaryType ? place.primaryType.replace(/_/g, ' ') : 'location',
          distanceKm: Number(haversineKm(driverPos, { lat, lng }).toFixed(1)),
        };
        recordRecentPlace(poi);
        setSelectedCategory(null);
        setSearchResults([poi]);
        setSelectedPoi(poi);
        setCameraTarget({ lat, lng });
        setCameraZoom(15);
        setQuery(name);
        setSheetExpanded(false);
        resetSession();
      } catch (err) {
        if (isQuotaError(err)) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
        setSearchError(
          language === 'km'
            ? 'មិនអាចទាញព័ត៌មានទីតាំងនេះបានទេ'
            : 'Unable to load place details.'
        );
      } finally {
        setResolvingPlace(false);
      }
    },
    [placesLib, driverPos, language, recordRecentPlace, resetSession]
  );

  const handleDirections = useCallback(
    (poi: ExplorerPoi) => {
      recordRecentPlace(poi);
      setSelectedPoi(poi);
      setRouteDestinationPoi(poi);
      setSheetExpanded(false);
      setCameraTarget({ lat: poi.lat, lng: poi.lng });
      setCameraZoom(14);
    },
    [recordRecentPlace]
  );

  const handleBookOrSetDestination = useCallback(
    (poi: ExplorerPoi) => {
      recordRecentPlace(poi);
      onSelectDestination({
        label: poi.name,
        lat: poi.lat,
        lng: poi.lng,
      });
    },
    [onSelectDestination, recordRecentPlace]
  );

  const handleRecenterGps = useCallback(() => {
    if (!navigator.geolocation) {
      setCameraTarget({ ...driverPos });
      setCameraZoom(14.5);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const coords = {
          lat: Number(position.coords.latitude.toFixed(6)),
          lng: Number(position.coords.longitude.toFixed(6)),
        };
        setDriverPos(coords);
        setCameraTarget(coords);
        setCameraZoom(15);
      },
      () => {
        setCameraTarget({ ...driverPos });
        setCameraZoom(14.5);
      },
      { enableHighAccuracy: true, timeout: 6000 }
    );
  }, [driverPos]);

  const inResultsMode = Boolean(selectedCategory) || searchResults.length > 0 || searchingPlaces;

  const routeOriginPoint: SelectedPlacePoint | null = routeDestinationPoi
    ? {
        label: language === 'km' ? 'ទីតាំងបច្ចុប្បន្ន' : 'Current Location',
        lat: driverPos.lat,
        lng: driverPos.lng,
      }
    : null;

  const routeDestPoint: SelectedPlacePoint | null = routeDestinationPoi
    ? {
        label: routeDestinationPoi.name,
        lat: routeDestinationPoi.lat,
        lng: routeDestinationPoi.lng,
      }
    : null;

  const handleHeaderBack = () => {
    if (sheetExpanded) {
      setSheetExpanded(false);
      return;
    }
    onBack();
  };

  return (
    <motion.div
      initial={{ x: '100%' }}
      animate={{ x: 0 }}
      exit={{ x: '100%' }}
      transition={{ type: 'spring', stiffness: 380, damping: 36, mass: 0.9 }}
      className="absolute inset-0 z-40 flex flex-col bg-[#EAF1EC] overflow-hidden shadow-[-8px_0_24px_rgba(0,0,0,0.08)]"
    >
      {/* Full-Screen Live Google Map */}
      <div className="relative flex-1 w-full h-full">
        <GoogleMap
          defaultCenter={driverPos}
          defaultZoom={14}
          mapId="DEMO_MAP_ID"
          mapTypeId={mapTypeId}
          gestureHandling="greedy"
          streetViewControl={false}
          mapTypeControl={false}
          fullscreenControl={false}
          zoomControl={false}
          internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
          style={{ width: '100%', height: '100%' }}
        >
          <ExplorerCameraController target={cameraTarget} zoom={cameraZoom} is3D={is3D} />

          {/* Live Routes API Overlay when driver taps Directions */}
          <RouteOverlay
            origin={routeOriginPoint}
            destination={routeDestPoint}
            travelMode="DRIVING"
            onRouteSummary={setRouteSummary}
            onLoadingChange={setRouteLoading}
            onErrorChange={setRouteError}
          />

          {/* Driver Location Marker (Blue concentric pulse dot in EV mode matching Image 1, arrow otherwise) */}
          <AdvancedMarker position={driverPos} title="My Location">
            {isEvPartnerMode ? (
              <div className="relative flex h-16 w-16 items-center justify-center">
                <span className="absolute h-14 w-14 rounded-full bg-[#3B82F6]/15" />
                <span className="absolute h-9 w-9 rounded-full bg-[#3B82F6]/25" />
                <span className="relative h-4.5 w-4.5 rounded-full border-[2.5px] border-white bg-[#1D74F5] shadow-md" />
              </div>
            ) : (
              <div className="flex h-11 w-11 items-center justify-center rounded-full border-[2.5px] border-[#007AFF] bg-white shadow-lg">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="M12 2L4.5 20.5L12 16.5L19.5 20.5L12 2Z" fill="#007AFF" />
                </svg>
              </div>
            )}
          </AdvancedMarker>

          {/* Partner-Only EV Roaming Teardrop Pins + Floating White Callout Bubble (Matching Image 1) */}
          {isEvPartnerMode &&
            partnerEvStationsWithDist.map(({ station }) => {
              const isSelectedPin = selectedEvPinId === station.id;
              return (
                <AdvancedMarker
                  key={station.id}
                  position={{ lat: station.lat, lng: station.lng }}
                  title={station.name}
                  zIndex={isSelectedPin ? 60 : 20}
                  onClick={() => {
                    if (isSelectedPin) {
                      openPartnerStationRoaming(station);
                    } else {
                      setSelectedEvPinId(station.id);
                      setOpenEvDropdown(null);
                      setCameraTarget({ lat: station.lat, lng: station.lng });
                      setCameraZoom(14.5);
                    }
                  }}
                >
                  <div className="relative flex flex-col items-center">
                    {/* Floating White Callout Bubble above Selected Pin ("Royal Palace Charging Hub >") */}
                    {isSelectedPin && !activeRoamingEntry && (
                      <div className="mb-1.5 flex flex-col items-center">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            openPartnerStationRoaming(station);
                          }}
                          className="flex items-center gap-2 rounded-2xl bg-white px-3.5 py-2.5 text-left shadow-[0_8px_22px_rgba(0,0,0,0.18)] border border-[#ECEFEF] active:scale-95 transition-transform"
                        >
                          <span className="max-w-[148px] text-[13px] font-extrabold leading-tight text-[#111C16]">
                            {station.shortName}
                          </span>
                          <ChevronRight className="h-4 w-4 shrink-0 text-[#00873C]" />
                        </button>
                        <div className="-mt-1.5 h-3 w-3 rotate-45 bg-white border-r border-b border-[#ECEFEF]" />
                      </div>
                    )}

                    {/* Classic Green Teardrop Pin with Crisp White Lightning Bolt (Image 1) */}
                    <svg
                      width={isSelectedPin ? 40 : 34}
                      height={isSelectedPin ? 48 : 41}
                      viewBox="0 0 36 44"
                      fill="none"
                      className="drop-shadow-[0_4px_8px_rgba(0,0,0,0.25)] transition-transform"
                      aria-hidden="true"
                    >
                      <path
                        d="M18 2C9.71573 2 3 8.71573 3 17C3 27.25 18 41.5 18 41.5C18 41.5 33 27.25 33 17C33 8.71573 26.2843 2 18 2Z"
                        fill="#00B14F"
                        stroke="#FFFFFF"
                        strokeWidth="2.4"
                      />
                      <path
                        d="M19.8 9.2L12.6 18.6H17.6L16.2 25.4L23.4 16H18.4L19.8 9.2Z"
                        fill="#FFFFFF"
                      />
                    </svg>
                  </div>
                </AdvancedMarker>
              );
            })}

          {/* Red Circular GrabMaps Category / Search Markers (Non-EV Categories) */}
          {!isEvPartnerMode &&
            searchResults.map((poi) => {
              const isSelected = selectedPoi?.id === poi.id;
              return (
                <AdvancedMarker
                  key={poi.id}
                  position={{ lat: poi.lat, lng: poi.lng }}
                  title={poi.name}
                  zIndex={isSelected ? 50 : 10}
                  onClick={() => {
                    setSelectedPoi(poi);
                    setCameraTarget({ lat: poi.lat, lng: poi.lng });
                    setCameraZoom(15);
                  }}
                >
                  <div className="flex items-center gap-1.5">
                    <div
                      className={`flex items-center justify-center rounded-full bg-[#EF4444] text-white border-[2.5px] border-white shadow-[0_3px_10px_rgba(239,68,68,0.45)] transition-transform ${
                        isSelected ? 'h-9 w-9 scale-110 ring-2 ring-[#EF4444]/40' : 'h-7 w-7'
                      }`}
                    >
                      <CategoryGlyph
                        category={poi.category}
                        className={isSelected ? 'h-4 w-4' : 'h-3.5 w-3.5'}
                      />
                    </div>
                    {isSelected && (
                      <span className="max-w-[140px] truncate rounded-md bg-white/95 px-2 py-0.5 text-[11px] font-bold text-[#B91C1C] shadow-md border border-[#FEE2E2]">
                        {poi.name}
                      </span>
                    )}
                  </div>
                </AdvancedMarker>
              );
            })}
        </GoogleMap>

        {/* Top Search Header + Category Pills (Phone 2 & Phone 3) */}
        <div
          className={`pointer-events-none absolute top-0 left-0 right-0 z-30 px-3 pt-3 pb-2 transition-colors ${
            sheetExpanded ? 'bg-white border-b border-[#ECEFEF]' : ''
          }`}
        >
          {isEvPartnerMode ? (
            /* ==================== EV SEARCH HEADER MATCHING IMAGE 1 ==================== */
            <div className="pointer-events-auto space-y-2.5">
              {/* Top Search Bar ("Search nearby stations") */}
              <div className="flex items-center gap-2">
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.9 }}
                  onClick={() => {
                    if (sheetExpanded) {
                      setSheetExpanded(false);
                      return;
                    }
                    handleClearSearch();
                  }}
                  aria-label="Back"
                  className="flex h-[46px] w-[46px] shrink-0 items-center justify-center rounded-full bg-white text-[#111C16] shadow-[0_3px_12px_rgba(0,0,0,0.14)]"
                >
                  <ArrowLeft className="h-[20px] w-[20px]" />
                </motion.button>

                <div className="relative flex flex-1 items-center h-[46px] rounded-2xl bg-white px-4 shadow-[0_4px_14px_rgba(0,0,0,0.12)] border border-[#ECEFEF]">
                  <Search className="h-[19px] w-[19px] text-[#0D3B32] shrink-0 mr-2.5" />
                  <input
                    type="text"
                    value={evSearchQuery}
                    onChange={(e) => setEvSearchQuery(e.target.value)}
                    placeholder={
                      language === 'km' ? 'ស្វែងរកស្ថានីយ៍ក្បែរនេះ' : 'Search nearby stations'
                    }
                    className="w-full min-w-0 bg-transparent text-[15px] font-medium text-[#111C16] placeholder:text-[#6E7C74] focus:outline-none"
                  />
                  {evSearchQuery && (
                    <button
                      type="button"
                      onClick={() => setEvSearchQuery('')}
                      aria-label="Clear EV query"
                      className="ml-1.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#4A5D52] text-white"
                    >
                      <X className="h-3.5 w-3.5 stroke-[2.6]" />
                    </button>
                  )}
                </div>
              </div>

              {/* Filter Chips Row matching Image 1: All Stations v | Fast Charging | Roaming Network v | More v */}
              {!sheetExpanded && (
                <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
                  {/* 1. All Stations v */}
                  <button
                    type="button"
                    onClick={() =>
                      setOpenEvDropdown((prev) =>
                        prev === 'all_stations' ? null : 'all_stations'
                      )
                    }
                    className={`inline-flex h-[38px] shrink-0 items-center gap-1.5 rounded-full px-3.5 text-[13px] font-bold shadow-[0_2px_10px_rgba(0,0,0,0.12)] whitespace-nowrap transition-colors ${
                      !evFastOnly && evPartnerFilter === 'all' && evConnectorFilter === 'all'
                        ? 'bg-[#00B14F] text-white'
                        : 'bg-white text-[#111C16] border border-[#E5ECE8]'
                    }`}
                  >
                    <Zap className="h-3.5 w-3.5 fill-current" />
                    <span>
                      {evAvailableOnly
                        ? language === 'km'
                          ? 'ទំនេរឥឡូវ'
                          : 'Available Now'
                        : language === 'km'
                        ? 'ស្ថានីយ៍ទាំងអស់'
                        : 'All Stations'}
                    </span>
                    <ChevronDown className="h-3.5 w-3.5" />
                  </button>

                  {/* 2. Fast Charging */}
                  <button
                    type="button"
                    onClick={() => {
                      setEvFastOnly((prev) => !prev);
                      setOpenEvDropdown(null);
                    }}
                    className={`inline-flex h-[38px] shrink-0 items-center gap-1.5 rounded-full px-3.5 text-[13px] font-bold shadow-[0_2px_10px_rgba(0,0,0,0.12)] whitespace-nowrap transition-colors ${
                      evFastOnly
                        ? 'bg-[#00B14F] text-white'
                        : 'bg-white text-[#111C16] border border-[#E5ECE8]'
                    }`}
                  >
                    <span>{language === 'km' ? 'សាកលឿន' : 'Fast Charging'}</span>
                  </button>

                  {/* 3. Roaming Network v */}
                  <button
                    type="button"
                    onClick={() =>
                      setOpenEvDropdown((prev) => (prev === 'roaming' ? null : 'roaming'))
                    }
                    className={`inline-flex h-[38px] shrink-0 items-center gap-1.5 rounded-full px-3.5 text-[13px] font-bold shadow-[0_2px_10px_rgba(0,0,0,0.12)] whitespace-nowrap transition-colors ${
                      evPartnerFilter !== 'all'
                        ? 'bg-[#00B14F] text-white'
                        : 'bg-white text-[#111C16] border border-[#E5ECE8]'
                    }`}
                  >
                    <span>
                      {evPartnerFilter === 'all'
                        ? language === 'km'
                          ? 'បណ្តាញរ៉ូមីង'
                          : 'Roaming Network'
                        : evPartnerFilter}
                    </span>
                    <ChevronDown className="h-3.5 w-3.5" />
                  </button>

                  {/* 4. More v */}
                  <button
                    type="button"
                    onClick={() =>
                      setOpenEvDropdown((prev) => (prev === 'more' ? null : 'more'))
                    }
                    className={`inline-flex h-[38px] shrink-0 items-center gap-1 rounded-full px-3.5 text-[13px] font-bold shadow-[0_2px_10px_rgba(0,0,0,0.12)] whitespace-nowrap transition-colors ${
                      evConnectorFilter !== 'all'
                        ? 'bg-[#00B14F] text-white'
                        : 'bg-white text-[#111C16] border border-[#E5ECE8]'
                    }`}
                  >
                    <span>
                      {evConnectorFilter === 'all'
                        ? language === 'km'
                          ? 'បន្ថែម'
                          : 'More'
                        : evConnectorFilter}
                    </span>
                    <ChevronDown className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}

              {/* Inline Dropdown Popover for EV Filter Chips */}
              <AnimatePresence>
                {openEvDropdown && !sheetExpanded && (
                  <motion.div
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    className="rounded-2xl border border-[#E5ECE8] bg-white p-2 shadow-xl space-y-1"
                  >
                    {openEvDropdown === 'all_stations' && (
                      <>
                        {[
                          { id: false, label: 'All Partner Stations' },
                          { id: true, label: 'Available Connectors Only' },
                        ].map((opt) => (
                          <button
                            key={String(opt.id)}
                            type="button"
                            onClick={() => {
                              setEvAvailableOnly(opt.id);
                              setEvFastOnly(false);
                              setEvPartnerFilter('all');
                              setEvConnectorFilter('all');
                              setOpenEvDropdown(null);
                            }}
                            className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-[13px] font-bold ${
                              evAvailableOnly === opt.id
                                ? 'bg-[#ECF8F1] text-[#00873C]'
                                : 'text-[#111C16] active:bg-[#F5F8F6]'
                            }`}
                          >
                            <span>{opt.label}</span>
                            {evAvailableOnly === opt.id && <Zap className="h-3.5 w-3.5 fill-current" />}
                          </button>
                        ))}
                      </>
                    )}

                    {openEvDropdown === 'roaming' && (
                      <>
                        {(
                          [
                            { id: 'all', label: 'All Roaming Partners (Charge+ & UnifyCharge)' },
                            { id: 'Charge+', label: 'Charge+ (EMSP)' },
                            { id: 'UnifyCharge', label: 'UnifyCharge (EMSP)' },
                          ] as const
                        ).map((opt) => (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => {
                              setEvPartnerFilter(opt.id);
                              setOpenEvDropdown(null);
                            }}
                            className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-[13px] font-bold ${
                              evPartnerFilter === opt.id
                                ? 'bg-[#ECF8F1] text-[#00873C]'
                                : 'text-[#111C16] active:bg-[#F5F8F6]'
                            }`}
                          >
                            <span>{opt.label}</span>
                            {evPartnerFilter === opt.id && <Zap className="h-3.5 w-3.5 fill-current" />}
                          </button>
                        ))}
                      </>
                    )}

                    {openEvDropdown === 'more' && (
                      <>
                        {(
                          [
                            { id: 'all', label: 'All Connectors' },
                            { id: 'GB/T', label: 'GB/T (DC Fast)' },
                            { id: 'CCS2', label: 'CCS2 (DC Fast)' },
                            { id: 'Type 2', label: 'Type 2 (AC)' },
                          ] as const
                        ).map((opt) => (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => {
                              setEvConnectorFilter(opt.id);
                              setOpenEvDropdown(null);
                            }}
                            className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-[13px] font-bold ${
                              evConnectorFilter === opt.id
                                ? 'bg-[#ECF8F1] text-[#00873C]'
                                : 'text-[#111C16] active:bg-[#F5F8F6]'
                            }`}
                          >
                            <span>{opt.label}</span>
                            {evConnectorFilter === opt.id && <Zap className="h-3.5 w-3.5 fill-current" />}
                          </button>
                        ))}
                      </>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const trimmed = query.trim();
                  if (trimmed.length > 0) {
                    const lower = trimmed.toLowerCase();
                    if (
                      lower.includes('ev') ||
                      lower.includes('charge') ||
                      lower.includes('unify') ||
                      lower.includes('សាក')
                    ) {
                      handleTapCategory('ev');
                      return;
                    }
                    setSelectedCategory(null);
                    setRoamingStationId(null);
                    resetSession();
                    void runPlacesSearch(trimmed);
                  }
                }}
                className="pointer-events-auto flex items-center gap-2"
              >
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.9 }}
                  onClick={handleHeaderBack}
                  aria-label={language === 'km' ? 'ត្រឡប់ក្រោយ' : 'Back'}
                  className="flex h-[46px] w-[46px] shrink-0 items-center justify-center rounded-full bg-white text-[#111C16] shadow-[0_3px_12px_rgba(0,0,0,0.14)]"
                >
                  <ArrowLeft className="h-[20px] w-[20px]" />
                </motion.button>

                <div className="relative flex-1 flex items-center h-[46px] rounded-full bg-white px-4 shadow-[0_3px_12px_rgba(0,0,0,0.14)] border border-[#ECEFEF]">
                  <Search className="h-[18px] w-[18px] text-[#5C7065] shrink-0 mr-2.5" />
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => {
                      const val = e.target.value;
                      setQuery(val);
                      if (!val.trim()) {
                        setSelectedCategory(null);
                      }
                    }}
                    placeholder={language === 'km' ? 'ស្វែងរក' : 'Search'}
                    className="w-full min-w-0 bg-transparent text-[15px] font-medium text-[#111C16] placeholder:text-[#7A8880] focus:outline-none"
                  />
                  {autocompleteLoading || resolvingPlace || searchingPlaces ? (
                    <Loader2 className="h-4 w-4 animate-spin text-[#00B14F] shrink-0 ml-2" />
                  ) : query || selectedCategory ? (
                    <button
                      type="button"
                      onClick={handleClearSearch}
                      aria-label="Clear search"
                      className="ml-1.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#4A5D52] text-white active:scale-90 transition-transform"
                    >
                      <X className="h-3.5 w-3.5 stroke-[2.6]" />
                    </button>
                  ) : null}
                </div>
              </form>

              {/* Live Google Places Autocomplete Dropdown */}
              {suggestions.length > 0 && shouldSuggest && !sheetExpanded && (
                <div className="pointer-events-auto mt-2 overflow-hidden rounded-2xl bg-white shadow-xl border border-[#ECEFEF] max-h-56 overflow-y-auto divide-y divide-[#F0F4F1]">
                  {suggestions.map((s, idx) => {
                    const pred = s.placePrediction;
                    if (!pred) return null;
                    return (
                      <button
                        key={pred.placeId || idx}
                        type="button"
                        onClick={() => void handleSelectAutocomplete(s)}
                        className="flex w-full items-start gap-2.5 px-4 py-3 text-left active:bg-[#F5FAF7]"
                      >
                        <Search className="mt-0.5 h-4 w-4 shrink-0 text-[#00B14F]" />
                        <div className="min-w-0">
                          <p className="text-[13.5px] font-semibold text-[#111C16] truncate">
                            {pred.mainText?.text || pred.text.text}
                          </p>
                          <p className="text-[11.5px] text-[#6E7C74] truncate">
                            {pred.secondaryText?.text || 'Cambodia'}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </>
          )}

          {/* Horizontal Category Filter Pills (Phone 2 — hidden once locked into Phone 3/4 Results) */}
          {!inResultsMode && !sheetExpanded && (
            <div className="pointer-events-auto mt-2.5 flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
              {CATEGORY_CONFIG.map((chip) => (
                <motion.button
                  key={chip.id}
                  type="button"
                  whileTap={{ scale: 0.94 }}
                  onClick={() => handleTapCategory(chip.id)}
                  className="relative inline-flex h-[40px] shrink-0 items-center gap-2 rounded-full border border-[#E5ECE8] bg-white px-4 text-[13.5px] font-bold text-[#111C16] shadow-[0_2px_10px_rgba(0,0,0,0.12)] whitespace-nowrap"
                >
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#F2F6F4] text-[#111C16]">
                    <CategoryGlyph category={chip.id} className="h-3.5 w-3.5" />
                  </span>
                  <span>{language === 'km' ? chip.labelKm : chip.labelEn}</span>
                </motion.button>
              ))}
            </div>
          )}

          {/* Active Directions ETA Pill when driver tapped Directions */}
          <AnimatePresence>
            {routeDestinationPoi && !sheetExpanded && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="pointer-events-auto mt-2 flex items-center justify-between gap-2 rounded-2xl bg-[#111C16] px-3.5 py-2.5 text-white shadow-lg"
              >
                <div className="min-w-0">
                  <p className="text-[12.5px] font-bold truncate">
                    {routeDestinationPoi.name}
                  </p>
                  <p className="text-[11px] text-[#B7E4C7] font-mono tabular-nums">
                    {routeLoading
                      ? language === 'km'
                        ? 'កំពុងគណនាផ្លូវ...'
                        : 'Calculating route...'
                      : routeError
                      ? routeError
                      : routeSummary
                      ? `${(routeSummary.distanceMeters / 1000).toFixed(1)} km · ${Math.max(
                          1,
                          Math.round(routeSummary.durationMillis / 60000)
                        )} ${language === 'km' ? 'នាទី' : 'min'}`
                      : `${routeDestinationPoi.distanceKm.toFixed(1)} km`}
                  </p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleBookOrSetDestination(routeDestinationPoi)}
                    className="rounded-full bg-[#00B14F] px-3 py-1.5 text-[11.5px] font-bold text-white"
                  >
                    {language === 'km' ? 'ទៅកាន់' : 'Go'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setRouteDestinationPoi(null);
                      setRouteSummary(null);
                      setRouteError(null);
                    }}
                    aria-label="Close route"
                    className="flex h-7 w-7 items-center justify-center rounded-full bg-white/15 text-white"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Toast feedback */}
        <AnimatePresence>
          {toastMsg && (
            <motion.div
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="pointer-events-none absolute top-[72px] left-5 right-5 z-40 flex justify-center"
            >
              <div className="rounded-full bg-[#111C16] px-4 py-1.5 text-xs font-semibold text-white shadow-lg">
                {toastMsg}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Right-Side Map Controls Stack (In EV mode: single clean GPS crosshair matching Image 1) */}
        {!sheetExpanded && !activeRoamingEntry && (
          <div
            className={`pointer-events-none absolute right-3 z-20 flex flex-col items-center gap-2.5 transition-all ${
              isEvPartnerMode
                ? 'bottom-[96px]'
                : inResultsMode
                ? 'bottom-[46%]'
                : 'bottom-[218px]'
            }`}
          >
            <button
              type="button"
              onClick={handleRecenterGps}
              aria-label="Center GPS"
              className="pointer-events-auto flex h-[46px] w-[46px] items-center justify-center rounded-full bg-white text-[#111C16] shadow-[0_4px_14px_rgba(0,0,0,0.16)] active:scale-95 transition-transform"
            >
              <Crosshair className="h-5 w-5" />
            </button>

            {!isEvPartnerMode && (
              <>
                <button
                  type="button"
                  onClick={() => setIs3D((prev) => !prev)}
                  aria-label="Toggle 2D / 3D"
                  className={`pointer-events-auto flex h-[44px] w-[44px] items-center justify-center rounded-full text-[13px] font-extrabold shadow-[0_3px_12px_rgba(0,0,0,0.16)] active:scale-95 transition-all ${
                    is3D ? 'bg-[#00B14F] text-white' : 'bg-white text-[#111C16]'
                  }`}
                >
                  {is3D ? '3D' : '2D'}
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setMapTypeId((prev) => (prev === 'roadmap' ? 'hybrid' : 'roadmap'))
                  }
                  aria-label="Toggle Map Layers"
                  className={`pointer-events-auto flex h-[44px] w-[44px] items-center justify-center rounded-full shadow-[0_3px_12px_rgba(0,0,0,0.16)] active:scale-95 transition-all ${
                    mapTypeId === 'hybrid'
                      ? 'bg-[#00B14F] text-white'
                      : 'bg-white text-[#111C16]'
                  }`}
                >
                  <Layers className="h-5 w-5" />
                </button>
              </>
            )}
          </div>
        )}

        {/* Bottom Drawer: Compact sleek bar in EV map mode so map pins match Image 1 cleanly */}
        {!activeRoamingEntry && (
          <motion.div
            layout
            transition={{ type: 'spring', stiffness: 390, damping: 36 }}
            className={`absolute left-0 right-0 bottom-0 z-20 flex flex-col bg-white shadow-[0_-6px_24px_rgba(0,0,0,0.14)] ${
              sheetExpanded
                ? 'top-[68px] rounded-none pt-2'
                : isEvPartnerMode
                ? 'rounded-t-[22px] pt-2 pb-3 max-h-[84px]'
                : inResultsMode
                ? 'h-[44%] rounded-t-[24px] pt-2.5'
                : 'rounded-t-[24px] pt-2.5 pb-4 max-h-[210px]'
            }`}
          >
            {/* Drag Handle + Results Header */}
            {inResultsMode ? (
              <div
                className={`shrink-0 px-4 ${
                  isEvPartnerMode && !sheetExpanded ? 'pb-1' : 'pb-2 border-b border-[#ECEFEF]'
                }`}
              >
                {!sheetExpanded && (
                  <button
                    type="button"
                    onClick={() => setSheetExpanded(true)}
                    aria-label="Expand results"
                    className="mx-auto mb-1.5 block py-0.5"
                  >
                    <span className="block h-1 w-10 rounded-full bg-[#D5DDD8]" />
                  </button>
                )}
                <div className="flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => setSheetExpanded((prev) => !prev)}
                    className="flex items-center gap-2 text-left min-w-0"
                  >
                    <h2 className="text-[15.5px] font-extrabold text-[#111C16] truncate">
                      {isEvPartnerMode
                        ? language === 'km'
                          ? 'ស្ថានីយ៍ដៃគូរ៉ូមីងក្បែរនេះ'
                          : 'Nearby Roaming Stations'
                        : language === 'km'
                        ? 'លទ្ធផល'
                        : 'Results'}
                    </h2>
                    {isEvPartnerMode ? (
                      <span className="text-[12.5px] font-bold text-[#00873C] font-mono tabular-nums shrink-0">
                        · {partnerEvStationsWithDist.length}
                      </span>
                    ) : (
                      !searchingPlaces &&
                      searchResults.length > 0 && (
                        <span className="text-[12.5px] font-medium text-[#6E7C74] font-mono tabular-nums shrink-0">
                          · {searchResults.length}
                        </span>
                      )
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => setSheetExpanded((prev) => !prev)}
                    aria-label={sheetExpanded ? 'Collapse results' : 'Expand results'}
                    className="flex h-8 w-8 items-center justify-center rounded-full text-[#4A5D52] active:bg-[#F2F6F4]"
                  >
                    {sheetExpanded ? (
                      <ChevronDown className="h-5 w-5" />
                    ) : (
                      <ChevronUp className="h-5 w-5" />
                    )}
                  </button>
                </div>
              </div>
            ) : (
              <div className="mx-auto mb-2 h-1 w-10 rounded-full bg-[#D5DDD8] shrink-0" />
            )}

            {/* Drawer Scrollable Body */}
            <div
              className={`flex-1 overflow-y-auto px-4 ${
                sheetExpanded ? 'pb-20' : 'pb-4'
              }`}
            >
              {isEvPartnerMode ? (
                sheetExpanded ? (
                  <div className="divide-y divide-[#ECEFEF]">
                    {partnerEvStationsWithDist.map(({ station, distanceKm }) => {
                      const avail = getStationAvailability(station);
                      return (
                        <div key={station.id} className="py-3.5">
                          <button
                            type="button"
                            onClick={() => openPartnerStationRoaming(station)}
                            className="w-full text-left"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[11.5px] font-bold text-[#00873C]">
                                {station.operatorLabel} · Roaming
                              </span>
                              <span className="font-mono text-[12px] font-extrabold text-[#00873C] tabular-nums">
                                {formatRiel(station.rateKhrPerKwh)}/kWh
                              </span>
                            </div>
                            <p className="mt-0.5 text-[15px] font-bold text-[#111C16] truncate">
                              {language === 'km' ? station.nameKm : station.name}
                            </p>
                            <p className="mt-0.5 text-[12px] font-medium text-[#5C7065] truncate">
                              <span className="font-mono tabular-nums">
                                {formatDistanceLabel(distanceKm)}
                              </span>
                              {' · '}
                              <span className="font-semibold text-[#00873C]">
                                {avail.available} of {avail.total}{' '}
                                {language === 'km' ? 'ទំនេរ' : 'available'}
                              </span>
                              {' · '}
                              <span className="font-mono tabular-nums">
                                Up to {avail.maxKw} kW
                              </span>
                            </p>
                          </button>

                          <div className="mt-2.5 flex items-center gap-2 overflow-x-auto no-scrollbar">
                            <motion.button
                              type="button"
                              whileTap={{ scale: 0.95 }}
                              onClick={() => openPartnerStationRoaming(station)}
                              className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-full bg-[#00B14F] px-4 py-1.5 text-[12.5px] font-bold text-white shadow-xs"
                            >
                              <Zap className="h-3.5 w-3.5 fill-current" />
                              <span>
                                {language === 'km' ? 'មើលរ៉ូមីង និងសាក' : 'Roaming & Charge'}
                              </span>
                            </motion.button>

                            <motion.button
                              type="button"
                              whileTap={{ scale: 0.95 }}
                              onClick={() =>
                                handleDirections({
                                  id: station.id,
                                  name: station.name,
                                  address: station.address,
                                  lat: station.lat,
                                  lng: station.lng,
                                  category: 'ev',
                                  placeTypeLabel: `${station.partner} · Roaming`,
                                  distanceKm,
                                })
                              }
                              className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-full border border-[#DCE5DF] bg-white px-3.5 py-1.5 text-[12.5px] font-bold text-[#111C16] active:bg-[#F2F6F4]"
                            >
                              <Send className="h-3.5 w-3.5" />
                              <span>{language === 'km' ? 'ទៅកាន់' : 'Go'}</span>
                            </motion.button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : null
              ) : inResultsMode ? (
                searchingPlaces ? (
                  <div className="space-y-3 py-4">
                    {[0, 1, 2].map((idx) => (
                      <div key={idx} className="animate-pulse space-y-2 py-2 border-b border-[#F2F5F3]">
                        <div className="h-4 w-2/3 rounded bg-[#E7ECE9]" />
                        <div className="h-3 w-1/3 rounded bg-[#F1F5F2]" />
                        <div className="flex gap-2 pt-1">
                          <div className="h-8 w-24 rounded-full bg-[#F1F5F2]" />
                          <div className="h-8 w-20 rounded-full bg-[#F1F5F2]" />
                          <div className="h-8 w-20 rounded-full bg-[#F1F5F2]" />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : searchError ? (
                  <div className="py-6 text-center space-y-3">
                    <p className="text-[13px] text-[#B91C1C] font-medium">{searchError}</p>
                    <button
                      type="button"
                      onClick={() => {
                        const fallbackQuery = activeCategoryMeta?.searchQuery || query;
                        if (fallbackQuery) {
                          void runPlacesSearch(fallbackQuery, selectedCategory ?? undefined);
                        }
                      }}
                      className="inline-flex min-h-[40px] items-center justify-center rounded-full bg-[#00B14F] px-5 text-xs font-bold text-white"
                    >
                      {language === 'km' ? 'ព្យាយាមម្តងទៀត' : 'Try Again'}
                    </button>
                  </div>
                ) : searchResults.length === 0 ? (
                  <div className="py-8 text-center text-[13px] text-[#6E7C74]">
                    {language === 'km'
                      ? 'រកមិនឃើញស្ថានីយ៍នៅក្បែរទីតាំងនេះទេ។ សូមសាកល្បងស្វែងរកទីតាំងផ្សេងទៀត។'
                      : 'No stations found nearby. Try another search or category.'}
                  </div>
                ) : (
                  <div className="divide-y divide-[#ECEFEF]">
                    {searchResults.map((poi) => {
                      const isSelected = selectedPoi?.id === poi.id;
                      const isSaved = savedIds.has(poi.id);
                      return (
                        <div
                          key={poi.id}
                          className={`py-3.5 transition-colors ${
                            isSelected ? 'bg-[#F8FCF9] -mx-4 px-4' : ''
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedPoi(poi);
                              setCameraTarget({ lat: poi.lat, lng: poi.lng });
                              setCameraZoom(15);
                            }}
                            className="w-full text-left"
                          >
                            <p className="text-[15px] font-bold text-[#111C16] truncate">
                              {poi.name}
                            </p>
                            <p className="mt-0.5 text-[12.5px] font-medium text-[#6E7C74] truncate">
                              <span className="font-mono tabular-nums">{poi.distanceKm.toFixed(1)} km</span>
                              {' · '}
                              <span>{poi.placeTypeLabel}</span>
                            </p>
                          </button>

                          {/* Exact 3 Action Pills Matching Phone 3 & Phone 4 (Book Ride / Directions / Save) */}
                          <div className="mt-2.5 flex items-center gap-2 overflow-x-auto no-scrollbar">
                            <motion.button
                              type="button"
                              whileTap={{ scale: 0.94 }}
                              onClick={() => handleBookOrSetDestination(poi)}
                              className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-full border border-[#DCE5DF] bg-white px-3.5 py-1.5 text-[12.5px] font-bold text-[#111C16] active:bg-[#F2F6F4]"
                            >
                              <Car className="h-3.5 w-3.5 text-[#111C16]" />
                              <span>
                                {language === 'km' ? 'កក់យានជំនិះ' : 'Set Goal'}
                              </span>
                            </motion.button>

                            <motion.button
                              type="button"
                              whileTap={{ scale: 0.94 }}
                              onClick={() => handleDirections(poi)}
                              className={`inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-[12.5px] font-bold transition-colors ${
                                routeDestinationPoi?.id === poi.id
                                  ? 'border-[#00B14F] bg-[#ECF8F1] text-[#00873C]'
                                  : 'border-[#DCE5DF] bg-white text-[#111C16] active:bg-[#F2F6F4]'
                              }`}
                            >
                              <Send className="h-3.5 w-3.5" />
                              <span>{language === 'km' ? 'ទិសដៅ' : 'Directions'}</span>
                            </motion.button>

                            <motion.button
                              type="button"
                              whileTap={{ scale: 0.94 }}
                              onClick={() => toggleSavePoi(poi)}
                              className={`inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-[12.5px] font-bold transition-colors ${
                                isSaved
                                  ? 'border-[#FECACA] bg-[#FEF2F2] text-[#DC2626]'
                                  : 'border-[#DCE5DF] bg-white text-[#111C16] active:bg-[#F2F6F4]'
                              }`}
                            >
                              <Heart
                                className={`h-3.5 w-3.5 ${
                                  isSaved ? 'fill-[#EF4444] text-[#EF4444]' : 'text-[#111C16]'
                                }`}
                              />
                              <span>
                                {isSaved
                                  ? language === 'km'
                                    ? 'បានរក្សា'
                                    : 'Saved'
                                  : language === 'km'
                                  ? 'រក្សាទុក'
                                  : 'Save'}
                              </span>
                            </motion.button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )
              ) : recentPlaces.length > 0 ? (
                <div className="divide-y divide-[#ECEFEF]">
                  {recentPlaces.map((poi) => (
                    <button
                      key={poi.id}
                      type="button"
                      onClick={() => {
                        setSearchResults([poi]);
                        setSelectedPoi(poi);
                        setQuery(poi.name);
                        setCameraTarget({ lat: poi.lat, lng: poi.lng });
                        setCameraZoom(15);
                      }}
                      className="flex w-full items-center gap-3 py-3 text-left active:bg-[#F7FAF8] transition-colors"
                    >
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#F4F7F5] text-[#37413B]">
                        <History className="h-4 w-4" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-[14.5px] font-bold text-[#111C16] truncate">{poi.name}</p>
                        <p className="mt-0.5 text-[12px] text-[#6E7C74] truncate">{poi.address}</p>
                      </div>
                      <Navigation className="h-4 w-4 shrink-0 text-[#00B14F]" />
                    </button>
                  ))}
                </div>
              ) : (
                <div className="py-5 text-center space-y-1.5">
                  <p className="text-[13.5px] font-bold text-[#111C16]">
                    {language === 'km'
                      ? 'ជ្រើសរើសប្រភេទទីតាំងនៅរបារខាងលើ'
                      : 'Choose a category above or search'}
                  </p>
                  <p className="text-[12px] text-[#6E7C74]">
                    {language === 'km'
                      ? 'ចុចលើ «ឆ្នាំងសាក EV», «ប្រេងឥន្ធនៈ» ឬ «ចំណតរថយន្ត» ដើម្បីស្វែងរកទីតាំងជិតលោកអ្នក'
                      : 'Tap EV Charger, Gas Station, or Parking to find stations near you on GrabMaps.'}
                  </p>
                </div>
              )}
            </div>

            {/* Phone 4 Floating "View on GrabMaps" Pill Button when Full Results Expanded */}
            <AnimatePresence>
              {sheetExpanded && (
                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 16 }}
                  transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                  className="pointer-events-none absolute bottom-5 left-0 right-0 z-30 flex justify-center"
                >
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.94 }}
                    onClick={() => setSheetExpanded(false)}
                    className="pointer-events-auto inline-flex min-h-[44px] items-center gap-2 rounded-full bg-white px-5 py-2.5 text-[13.5px] font-bold text-[#111C16] shadow-[0_6px_20px_rgba(0,0,0,0.2)] border border-[#E2E8E4]"
                  >
                    <span className="flex h-6 w-6 items-center justify-center rounded-md bg-[#0066CC] text-white">
                      <MapIcon className="h-3.5 w-3.5" />
                    </span>
                    <span>
                      {language === 'km' ? 'មើលលើ GrabMaps' : 'View on GrabMaps'}
                    </span>
                  </motion.button>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}

        {/* Partner EV Roaming Bottom Sheet (Matches Images 2 & 3 in Grab Light Theme) */}
        <AnimatePresence>
          {activeRoamingEntry && (
            <PartnerEvRoamingSheet
              key={activeRoamingEntry.station.id}
              station={activeRoamingEntry.station}
              distanceKm={activeRoamingEntry.distanceKm}
              language={language}
              isFavorite={evFavoriteIds.has(activeRoamingEntry.station.id)}
              onToggleFavorite={() => {
                const sid = activeRoamingEntry.station.id;
                setEvFavoriteIds((prev) => {
                  const next = new Set(prev);
                  if (next.has(sid)) {
                    next.delete(sid);
                  } else {
                    next.add(sid);
                  }
                  return next;
                });
              }}
              onDirections={() => {
                const st = activeRoamingEntry.station;
                setRoamingStationId(null);
                handleDirections({
                  id: st.id,
                  name: st.name,
                  address: st.address,
                  lat: st.lat,
                  lng: st.lng,
                  category: 'ev',
                  placeTypeLabel: `${st.partner} · Roaming`,
                  distanceKm: activeRoamingEntry.distanceKm,
                });
              }}
              onStartConnector={(station, connector) => {
                setActiveChargingSession({ station, connector });
              }}
              onClose={() => setRoamingStationId(null)}
            />
          )}
        </AnimatePresence>

        {/* Full-Screen Connector Ready -> Live Charging -> Direct Receipt (KHR, Deducted from Earnings) */}
        <AnimatePresence>
          {activeChargingSession && (
            <EvChargingFlowView
              key={`${activeChargingSession.station.id}_${activeChargingSession.connector.id}`}
              station={activeChargingSession.station}
              initialConnector={activeChargingSession.connector}
              language={language}
              khrExchangeRate={khrExchangeRate}
              driverEarningsKhr={driverEarningsKhr}
              onOpenEarnings={onOpenEarnings}
              onCompleteSession={(summary) => {
                onLogChargingExpense?.({
                  stationName: summary.stationName,
                  partner: summary.partner,
                  kwhDelivered: summary.kwhDelivered,
                  originalPriceKhr: summary.originalPriceKhr,
                  discountPercent: summary.discountPercent,
                  costKhr: summary.costKhr,
                  costUsd: summary.costUsd,
                  finalSocPct: summary.finalSocPct,
                });
                showQuickToast(
                  language === 'km'
                    ? `បានកាត់ ${formatRiel(summary.costKhr)} ពីប្រាក់ចំណូល (${summary.kwhDelivered.toFixed(1)} kWh)`
                    : `Deducted ${formatRiel(summary.costKhr)} from earnings (${summary.kwhDelivered.toFixed(1)} kWh)`
                );
              }}
              onClose={() => setActiveChargingSession(null)}
            />
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};
