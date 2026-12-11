import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocFromServer,
  getFirestore,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';
import {
  DEFAULT_DRIVER_PROFILE,
  type DriverProfile,
  type ExpenseCategory,
  type ExpenseRecord,
  type ServiceClass,
  type TripRecord,
} from './types';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}
void testConnection();

export async function signInWithGooglePopup(): Promise<User> {
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

export async function signOutDriver(): Promise<void> {
  await signOut(auth);
}

// Validation synchronicity helpers matching firebase-blueprint.json limits
function clampText(val: string, maxLen: number, fallback: string): string {
  const trimmed = val.trim();
  if (!trimmed) return fallback;
  return trimmed.slice(0, maxLen);
}

function clampNum(val: number, min: number, max: number): number {
  if (!Number.isFinite(val)) return min;
  return Math.min(max, Math.max(min, val));
}

function sanitizeId(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 128) || `rec_${Date.now()}`;
}

function sanitizeDate(raw: string): string {
  return /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(raw) ? raw : new Date().toISOString().slice(0, 10);
}

function makeDocId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return sanitizeId(`${prefix}_${Date.now()}_${rand}`);
}

export async function ensureDriverProfile(user: User): Promise<DriverProfile> {
  const path = `drivers/${user.uid}`;
  const ref = doc(db, 'drivers', user.uid);
  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      return snap.data() as DriverProfile;
    }

    const initial: DriverProfile = {
      ...DEFAULT_DRIVER_PROFILE,
      ownerId: user.uid,
      displayName: clampText(user.displayName || DEFAULT_DRIVER_PROFILE.displayName, 80, 'San Vannak'),
    };

    await setDoc(ref, {
      ...initial,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return initial;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function updateDriverProfileDetails(
  uid: string,
  updates: {
    displayName: string;
    vehicleModel: string;
    vehiclePlate: string;
    serviceClass: ServiceClass;
    documentsVerified: boolean;
  }
): Promise<void> {
  const path = `drivers/${uid}`;
  try {
    await updateDoc(doc(db, 'drivers', uid), {
      displayName: clampText(updates.displayName, 80, 'Driver'),
      vehicleModel: clampText(updates.vehicleModel, 80, 'Sedan'),
      vehiclePlate: clampText(updates.vehiclePlate, 32, 'PP-0000'),
      serviceClass: updates.serviceClass,
      documentsVerified: Boolean(updates.documentsVerified),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateDriverRates(
  uid: string,
  updates: {
    commissionRatePct: number;
    fuelPricePerLiter: number;
    fuelEconomyKmPerL: number;
    maintenancePerKm: number;
    khrExchangeRate: number;
  }
): Promise<void> {
  const path = `drivers/${uid}`;
  try {
    await updateDoc(doc(db, 'drivers', uid), {
      commissionRatePct: clampNum(updates.commissionRatePct, 0, 50),
      fuelPricePerLiter: clampNum(updates.fuelPricePerLiter, 0.1, 20),
      fuelEconomyKmPerL: clampNum(updates.fuelEconomyKmPerL, 1, 100),
      maintenancePerKm: clampNum(updates.maintenancePerKm, 0, 5),
      khrExchangeRate: clampNum(updates.khrExchangeRate, 1000, 10000),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateDriverStats(
  uid: string,
  updates: {
    rating: number;
    acceptanceRate: number;
    cancellationRate: number;
  }
): Promise<void> {
  const path = `drivers/${uid}`;
  try {
    await updateDoc(doc(db, 'drivers', uid), {
      rating: clampNum(updates.rating, 1, 5),
      acceptanceRate: clampNum(updates.acceptanceRate, 0, 100),
      cancellationRate: clampNum(updates.cancellationRate, 0, 100),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export interface NewTripInput {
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
  tripDate: string;
}

/**
 * Atomically logs a completed trip AND generates its automated expense entries
 * (Grab commission, estimated fuel, and maintenance reserve) in a single batch.
 */
export async function logTripWithAutomatedExpenses(
  uid: string,
  input: NewTripInput
): Promise<string> {
  const tripId = makeDocId('trip');
  const tripPath = `drivers/${uid}/trips/${tripId}`;
  const safeDate = sanitizeDate(input.tripDate);
  const pickupLabel = clampText(input.pickupLabel, 160, 'Pickup');
  const dropoffLabel = clampText(input.dropoffLabel, 160, 'Dropoff');

  const batch = writeBatch(db);
  const tripRef = doc(db, 'drivers', uid, 'trips', tripId);

  batch.set(tripRef, {
    ownerId: uid,
    pickupLabel,
    dropoffLabel,
    pickupLat: clampNum(input.pickupLat, -90, 90),
    pickupLng: clampNum(input.pickupLng, -180, 180),
    dropoffLat: clampNum(input.dropoffLat, -90, 90),
    dropoffLng: clampNum(input.dropoffLng, -180, 180),
    serviceType: input.serviceType,
    distanceKm: clampNum(Number(input.distanceKm.toFixed(2)), 0, 2000),
    durationMin: clampNum(Number(input.durationMin.toFixed(1)), 0, 1440),
    grossFare: clampNum(Number(input.grossFare.toFixed(2)), 0, 10000),
    tipAmount: clampNum(Number(input.tipAmount.toFixed(2)), 0, 1000),
    commissionAmount: clampNum(Number(input.commissionAmount.toFixed(2)), 0, 5000),
    fuelCost: clampNum(Number(input.fuelCost.toFixed(2)), 0, 5000),
    maintenanceCost: clampNum(Number(input.maintenanceCost.toFixed(2)), 0, 5000),
    netProfit: clampNum(Number(input.netProfit.toFixed(2)), -5000, 11000),
    status: input.status,
    tripDate: safeDate,
    createdAt: serverTimestamp(),
  });

  if (input.status === 'completed') {
    const autoItems: Array<{ category: ExpenseCategory; amount: number; desc: string }> = [
      {
        category: 'commission',
        amount: input.commissionAmount,
        desc: `Auto Grab commission · ${pickupLabel.slice(0, 48)} → ${dropoffLabel.slice(0, 48)}`,
      },
      {
        category: 'fuel',
        amount: input.fuelCost,
        desc: `Auto fuel est. (${input.distanceKm.toFixed(1)} km) · ${input.serviceType}`,
      },
      {
        category: 'maintenance',
        amount: input.maintenanceCost,
        desc: `Auto wear reserve (${input.distanceKm.toFixed(1)} km) · ${input.serviceType}`,
      },
    ];

    for (const item of autoItems) {
      if (item.amount > 0) {
        const expId = makeDocId(`auto_${item.category}`);
        const expRef = doc(db, 'drivers', uid, 'expenses', expId);
        batch.set(expRef, {
          ownerId: uid,
          category: item.category,
          description: clampText(item.desc, 160, 'Automated trip expense'),
          amountUsd: clampNum(Number(item.amount.toFixed(2)), 0, 50000),
          isAutomated: true,
          taxDeductible: true,
          expenseDate: safeDate,
          tripId,
          createdAt: serverTimestamp(),
        });
      }
    }
  }

  try {
    await batch.commit();
    return tripId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, tripPath);
  }
}

export async function deleteTripRecord(uid: string, tripId: string): Promise<void> {
  const path = `drivers/${uid}/trips/${tripId}`;
  try {
    await deleteDoc(doc(db, 'drivers', uid, 'trips', tripId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function addManualExpenseRecord(
  uid: string,
  input: {
    category: ExpenseCategory;
    description: string;
    amountUsd: number;
    taxDeductible: boolean;
    expenseDate: string;
  }
): Promise<string> {
  const expId = makeDocId('exp');
  const path = `drivers/${uid}/expenses/${expId}`;
  try {
    await setDoc(doc(db, 'drivers', uid, 'expenses', expId), {
      ownerId: uid,
      category: input.category,
      description: clampText(input.description, 160, 'Driver expense'),
      amountUsd: clampNum(Number(input.amountUsd.toFixed(2)), 0, 50000),
      isAutomated: false,
      taxDeductible: Boolean(input.taxDeductible),
      expenseDate: sanitizeDate(input.expenseDate),
      tripId: '',
      createdAt: serverTimestamp(),
    });
    return expId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteExpenseRecord(uid: string, expenseId: string): Promise<void> {
  const path = `drivers/${uid}/expenses/${expenseId}`;
  try {
    await deleteDoc(doc(db, 'drivers', uid, 'expenses', expenseId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

function timestampToMs(ts: unknown): number {
  if (ts instanceof Timestamp) return ts.toMillis();
  if (ts && typeof ts === 'object' && 'toMillis' in ts) {
    const candidate = (ts as { toMillis?: unknown }).toMillis;
    if (typeof candidate === 'function') {
      return Number(candidate.call(ts));
    }
  }
  return Date.now();
}

export function subscribeDriverProfile(
  uid: string,
  onData: (profile: DriverProfile) => void,
  onError?: (err: Error) => void
) {
  const path = `drivers/${uid}`;
  return onSnapshot(
    doc(db, 'drivers', uid),
    (snap) => {
      if (snap.exists()) {
        onData(snap.data() as DriverProfile);
      }
    },
    (error) => {
      if (onError) {
        try {
          handleFirestoreError(error, OperationType.GET, path);
        } catch (wrapped) {
          onError(wrapped as Error);
        }
      }
    }
  );
}

export function subscribeDriverTrips(
  uid: string,
  onData: (trips: TripRecord[]) => void,
  onError?: (err: Error) => void
) {
  const path = `drivers/${uid}/trips`;
  const q = query(
    collection(db, 'drivers', uid, 'trips'),
    where('ownerId', '==', uid),
    orderBy('createdAt', 'desc'),
    limit(100)
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const rows: TripRecord[] = snapshot.docs.map((d) => {
        const raw = d.data();
        return {
          id: d.id,
          ownerId: String(raw.ownerId ?? uid),
          pickupLabel: String(raw.pickupLabel ?? ''),
          dropoffLabel: String(raw.dropoffLabel ?? ''),
          pickupLat: Number(raw.pickupLat ?? 0),
          pickupLng: Number(raw.pickupLng ?? 0),
          dropoffLat: Number(raw.dropoffLat ?? 0),
          dropoffLng: Number(raw.dropoffLng ?? 0),
          serviceType: (raw.serviceType as ServiceClass) || 'GrabCar',
          distanceKm: Number(raw.distanceKm ?? 0),
          durationMin: Number(raw.durationMin ?? 0),
          grossFare: Number(raw.grossFare ?? 0),
          tipAmount: Number(raw.tipAmount ?? 0),
          commissionAmount: Number(raw.commissionAmount ?? 0),
          fuelCost: Number(raw.fuelCost ?? 0),
          maintenanceCost: Number(raw.maintenanceCost ?? 0),
          netProfit: Number(raw.netProfit ?? 0),
          status: raw.status === 'cancelled' ? 'cancelled' : 'completed',
          tripDate: String(raw.tripDate ?? ''),
          createdAtMs: timestampToMs(raw.createdAt),
        };
      });
      onData(rows);
    },
    (error) => {
      if (onError) {
        try {
          handleFirestoreError(error, OperationType.LIST, path);
        } catch (wrapped) {
          onError(wrapped as Error);
        }
      }
    }
  );
}

export function subscribeDriverExpenses(
  uid: string,
  onData: (expenses: ExpenseRecord[]) => void,
  onError?: (err: Error) => void
) {
  const path = `drivers/${uid}/expenses`;
  const q = query(
    collection(db, 'drivers', uid, 'expenses'),
    where('ownerId', '==', uid),
    orderBy('createdAt', 'desc'),
    limit(200)
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const rows: ExpenseRecord[] = snapshot.docs.map((d) => {
        const raw = d.data();
        return {
          id: d.id,
          ownerId: String(raw.ownerId ?? uid),
          category: (raw.category as ExpenseCategory) || 'other',
          description: String(raw.description ?? ''),
          amountUsd: Number(raw.amountUsd ?? 0),
          isAutomated: Boolean(raw.isAutomated),
          taxDeductible: Boolean(raw.taxDeductible),
          expenseDate: String(raw.expenseDate ?? ''),
          tripId: String(raw.tripId ?? ''),
          createdAtMs: timestampToMs(raw.createdAt),
        };
      });
      onData(rows);
    },
    (error) => {
      if (onError) {
        try {
          handleFirestoreError(error, OperationType.LIST, path);
        } catch (wrapped) {
          onError(wrapped as Error);
        }
      }
    }
  );
}
