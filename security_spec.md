# GrabPilot Firestore Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. **Strict Driver Ownership & PII Isolation**: Every document under `/drivers/{driverId}` and its subcollections (`trips`, `expenses`) belongs exclusively to the authenticated user whose `request.auth.uid == driverId` and whose `data.ownerId == request.auth.uid`. No other user may read, list, create, update, or delete another driver's profile, trips, or expenses.
2. **Verified Identity Gate**: Every write operation requires an authenticated, email-verified user (`request.auth != null && request.auth.token.email_verified == true`).
3. **Master Gate Relational Sync**: A `trip` or `expense` document under `/drivers/{driverId}/...` cannot be created unless the parent `/drivers/{driverId}` profile document already exists (or is created in the same atomic batch via `existsAfter` / pre-existing `exists`).
4. **Immutable Ownership & Timestamps**: `ownerId` and `createdAt` can never be mutated after creation. `createdAt` on create and `updatedAt` on update must equal server `request.time`.
5. **Terminal State Locking**: Once a `TripRecord` is logged with terminal `status` (`completed` or `cancelled`), it cannot be mutated (only deleted by the owner).
6. **Strict Schema & Bounds Enforcement**: No shadow/ghost keys allowed (`hasAll` + `hasOnly` on create; `affectedKeys().hasOnly(...)` on update). Every string enforces `.size()` bounds; IDs match `^[a-zA-Z0-9_\-]+$`; numeric rates and fares are bounded to prevent negative/overflow tampering.

## 2. The "Dirty Dozen" Adversarial Payloads (All Must Fail with PERMISSION_DENIED)
1. **Unauthenticated Read**: `get(/drivers/uid_a)` without auth.
2. **Cross-User Profile Read (PII Leak)**: `uid_b` attempts `get(/drivers/uid_a)`.
3. **Cross-User Trip List Scrape**: `uid_b` attempts `list(/drivers/uid_a/trips)`.
4. **Identity Spoofing on Create**: `uid_a` creates `/drivers/uid_a/trips/trip_1` with `ownerId: "uid_b"`.
5. **Unverified Email Write**: `uid_a` with `email_verified: false` creates `/drivers/uid_a`.
6. **Shadow / Ghost Field Injection on Create**: `uid_a` creates `/drivers/uid_a` with extra field `isAdmin: true`.
7. **Shadow Field Injection on Update**: `uid_a` updates `/drivers/uid_a` adding `role: "superadmin"`.
8. **Immutable Field Tampering**: `uid_a` updates `/drivers/uid_a` changing `createdAt` or `ownerId`.
9. **Client Timestamp Forgery**: `uid_a` creates `/drivers/uid_a/expenses/exp_1` with backdated client `createdAt` instead of `request.time`.
10. **ID Poisoning (1.5KB Document ID)**: `uid_a` creates `/drivers/uid_a/trips/<1500_char_id>`.
11. **Value Poisoning / Out-of-Bounds Number**: `uid_a` creates `/drivers/uid_a/expenses/exp_2` with `amountUsd: -500` or `description` > 160 chars.
12. **Terminal State Mutation**: `uid_a` attempts `update` on a `completed` trip `/drivers/uid_a/trips/trip_1` to alter `grossFare`.
