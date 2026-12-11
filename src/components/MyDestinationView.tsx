import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useMapsLibrary } from '@vis.gl/react-google-maps';
import { ArrowLeft, Loader2, MoreVertical, Search, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useAutocompleteSuggestions } from '../hooks/useAutocompleteSuggestions';
import type { Language, SelectedPlacePoint } from '../types';

export interface DestinationCandidate {
  id: string;
  name: string;
  address: string;
  lat?: number;
  lng?: number;
  suggestion?: google.maps.places.AutocompleteSuggestion;
}

interface MyDestinationViewProps {
  language: Language;
  usedCount: number;
  maxUses?: number;
  onConfirmDestination: (destination: SelectedPlacePoint) => void;
  onBack: () => void;
}

const POPULAR_PHNOM_PENH_PLACES: DestinationCandidate[] = [
  {
    id: 'aeon-1',
    name: 'AEON Mall Phnom Penh',
    address: '132 Samdech Sothearos Blvd, Tonle Bassac, Chamkar Mon, Phnom Penh',
    lat: 11.5477,
    lng: 104.9334,
  },
  {
    id: 'pnh-airport',
    name: 'Phnom Penh International Airport (PNH)',
    address: 'Russian Federation Blvd (110), Pou Senchey, Phnom Penh',
    lat: 11.5466,
    lng: 104.8441,
  },
  {
    id: 'nagaworld',
    name: 'NagaWorld Hotel & Entertainment',
    address: 'Samdech Techo Hun Sen Park, Tonle Bassac, Phnom Penh',
    lat: 11.5553,
    lng: 104.9369,
  },
  {
    id: 'central-market',
    name: 'Central Market (Phsar Thmei)',
    address: 'Calmette St (53), Phsar Thmei 1, Daun Penh, Phnom Penh',
    lat: 11.5695,
    lng: 104.9212,
  },
  {
    id: 'vattanac-capital',
    name: 'Vattanac Capital Tower',
    address: '66 Preah Monivong Blvd (93), Wat Phnom, Daun Penh, Phnom Penh',
    lat: 11.5729,
    lng: 104.9201,
  },
  {
    id: 'aeon-2',
    name: 'AEON Mall Sen Sok City',
    address: 'Street 1003, Phum Bayab, Sangkat Phnom Penh Thmey, Sen Sok',
    lat: 11.5998,
    lng: 104.8851,
  },
  {
    id: 'riverside',
    name: 'Sisowath Quay (Riverside)',
    address: 'Preah Sisowath Quay, Phsar Kandal 1, Daun Penh, Phnom Penh',
    lat: 11.5681,
    lng: 104.9314,
  },
  {
    id: 'russian-market',
    name: 'Russian Market (Phsar Toul Tom Poung)',
    address: 'Street 163 & 440, Toul Tom Poung 1, Chamkar Mon, Phnom Penh',
    lat: 11.5408,
    lng: 104.9143,
  },
  {
    id: 'olympic-stadium',
    name: 'National Olympic Stadium',
    address: 'Charles de Gaulle Blvd (217), Veal Vong, 7 Makara, Phnom Penh',
    lat: 11.5586,
    lng: 104.9119,
  },
  {
    id: 'chip-mong-271',
    name: 'Chip Mong 271 Mega Mall',
    address: 'Street 271, Chak Angrae Leu, Mean Chey, Phnom Penh',
    lat: 11.5228,
    lng: 104.9242,
  },
];

export const MyDestinationView: React.FC<MyDestinationViewProps> = ({
  language,
  usedCount,
  maxUses = 2,
  onConfirmDestination,
  onBack,
}) => {
  const placesLib = useMapsLibrary('places');
  const inputRef = useRef<HTMLInputElement>(null);

  const [query, setQuery] = useState('');
  const [resolvingId, setResolvingId] = useState<string | null>(null);
  const [pendingPlace, setPendingPlace] = useState<SelectedPlacePoint | null>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const { suggestions, isLoading, resetSession } = useAutocompleteSuggestions(
    query.trim().length >= 2 ? query : '',
    'KH',
    language === 'km' ? 'km' : 'en'
  );

  const displayedItems: DestinationCandidate[] = useMemo(() => {
    const trimmed = query.trim().toLowerCase();

    if (suggestions.length > 0) {
      return suggestions
        .filter((s) => Boolean(s.placePrediction))
        .map((s, idx) => {
          const pred = s.placePrediction!;
          const mainText = pred.mainText?.text || pred.text.text.split(',')[0] || pred.text.text;
          const secondaryText =
            pred.secondaryText?.text ||
            pred.text.text.slice(mainText.length).replace(/^,\s*/, '') ||
            'Phnom Penh, Cambodia';
          return {
            id: pred.placeId || `sug_${idx}`,
            name: mainText,
            address: secondaryText,
            suggestion: s,
          };
        });
    }

    if (!trimmed) {
      return POPULAR_PHNOM_PENH_PLACES;
    }

    return POPULAR_PHNOM_PENH_PLACES.filter(
      (p) =>
        p.name.toLowerCase().includes(trimmed) || p.address.toLowerCase().includes(trimmed)
    );
  }, [query, suggestions]);

  const handleSelectCandidate = useCallback(
    async (item: DestinationCandidate) => {
      if (item.lat !== undefined && item.lng !== undefined) {
        setPendingPlace({ label: item.name, lat: item.lat, lng: item.lng });
        return;
      }

      if (!placesLib || !item.suggestion?.placePrediction) {
        setPendingPlace({ label: item.name, lat: 11.5564, lng: 104.9282 });
        return;
      }

      setResolvingId(item.id);
      try {
        const place = item.suggestion.placePrediction.toPlace();
        await place.fetchFields({
          fields: ['displayName', 'formattedAddress', 'location'],
        });
        const loc = place.location;
        const lat = loc
          ? typeof loc.lat === 'function'
            ? loc.lat()
            : Number(loc.lat)
          : 11.5564;
        const lng = loc
          ? typeof loc.lng === 'function'
            ? loc.lng()
            : Number(loc.lng)
          : 104.9282;
        const label = place.displayName || item.name;
        setPendingPlace({ label, lat, lng });
        resetSession();
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : String(err);
        if (msg.includes('RESOURCE_EXHAUSTED') || msg.includes('OVER_QUERY_LIMIT') || msg.includes('429')) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
        setPendingPlace({ label: item.name, lat: 11.5564, lng: 104.9282 });
      } finally {
        setResolvingId(null);
      }
    },
    [placesLib, resetSession]
  );

  const clampedUsed = Math.min(usedCount, maxUses);

  return (
    <motion.div
      initial={{ x: '100%' }}
      animate={{ x: 0 }}
      exit={{ x: '100%' }}
      transition={{ type: 'spring', stiffness: 380, damping: 36, mass: 0.9 }}
      className="absolute inset-0 z-40 flex flex-col bg-white shadow-[-8px_0_24px_rgba(0,0,0,0.08)]"
    >
      {/* Step 2 Top Search Header */}
      <header className="flex h-[56px] shrink-0 items-center gap-2 border-b border-[#ECEFEF] bg-white px-3 pt-1">
        <button
          type="button"
          onClick={onBack}
          aria-label={language === 'km' ? 'ត្រឡប់ក្រោយ' : 'Back'}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[#111C16] active:bg-[#F1F5F2] transition-colors"
        >
          <ArrowLeft className="h-[21px] w-[21px] stroke-[2.2]" />
        </button>

        <div className="flex flex-1 items-center gap-2 min-w-0">
          <Search className="h-[18px] w-[18px] shrink-0 text-[#5C7065]" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              language === 'km' ? 'ស្វែងរកគោលដៅរបស់អ្នក...' : 'Search your destination...'
            }
            className="w-full min-w-0 bg-transparent text-[15px] font-medium text-[#111C16] placeholder:text-[#8B9890] focus:outline-none"
          />
        </div>

        <div className="flex h-9 w-9 shrink-0 items-center justify-center">
          {isLoading ? (
            <Loader2 className="h-4 w-4 animate-spin text-[#00B14F]" />
          ) : query ? (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                resetSession();
                inputRef.current?.focus();
              }}
              aria-label={language === 'km' ? 'សម្អាត' : 'Clear search'}
              className="flex h-8 w-8 items-center justify-center rounded-full text-[#5C7065] active:bg-[#F1F5F2]"
            >
              <X className="h-[18px] w-[18px]" />
            </button>
          ) : null}
        </div>
      </header>

      {/* Step 2 Scrollable Destination Results List */}
      <div className="flex-1 overflow-y-auto bg-white">
        {displayedItems.length === 0 ? (
          <div className="px-6 py-12 text-center text-sm text-[#6B7E73]">
            {language === 'km'
              ? 'រកមិនឃើញទីតាំងដែលត្រូវគ្នាទេ។ សូមសាកល្បងពាក្យគន្លឹះផ្សេង។'
              : 'No matching destinations found. Try another place name.'}
          </div>
        ) : (
          <ul className="divide-y divide-[#ECEFEF]">
            {displayedItems.map((item) => {
              const isResolving = resolvingId === item.id;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    disabled={resolvingId !== null}
                    onClick={() => void handleSelectCandidate(item)}
                    className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left active:bg-[#F5FAF7] transition-colors"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-[14.5px] font-semibold text-[#111C16] truncate">
                        {item.name}
                      </p>
                      <p className="mt-0.5 text-[12px] text-[#6E7C74] truncate">{item.address}</p>
                    </div>
                    <span className="flex h-7 w-6 shrink-0 items-center justify-center text-[#8B9890]">
                      {isResolving ? (
                        <Loader2 className="h-4 w-4 animate-spin text-[#00B14F]" />
                      ) : (
                        <MoreVertical className="h-4 w-4" />
                      )}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/* Step 2 Bottom Daily Usage Footer */}
      <div className="shrink-0 border-t border-[#F0F4F1] bg-white px-4 py-3 text-center">
        <p className="text-[12.5px] font-medium text-[#7A8880]">
          {language === 'km'
            ? `បានប្រើប្រាស់ ${clampedUsed} ក្នុងចំណោម ${maxUses} កន្លែង`
            : `Used ${clampedUsed} of ${maxUses}`}
        </p>
      </div>

      {/* Step 3 Centered Confirmation Modal Dialog */}
      <AnimatePresence>
        {pendingPlace && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="absolute inset-0 z-50 flex items-center justify-center bg-black/45 px-6"
            onClick={() => setPendingPlace(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.93, y: 8 }}
              transition={{ type: 'spring', stiffness: 460, damping: 32 }}
              className="w-full max-w-[330px] rounded-2xl bg-white p-5 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <h2 className="text-[16px] font-bold text-[#111C16] leading-snug">
                {language === 'km' ? 'បើកដំណើរការគោលដៅរបស់ខ្ញុំ' : 'Turn on My Destination'}
              </h2>
              <p className="mt-2 text-[13.5px] text-[#4A5D52] leading-relaxed">
                {language === 'km'
                  ? `អ្នកត្រូវតែបើកអនឡាញ ដើម្បីចូលប្រើមុខងារគោលដៅរបស់ខ្ញុំឆ្ពោះទៅ ${pendingPlace.label}`
                  : `You must be online to enter My Destination mode towards ${pendingPlace.label}.`}
              </p>

              <div className="mt-5 grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setPendingPlace(null)}
                  className="min-h-[42px] rounded-full bg-[#E8ECEA] px-4 py-2 text-[14px] font-bold text-[#111C16]"
                >
                  {language === 'km' ? 'បោះបង់' : 'Cancel'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const confirmed = pendingPlace;
                    setPendingPlace(null);
                    onConfirmDestination(confirmed);
                  }}
                  className="min-h-[42px] rounded-full bg-[#00B14F] px-4 py-2 text-[14px] font-bold text-white shadow-[0_3px_10px_rgba(0,177,79,0.28)]"
                >
                  {language === 'km' ? 'បើក' : 'Turn On'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};
