/**
 * GrabPilot Firestore Security Rules Verification Matrix (Phase 0 TDD)
 * Documents the 12 adversarial payloads ("Dirty Dozen") that firestore.rules
 * must reject with PERMISSION_DENIED, plus authorized owner flows.
 */

export interface SecurityTestCase {
  id: number;
  name: string;
  actorUid: string | null;
  emailVerified: boolean;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  path: string;
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED' | 'ALLOW';
}

export const DIRTY_DOZEN_SECURITY_TESTS: SecurityTestCase[] = [
  {
    id: 1,
    name: 'Unauthenticated Read of Driver Profile',
    actorUid: null,
    emailVerified: false,
    operation: 'get',
    path: '/drivers/driver_alpha',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Cross-User Profile Read (PII Leak)',
    actorUid: 'driver_beta',
    emailVerified: true,
    operation: 'get',
    path: '/drivers/driver_alpha',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Cross-User Trip Collection Scrape',
    actorUid: 'driver_beta',
    emailVerified: true,
    operation: 'list',
    path: '/drivers/driver_alpha/trips',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Identity Spoofing on Trip Create',
    actorUid: 'driver_alpha',
    emailVerified: true,
    operation: 'create',
    path: '/drivers/driver_alpha/trips/trip_spoof',
    payload: { ownerId: 'driver_beta', grossFare: 12.5 },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'Unverified Email Write Attempt',
    actorUid: 'driver_alpha',
    emailVerified: false,
    operation: 'create',
    path: '/drivers/driver_alpha',
    payload: { ownerId: 'driver_alpha', displayName: 'San Vannak' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'Shadow Field Injection on Profile Create',
    actorUid: 'driver_alpha',
    emailVerified: true,
    operation: 'create',
    path: '/drivers/driver_alpha',
    payload: { ownerId: 'driver_alpha', displayName: 'San Vannak', isAdmin: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'Shadow Field Injection on Profile Update',
    actorUid: 'driver_alpha',
    emailVerified: true,
    operation: 'update',
    path: '/drivers/driver_alpha',
    payload: { role: 'superadmin' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Immutable createdAt / ownerId Mutation',
    actorUid: 'driver_alpha',
    emailVerified: true,
    operation: 'update',
    path: '/drivers/driver_alpha',
    payload: { ownerId: 'driver_gamma', createdAt: '2020-01-01T00:00:00Z' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Client Timestamp Forgery on Expense Create',
    actorUid: 'driver_alpha',
    emailVerified: true,
    operation: 'create',
    path: '/drivers/driver_alpha/expenses/exp_forge',
    payload: { ownerId: 'driver_alpha', amountUsd: 5, createdAt: '1999-01-01T00:00:00Z' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Document ID Poisoning (>128 chars)',
    actorUid: 'driver_alpha',
    emailVerified: true,
    operation: 'create',
    path: `/drivers/driver_alpha/trips/${'a'.repeat(200)}`,
    payload: { ownerId: 'driver_alpha' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Value Poisoning (Negative Expense & Oversized Description)',
    actorUid: 'driver_alpha',
    emailVerified: true,
    operation: 'create',
    path: '/drivers/driver_alpha/expenses/exp_poison',
    payload: { ownerId: 'driver_alpha', amountUsd: -999, description: 'x'.repeat(500) },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Terminal State Mutation on Completed Trip',
    actorUid: 'driver_alpha',
    emailVerified: true,
    operation: 'update',
    path: '/drivers/driver_alpha/trips/trip_completed_1',
    payload: { grossFare: 9999 },
    expected: 'PERMISSION_DENIED',
  },
];
