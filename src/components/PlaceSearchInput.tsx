import React, { useCallback, useEffect, useState } from 'react';
import { useMapsLibrary } from '@vis.gl/react-google-maps';
import { Loader2, MapPin, RotateCw, X } from 'lucide-react';
import { useAutocompleteSuggestions } from '../hooks/useAutocompleteSuggestions';
import type { Language, SelectedPlacePoint } from '../types';

interface PlaceSearchInputProps {
  label: string;
  placeholder: string;
  value: SelectedPlacePoint | null;
  onSelect: (point: SelectedPlacePoint | null) => void;
  language: Language;
  markerVariant: 'pickup' | 'dropoff';
  rightAction?: React.ReactNode;
}

export const PlaceSearchInput: React.FC<PlaceSearchInputProps> = ({
  label,
  placeholder,
  value,
  onSelect,
  language,
  markerVariant,
  rightAction,
}) => {
  const placesLib = useMapsLibrary('places');
  const [queryText, setQueryText] = useState(value?.label ?? '');
  const [isOpen, setIsOpen] = useState(false);
  const [fetchingDetails, setFetchingDetails] = useState(false);

  useEffect(() => {
    setQueryText(value?.label ?? '');
  }, [value?.label]);

  const shouldSearch = isOpen && queryText.trim() !== (value?.label ?? '').trim();
  const { suggestions, isLoading, error, retry, resetSession } = useAutocompleteSuggestions(
    shouldSearch ? queryText : '',
    'KH',
    language === 'km' ? 'km' : 'en'
  );

  const handleSuggestionClick = useCallback(
    async (suggestion: google.maps.places.AutocompleteSuggestion) => {
      if (!placesLib || !suggestion.placePrediction) return;
      const place = suggestion.placePrediction.toPlace();
      setFetchingDetails(true);
      try {
        await place.fetchFields({
          fields: ['displayName', 'formattedAddress', 'location', 'viewport'],
        });
        const loc = place.location;
        if (loc) {
          const lat = typeof loc.lat === 'function' ? loc.lat() : Number(loc.lat);
          const lng = typeof loc.lng === 'function' ? loc.lng() : Number(loc.lng);
          const displayLabel =
            place.displayName || place.formattedAddress || suggestion.placePrediction.text.text;
          onSelect({ label: displayLabel, lat, lng });
          setQueryText(displayLabel);
          setIsOpen(false);
          resetSession();
        }
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : String(err);
        if (msg.includes('RESOURCE_EXHAUSTED') || msg.includes('OVER_QUERY_LIMIT') || msg.includes('429')) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
        console.error('Place detail fetch halted:', err);
      } finally {
        setFetchingDetails(false);
      }
    },
    [placesLib, onSelect, resetSession]
  );

  const handleClear = () => {
    setQueryText('');
    onSelect(null);
    resetSession();
    setIsOpen(false);
  };

  return (
    <div className="relative">
      <div className="flex items-center justify-between mb-1.5">
        <label className="text-xs font-medium text-[#4A5D52]">{label}</label>
        {rightAction}
      </div>
      <div className="relative flex items-center">
        <span
          className={`pointer-events-none absolute left-3 flex h-5 w-5 items-center justify-center rounded-full text-[11px] font-bold text-white ${
            markerVariant === 'pickup' ? 'bg-[#00B14F]' : 'bg-[#DC2626]'
          }`}
          aria-hidden="true"
        >
          {markerVariant === 'pickup' ? 'A' : 'B'}
        </span>
        <input
          type="text"
          value={queryText}
          onFocus={() => setIsOpen(true)}
          onBlur={() => {
            window.setTimeout(() => setIsOpen(false), 180);
          }}
          onChange={(e) => {
            setQueryText(e.target.value);
            setIsOpen(true);
          }}
          placeholder={placeholder}
          className="w-full min-h-[44px] rounded-xl border border-[#DCE5DF] bg-white pl-10 pr-10 py-2.5 text-sm text-[#111C16] placeholder:text-[#86978D] focus:border-[#00B14F] focus:outline-none focus:ring-2 focus:ring-[#00B14F]/15 transition-colors"
        />
        <div className="absolute right-2.5 flex items-center">
          {isLoading || fetchingDetails ? (
            <Loader2 className="h-4 w-4 animate-spin text-[#00B14F]" />
          ) : queryText ? (
            <button
              type="button"
              onClick={handleClear}
              aria-label="Clear location"
              className="flex h-7 w-7 items-center justify-center rounded-lg text-[#6B7E73] hover:bg-[#F1F5F2] hover:text-[#111C16] transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          ) : null}
        </div>
      </div>

      {isOpen && (suggestions.length > 0 || error) && (
        <div className="absolute left-0 right-0 top-full z-30 mt-1.5 overflow-hidden rounded-xl border border-[#DCE5DF] bg-white shadow-lg">
          {error ? (
            <div className="flex items-center justify-between px-3.5 py-2.5 text-xs text-[#B45309] bg-[#FFFBEB]">
              <span>Unable to load place suggestions.</span>
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={retry}
                className="inline-flex items-center gap-1 font-semibold text-[#006837] hover:underline whitespace-nowrap shrink-0"
              >
                <RotateCw className="h-3.5 w-3.5" />
                Retry
              </button>
            </div>
          ) : (
            <ul className="max-h-56 divide-y divide-[#F0F4F1] overflow-y-auto">
              {suggestions.map((suggestion) => {
                const pred = suggestion.placePrediction;
                if (!pred) return null;
                return (
                  <li key={pred.placeId || pred.text.text}>
                    <button
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => void handleSuggestionClick(suggestion)}
                      className="flex w-full items-start gap-2.5 px-3.5 py-2.5 text-left text-sm text-[#111C16] hover:bg-[#F4FAF6] transition-colors"
                    >
                      <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#00B14F]" />
                      <span className="line-clamp-2 leading-snug">{pred.text.text}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </div>
  );
};
