import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  AdminRecord,
  AvailabilityStatus,
  Book,
  BookCategory,
  CollectionType,
  ContactStatus,
  ContactSubmission,
  CoverMotif,
  MemberProfile,
  ReservationRecord,
  ReservationStatus,
  ServiceRequestRecord,
  ServiceRequestStatus,
} from '../types/library';
import { db, handleFirestoreError, OperationType } from './firebase';
import {
  ALLOWED_AVAILABILITY,
  ALLOWED_CATEGORIES,
  ALLOWED_COLLECTION_TYPES,
  ALLOWED_MOTIFS,
  clampString,
  clampStringList,
  FIELD_LIMITS,
  formatFirestoreDate,
  sanitizeId,
} from './firestoreValidation';

// ============================================================================
// CATALOG BOOKS (Public Read, Admin Write)
// ============================================================================

export function subscribeCatalogBooks(
  onData: (books: Book[]) => void
): () => void {
  const path = 'catalogBooks';
  const q = query(collection(db, path), limit(100));
  return onSnapshot(
    q,
    (snapshot) => {
      const items: Book[] = snapshot.docs.map((snap) => {
        const d = snap.data();
        const category = ALLOWED_CATEGORIES.includes(d.category)
          ? (d.category as BookCategory)
          : 'Referensi & Arsip';
        const collectionType = ALLOWED_COLLECTION_TYPES.includes(d.collectionType)
          ? (d.collectionType as CollectionType)
          : 'Buku Cetak';
        const status = ALLOWED_AVAILABILITY.includes(d.status)
          ? (d.status as AvailabilityStatus)
          : 'Tersedia';
        const motif = ALLOWED_MOTIFS.includes(d.coverMotif)
          ? (d.coverMotif as CoverMotif)
          : 'arch';
        return {
          id: String(d.id || snap.id),
          title: String(d.title || 'Tanpa Judul'),
          author: String(d.author || 'Anonim'),
          publisher: String(d.publisher || 'Pustaka Cendekia'),
          year: Number(d.year || new Date().getFullYear()),
          isbn: String(d.isbn || '-'),
          callNumber: String(d.callNumber || '000'),
          category,
          collectionType,
          language: String(d.language || 'Bahasa Indonesia'),
          pages: Number(d.pages || 200),
          edition: String(d.edition || 'Cetakan 1'),
          location: String(d.location || 'Lantai 1 · Rak Utama'),
          status,
          availableCopies: Number(d.availableCopies ?? 1),
          totalCopies: Number(d.totalCopies ?? 1),
          borrowCount: Number(d.borrowCount ?? 0),
          featured: Boolean(d.featured),
          synopsis: String(d.synopsis || ''),
          subjects: Array.isArray(d.subjects) ? d.subjects.map(String) : [],
          tableOfContents: Array.isArray(d.tableOfContents)
            ? d.tableOfContents.map(String)
            : [],
          isCloudManaged: true,
          coverTone: {
            bg: String(d.coverBg || '#142B4A'),
            accent: String(d.coverAccent || '#245B91'),
            ink: String(d.coverInk || '#FFFFFF'),
            motif,
          },
        };
      });
      onData(items);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function saveCatalogBookAdmin(
  book: Omit<Book, 'isCloudManaged'>,
  isExistingCloudDoc: boolean
): Promise<void> {
  const safeId = sanitizeId(book.id, 'bk');
  const path = `catalogBooks/${safeId}`;
  const totalCopies = Math.max(1, Math.min(500, Math.round(Number(book.totalCopies) || 1)));
  const availableCopies = Math.max(
    0,
    Math.min(totalCopies, Math.round(Number(book.availableCopies) || 0))
  );
  const year = Math.max(1800, Math.min(2100, Math.round(Number(book.year) || 2026)));
  const pages = Math.max(1, Math.min(10000, Math.round(Number(book.pages) || 180)));
  const borrowCount = Math.max(0, Math.min(1000000, Math.round(Number(book.borrowCount) || 0)));

  const commonFields = {
    title: clampString(book.title, FIELD_LIMITS.bookTitle, 'Koleksi Baru'),
    author: clampString(book.author, FIELD_LIMITS.author, 'Tim Penulis'),
    publisher: clampString(book.publisher, FIELD_LIMITS.publisher, 'Pustaka Cendekia'),
    year,
    isbn: clampString(book.isbn, FIELD_LIMITS.isbn, '978-602-0000-00-0'),
    callNumber: clampString(book.callNumber, FIELD_LIMITS.callNumber, '000.1'),
    category: ALLOWED_CATEGORIES.includes(book.category)
      ? book.category
      : 'Referensi & Arsip',
    collectionType: ALLOWED_COLLECTION_TYPES.includes(book.collectionType)
      ? book.collectionType
      : 'Buku Cetak',
    language: clampString(book.language, FIELD_LIMITS.language, 'Bahasa Indonesia'),
    pages,
    edition: clampString(book.edition, FIELD_LIMITS.edition, 'Cetakan 1'),
    location: clampString(book.location, FIELD_LIMITS.location, 'Lantai 1 · Rak Utama'),
    status: ALLOWED_AVAILABILITY.includes(book.status) ? book.status : 'Tersedia',
    availableCopies,
    totalCopies,
    borrowCount,
    featured: Boolean(book.featured),
    synopsis: clampString(
      book.synopsis,
      FIELD_LIMITS.synopsis,
      'Ringkasan koleksi perpustakaan Pustaka Cendekia.'
    ),
    subjects: clampStringList(
      book.subjects.length > 0 ? book.subjects : [book.category],
      FIELD_LIMITS.maxSubjects
    ),
    tableOfContents: clampStringList(
      book.tableOfContents.length > 0 ? book.tableOfContents : ['Pendahuluan'],
      FIELD_LIMITS.maxToc
    ),
    coverBg: clampString(book.coverTone.bg, 20, '#142B4A'),
    coverAccent: clampString(book.coverTone.accent, 20, '#245B91'),
    coverInk: clampString(book.coverTone.ink, 20, '#FFFFFF'),
    coverMotif: ALLOWED_MOTIFS.includes(book.coverTone.motif)
      ? book.coverTone.motif
      : 'arch',
    updatedAt: serverTimestamp(),
  };

  try {
    if (isExistingCloudDoc) {
      await updateDoc(doc(db, 'catalogBooks', safeId), commonFields);
    } else {
      await setDoc(doc(db, 'catalogBooks', safeId), {
        id: safeId,
        ...commonFields,
        createdAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(
      error,
      isExistingCloudDoc ? OperationType.UPDATE : OperationType.CREATE,
      path
    );
  }
}

export async function deleteCatalogBookAdmin(bookId: string): Promise<void> {
  const safeId = sanitizeId(bookId, 'bk');
  const path = `catalogBooks/${safeId}`;
  try {
    await deleteDoc(doc(db, 'catalogBooks', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// ============================================================================
// MEMBER SAVED BOOKS & EVENT REGISTRATIONS (Subcollections)
// ============================================================================

export function subscribeUserSavedBooks(
  uid: string,
  onData: (bookIds: string[]) => void
): () => void {
  const path = `users/${uid}/savedBooks`;
  const q = query(collection(db, 'users', uid, 'savedBooks'), limit(100));
  return onSnapshot(
    q,
    (snapshot) => {
      onData(snapshot.docs.map((d) => String(d.data().bookId || d.id)));
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function toggleUserSavedBookCloud(
  uid: string,
  bookId: string,
  bookTitle: string,
  currentlySaved: boolean
): Promise<void> {
  const safeBookId = sanitizeId(bookId, 'bk');
  const path = `users/${uid}/savedBooks/${safeBookId}`;
  try {
    if (currentlySaved) {
      await deleteDoc(doc(db, 'users', uid, 'savedBooks', safeBookId));
    } else {
      await setDoc(doc(db, 'users', uid, 'savedBooks', safeBookId), {
        bookId: safeBookId,
        userId: uid,
        bookTitle: clampString(bookTitle, FIELD_LIMITS.bookTitle, 'Koleksi Buku'),
        createdAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(
      error,
      currentlySaved ? OperationType.DELETE : OperationType.CREATE,
      path
    );
  }
}

export function subscribeUserEvents(
  uid: string,
  onData: (eventIds: string[]) => void
): () => void {
  const path = `users/${uid}/eventRegistrations`;
  const q = query(collection(db, 'users', uid, 'eventRegistrations'), limit(50));
  return onSnapshot(
    q,
    (snapshot) => {
      onData(snapshot.docs.map((d) => String(d.data().eventId || d.id)));
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function registerUserEventCloud(
  uid: string,
  eventId: string,
  eventTitle: string
): Promise<void> {
  const safeEventId = sanitizeId(eventId, 'evt');
  const path = `users/${uid}/eventRegistrations/${safeEventId}`;
  try {
    await setDoc(doc(db, 'users', uid, 'eventRegistrations', safeEventId), {
      eventId: safeEventId,
      userId: uid,
      eventTitle: clampString(eventTitle, FIELD_LIMITS.bookTitle, 'Kegiatan Perpustakaan'),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

// ============================================================================
// RESERVATIONS (Member Scoped & Admin All)
// ============================================================================

function mapReservationDoc(id: string, d: Record<string, unknown>): ReservationRecord {
  return {
    id,
    userId: String(d.userId || ''),
    bookId: String(d.bookId || ''),
    bookTitle: String(d.bookTitle || ''),
    callNumber: String(d.callNumber || ''),
    memberName: String(d.memberName || ''),
    memberEmail: String(d.memberEmail || ''),
    pickupDate: String(d.pickupDate || ''),
    status: (d.status as ReservationStatus) || 'Menunggu',
    adminNote: String(d.adminNote || ''),
    createdAt: formatFirestoreDate(d.createdAt),
  };
}

export function subscribeMemberReservations(
  uid: string,
  onData: (records: ReservationRecord[]) => void
): () => void {
  const path = 'reservations';
  const q = query(
    collection(db, path),
    where('userId', '==', uid),
    limit(50)
  );
  return onSnapshot(
    q,
    (snapshot) => {
      onData(snapshot.docs.map((s) => mapReservationDoc(s.id, s.data())));
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function createReservationCloud(
  uid: string,
  payload: Omit<ReservationRecord, 'id' | 'createdAt' | 'userId' | 'status' | 'adminNote'>
): Promise<ReservationRecord> {
  const reservationId = `RSV-${Math.floor(100000 + Math.random() * 900000)}`;
  const path = `reservations/${reservationId}`;
  const cleanPayload = {
    userId: uid,
    bookId: sanitizeId(payload.bookId, 'bk'),
    bookTitle: clampString(payload.bookTitle, FIELD_LIMITS.bookTitle, 'Koleksi Buku'),
    callNumber: clampString(payload.callNumber, FIELD_LIMITS.callNumber, '000'),
    memberName: clampString(payload.memberName, FIELD_LIMITS.displayName, 'Anggota'),
    memberEmail: clampString(payload.memberEmail, FIELD_LIMITS.email, 'anggota@pustakacendekia.id'),
    pickupDate: clampString(payload.pickupDate, FIELD_LIMITS.pickupDate, 'Segera'),
    status: 'Menunggu' as ReservationStatus,
    adminNote: '',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'reservations', reservationId), cleanPayload);
    return {
      id: reservationId,
      ...payload,
      userId: uid,
      status: 'Menunggu',
      adminNote: '',
      createdAt: formatFirestoreDate(null),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function cancelMemberReservationCloud(reservationId: string): Promise<void> {
  const safeId = sanitizeId(reservationId, 'RSV');
  const path = `reservations/${safeId}`;
  try {
    await updateDoc(doc(db, 'reservations', safeId), {
      status: 'Dibatalkan',
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateReservationAdmin(
  reservationId: string,
  status: ReservationStatus,
  adminNote: string
): Promise<void> {
  const safeId = sanitizeId(reservationId, 'RSV');
  const path = `reservations/${safeId}`;
  try {
    await updateDoc(doc(db, 'reservations', safeId), {
      status,
      adminNote: clampString(adminNote, FIELD_LIMITS.adminNote, ''),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function fetchAllReservationsAdmin(): Promise<ReservationRecord[]> {
  const path = 'reservations';
  try {
    const snap = await getDocs(query(collection(db, path), limit(100)));
    return snap.docs.map((s) => mapReservationDoc(s.id, s.data()));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

// ============================================================================
// SERVICE REQUESTS (Member Scoped & Admin All)
// ============================================================================

function mapServiceRequestDoc(id: string, d: Record<string, unknown>): ServiceRequestRecord {
  return {
    id,
    userId: String(d.userId || ''),
    serviceName: String(d.serviceName || ''),
    applicantName: String(d.applicantName || ''),
    email: String(d.email || ''),
    notes: String(d.notes || ''),
    status: (d.status as ServiceRequestStatus) || 'Menunggu',
    adminNote: String(d.adminNote || ''),
    createdAt: formatFirestoreDate(d.createdAt),
  };
}

export function subscribeMemberServiceRequests(
  uid: string,
  onData: (records: ServiceRequestRecord[]) => void
): () => void {
  const path = 'serviceRequests';
  const q = query(
    collection(db, path),
    where('userId', '==', uid),
    limit(50)
  );
  return onSnapshot(
    q,
    (snapshot) => {
      onData(snapshot.docs.map((s) => mapServiceRequestDoc(s.id, s.data())));
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function createServiceRequestCloud(
  uid: string,
  payload: Omit<ServiceRequestRecord, 'id' | 'createdAt' | 'userId' | 'status' | 'adminNote'>
): Promise<ServiceRequestRecord> {
  const requestId = `LYN-${Math.floor(10000 + Math.random() * 90000)}`;
  const path = `serviceRequests/${requestId}`;
  try {
    await setDoc(doc(db, 'serviceRequests', requestId), {
      userId: uid,
      serviceName: clampString(payload.serviceName, FIELD_LIMITS.serviceName, 'Layanan'),
      applicantName: clampString(payload.applicantName, FIELD_LIMITS.displayName, 'Anggota'),
      email: clampString(payload.email, FIELD_LIMITS.email, 'anggota@pustakacendekia.id'),
      notes: clampString(payload.notes, FIELD_LIMITS.notes, '-'),
      status: 'Menunggu' as ServiceRequestStatus,
      adminNote: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return {
      id: requestId,
      ...payload,
      userId: uid,
      status: 'Menunggu',
      adminNote: '',
      createdAt: formatFirestoreDate(null),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchAllServiceRequestsAdmin(): Promise<ServiceRequestRecord[]> {
  const path = 'serviceRequests';
  try {
    const snap = await getDocs(query(collection(db, path), limit(100)));
    return snap.docs.map((s) => mapServiceRequestDoc(s.id, s.data()));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateServiceRequestAdmin(
  requestId: string,
  status: ServiceRequestStatus,
  adminNote: string
): Promise<void> {
  const safeId = sanitizeId(requestId, 'LYN');
  const path = `serviceRequests/${safeId}`;
  try {
    await updateDoc(doc(db, 'serviceRequests', safeId), {
      status,
      adminNote: clampString(adminNote, FIELD_LIMITS.adminNote, ''),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

// ============================================================================
// CONTACT SUBMISSIONS (Member Scoped & Admin All)
// ============================================================================

function mapContactDoc(id: string, d: Record<string, unknown>): ContactSubmission {
  return {
    id,
    userId: String(d.userId || ''),
    name: String(d.name || ''),
    email: String(d.email || ''),
    topic: String(d.topic || ''),
    subject: String(d.subject || ''),
    message: String(d.message || ''),
    status: (d.status as ContactStatus) || 'Baru',
    adminReply: String(d.adminReply || ''),
    createdAt: formatFirestoreDate(d.createdAt),
  };
}

export function subscribeMemberContacts(
  uid: string,
  onData: (records: ContactSubmission[]) => void
): () => void {
  const path = 'contactSubmissions';
  const q = query(
    collection(db, path),
    where('userId', '==', uid),
    limit(50)
  );
  return onSnapshot(
    q,
    (snapshot) => {
      onData(snapshot.docs.map((s) => mapContactDoc(s.id, s.data())));
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function createContactSubmissionCloud(
  uid: string,
  payload: Omit<ContactSubmission, 'id' | 'createdAt' | 'userId' | 'status' | 'adminReply'>
): Promise<ContactSubmission> {
  const msgId = `MSG-${Math.floor(10000 + Math.random() * 90000)}`;
  const path = `contactSubmissions/${msgId}`;
  try {
    await setDoc(doc(db, 'contactSubmissions', msgId), {
      userId: uid,
      name: clampString(payload.name, FIELD_LIMITS.displayName, 'Anggota'),
      email: clampString(payload.email, FIELD_LIMITS.email, 'anggota@pustakacendekia.id'),
      topic: clampString(payload.topic, FIELD_LIMITS.topic, 'Umum'),
      subject: clampString(payload.subject, FIELD_LIMITS.subject, 'Pertanyaan'),
      message: clampString(payload.message, FIELD_LIMITS.message, '-'),
      status: 'Baru' as ContactStatus,
      adminReply: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return {
      id: msgId,
      ...payload,
      userId: uid,
      status: 'Baru',
      adminReply: '',
      createdAt: formatFirestoreDate(null),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchAllContactsAdmin(): Promise<ContactSubmission[]> {
  const path = 'contactSubmissions';
  try {
    const snap = await getDocs(query(collection(db, path), limit(100)));
    return snap.docs.map((s) => mapContactDoc(s.id, s.data()));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateContactAdmin(
  messageId: string,
  status: ContactStatus,
  adminReply: string
): Promise<void> {
  const safeId = sanitizeId(messageId, 'MSG');
  const path = `contactSubmissions/${safeId}`;
  try {
    await updateDoc(doc(db, 'contactSubmissions', safeId), {
      status,
      adminReply: clampString(adminReply, FIELD_LIMITS.adminReply, ''),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

// ============================================================================
// ADMIN MEMBER & ROLE MANAGEMENT
// ============================================================================

export async function fetchAllMembersAdmin(): Promise<MemberProfile[]> {
  const path = 'users';
  try {
    const snap = await getDocs(query(collection(db, path), limit(100)));
    return snap.docs.map((s) => {
      const d = s.data();
      return {
        uid: String(d.uid || s.id),
        displayName: String(d.displayName || 'Anggota'),
        email: String(d.email || ''),
        memberNumber: String(d.memberNumber || '-'),
        institution: String(d.institution || ''),
        preferredCategory: String(d.preferredCategory || 'Semua'),
        status: d.status === 'Nonaktif' ? 'Nonaktif' : 'Aktif',
        createdAtLabel: formatFirestoreDate(d.createdAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchAllAdmins(): Promise<AdminRecord[]> {
  const path = 'admins';
  try {
    const snap = await getDocs(query(collection(db, path), limit(100)));
    return snap.docs.map((s) => {
      const d = s.data();
      return {
        uid: String(d.uid || s.id),
        email: String(d.email || ''),
        grantedBy: String(d.grantedBy || ''),
        createdAtLabel: formatFirestoreDate(d.createdAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateMemberStatusAdmin(
  targetUid: string,
  status: 'Aktif' | 'Nonaktif'
): Promise<void> {
  const safeUid = sanitizeId(targetUid, 'usr');
  const path = `users/${safeUid}`;
  try {
    await updateDoc(doc(db, 'users', safeUid), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function grantAdminRole(
  targetUid: string,
  targetEmail: string,
  grantedByUid: string
): Promise<void> {
  const safeUid = sanitizeId(targetUid, 'usr');
  const path = `admins/${safeUid}`;
  try {
    await setDoc(doc(db, 'admins', safeUid), {
      uid: safeUid,
      email: clampString(targetEmail, FIELD_LIMITS.email, 'admin@pustakacendekia.id'),
      grantedBy: grantedByUid,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function revokeAdminRole(targetUid: string): Promise<void> {
  const safeUid = sanitizeId(targetUid, 'usr');
  const path = `admins/${safeUid}`;
  try {
    await deleteDoc(doc(db, 'admins', safeUid));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
