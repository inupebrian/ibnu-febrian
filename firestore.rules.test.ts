/**
 * Security Rules Verification Spec — Dirty Dozen Payloads
 * Verifies that every adversarial payload in security_spec.md is rejected by firestore.rules.
 */

export interface DirtyDozenTestCase {
  id: number;
  name: string;
  actor: 'anonymous' | 'member' | 'otherMember' | 'unverifiedBootstrapEmail';
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  path: string;
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED';
  enforcedBy: string;
}

export const DIRTY_DOZEN_TESTS: DirtyDozenTestCase[] = [
  {
    id: 1,
    name: 'Self-Promotion to Admin',
    actor: 'member',
    operation: 'create',
    path: '/admins/member-uid-1',
    payload: {
      uid: 'member-uid-1',
      email: 'member@example.com',
      grantedBy: 'member-uid-1',
      createdAt: 'REQUEST_TIME',
    },
    expected: 'PERMISSION_DENIED',
    enforcedBy: 'allow create requires isAdmin()',
  },
  {
    id: 2,
    name: 'Shadow Field Injection on Profile',
    actor: 'member',
    operation: 'create',
    path: '/users/member-uid-1',
    payload: {
      uid: 'member-uid-1',
      displayName: 'Attacker',
      email: 'member@example.com',
      memberNumber: 'PC-2026-1001',
      institution: '',
      preferredCategory: 'Semua',
      status: 'Aktif',
      isAdmin: true,
      createdAt: 'REQUEST_TIME',
      updatedAt: 'REQUEST_TIME',
    },
    expected: 'PERMISSION_DENIED',
    enforcedBy: 'isValidUserProfile enforces keys().hasOnly(...)',
  },
  {
    id: 3,
    name: 'PII Cross-Read on Another Member',
    actor: 'otherMember',
    operation: 'get',
    path: '/users/member-uid-1',
    expected: 'PERMISSION_DENIED',
    enforcedBy: 'allow get restricts to isOwner(userId) || isAdmin()',
  },
  {
    id: 4,
    name: 'Unscoped Reservation List Scraping',
    actor: 'member',
    operation: 'list',
    path: '/reservations',
    expected: 'PERMISSION_DENIED',
    enforcedBy: 'allow list requires resource.data.userId == request.auth.uid || isAdmin()',
  },
  {
    id: 5,
    name: 'Identity Spoofing on Reservation Create',
    actor: 'member',
    operation: 'create',
    path: '/reservations/RSV-100001',
    payload: {
      userId: 'victim-uid-2',
      bookId: 'bk-001',
      bookTitle: 'Test Book',
      callNumber: '720.9598',
      memberName: 'Spoofer',
      memberEmail: 'spoofer@example.com',
      pickupDate: '2026-12-20',
      status: 'Menunggu',
      adminNote: '',
      createdAt: 'REQUEST_TIME',
      updatedAt: 'REQUEST_TIME',
    },
    expected: 'PERMISSION_DENIED',
    enforcedBy: 'isValidReservation enforces data.userId == request.auth.uid on create',
  },
  {
    id: 6,
    name: 'State Shortcutting on Reservation Create',
    actor: 'member',
    operation: 'create',
    path: '/reservations/RSV-100002',
    payload: {
      userId: 'member-uid-1',
      bookId: 'bk-001',
      bookTitle: 'Test Book',
      callNumber: '720.9598',
      memberName: 'Member',
      memberEmail: 'member@example.com',
      pickupDate: '2026-12-20',
      status: 'Disetujui',
      adminNote: '',
      createdAt: 'REQUEST_TIME',
      updatedAt: 'REQUEST_TIME',
    },
    expected: 'PERMISSION_DENIED',
    enforcedBy: "allow create requires incoming().status == 'Menunggu'",
  },
  {
    id: 7,
    name: 'Member Self-Approval Update',
    actor: 'member',
    operation: 'update',
    path: '/reservations/RSV-100003',
    payload: {
      status: 'Disetujui',
      updatedAt: 'REQUEST_TIME',
    },
    expected: 'PERMISSION_DENIED',
    enforcedBy: "member update branch only allows 'Menunggu' -> 'Dibatalkan'",
  },
  {
    id: 8,
    name: 'Terminal State Reopening',
    actor: 'member',
    operation: 'update',
    path: '/reservations/RSV-DONE',
    payload: {
      status: 'Dibatalkan',
      updatedAt: 'REQUEST_TIME',
    },
    expected: 'PERMISSION_DENIED',
    enforcedBy: "member update requires existing().status == 'Menunggu'",
  },
  {
    id: 9,
    name: 'Unverified Admin Email Spoof',
    actor: 'unverifiedBootstrapEmail',
    operation: 'create',
    path: '/catalogBooks/bk-evil',
    payload: { id: 'bk-evil', title: 'Spoofed Book' },
    expected: 'PERMISSION_DENIED',
    enforcedBy: 'isAdmin() requires request.auth.token.email_verified == true',
  },
  {
    id: 10,
    name: 'Resource Poisoning (Invalid ID / Oversized String)',
    actor: 'member',
    operation: 'create',
    path: `/reservations/${'a'.repeat(150)}`,
    payload: {
      bookTitle: 'x'.repeat(300),
    },
    expected: 'PERMISSION_DENIED',
    enforcedBy: 'isValidId() <= 128 and isValidReservation() enforces bookTitle.size() <= 200',
  },
  {
    id: 11,
    name: 'Client-Forged Timestamp on Service Request',
    actor: 'member',
    operation: 'create',
    path: '/serviceRequests/LYN-10001',
    payload: {
      userId: 'member-uid-1',
      serviceName: 'Layanan Referensi',
      applicantName: 'Member',
      email: 'member@example.com',
      notes: 'Butuh bantuan riset',
      status: 'Menunggu',
      adminNote: '',
      createdAt: '2020-01-01T00:00:00Z',
      updatedAt: '2020-01-01T00:00:00Z',
    },
    expected: 'PERMISSION_DENIED',
    enforcedBy: 'allow create requires incoming().createdAt == request.time',
  },
  {
    id: 12,
    name: 'Value Poisoning on Allowed Profile Update Key',
    actor: 'member',
    operation: 'update',
    path: '/users/member-uid-1',
    payload: {
      displayName: 12345,
      updatedAt: 'REQUEST_TIME',
    },
    expected: 'PERMISSION_DENIED',
    enforcedBy: 'isValidUserProfile(incoming()) validates displayName is string && size() <= 100',
  },
];
