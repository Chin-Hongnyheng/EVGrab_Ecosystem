import React, { useMemo, useState } from 'react';
import { Calendar, CheckCircle2, ChevronLeft, Info } from 'lucide-react';
import { COPY } from '../i18n';
import {
  formatKhr,
  formatUsd,
  type DriverProfile,
  type Language,
  type ScheduledBooking,
} from '../types';

interface ScheduleViewProps {
  profile: DriverProfile;
  language: Language;
  bookings: ScheduledBooking[];
  onBack: () => void;
  onAcceptBooking: (bookingId: string) => void;
  onCompleteBooking: (booking: ScheduledBooking) => Promise<void>;
}

export const ScheduleView: React.FC<ScheduleViewProps> = ({
  profile,
  language,
  bookings,
  onBack,
  onAcceptBooking,
  onCompleteBooking,
}) => {
  const t = COPY[language];
  const [activeTab, setActiveTab] = useState<'new' | 'mine'>('new');
  const [dayFilter, setDayFilter] = useState<'all' | 'today' | 'tomorrow' | 'week'>('all');
  const [completingId, setCompletingId] = useState<string | null>(null);
  const [showInfo, setShowInfo] = useState(false);

  const visibleBookings = useMemo(() => {
    return bookings.filter((b) => {
      if (activeTab === 'new' && b.status !== 'available') return false;
      if (activeTab === 'mine' && b.status === 'available') return false;
      if (dayFilter !== 'all' && b.dayBucket !== dayFilter) return false;
      return true;
    });
  }, [bookings, activeTab, dayFilter]);

  const handleComplete = async (booking: ScheduledBooking) => {
    setCompletingId(booking.id);
    try {
      await onCompleteBooking(booking);
    } finally {
      setCompletingId(null);
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#F7F9F8] overflow-hidden">
      {/* Exact Header Matching Screenshot 2 Left */}
      <div className="bg-white shrink-0">
        <div className="flex items-center justify-between px-3 h-[52px]">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-[19px] font-extrabold text-[#111C16]"
          >
            <ChevronLeft className="h-6 w-6" />
            <span>{t.scheduleTitle}</span>
          </button>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setShowInfo((v) => !v)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[#111C16]"
              aria-label="Booking info"
            >
              <Info className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => setDayFilter('all')}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[#111C16]"
              aria-label="Show all dates"
            >
              <Calendar className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* 2 Underline Tabs: New Bookings | My Bookings */}
        <div className="grid grid-cols-2 border-b border-[#EDF2EE]">
          <button
            type="button"
            onClick={() => setActiveTab('new')}
            className={`h-[44px] text-[14px] font-bold border-b-2 transition-colors ${
              activeTab === 'new'
                ? 'border-[#00B14F] text-[#009944]'
                : 'border-transparent text-[#5C7065]'
            }`}
          >
            {t.newBookings}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('mine')}
            className={`h-[44px] text-[14px] font-bold border-b-2 transition-colors ${
              activeTab === 'mine'
                ? 'border-[#00B14F] text-[#009944]'
                : 'border-transparent text-[#5C7065]'
            }`}
          >
            {t.myBookings}
          </button>
        </div>

        {/* 3 Compact Filter Pills (Today / Tomorrow / This Week) */}
        <div className="flex items-center gap-2 px-4 py-3">
          {(
            [
              { id: 'today', label: t.filterToday },
              { id: 'tomorrow', label: t.filterTomorrow },
              { id: 'week', label: t.filterThisWeek },
            ] as const
          ).map((f) => {
            const active = dayFilter === f.id;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => setDayFilter(active ? 'all' : f.id)}
                className={`min-h-[32px] rounded-full px-3.5 py-1 text-xs font-semibold border transition-colors whitespace-nowrap ${
                  active
                    ? 'border-[#00B14F] bg-[#ECF8F1] text-[#00873C]'
                    : 'border-[#DCE5DF] bg-white text-[#4A5D52]'
                }`}
              >
                {f.label}
              </button>
            );
          })}
        </div>
      </div>

      {showInfo && (
        <div className="mx-4 mt-3 rounded-xl bg-[#ECF8F1] px-3.5 py-2.5 text-xs text-[#006837]">
          {language === 'km'
            ? 'ទទួលការកក់ទុកជាមុន រួចបញ្ចប់ជើងដើម្បីកត់ត្រាចំណូល និងចំណាយស្វ័យប្រវត្តិ។'
            : 'Accept advance bookings and complete them to automatically log earnings & expenses.'}
        </div>
      )}

      {/* Single-Column Booking Cards Matching Screenshot 2 Left */}
      <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3.5">
        {visibleBookings.length === 0 ? (
          <div className="rounded-2xl bg-white border border-[#E5ECE7] p-8 text-center text-sm text-[#5C7065]">
            {activeTab === 'mine'
              ? language === 'km'
                ? 'មិនទាន់មានការកក់របស់អ្នកទេ។'
                : 'No accepted bookings yet.'
              : language === 'km'
                ? 'មិនមានការកក់ថ្មីសម្រាប់ថ្ងៃនេះទេ។'
                : 'No bookings for this day.'}
          </div>
        ) : (
          visibleBookings.map((booking) => (
            <div
              key={booking.id}
              className="rounded-2xl bg-white border border-[#E5ECE7] p-4 shadow-[0_1px_4px_rgba(0,0,0,0.04)] space-y-3"
            >
              {/* Top Row: Time + Advance Booking Label */}
              <div className="flex items-center justify-between gap-2">
                <span className="text-[13.5px] font-extrabold text-[#111C16]">
                  {language === 'km' ? booking.timeLabelKm : booking.timeLabelEn}
                </span>
                <span className="rounded-md bg-[#ECF8F1] px-2 py-0.5 text-[11px] font-bold text-[#00873C]">
                  {booking.status === 'completed'
                    ? t.completedLabel
                    : booking.status === 'accepted'
                      ? t.acceptedLabel
                      : t.advanceBooking}
                </span>
              </div>

              {/* Pickup (Green dot) & Dropoff (Red dot) */}
              <div className="space-y-2.5 pl-5 relative">
                <span
                  aria-hidden="true"
                  className="absolute left-[5px] top-2.5 bottom-2.5 w-[1.5px] bg-[#E2E8E5]"
                />
                <div className="relative">
                  <span className="absolute -left-5 top-1 h-3 w-3 rounded-full border-2 border-[#00B14F] bg-white" />
                  <p className="text-[13.5px] font-medium text-[#111C16] leading-snug">
                    {language === 'km' ? booking.pickupKm : booking.pickupEn}
                  </p>
                </div>
                <div className="relative">
                  <span className="absolute -left-5 top-1 h-3 w-3 rounded-full border-2 border-[#EF4444] bg-white" />
                  <p className="text-[13.5px] font-medium text-[#111C16] leading-snug">
                    {language === 'km' ? booking.dropoffKm : booking.dropoffEn}
                  </p>
                </div>
              </div>

              {/* Service + Price + Distance/Duration */}
              <div className="border-t border-[#F0F4F1] pt-3 space-y-1">
                <div className="flex items-start justify-between gap-2">
                  <span className="text-[13.5px] font-semibold text-[#111C16]">
                    {booking.serviceLabel}
                  </span>
                  <div className="text-right">
                    <p className="text-[16px] font-extrabold font-mono text-[#111C16] tabular-nums">
                      {formatUsd(booking.fareUsd)}
                    </p>
                    <p className="text-[11px] font-mono text-[#6B7E73] tabular-nums">
                      {formatKhr(booking.fareUsd, profile.khrExchangeRate)}
                    </p>
                  </div>
                </div>
                <p className="text-[11.5px] text-[#5C7065]">
                  {language === 'km'
                    ? `ចម្ងាយ ${booking.distanceKm.toFixed(1)} គីឡូម៉ែត្រ • ពេលវេលាធ្វើដំណើរ ${booking.durationMin} នាទី`
                    : `Distance ${booking.distanceKm.toFixed(1)} km • Est. duration ${booking.durationMin} min`}
                </p>
              </div>

              {/* Full-Width Grab Green CTA */}
              {booking.status === 'available' ? (
                <button
                  type="button"
                  onClick={() => onAcceptBooking(booking.id)}
                  className="w-full min-h-[44px] rounded-xl bg-[#00B14F] text-[14px] font-bold text-white active:scale-[0.99] transition-transform"
                >
                  {t.acceptBooking}
                </button>
              ) : booking.status === 'accepted' ? (
                <button
                  type="button"
                  disabled={completingId === booking.id}
                  onClick={() => void handleComplete(booking)}
                  className="w-full min-h-[44px] rounded-xl bg-[#111C16] text-[14px] font-bold text-white disabled:opacity-50"
                >
                  {completingId === booking.id ? '...' : t.completeBooking}
                </button>
              ) : (
                <div className="w-full min-h-[40px] inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#ECF8F1] text-xs font-bold text-[#007B37]">
                  <CheckCircle2 className="h-4 w-4" />
                  <span>{t.completedLabel}</span>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};
