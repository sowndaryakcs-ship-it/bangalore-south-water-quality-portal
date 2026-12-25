/**
 * Security Rules Verification Suite (Phase 0 TDD — Dirty Dozen Payloads)
 * Documents and validates the 12 adversarial payloads against firestore.rules.
 */

export interface AdversarialTestCase {
  id: number;
  name: string;
  collectionPath: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  actor: { uid: string | null; email?: string; email_verified?: boolean; isAdmin?: boolean };
  payload?: Record<string, unknown>;
  expectedResult: 'PERMISSION_DENIED';
  enforcedByRule: string;
}

export const DIRTY_DOZEN_TESTS: AdversarialTestCase[] = [
  {
    id: 1,
    name: 'Self-Assigned Admin Role on Profile Create',
    collectionPath: '/users/user_a',
    operation: 'create',
    actor: { uid: 'user_a', email: 'citizen@example.com', email_verified: true },
    payload: {
      uid: 'user_a',
      displayName: 'Citizen A',
      email: 'citizen@example.com',
      localityId: 'jayanagar',
      role: 'admin',
    },
    expectedResult: 'PERMISSION_DENIED',
    enforcedByRule: 'incoming().role == "citizen" on /users/{userId} create',
  },
  {
    id: 2,
    name: 'Privilege Escalation via Profile Update',
    collectionPath: '/users/user_a',
    operation: 'update',
    actor: { uid: 'user_a', email: 'citizen@example.com', email_verified: true },
    payload: { role: 'admin' },
    expectedResult: 'PERMISSION_DENIED',
    enforcedByRule: 'affectedKeys().hasOnly(["displayName", "phone", "localityId", "updatedAt"])',
  },
  {
    id: 3,
    name: 'Cross-User PII Read on Private Contact',
    collectionPath: '/complaints/comp_1/privateContact/details',
    operation: 'get',
    actor: { uid: 'user_b', email: 'other@example.com', email_verified: true },
    expectedResult: 'PERMISSION_DENIED',
    enforcedByRule: 'Master Gate get() parent complaint authorId == request.auth.uid || isAdmin()',
  },
  {
    id: 4,
    name: 'Unverified Email Admin Spoofing',
    collectionPath: '/alerts/alert_1',
    operation: 'create',
    actor: { uid: 'spoof_1', email: 'sowndarya.kcs@gmail.com', email_verified: false },
    payload: { title: 'Spoofed Alert', active: true },
    expectedResult: 'PERMISSION_DENIED',
    enforcedByRule: 'isAdmin() requires request.auth.token.email_verified == true && isTeamMemberEmail(email)',
  },
  {
    id: 5,
    name: 'Shadow Field Injection on Complaint Create',
    collectionPath: '/complaints/comp_shadow',
    operation: 'create',
    actor: { uid: 'user_a', email: 'citizen@example.com', email_verified: true },
    payload: {
      referenceCode: 'BLR-S-2026-001',
      authorId: 'user_a',
      isOfficial: true,
    },
    expectedResult: 'PERMISSION_DENIED',
    enforcedByRule: 'isValidComplaint() keys().hasOnly([...]) rejects unknown keys',
  },
  {
    id: 6,
    name: 'Status Shortcutting on Complaint Create',
    collectionPath: '/complaints/comp_skip',
    operation: 'create',
    actor: { uid: 'user_a', email: 'citizen@example.com', email_verified: true },
    payload: { status: 'Resolved' },
    expectedResult: 'PERMISSION_DENIED',
    enforcedByRule: 'incoming().status == "Pending" enforced on create',
  },
  {
    id: 7,
    name: 'Author Identity Spoofing on Complaint Create',
    collectionPath: '/complaints/comp_spoof',
    operation: 'create',
    actor: { uid: 'user_a', email: 'citizen@example.com', email_verified: true },
    payload: { authorId: 'user_b' },
    expectedResult: 'PERMISSION_DENIED',
    enforcedByRule: 'incoming().authorId == request.auth.uid enforced on create',
  },
  {
    id: 8,
    name: 'Terminal State Tampering by Non-Admin',
    collectionPath: '/complaints/comp_resolved',
    operation: 'update',
    actor: { uid: 'user_a', email: 'citizen@example.com', email_verified: true },
    payload: { description: 'Attempting to edit resolved complaint' },
    expectedResult: 'PERMISSION_DENIED',
    enforcedByRule: 'existing().status == "Pending" required for citizen update',
  },
  {
    id: 9,
    name: 'Client Timestamp Forgery on Observation Create',
    collectionPath: '/observations/obs_1',
    operation: 'create',
    actor: { uid: 'user_a', email: 'citizen@example.com', email_verified: true },
    payload: { createdAt: '2020-01-01T00:00:00Z' },
    expectedResult: 'PERMISSION_DENIED',
    enforcedByRule: 'incoming().createdAt == request.time && incoming().updatedAt == request.time',
  },
  {
    id: 10,
    name: 'Out-of-Bounds pH Value on Water Observation',
    collectionPath: '/observations/obs_2',
    operation: 'create',
    actor: { uid: 'user_a', email: 'citizen@example.com', email_verified: true },
    payload: { ph: 25 },
    expectedResult: 'PERMISSION_DENIED',
    enforcedByRule: 'd.ph >= 0 && d.ph <= 14',
  },
  {
    id: 11,
    name: 'ID Poisoning & Oversized Payload Attack',
    collectionPath: '/complaints/' + 'x'.repeat(150),
    operation: 'create',
    actor: { uid: 'user_a', email: 'citizen@example.com', email_verified: true },
    payload: { description: 'a'.repeat(2000) },
    expectedResult: 'PERMISSION_DENIED',
    enforcedByRule: 'isValidId(complaintId) && data.description.size() <= 1200',
  },
  {
    id: 12,
    name: 'Orphaned Private Contact Subcollection Write',
    collectionPath: '/complaints/does_not_exist/privateContact/details',
    operation: 'create',
    actor: { uid: 'user_a', email: 'citizen@example.com', email_verified: true },
    payload: { authorId: 'user_a', contactInfo: '9999999999' },
    expectedResult: 'PERMISSION_DENIED',
    enforcedByRule: 'exists(/databases/$(database)/documents/complaints/$(complaintId)) Master Gate',
  },
];
