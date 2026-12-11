export type Language = 'en' | 'km';

export type NavTab = 'home' | 'earnings' | 'inbox' | 'schedule' | 'account';

export type ServiceClass = 'GrabCar' | 'GrabTukTuk' | 'GrabBike' | 'GrabFood';

export type ExpenseCategory =
  | 'fuel'
  | 'commission'
  | 'maintenance'
  | 'tolls_parking'
  | 'car_wash'
  | 'data_phone'
  | 'insurance'
  | 'meals'
  | 'other';

export interface DriverProfile {
  ownerId: string;
  displayName: string;
  vehicleModel: string;
  vehiclePlate: string;
  serviceClass: ServiceClass;
  rating: number;
  acceptanceRate: number;
  cancellationRate: number;
  commissionRatePct: number;
  fuelPricePerLiter: number;
  fuelEconomyKmPerL: number;
  maintenancePerKm: number;
  khrExchangeRate: number;
  documentsVerified: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface TripRecord {
  id: string;
  ownerId: string;
  pickupLabel: string;
  dropoffLabel: string;
  pickupLat: number;
  pickupLng: number;
  dropoffLat: number;
  dropoffLng: number;
  serviceType: ServiceClass;
  distanceKm: number;
  durationMin: number;
  grossFare: number;
  tipAmount: number;
  commissionAmount: number;
  fuelCost: number;
  maintenanceCost: number;
  netProfit: number;
  status: 'completed' | 'cancelled';
  tripDate: string; // YYYY-MM-DD
  createdAtMs: number;
}

export interface ExpenseRecord {
  id: string;
  ownerId: string;
  category: ExpenseCategory;
  description: string;
  amountUsd: number;
  isAutomated: boolean;
  taxDeductible: boolean;
  expenseDate: string; // YYYY-MM-DD
  tripId: string;
  createdAtMs: number;
}

export interface ScheduledBooking {
  id: string;
  dayBucket: 'today' | 'tomorrow' | 'week';
  timeLabelEn: string;
  timeLabelKm: string;
  pickupEn: string;
  pickupKm: string;
  dropoffEn: string;
  dropoffKm: string;
  serviceLabel: string;
  serviceType: ServiceClass;
  fareUsd: number;
  distanceKm: number;
  durationMin: number;
  status: 'available' | 'accepted' | 'completed';
  passengerNote?: string;
}

export interface InboxMessage {
  id: string;
  category: 'promo' | 'system' | 'safety' | 'payout';
  titleEn: string;
  titleKm: string;
  previewEn: string;
  previewKm: string;
  bodyEn: string;
  bodyKm: string;
  timeEn: string;
  timeKm: string;
  unread: boolean;
}

export interface ChatThread {
  id: string;
  senderName: string;
  roleEn: string;
  roleKm: string;
  lastTime: string;
  messages: Array<{
    id: string;
    from: 'other' | 'driver';
    text: string;
    time: string;
  }>;
}

export interface SelectedPlacePoint {
  label: string;
  lat: number;
  lng: number;
}

export interface RouteCalculationSummary {
  distanceMeters: number;
  durationMillis: number;
}

export const DEFAULT_DRIVER_PROFILE: DriverProfile = {
  ownerId: 'local-preview',
  displayName: 'San Vannak',
  vehicleModel: 'Toyota Prius 2015',
  vehiclePlate: 'PP 2BI-8421',
  serviceClass: 'GrabCar',
  rating: 5.0,
  acceptanceRate: 94.0,
  cancellationRate: 3.5,
  commissionRatePct: 20,
  fuelPricePerLiter: 1.15,
  fuelEconomyKmPerL: 18,
  maintenancePerKm: 0.06,
  khrExchangeRate: 4000,
  documentsVerified: true,
};

export const INITIAL_SCHEDULED_BOOKINGS: ScheduledBooking[] = [
  {
    id: 'bk_aeon_pnh',
    dayBucket: 'today',
    timeLabelEn: 'Today · 02:30 PM',
    timeLabelKm: 'ថ្ងៃនេះ · ០២:៣០ រសៀល',
    pickupEn: 'Aeon Mall Phnom Penh',
    pickupKm: 'ផ្សារទំនើប Aeon Mall Phnom Penh',
    dropoffEn: 'Phnom Penh International Airport (PNH)',
    dropoffKm: 'អាកាសយានដ្ឋានអន្តរជាតិភ្នំពេញ (PNH Airport)',
    serviceLabel: 'GrabCar 4-seater',
    serviceType: 'GrabCar',
    fareUsd: 12.5,
    distanceKm: 12.5,
    durationMin: 35,
    status: 'available',
    passengerNote: '2 suitcases · Main Lobby Gate B',
  },
  {
    id: 'bk_naga_central',
    dayBucket: 'tomorrow',
    timeLabelEn: 'Tomorrow · 07:15 AM',
    timeLabelKm: 'ថ្ងៃស្អែក · ០៧:១៥ ព្រឹក',
    pickupEn: 'NagaWorld Hotel & Entertainment',
    pickupKm: 'សណ្ឋាគារ ណាហ្គាវើលដ៍ (NagaWorld)',
    dropoffEn: 'Central Market (Phsar Thmei)',
    dropoffKm: 'ផ្សារធំថ្មី (Central Market)',
    serviceLabel: 'GrabCar 4-seater',
    serviceType: 'GrabCar',
    fareUsd: 4.25,
    distanceKm: 4.2,
    durationMin: 14,
    status: 'available',
    passengerNote: 'Pick up at Hotel Main Entrance',
  },
  {
    id: 'bk_bkk_riverside',
    dayBucket: 'week',
    timeLabelEn: 'Fri · 06:00 PM',
    timeLabelKm: 'ថ្ងៃសុក្រ · ០៦:០០ ល្ងាច',
    pickupEn: 'BKK1 Business District',
    pickupKm: 'តំបន់ពាណិជ្ជកម្ម BKK1',
    dropoffEn: 'Sisowath Quay Riverside',
    dropoffKm: 'មាត់ទន្លេ ព្រះស៊ីសុវត្ថិ',
    serviceLabel: 'GrabCar 4-seater',
    serviceType: 'GrabCar',
    fareUsd: 5.8,
    distanceKm: 5.6,
    durationMin: 19,
    status: 'available',
    passengerNote: 'Corporate account ride · Cashless',
  },
];

export const INITIAL_INBOX_MESSAGES: InboxMessage[] = [
  {
    id: 'msg_bonus_8',
    category: 'promo',
    titleEn: 'Special Bonus: Complete 8 trips to earn $5 extra!',
    titleKm: 'ប្រាក់រង្វាន់ពិសេស៖ បំពេញ ៨ ជើង ទទួលបាន $៥ បន្ថែម!',
    previewEn: 'Valid from today through Sunday! Drive during peak hours to unlock your bonus...',
    previewKm: 'ចាប់ពីថ្ងៃនេះ ដល់ថ្ងៃអាទិត្យ! បើកបរក្នុងម៉ោងមមាញឹក ដើម្បីទទួលបានប្រាក់បន្ថែម...',
    bodyEn:
      'Complete 8 GrabCar or GrabTukTuk rides between 07:00–10:00 AM or 05:00–08:30 PM from today through Sunday to receive an automatic $5.00 (20,000 ៛) cash bonus directly in your Grab Cash Wallet.',
    bodyKm:
      'បំពេញការធ្វើដំណើរ GrabCar ឬ GrabTukTuk ចំនួន ៨ ជើង ក្នុងម៉ោងមមាញឹកចាប់ពីថ្ងៃនេះដល់ថ្ងៃអាទិត្យ ដើម្បីទទួលបានប្រាក់រង្វាន់ $៥.០០ (២០,០០០ ៛) ដោយស្វ័យប្រវត្តិចូលក្នុងកាបូបប្រាក់របស់អ្នក។',
    timeEn: 'Today · 10:20 AM',
    timeKm: 'ថ្ងៃនេះ · ១០:២០ ព្រឹក',
    unread: true,
  },
  {
    id: 'msg_map_update',
    category: 'system',
    titleEn: 'Map & Live Navigation Upgrade',
    titleKm: 'ការអាប់ដេតផែនទី និងការរុករកថ្មី',
    previewEn: 'Please keep your driver app updated for faster routing and live traffic accuracy...',
    previewKm: 'សូមធ្វើបច្ចុប្បន្នភាពកម្មវិធីរបស់អ្នក ដើម្បីទទួលបានការបង្ហាញផ្លូវកាន់តែលឿន និងត្រឹមត្រូវ...',
    bodyEn:
      'Real-time route computation, live fuel estimation, and automated trip expense deductions are now active on your Driver Map. Check your Earnings & Expense Report tab after each completed trip.',
    bodyKm:
      'ការគណនាផ្លូវផ្ទាល់ ការប៉ាន់ស្មានប្រេងឥន្ធនៈ និងការកត់ត្រាចំណាយដោយស្វ័យប្រវត្តិត្រូវបានដាក់ឱ្យដំណើរការលើផែនទីអ្នកបើកបររបស់អ្នកហើយ។',
    timeEn: 'Yesterday · 03:45 PM',
    timeKm: 'ម្សិលមិញ · ០៣:៤៥ រសៀល',
    unread: true,
  },
  {
    id: 'msg_rain_safety',
    category: 'safety',
    titleEn: 'Safety Reminder: Drive carefully during rainy weather',
    titleKm: 'ការរំលឹកអំពីសុវត្ថិភាព៖ បើកបរដោយប្រុងប្រយ័ត្នក្នុងរដូវភ្លៀង',
    previewEn: 'Maintain a safe speed and keep extra braking distance from surrounding vehicles...',
    previewKm: 'សូមរក្សាល្បឿនសមស្រប និងរក្សាគម្លាតសុវត្ថិភាពពីយានយន្តដទៃ...',
    bodyEn:
      'Heavy afternoon showers are forecast across Phnom Penh. Keep headlights on, avoid flooded underpasses, and check wiper blades before starting your evening shift.',
    bodyKm:
      'ភ្លៀងធ្លាក់ខ្លាំងត្រូវបានព្យាករណ៍នៅពេលរសៀលនៅរាជធានីភ្នំពេញ។ សូមបើកភ្លើងមុខ រក្សាគម្លាតសុវត្ថិភាព និងពិនិត្យយានយន្តមុនពេលចេញដំណើរ។',
    timeEn: '3 days ago · 09:15 AM',
    timeKm: '៣ ថ្ងៃមុន · ០៩:១៥ ព្រឹក',
    unread: true,
  },
  {
    id: 'msg_aba_payout',
    category: 'payout',
    titleEn: 'Last week earnings payout completed',
    titleKm: 'ការទូទាត់ប្រាក់ចំណូលសប្តាហ៍មុនបានជោគជ័យ',
    previewEn: 'Your balance has been transferred to your linked ABA Bank account...',
    previewKm: 'ទឹកប្រាក់ត្រូវបានផ្ទេរចូលគណនីធនាគារ ABA របស់អ្នករួចរាល់ហើយ។ សូមពិនិត្យ...',
    bodyEn:
      'Your weekly driver payout of $142.80 has been settled to your linked ABA Bank account ending in ••4829 with zero transfer fee.',
    bodyKm:
      'ទឹកប្រាក់ចំណូលប្រចាំសប្តាហ៍ចំនួន $១៤២.៨០ ត្រូវបានផ្ទេរចូលគណនីធនាគារ ABA របស់អ្នករួចរាល់ហើយដោយមិនគិតថ្លៃសេវា។',
    timeEn: '4 days ago · 08:00 AM',
    timeKm: '៤ ថ្ងៃមុន · ០៨:០០ ព្រឹក',
    unread: false,
  },
  {
    id: 'msg_emerald_perks',
    category: 'promo',
    titleEn: 'New Benefits for Emerald Driver-Partners',
    titleKm: 'អត្ថប្រយោជន៍ថ្មីសម្រាប់ដៃគូបើកបរលំដាប់ Emerald',
    previewEn: 'Enjoy fuel discounts at partner stations and complimentary maintenance checks...',
    previewKm: 'ទទួលបានការបញ្ចុះតម្លៃប្រេងឥន្ធនៈ និងការធានារ៉ាប់រងពិសេស...',
    bodyEn:
      'As an Emerald tier partner with a 5.0★ rating, you qualify for 5% fuel rebates at participating stations, priority airport queue access, and quarterly oil change vouchers.',
    bodyKm:
      'ក្នុងនាមជាដៃគូបើកបរលំដាប់ Emerald ដែលមានការវាយតម្លៃ ៥.០★ អ្នកទទួលបានការបញ្ចុះតម្លៃប្រេងឥន្ធនៈ ៥% និងអាទិភាពទទួលជើងនៅអាកាសយានដ្ឋាន។',
    timeEn: '1 week ago',
    timeKm: '១ សប្តាហ៍មុន',
    unread: false,
  },
];

export const INITIAL_CHAT_THREADS: ChatThread[] = [
  {
    id: 'chat_support',
    senderName: 'Grab Driver Support',
    roleEn: '24/7 Partner Helpdesk',
    roleKm: 'ផ្នែកជំនួយដៃគូបើកបរ ២៤/៧',
    lastTime: '09:40 AM',
    messages: [
      {
        id: 'c1',
        from: 'other',
        text: 'Hello San Vannak! Your vehicle documents and Emerald tier fuel discount voucher are active for this week.',
        time: '09:40 AM',
      },
    ],
  },
  {
    id: 'chat_passenger',
    senderName: 'Dara Sok (Advance Booking)',
    roleEn: 'Today 02:30 PM · GrabCar',
    roleKm: 'ថ្ងៃនេះ ០២:៣០ រសៀល · GrabCar',
    lastTime: '11:12 AM',
    messages: [
      {
        id: 'c2',
        from: 'other',
        text: 'Hi driver, I will be waiting near Gate B entrance with 2 suitcases.',
        time: '11:12 AM',
      },
    ],
  },
];

export const SERVICE_TARIFFS: Record<
  ServiceClass,
  { baseFare: number; perKm: number; perMin: number; minFare: number }
> = {
  GrabCar: { baseFare: 1.4, perKm: 0.55, perMin: 0.08, minFare: 2.0 },
  GrabTukTuk: { baseFare: 0.85, perKm: 0.35, perMin: 0.05, minFare: 1.2 },
  GrabBike: { baseFare: 0.65, perKm: 0.28, perMin: 0.04, minFare: 1.0 },
  GrabFood: { baseFare: 1.1, perKm: 0.32, perMin: 0.04, minFare: 1.35 },
};

export function calculateTripFinancials(
  distanceKm: number,
  durationMin: number,
  serviceType: ServiceClass,
  profile: DriverProfile,
  customGrossFare?: number,
  tipAmount = 0,
  surgeMultiplier = 1.0
) {
  const tariff = SERVICE_TARIFFS[serviceType];
  const suggestedBase = Math.max(
    tariff.minFare,
    (tariff.baseFare + distanceKm * tariff.perKm + durationMin * tariff.perMin) * surgeMultiplier
  );
  const grossFare = Number((customGrossFare ?? suggestedBase).toFixed(2));
  const safeTip = Number(Math.max(0, tipAmount).toFixed(2));
  const commissionAmount = Number(((grossFare * profile.commissionRatePct) / 100).toFixed(2));
  const fuelLiters = profile.fuelEconomyKmPerL > 0 ? distanceKm / profile.fuelEconomyKmPerL : 0;
  const fuelCost = Number((fuelLiters * profile.fuelPricePerLiter).toFixed(2));
  const maintenanceCost = Number((distanceKm * profile.maintenancePerKm).toFixed(2));
  const totalAutoExpenses = Number((commissionAmount + fuelCost + maintenanceCost).toFixed(2));
  const netProfit = Number((grossFare + safeTip - totalAutoExpenses).toFixed(2));

  return {
    suggestedFare: Number(suggestedBase.toFixed(2)),
    grossFare,
    tipAmount: safeTip,
    commissionAmount,
    fuelCost,
    maintenanceCost,
    totalAutoExpenses,
    netProfit,
  };
}

export function formatUsd(amount: number): string {
  const sign = amount < 0 ? '-' : '';
  return `${sign}$${Math.abs(amount).toFixed(2)}`;
}

export function formatKhr(amountUsd: number, rate: number): string {
  const khr = Math.round(amountUsd * rate);
  return `${khr.toLocaleString('en-US')} ៛`;
}

export function getTodayIsoDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}
