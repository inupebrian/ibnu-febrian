import { Timestamp } from 'firebase/firestore';
import {
  AvailabilityStatus,
  BookCategory,
  CollectionType,
  ContactStatus,
  CoverMotif,
  ReservationStatus,
  ServiceRequestStatus,
} from '../types/library';

// Synchronized verbatim with firebase-blueprint.json & firestore.rules
export const FIELD_LIMITS = {
  id: 64,
  uid: 128,
  displayName: 100,
  email: 150,
  memberNumber: 20,
  institution: 120,
  preferredCategory: 60,
  bookTitle: 200,
  author: 150,
  publisher: 150,
  isbn: 40,
  callNumber: 60,
  language: 60,
  edition: 80,
  location: 120,
  synopsis: 1500,
  pickupDate: 30,
  adminNote: 300,
  serviceName: 120,
  notes: 1000,
  topic: 100,
  subject: 160,
  message: 1500,
  adminReply: 1000,
  maxSubjects: 10,
  maxToc: 12,
  listItemMax: 160,
} as const;

export const ID_PATTERN = /^[a-zA-Z0-9_-]+$/;
export const MEMBER_NUMBER_PATTERN = /^PC-[0-9]{4}-[A-Z0-9]{4,8}$/;

export const ALLOWED_CATEGORIES: BookCategory[] = [
  'Ilmu Komputer & Data',
  'Sejarah & Kebudayaan',
  'Sastra & Bahasa',
  'Ekonomi & Kebijakan',
  'Arsitektur & Desain',
  'Sains & Lingkungan',
  'Filsafat & Pendidikan',
  'Referensi & Arsip',
];

export const ALLOWED_COLLECTION_TYPES: CollectionType[] = [
  'Buku Cetak',
  'E-Book',
  'Referensi',
  'Jurnal & Prosiding',
];

export const ALLOWED_AVAILABILITY: AvailabilityStatus[] = [
  'Tersedia',
  'Dipinjam',
  'Baca di Tempat',
];

export const ALLOWED_MOTIFS: CoverMotif[] = [
  'arch',
  'grid',
  'compass',
  'botanical',
  'waves',
  'columns',
  'prism',
  'manuscript',
];

export const ALLOWED_RESERVATION_STATUS: ReservationStatus[] = [
  'Menunggu',
  'Disetujui',
  'Diambil',
  'Dikembalikan',
  'Dibatalkan',
];

export const ALLOWED_SERVICE_STATUS: ServiceRequestStatus[] = [
  'Menunggu',
  'Diproses',
  'Selesai',
  'Ditolak',
];

export const ALLOWED_CONTACT_STATUS: ContactStatus[] = [
  'Baru',
  'Dibaca',
  'Ditanggapi',
];

export function clampString(value: string, maxLen: number, fallback = ''): string {
  const cleaned = value.trim();
  if (!cleaned) return fallback;
  return cleaned.slice(0, maxLen);
}

export function sanitizeId(raw: string, prefix = 'id'): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, FIELD_LIMITS.id);
  if (cleaned && ID_PATTERN.test(cleaned)) {
    return cleaned;
  }
  return `${prefix}-${Date.now()}`;
}

export function generateMemberNumber(uid: string): string {
  const year = new Date().getFullYear();
  const safePart = uid
    .replace(/[^a-zA-Z0-9]/g, '')
    .toUpperCase()
    .slice(0, 6)
    .padEnd(4, 'X');
  const candidate = `PC-${year}-${safePart}`;
  return MEMBER_NUMBER_PATTERN.test(candidate) ? candidate : `PC-${year}-0001`;
}

export function clampStringList(items: string[], maxItems: number): string[] {
  return items
    .map((item) => item.trim().slice(0, FIELD_LIMITS.listItemMax))
    .filter((item) => item.length > 0)
    .slice(0, maxItems);
}

export function formatFirestoreDate(value: unknown): string {
  if (value instanceof Timestamp) {
    return new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(value.toDate());
  }
  if (typeof value === 'string' && value.trim()) {
    return value;
  }
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date());
}
