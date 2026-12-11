import type { ExpenseCategory, Language } from './types';

export interface Translations {
  appBrand: string;
  navHome: string;
  navEarnings: string;
  navInbox: string;
  navSchedule: string;
  navAccount: string;
  goOnline: string;
  goOffline: string;
  youAreOffline: string;
  youAreOnline: string;
  serviceTypes: string;
  myDestination: string;
  autoAccept: string;
  moreTools: string;
  signInGoogle: string;
  signOut: string;
  cloudSynced: string;
  localPreview: string;
  logTripCta: string;
  pickupPlaceholder: string;
  dropoffPlaceholder: string;
  useMyLocation: string;
  completeAndLogTrip: string;
  routeSummary: string;
  distance: string;
  duration: string;
  suggestedFare: string;
  actualFareUsd: string;
  tipUsd: string;
  surge: string;
  autoDeductions: string;
  grabCommission: string;
  estimatedFuel: string;
  wearMaintenance: string;
  projectedNetProfit: string;
  weeklyTotalEarnings: string;
  cashWalletLabel: string;
  withdrawable: string;
  cashOutBank: string;
  tripsCountLabel: string;
  drivingHoursLabel: string;
  incentivesLabel: string;
  recentTrips: string;
  dailyGoalBonus: string;
  earningsTabOverview: string;
  earningsTabExpenses: string;
  grossEarnings: string;
  totalExpenses: string;
  netTakeHome: string;
  hourlyNetRate: string;
  automatedCostRatio: string;
  exportCsv: string;
  printStatement: string;
  addManualExpense: string;
  scheduleTitle: string;
  newBookings: string;
  myBookings: string;
  filterToday: string;
  filterTomorrow: string;
  filterThisWeek: string;
  advanceBooking: string;
  acceptBooking: string;
  completeBooking: string;
  acceptedLabel: string;
  completedLabel: string;
  inboxTitle: string;
  notificationsTab: string;
  chatTab: string;
  filterAll: string;
  filterUnread: string;
  filterPromo: string;
  filterSystem: string;
  markAllRead: string;
  myStats: string;
  myWork: string;
  acceptanceRate: string;
  cancellationRate: string;
  rating: string;
  profile: string;
  documents: string;
  mapLabel: string;
  rateSettings: string;
  moreLabel: string;
  servicesAndInfo: string;
  learnAcceptTitle: string;
  learnMore: string;
  grabAcademyTitle: string;
  grabAcademySub: string;
  vehicleAndDocs: string;
  vehicleAndDocsSub: string;
  grabRewardsTitle: string;
  grabRewardsSub: string;
  saveSettings: string;
  saved: string;
  emptyTripsTitle: string;
  emptyTripsDesc: string;
  loadSampleShift: string;
  emptyExpensesTitle: string;
  emptyExpensesDesc: string;
  categories: Record<ExpenseCategory, string>;
}

export const COPY: Record<Language, Translations> = {
  en: {
    appBrand: 'Grab Driver',
    navHome: 'Home',
    navEarnings: 'Earnings',
    navInbox: 'Inbox',
    navSchedule: 'Bookings',
    navAccount: 'Account',
    goOnline: 'Go Online',
    goOffline: 'Go Offline',
    youAreOffline: "You're offline.",
    youAreOnline: "You're online · Ready for bookings",
    serviceTypes: 'Service Types',
    myDestination: 'My Destination',
    autoAccept: 'Auto Accept',
    moreTools: 'Expenses',
    signInGoogle: 'Sign in with Google',
    signOut: 'Sign Out',
    cloudSynced: 'Cloud Synced',
    localPreview: 'Guest Mode',
    logTripCta: 'Log Trip',
    pickupPlaceholder: 'Search pickup address or landmark...',
    dropoffPlaceholder: 'Search dropoff destination...',
    useMyLocation: 'Use GPS',
    completeAndLogTrip: 'Complete & Log Trip',
    routeSummary: 'Route & Auto-Expense Planner',
    distance: 'Distance',
    duration: 'Est. Time',
    suggestedFare: 'Suggested Fare',
    actualFareUsd: 'Fare (USD)',
    tipUsd: 'Tip (USD)',
    surge: 'Surge',
    autoDeductions: 'Automated Trip Expenses',
    grabCommission: 'Grab Commission',
    estimatedFuel: 'Est. Fuel Cost',
    wearMaintenance: 'Wear & Maintenance',
    projectedNetProfit: 'Projected Net Profit',
    weeklyTotalEarnings: 'Weekly Total Earnings',
    cashWalletLabel: 'Cash Wallet',
    withdrawable: 'Ready to withdraw',
    cashOutBank: 'Cash Out to Bank Account',
    tripsCountLabel: 'Trips',
    drivingHoursLabel: 'Driving Hours',
    incentivesLabel: 'Bonuses',
    recentTrips: 'Recent Trip History',
    dailyGoalBonus: 'Daily Goal Incentive',
    earningsTabOverview: 'Wallet & Earnings',
    earningsTabExpenses: 'Automated Expenses',
    grossEarnings: 'Gross Earnings',
    totalExpenses: 'Total Expenses',
    netTakeHome: 'Net Take-Home',
    hourlyNetRate: 'Net / Driving Hr',
    automatedCostRatio: 'Expense Ratio',
    exportCsv: 'Download CSV',
    printStatement: 'Print Statement',
    addManualExpense: 'Add Receipt',
    scheduleTitle: 'Booking Schedule',
    newBookings: 'New Bookings',
    myBookings: 'My Bookings',
    filterToday: 'Today',
    filterTomorrow: 'Tomorrow',
    filterThisWeek: 'This Week',
    advanceBooking: 'Advance Booking',
    acceptBooking: 'Accept Booking',
    completeBooking: 'Complete & Log Trip',
    acceptedLabel: 'Accepted',
    completedLabel: 'Completed',
    inboxTitle: 'Inbox',
    notificationsTab: 'Notifications',
    chatTab: 'Chat',
    filterAll: 'All',
    filterUnread: 'Unread',
    filterPromo: 'Offers',
    filterSystem: 'System',
    markAllRead: 'Mark all read',
    myStats: 'My Stats',
    myWork: 'My Work',
    acceptanceRate: 'Acceptance',
    cancellationRate: 'Cancellation',
    rating: 'Rating',
    profile: 'Profile',
    documents: 'Documents',
    mapLabel: 'Map',
    rateSettings: 'Settings',
    moreLabel: 'Expenses',
    servicesAndInfo: 'Services & Information',
    learnAcceptTitle: 'Learn how to accept and maximize ride earnings',
    learnMore: 'Learn More',
    grabAcademyTitle: 'GrabAcademy',
    grabAcademySub: 'Driver training modules & safety certifications',
    vehicleAndDocs: 'Vehicle Info & Documents',
    vehicleAndDocsSub: 'Review vehicle registration & driver compliance',
    grabRewardsTitle: 'Grab Rewards & Benefits',
    grabRewardsSub: 'Emerald Partner fuel rebates & priority perks',
    saveSettings: 'Save Changes',
    saved: 'Saved',
    emptyTripsTitle: 'No trips logged yet',
    emptyTripsDesc:
      'Use the Live Map or accept a scheduled booking to automatically log fares and trip expenses, or load a sample shift.',
    loadSampleShift: 'Load Sample Shift',
    emptyExpensesTitle: 'No expenses recorded yet',
    emptyExpensesDesc:
      'Automated commission, fuel, and maintenance expenses appear automatically when you complete trips.',
    categories: {
      fuel: 'Fuel',
      commission: 'Grab Commission',
      maintenance: 'Maintenance & Wear',
      tolls_parking: 'Tolls & Parking',
      car_wash: 'Car Wash',
      data_phone: 'Mobile Data',
      insurance: 'Insurance',
      meals: 'Shift Meals',
      other: 'Other',
    },
  },
  km: {
    appBrand: 'Grab Driver',
    navHome: 'ទំព័រដើម',
    navEarnings: 'ប្រាក់ចំណូល',
    navInbox: 'ប្រអប់សារ',
    navSchedule: 'កាលវិភាគកក់',
    navAccount: 'គណនី',
    goOnline: 'បើកអនឡាញ',
    goOffline: 'បិទអនឡាញ',
    youAreOffline: 'អ្នកបានបិទអនឡាញ។',
    youAreOnline: 'អ្នកកំពុងអនឡាញ · រង់ចាំការកក់',
    serviceTypes: 'ប្រភេទសេវាកម្ម',
    myDestination: 'គោលដៅរបស់ខ្ញុំ',
    autoAccept: 'ទទួលស្វ័យប្រវត្តិ',
    moreTools: 'ចំណាយ',
    signInGoogle: 'ចូលដោយ Google',
    signOut: 'ចាកចេញ',
    cloudSynced: 'រក្សាទុកលើ Cloud',
    localPreview: 'សាកល្បង',
    logTripCta: 'កត់ត្រាជើង',
    pickupPlaceholder: 'ស្វែងរកទីតាំងទទួលភ្ញៀវ...',
    dropoffPlaceholder: 'ស្វែងរកទីតាំងទម្លាក់ភ្ញៀវ...',
    useMyLocation: 'ទីតាំង GPS',
    completeAndLogTrip: 'បញ្ចប់ និងកត់ត្រាជើង',
    routeSummary: 'គណនាផ្លូវ និងចំណាយស្វ័យប្រវត្តិ',
    distance: 'ចម្ងាយ',
    duration: 'រយៈពេល',
    suggestedFare: 'តម្លៃប៉ាន់ស្មាន',
    actualFareUsd: 'តម្លៃជើង (USD)',
    tipUsd: 'ប្រាក់ធីប (USD)',
    surge: 'មេគុណ',
    autoDeductions: 'ចំណាយស្វ័យប្រវត្តិ',
    grabCommission: 'កម្រៃជើងសារ Grab',
    estimatedFuel: 'ថ្លៃសាំងប៉ាន់ស្មាន',
    wearMaintenance: 'ថែទាំយានយន្ត',
    projectedNetProfit: 'ចំណូលសុទ្ធប៉ាន់ស្មាន',
    weeklyTotalEarnings: 'ចំណូលសរុបសប្តាហ៍នេះ',
    cashWalletLabel: 'សមតុល្យកាបូប',
    withdrawable: 'អាចដកប្រាក់បាន',
    cashOutBank: 'ដកប្រាក់ទៅគណនីធនាគារ',
    tripsCountLabel: 'ការធ្វើដំណើរ',
    drivingHoursLabel: 'ម៉ោងបើកបរ',
    incentivesLabel: 'ប្រាក់រង្វាន់',
    recentTrips: 'ប្រវត្តិការធ្វើដំណើរថ្មីៗ',
    dailyGoalBonus: 'ប្រាក់រង្វាន់គោលដៅថ្ងៃនេះ',
    earningsTabOverview: 'កាបូប និងចំណូល',
    earningsTabExpenses: 'របាយការណ៍ចំណាយ',
    grossEarnings: 'ចំណូលសរុប',
    totalExpenses: 'ចំណាយសរុប',
    netTakeHome: 'ប្រាក់ចំណេញសុទ្ធ',
    hourlyNetRate: 'ចំណេញ / ម៉ោង',
    automatedCostRatio: 'អត្រាចំណាយ',
    exportCsv: 'ទាញយក CSV',
    printStatement: 'បោះពុម្ពរបាយការណ៍',
    addManualExpense: 'បន្ថែមវិក្កយបត្រ',
    scheduleTitle: 'កាលវិភាគកក់',
    newBookings: 'ការកក់ថ្មី',
    myBookings: 'ការកក់របស់ខ្ញុំ',
    filterToday: 'ថ្ងៃនេះ',
    filterTomorrow: 'ថ្ងៃស្អែក',
    filterThisWeek: 'សប្តាហ៍នេះ',
    advanceBooking: 'កក់ទុកជាមុន',
    acceptBooking: 'ទទួលការកក់',
    completeBooking: 'បញ្ចប់ការធ្វើដំណើរ',
    acceptedLabel: 'បានទទួល',
    completedLabel: 'បានបញ្ចប់',
    inboxTitle: 'ប្រអប់សារ',
    notificationsTab: 'សារជូនដំណឹង',
    chatTab: 'ការជជែក',
    filterAll: 'ទាំងអស់',
    filterUnread: 'មិនទាន់អាន',
    filterPromo: 'ការផ្តល់ជូន',
    filterSystem: 'ប្រព័ន្ធ',
    markAllRead: 'អានទាំងអស់',
    myStats: 'ស្ថិតិរបស់ខ្ញុំ',
    myWork: 'ការងាររបស់ខ្ញុំ',
    acceptanceRate: 'អត្រាទទួល',
    cancellationRate: 'អត្រាលុបចោល',
    rating: 'ការវាយតម្លៃ',
    profile: 'ប្រវត្តិរូប',
    documents: 'ឯកសារ',
    mapLabel: 'ផែនទី',
    rateSettings: 'ការកំណត់',
    moreLabel: 'ចំណាយ',
    servicesAndInfo: 'សេវាកម្ម និងព័ត៌មាន',
    learnAcceptTitle: 'ស្វែងយល់ពីរបៀបទទួលការធ្វើដំណើរ',
    learnMore: 'ស្វែងយល់បន្ថែម',
    grabAcademyTitle: 'GrabAcademy',
    grabAcademySub: 'វគ្គបណ្តុះបណ្តាលសម្រាប់អ្នកបើកបរ',
    vehicleAndDocs: 'ព័ត៌មានយានយន្ត និងឯកសារ',
    vehicleAndDocsSub: 'ពិនិត្យឯកសារ និងយានយន្ត',
    grabRewardsTitle: 'រង្វាន់ និងអត្ថប្រយោជន៍ Grab',
    grabRewardsSub: 'អត្ថប្រយោជន៍សម្រាប់ដៃគូបើកបរ',
    saveSettings: 'រក្សាទុកការកំណត់',
    saved: 'បានរក្សាទុក',
    emptyTripsTitle: 'មិនទាន់មានការធ្វើដំណើរនៅឡើយទេ',
    emptyTripsDesc:
      'ប្រើផែនទីផ្ទាល់ ឬទទួលការកក់ដើម្បីកត់ត្រាចំណូល-ចំណាយដោយស្វ័យប្រវត្តិ ឬផ្ទុកទិន្នន័យគំរូ។',
    loadSampleShift: 'ផ្ទុកទិន្នន័យគំរូ',
    emptyExpensesTitle: 'មិនទាន់មានកំណត់ត្រាចំណាយទេ',
    emptyExpensesDesc:
      'ចំណាយសាំង កម្រៃជើងសារ និងថែទាំនឹងត្រូវបានគណនាដោយស្វ័យប្រវត្តិពេលអ្នកបញ្ចប់ជើង។',
    categories: {
      fuel: 'ប្រេងឥន្ធនៈ',
      commission: 'កម្រៃជើងសារ Grab',
      maintenance: 'ជួសជុល និងថែទាំ',
      tolls_parking: 'ចំណត និងផ្លូវល្បឿនលឿន',
      car_wash: 'លាងរថយន្ត',
      data_phone: 'អ៊ីនធឺណិតទូរស័ព្ទ',
      insurance: 'ធានារ៉ាប់រង',
      meals: 'អាហារពេលបើកបរ',
      other: 'ផ្សេងៗ',
    },
  },
};
