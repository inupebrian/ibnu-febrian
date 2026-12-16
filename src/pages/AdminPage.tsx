import { FormEvent, useCallback, useEffect, useState } from 'react';
import {
  BookOpen,
  ClipboardCheck,
  Edit3,
  ExternalLink,
  LayoutDashboard,
  Lock,
  LogIn,
  Mail,
  Plus,
  RefreshCw,
  Shield,
  ShieldCheck,
  ShieldOff,
  Trash2,
  User,
  Users,
  X,
} from 'lucide-react';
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
  PageId,
  ReservationRecord,
  ReservationStatus,
  ServiceRequestRecord,
  ServiceRequestStatus,
} from '../types/library';
import { useAuth } from '../context/AuthContext';
import { useAccessibility } from '../context/AccessibilityContext';
import {
  BOOTSTRAP_ADMIN_EMAIL,
  FIREBASE_AUTH_DOMAINS_URL,
} from '../lib/firebase';
import {
  ALLOWED_AVAILABILITY,
  ALLOWED_CATEGORIES,
  ALLOWED_COLLECTION_TYPES,
  ALLOWED_CONTACT_STATUS,
  ALLOWED_MOTIFS,
  ALLOWED_RESERVATION_STATUS,
  ALLOWED_SERVICE_STATUS,
} from '../lib/firestoreValidation';
import {
  deleteCatalogBookAdmin,
  fetchAllAdmins,
  fetchAllContactsAdmin,
  fetchAllMembersAdmin,
  fetchAllReservationsAdmin,
  fetchAllServiceRequestsAdmin,
  grantAdminRole,
  revokeAdminRole,
  saveCatalogBookAdmin,
  updateContactAdmin,
  updateMemberStatusAdmin,
  updateReservationAdmin,
  updateServiceRequestAdmin,
} from '../lib/libraryStore';

interface AdminPageProps {
  books: Book[];
  cloudBookIds: Set<string>;
  localManagedBookIds: Set<string>;
  localReservations: ReservationRecord[];
  localServiceRequests: ServiceRequestRecord[];
  localContacts: ContactSubmission[];
  onSaveLocalBook: (book: Book) => void;
  onDeleteLocalBook: (bookId: string) => void;
  onUpdateLocalReservation: (
    reservationId: string,
    status: ReservationStatus,
    adminNote: string
  ) => void;
  onUpdateLocalService: (
    requestId: string,
    status: ServiceRequestStatus,
    adminNote: string
  ) => void;
  onUpdateLocalContact: (
    messageId: string,
    status: ContactStatus,
    adminReply: string
  ) => void;
  onNavigate: (page: PageId) => void;
}

type AdminTab = 'overview' | 'catalog' | 'circulation' | 'members';

interface BookFormState {
  id: string;
  title: string;
  author: string;
  publisher: string;
  year: number;
  isbn: string;
  callNumber: string;
  category: BookCategory;
  collectionType: CollectionType;
  language: string;
  pages: number;
  edition: string;
  location: string;
  status: AvailabilityStatus;
  availableCopies: number;
  totalCopies: number;
  borrowCount: number;
  featured: boolean;
  synopsis: string;
  subjectsText: string;
  coverBg: string;
  coverAccent: string;
  coverInk: string;
  coverMotif: CoverMotif;
}

const EMPTY_BOOK_FORM: BookFormState = {
  id: '',
  title: '',
  author: '',
  publisher: 'Pustaka Cendekia Press',
  year: new Date().getFullYear(),
  isbn: '978-602-8801-00-0',
  callNumber: '004.6 PUS',
  category: 'Ilmu Komputer & Data',
  collectionType: 'Buku Cetak',
  language: 'Bahasa Indonesia',
  pages: 240,
  edition: 'Cetakan 1',
  location: 'Lantai 1 · Rak Utama',
  status: 'Tersedia',
  availableCopies: 3,
  totalCopies: 3,
  borrowCount: 0,
  featured: false,
  synopsis: '',
  subjectsText: 'Literasi Digital, Pengetahuan Umum',
  coverBg: '#142B4A',
  coverAccent: '#245B91',
  coverInk: '#FFFFFF',
  coverMotif: 'arch',
};

export function AdminPage({
  books,
  cloudBookIds,
  localManagedBookIds,
  localReservations,
  localServiceRequests,
  localContacts,
  onSaveLocalBook,
  onDeleteLocalBook,
  onUpdateLocalReservation,
  onUpdateLocalService,
  onUpdateLocalContact,
  onNavigate,
}: AdminPageProps) {
  const {
    user,
    memberProfile,
    isSignedIn,
    isCloudSession,
    isLocalSession,
    isAdmin,
    setActiveMode,
    authReady,
    authLoading,
    authError,
    authErrorCode,
    signInWithGoogle,
    startLocalSession,
  } = useAuth();
  const { announce } = useAccessibility();

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [loadingData, setLoadingData] = useState(false);
  const [statusFeedback, setStatusFeedback] = useState<string | null>(null);

  const [allReservations, setAllReservations] = useState<ReservationRecord[]>([]);
  const [allServiceRequests, setAllServiceRequests] = useState<ServiceRequestRecord[]>([]);
  const [allContacts, setAllContacts] = useState<ContactSubmission[]>([]);
  const [allMembers, setAllMembers] = useState<MemberProfile[]>([]);
  const [allAdmins, setAllAdmins] = useState<AdminRecord[]>([]);

  // Inline note drafts for moderation
  const [reservationDrafts, setReservationDrafts] = useState<
    Record<string, { status: ReservationStatus; note: string }>
  >({});
  const [serviceDrafts, setServiceDrafts] = useState<
    Record<string, { status: ServiceRequestStatus; note: string }>
  >({});
  const [contactDrafts, setContactDrafts] = useState<
    Record<string, { status: ContactStatus; reply: string }>
  >({});

  // Book editor modal / panel state
  const [bookEditorOpen, setBookEditorOpen] = useState(false);
  const [editingExistingCloud, setEditingExistingCloud] = useState(false);
  const [bookForm, setBookForm] = useState<BookFormState>(EMPTY_BOOK_FORM);
  const [savingBook, setSavingBook] = useState(false);

  const loadAdminWorkspace = useCallback(async () => {
    if (!isAdmin) return;
    if (isLocalSession) {
      setAllReservations(localReservations);
      setAllServiceRequests(localServiceRequests);
      setAllContacts(localContacts);
      setAllMembers(memberProfile ? [memberProfile] : []);
      setAllAdmins([]);

      const nextResDrafts: Record<string, { status: ReservationStatus; note: string }> = {};
      localReservations.forEach((r) => {
        nextResDrafts[r.id] = {
          status: r.status || 'Menunggu',
          note: r.adminNote || '',
        };
      });
      setReservationDrafts(nextResDrafts);

      const nextSvcDrafts: Record<string, { status: ServiceRequestStatus; note: string }> = {};
      localServiceRequests.forEach((s) => {
        nextSvcDrafts[s.id] = {
          status: s.status || 'Menunggu',
          note: s.adminNote || '',
        };
      });
      setServiceDrafts(nextSvcDrafts);

      const nextContactDrafts: Record<string, { status: ContactStatus; reply: string }> = {};
      localContacts.forEach((c) => {
        nextContactDrafts[c.id] = {
          status: c.status || 'Baru',
          reply: c.adminReply || '',
        };
      });
      setContactDrafts(nextContactDrafts);
      return;
    }

    if (!isCloudSession || !user) return;
    setLoadingData(true);
    try {
      const [reservations, services, contacts, members, admins] = await Promise.all([
        fetchAllReservationsAdmin(),
        fetchAllServiceRequestsAdmin(),
        fetchAllContactsAdmin(),
        fetchAllMembersAdmin(),
        fetchAllAdmins(),
      ]);
      setAllReservations(reservations);
      setAllServiceRequests(services);
      setAllContacts(contacts);
      setAllMembers(members);
      setAllAdmins(admins);

      const nextResDrafts: Record<string, { status: ReservationStatus; note: string }> = {};
      reservations.forEach((r) => {
        nextResDrafts[r.id] = {
          status: r.status || 'Menunggu',
          note: r.adminNote || '',
        };
      });
      setReservationDrafts(nextResDrafts);

      const nextSvcDrafts: Record<string, { status: ServiceRequestStatus; note: string }> = {};
      services.forEach((s) => {
        nextSvcDrafts[s.id] = {
          status: s.status || 'Menunggu',
          note: s.adminNote || '',
        };
      });
      setServiceDrafts(nextSvcDrafts);

      const nextContactDrafts: Record<string, { status: ContactStatus; reply: string }> = {};
      contacts.forEach((c) => {
        nextContactDrafts[c.id] = {
          status: c.status || 'Baru',
          reply: c.adminReply || '',
        };
      });
      setContactDrafts(nextContactDrafts);
    } finally {
      setLoadingData(false);
    }
  }, [
    isAdmin,
    isLocalSession,
    isCloudSession,
    user,
    memberProfile,
    localReservations,
    localServiceRequests,
    localContacts,
  ]);

  useEffect(() => {
    if (authReady && isAdmin) {
      void loadAdminWorkspace();
    }
  }, [authReady, isAdmin, loadAdminWorkspace]);

  const notify = (msg: string) => {
    setStatusFeedback(msg);
    announce(msg);
  };

  const handleSwitchToMember = () => {
    setActiveMode('member');
    onNavigate('member');
    announce('Beralih ke Mode Anggota');
  };

  // Catalog CRUD
  const openCreateBook = () => {
    setEditingExistingCloud(false);
    setBookForm({
      ...EMPTY_BOOK_FORM,
      id: `bk-${Date.now().toString().slice(-5)}`,
    });
    setBookEditorOpen(true);
  };

  const openEditBook = (book: Book) => {
    setEditingExistingCloud(cloudBookIds.has(book.id));
    setBookForm({
      id: book.id,
      title: book.title,
      author: book.author,
      publisher: book.publisher,
      year: book.year,
      isbn: book.isbn,
      callNumber: book.callNumber,
      category: book.category,
      collectionType: book.collectionType,
      language: book.language,
      pages: book.pages,
      edition: book.edition,
      location: book.location,
      status: book.status,
      availableCopies: book.availableCopies,
      totalCopies: book.totalCopies,
      borrowCount: book.borrowCount,
      featured: Boolean(book.featured),
      synopsis: book.synopsis,
      subjectsText: book.subjects.join(', '),
      coverBg: book.coverTone.bg,
      coverAccent: book.coverTone.accent,
      coverInk: book.coverTone.ink,
      coverMotif: book.coverTone.motif,
    });
    setBookEditorOpen(true);
  };

  const handleSaveBook = async (e: FormEvent) => {
    e.preventDefault();
    setSavingBook(true);
    try {
      const subjects = bookForm.subjectsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      const bookPayload: Book = {
        id: bookForm.id || `bk-${Date.now().toString().slice(-5)}`,
        title: bookForm.title,
        author: bookForm.author,
        publisher: bookForm.publisher,
        year: Number(bookForm.year),
        isbn: bookForm.isbn,
        callNumber: bookForm.callNumber,
        category: bookForm.category,
        collectionType: bookForm.collectionType,
        language: bookForm.language,
        pages: Number(bookForm.pages),
        edition: bookForm.edition,
        location: bookForm.location,
        status: bookForm.status,
        availableCopies: Number(bookForm.availableCopies),
        totalCopies: Number(bookForm.totalCopies),
        borrowCount: Number(bookForm.borrowCount),
        featured: bookForm.featured,
        synopsis: bookForm.synopsis,
        subjects: subjects.length > 0 ? subjects : [bookForm.category],
        tableOfContents: ['Pendahuluan', 'Pembahasan Utama', 'Daftar Pustaka'],
        coverTone: {
          bg: bookForm.coverBg,
          accent: bookForm.coverAccent,
          ink: bookForm.coverInk,
          motif: bookForm.coverMotif,
        },
      };

      if (isLocalSession) {
        onSaveLocalBook(bookPayload);
        setBookEditorOpen(false);
        notify(`Koleksi "${bookForm.title}" disimpan di katalog lokal peramban.`);
        return;
      }

      await saveCatalogBookAdmin(bookPayload, editingExistingCloud);
      setBookEditorOpen(false);
      notify(`Koleksi "${bookForm.title}" berhasil disimpan ke katalog cloud.`);
    } finally {
      setSavingBook(false);
    }
  };

  const handleDeleteManagedBook = async (book: Book) => {
    if (isLocalSession) {
      onDeleteLocalBook(book.id);
      notify(`Koleksi lokal "${book.title}" dihapus.`);
      return;
    }
    await deleteCatalogBookAdmin(book.id);
    notify(`Koleksi cloud "${book.title}" dihapus.`);
  };

  // Moderation actions
  const handleSaveReservationStatus = async (resId: string) => {
    const draft = reservationDrafts[resId];
    if (!draft) return;
    if (isLocalSession) {
      onUpdateLocalReservation(resId, draft.status, draft.note);
    } else {
      await updateReservationAdmin(resId, draft.status, draft.note);
    }
    setAllReservations((prev) =>
      prev.map((r) =>
        r.id === resId ? { ...r, status: draft.status, adminNote: draft.note } : r
      )
    );
    notify(`Status reservasi ${resId} diperbarui menjadi ${draft.status}.`);
  };

  const handleSaveServiceStatus = async (reqId: string) => {
    const draft = serviceDrafts[reqId];
    if (!draft) return;
    if (isLocalSession) {
      onUpdateLocalService(reqId, draft.status, draft.note);
    } else {
      await updateServiceRequestAdmin(reqId, draft.status, draft.note);
    }
    setAllServiceRequests((prev) =>
      prev.map((s) =>
        s.id === reqId ? { ...s, status: draft.status, adminNote: draft.note } : s
      )
    );
    notify(`Pengajuan layanan ${reqId} diperbarui menjadi ${draft.status}.`);
  };

  const handleSaveContactStatus = async (msgId: string) => {
    const draft = contactDrafts[msgId];
    if (!draft) return;
    if (isLocalSession) {
      onUpdateLocalContact(msgId, draft.status, draft.reply);
    } else {
      await updateContactAdmin(msgId, draft.status, draft.reply);
    }
    setAllContacts((prev) =>
      prev.map((c) =>
        c.id === msgId ? { ...c, status: draft.status, adminReply: draft.reply } : c
      )
    );
    notify(`Tanggapan pesan ${msgId} tersimpan.`);
  };

  // Member & Role Management
  const adminUidSet = new Set(allAdmins.map((a) => a.uid));

  const handleToggleMemberStatus = async (member: MemberProfile) => {
    if (isLocalSession) {
      notify('Pengelolaan status anggota lintas akun aktif saat masuk menggunakan Akun Google.');
      return;
    }
    const nextStatus = member.status === 'Aktif' ? 'Nonaktif' : 'Aktif';
    await updateMemberStatusAdmin(member.uid, nextStatus);
    setAllMembers((prev) =>
      prev.map((m) => (m.uid === member.uid ? { ...m, status: nextStatus } : m))
    );
    notify(`Status anggota ${member.displayName} diubah menjadi ${nextStatus}.`);
  };

  const handleToggleAdminPrivilege = async (member: MemberProfile) => {
    if (isLocalSession || !user) {
      notify('Pemberian peran Admin ke akun lain memerlukan sesi Google Firebase Cloud.');
      return;
    }
    const isBootstrap =
      member.email.toLowerCase() === BOOTSTRAP_ADMIN_EMAIL.toLowerCase();
    if (isBootstrap) {
      notify('Admin utama sistem tidak dapat dicabut hak aksesnya.');
      return;
    }

    const currentlyAdmin = adminUidSet.has(member.uid);
    if (currentlyAdmin) {
      await revokeAdminRole(member.uid);
      setAllAdmins((prev) => prev.filter((a) => a.uid !== member.uid));
      notify(`Hak akses admin untuk ${member.displayName} dicabut.`);
    } else {
      await grantAdminRole(member.uid, member.email, user.uid);
      setAllAdmins((prev) => [
        ...prev,
        { uid: member.uid, email: member.email, grantedBy: user.uid },
      ]);
      notify(`${member.displayName} kini memiliki hak akses Admin.`);
    }
  };

  // Access Gate for Guests & Non-Admin Members
  if (!authReady) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-sm text-[#64748B] dark:text-slate-300">
        Memeriksa hak akses administrator...
      </div>
    );
  }

  if (!isSignedIn || !isAdmin) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
        <div className="bg-white dark:bg-[#112036] border border-[#E2E8F0] dark:border-[#243A59] rounded-2xl p-8 sm:p-10 text-center space-y-5">
          <div className="w-12 h-12 mx-auto rounded-xl bg-[#E8F1FA] dark:bg-[#182B47] text-[#142B4A] dark:text-sky-300 flex items-center justify-center">
            <Lock className="w-6 h-6" aria-hidden="true" />
          </div>
          <div className="space-y-2">
            <p className="text-xs font-semibold text-[#245B91] dark:text-sky-300">
              Akses Terbatas · Mode Admin
            </p>
            <h1 className="text-2xl font-bold text-[#142B4A] dark:text-white">
              {!isSignedIn ? 'Masuk dengan Akun Admin' : 'Halaman Khusus Administrator Perpustakaan'}
            </h1>
            <p className="text-sm text-[#64748B] dark:text-slate-300 max-w-lg mx-auto leading-relaxed">
              {!isSignedIn
                ? 'Panel manajemen katalog, sirkulasi peminjaman, dan pengelolaan anggota hanya dapat diakses oleh akun pustakawan/admin yang terverifikasi.'
                : `Akun Anda (${memberProfile?.email || user?.email}) saat ini terdaftar dalam Mode Anggota. Hubungi administrator perpustakaan jika Anda memerlukan hak akses pustakawan.`}
            </p>
          </div>
          {authError && (
            <div className="text-left text-xs bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 rounded-xl p-3.5 text-amber-950 dark:text-amber-100 space-y-1.5">
              <p>{authError}</p>
              {authErrorCode === 'auth/unauthorized-domain' && (
                <a
                  href={FIREBASE_AUTH_DOMAINS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-[#245B91] dark:text-sky-300 underline"
                >
                  <span>Tambahkan domain di Firebase Authorized Domains</span>
                  <ExternalLink className="w-3 h-3" aria-hidden="true" />
                </a>
              )}
            </div>
          )}
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            {!isSignedIn ? (
              <>
                <button
                  type="button"
                  data-hc-primary="true"
                  disabled={authLoading}
                  onClick={() => void signInWithGoogle()}
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#142B4A] hover:bg-[#245B91] text-white text-sm font-semibold rounded-xl transition-colors cursor-pointer"
                >
                  <LogIn className="w-4 h-4" aria-hidden="true" />
                  <span>Masuk dengan Akun Google</span>
                </button>
                <button
                  type="button"
                  onClick={() => startLocalSession('admin')}
                  className="inline-flex items-center gap-2 px-4 py-2.5 border border-[#CBD5E1] dark:border-[#243A59] text-xs sm:text-sm font-semibold text-[#142B4A] dark:text-white rounded-xl hover:border-[#245B91] cursor-pointer"
                >
                  <Shield className="w-4 h-4" aria-hidden="true" />
                  <span>Coba Mode Admin (Lokal)</span>
                </button>
              </>
            ) : (
              <button
                type="button"
                data-hc-primary="true"
                onClick={handleSwitchToMember}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#142B4A] hover:bg-[#245B91] text-white text-sm font-semibold rounded-xl transition-colors cursor-pointer"
              >
                <User className="w-4 h-4" aria-hidden="true" />
                <span>Kembali ke Portal Anggota</span>
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  const pendingReservations = allReservations.filter((r) => r.status === 'Menunggu').length;
  const pendingServices = allServiceRequests.filter((s) => s.status === 'Menunggu').length;
  const newContacts = allContacts.filter((c) => c.status === 'Baru').length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 pb-6 border-b border-[#E2E8F0] dark:border-[#243A59]">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold text-[#245B91] dark:text-sky-300">
            Mode Admin · {isLocalSession ? 'Pratinjau Lokal (Peramban)' : 'Konsol Pustakawan Cloud'}
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#142B4A] dark:text-white">
            Panel Admin Pustaka Cendekia
          </h1>
          <p className="text-sm text-[#64748B] dark:text-slate-300">
            Masuk sebagai{' '}
            <span className="font-semibold text-[#172B45] dark:text-white">
              {memberProfile?.email || user?.email}
            </span>{' '}
            · Kelola katalog, persetujuan peminjaman, layanan, dan keanggotaan.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => void loadAdminWorkspace()}
            disabled={loadingData}
            className="inline-flex items-center gap-2 px-4 py-2.5 border border-[#E2E8F0] dark:border-[#243A59] bg-white dark:bg-[#112036] hover:border-[#245B91] text-xs sm:text-sm font-semibold text-[#142B4A] dark:text-white rounded-xl transition-colors cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${loadingData ? 'animate-spin' : ''}`} aria-hidden="true" />
            <span>Segarkan Data</span>
          </button>

          <button
            type="button"
            onClick={handleSwitchToMember}
            className="inline-flex items-center gap-2 px-4 py-2.5 border border-[#142B4A] dark:border-sky-400 text-[#142B4A] dark:text-sky-200 hover:bg-[#142B4A] hover:text-white dark:hover:bg-[#245B91] text-xs sm:text-sm font-semibold rounded-xl transition-colors cursor-pointer"
          >
            <User className="w-4 h-4" aria-hidden="true" />
            <span>Beralih ke Mode Anggota</span>
          </button>
        </div>
      </div>

      {/* Status Feedback */}
      {statusFeedback && (
        <div
          role="status"
          className="flex items-center justify-between gap-4 px-4 py-3 bg-[#E8F1FA] dark:bg-[#182B47] border border-[#245B91]/30 dark:border-sky-500/30 rounded-xl text-xs sm:text-sm text-[#142B4A] dark:text-sky-100"
        >
          <span>{statusFeedback}</span>
          <button
            type="button"
            onClick={() => setStatusFeedback(null)}
            aria-label="Tutup pemberitahuan"
            className="text-[#245B91] dark:text-sky-300 hover:underline cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Navigation Tabs */}
      <div
        role="tablist"
        aria-label="Bagian konsol admin"
        className="flex flex-wrap items-center gap-2 border-b border-[#E2E8F0] dark:border-[#243A59] pb-3"
      >
        {(
          [
            { id: 'overview', label: 'Ringkasan', icon: LayoutDashboard },
            { id: 'catalog', label: `Katalog Buku (${books.length})`, icon: BookOpen },
            {
              id: 'circulation',
              label: `Peminjaman & Layanan (${pendingReservations + pendingServices + newContacts} baru)`,
              icon: ClipboardCheck,
            },
            { id: 'members', label: `Anggota & Peran (${allMembers.length})`, icon: Users },
          ] as { id: AdminTab; label: string; icon: typeof LayoutDashboard }[]
        ).map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-semibold rounded-xl transition-colors cursor-pointer ${
                active
                  ? 'bg-[#142B4A] text-white dark:bg-[#245B91]'
                  : 'bg-white dark:bg-[#112036] border border-[#E2E8F0] dark:border-[#243A59] text-[#64748B] dark:text-slate-300 hover:text-[#142B4A] dark:hover:text-white'
              }`}
            >
              <Icon className="w-4 h-4" aria-hidden="true" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="space-y-8">
          <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                label: 'Total Judul Katalog',
                value: books.length,
                note: `${cloudBookIds.size} dikelola di Firestore`,
              },
              {
                label: 'Reservasi Menunggu',
                value: pendingReservations,
                note: `Dari ${allReservations.length} total reservasi`,
              },
              {
                label: 'Pengajuan Layanan & Pesan',
                value: pendingServices + newContacts,
                note: `${allServiceRequests.length} layanan · ${allContacts.length} pesan`,
              },
              {
                label: 'Anggota Terdaftar',
                value: allMembers.length,
                note: `${allAdmins.length + 1} administrator aktif`,
              },
            ].map((card) => (
              <div
                key={card.label}
                className="bg-white dark:bg-[#112036] border border-[#E2E8F0] dark:border-[#243A59] rounded-xl p-5 space-y-1"
              >
                <dt className="text-xs font-semibold text-[#64748B] dark:text-slate-400">
                  {card.label}
                </dt>
                <dd className="text-3xl font-bold text-[#142B4A] dark:text-white tabular-nums">
                  {card.value}
                </dd>
                <p className="text-xs text-[#64748B] dark:text-slate-400">{card.note}</p>
              </div>
            ))}
          </dl>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <section className="bg-white dark:bg-[#112036] border border-[#E2E8F0] dark:border-[#243A59] rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-[#142B4A] dark:text-white">
                  Antrean Persetujuan Reservasi
                </h2>
                <button
                  type="button"
                  onClick={() => setActiveTab('circulation')}
                  className="text-xs font-semibold text-[#245B91] dark:text-sky-300 hover:underline cursor-pointer"
                >
                  Kelola Semua
                </button>
              </div>
              {allReservations.filter((r) => r.status === 'Menunggu').length === 0 ? (
                <p className="text-sm text-[#64748B] dark:text-slate-400">
                  Tidak ada reservasi yang menunggu persetujuan saat ini.
                </p>
              ) : (
                <ul className="divide-y divide-[#E2E8F0] dark:divide-[#243A59]">
                  {allReservations
                    .filter((r) => r.status === 'Menunggu')
                    .slice(0, 5)
                    .map((r) => (
                      <li key={r.id} className="py-3 flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-[#142B4A] dark:text-white truncate">
                            {r.bookTitle}
                          </p>
                          <p className="text-xs text-[#64748B] dark:text-slate-400">
                            {r.memberName} · Ambil {r.pickupDate}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setActiveTab('circulation')}
                          className="text-xs font-semibold text-[#245B91] dark:text-sky-300 hover:underline shrink-0 cursor-pointer"
                        >
                          Proses
                        </button>
                      </li>
                    ))}
                </ul>
              )}
            </section>

            <section className="bg-white dark:bg-[#112036] border border-[#E2E8F0] dark:border-[#243A59] rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-[#142B4A] dark:text-white">
                  Tindakan Cepat Admin
                </h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('catalog');
                    openCreateBook();
                  }}
                  className="p-4 text-left bg-[#F7F9FC] dark:bg-[#0B1524] border border-[#E2E8F0] dark:border-[#243A59] hover:border-[#245B91] rounded-xl space-y-1 transition-colors cursor-pointer"
                >
                  <Plus className="w-4 h-4 text-[#245B91] dark:text-sky-300" aria-hidden="true" />
                  <p className="text-sm font-bold text-[#142B4A] dark:text-white">
                    Tambah Koleksi Buku
                  </p>
                  <p className="text-xs text-[#64748B] dark:text-slate-400">
                    Publikasikan judul baru ke katalog OPAC.
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('members')}
                  className="p-4 text-left bg-[#F7F9FC] dark:bg-[#0B1524] border border-[#E2E8F0] dark:border-[#243A59] hover:border-[#245B91] rounded-xl space-y-1 transition-colors cursor-pointer"
                >
                  <Shield className="w-4 h-4 text-[#245B91] dark:text-sky-300" aria-hidden="true" />
                  <p className="text-sm font-bold text-[#142B4A] dark:text-white">
                    Atur Peran Admin
                  </p>
                  <p className="text-xs text-[#64748B] dark:text-slate-400">
                    Kelola status anggota dan hak akses pustakawan.
                  </p>
                </button>
              </div>
            </section>
          </div>
        </div>
      )}

      {/* TAB 2: CATALOG MANAGEMENT */}
      {activeTab === 'catalog' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-[#142B4A] dark:text-white">
                Manajemen Katalog Buku
              </h2>
              <p className="text-xs sm:text-sm text-[#64748B] dark:text-slate-300">
                Tambah judul baru atau perbarui ketersediaan eksemplar secara langsung untuk semua
                pemustaka.
              </p>
            </div>
            <button
              type="button"
              data-hc-primary="true"
              onClick={openCreateBook}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#142B4A] hover:bg-[#245B91] dark:bg-[#245B91] text-white text-xs sm:text-sm font-semibold rounded-xl transition-colors self-start sm:self-auto cursor-pointer"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>Tambah Koleksi Baru</span>
            </button>
          </div>

          {bookEditorOpen && (
            <form
              onSubmit={handleSaveBook}
              className="bg-white dark:bg-[#112036] border border-[#245B91] dark:border-sky-400 rounded-2xl p-6 space-y-5"
            >
              <div className="flex items-center justify-between border-b border-[#E2E8F0] dark:border-[#243A59] pb-3">
                <h3 className="text-base font-bold text-[#142B4A] dark:text-white">
                  {editingExistingCloud ? 'Sunting Koleksi Katalog' : 'Tambah / Simpan Koleksi ke Cloud'}
                </h3>
                <button
                  type="button"
                  onClick={() => setBookEditorOpen(false)}
                  aria-label="Tutup editor buku"
                  className="text-[#64748B] hover:text-[#142B4A] dark:text-slate-400 dark:hover:text-white cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1">Judul Koleksi</label>
                  <input
                    type="text"
                    required
                    maxLength={200}
                    value={bookForm.title}
                    onChange={(e) => setBookForm({ ...bookForm, title: e.target.value })}
                    className="w-full h-10 px-3 bg-[#F7F9FC] dark:bg-[#0B1524] border border-[#CBD5E1] dark:border-[#243A59] rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Penulis</label>
                  <input
                    type="text"
                    required
                    maxLength={150}
                    value={bookForm.author}
                    onChange={(e) => setBookForm({ ...bookForm, author: e.target.value })}
                    className="w-full h-10 px-3 bg-[#F7F9FC] dark:bg-[#0B1524] border border-[#CBD5E1] dark:border-[#243A59] rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Penerbit</label>
                  <input
                    type="text"
                    required
                    maxLength={150}
                    value={bookForm.publisher}
                    onChange={(e) => setBookForm({ ...bookForm, publisher: e.target.value })}
                    className="w-full h-10 px-3 bg-[#F7F9FC] dark:bg-[#0B1524] border border-[#CBD5E1] dark:border-[#243A59] rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Kategori Subjek</label>
                  <select
                    value={bookForm.category}
                    onChange={(e) =>
                      setBookForm({ ...bookForm, category: e.target.value as BookCategory })
                    }
                    className="w-full h-10 px-3 bg-[#F7F9FC] dark:bg-[#0B1524] border border-[#CBD5E1] dark:border-[#243A59] rounded-lg text-sm"
                  >
                    {ALLOWED_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Jenis Koleksi</label>
                  <select
                    value={bookForm.collectionType}
                    onChange={(e) =>
                      setBookForm({
                        ...bookForm,
                        collectionType: e.target.value as CollectionType,
                      })
                    }
                    className="w-full h-10 px-3 bg-[#F7F9FC] dark:bg-[#0B1524] border border-[#CBD5E1] dark:border-[#243A59] rounded-lg text-sm"
                  >
                    {ALLOWED_COLLECTION_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Status Ketersediaan</label>
                  <select
                    value={bookForm.status}
                    onChange={(e) =>
                      setBookForm({
                        ...bookForm,
                        status: e.target.value as AvailabilityStatus,
                      })
                    }
                    className="w-full h-10 px-3 bg-[#F7F9FC] dark:bg-[#0B1524] border border-[#CBD5E1] dark:border-[#243A59] rounded-lg text-sm"
                  >
                    {ALLOWED_AVAILABILITY.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Tahun Terbit</label>
                  <input
                    type="number"
                    min={1800}
                    max={2100}
                    required
                    value={bookForm.year}
                    onChange={(e) => setBookForm({ ...bookForm, year: Number(e.target.value) })}
                    className="w-full h-10 px-3 bg-[#F7F9FC] dark:bg-[#0B1524] border border-[#CBD5E1] dark:border-[#243A59] rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Nomor Panggil (DDC)</label>
                  <input
                    type="text"
                    required
                    maxLength={60}
                    value={bookForm.callNumber}
                    onChange={(e) => setBookForm({ ...bookForm, callNumber: e.target.value })}
                    className="w-full h-10 px-3 bg-[#F7F9FC] dark:bg-[#0B1524] border border-[#CBD5E1] dark:border-[#243A59] rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">ISBN</label>
                  <input
                    type="text"
                    required
                    maxLength={40}
                    value={bookForm.isbn}
                    onChange={(e) => setBookForm({ ...bookForm, isbn: e.target.value })}
                    className="w-full h-10 px-3 bg-[#F7F9FC] dark:bg-[#0B1524] border border-[#CBD5E1] dark:border-[#243A59] rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Eksemplar Tersedia</label>
                  <input
                    type="number"
                    min={0}
                    max={500}
                    required
                    value={bookForm.availableCopies}
                    onChange={(e) =>
                      setBookForm({ ...bookForm, availableCopies: Number(e.target.value) })
                    }
                    className="w-full h-10 px-3 bg-[#F7F9FC] dark:bg-[#0B1524] border border-[#CBD5E1] dark:border-[#243A59] rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Total Eksemplar</label>
                  <input
                    type="number"
                    min={1}
                    max={500}
                    required
                    value={bookForm.totalCopies}
                    onChange={(e) =>
                      setBookForm({ ...bookForm, totalCopies: Number(e.target.value) })
                    }
                    className="w-full h-10 px-3 bg-[#F7F9FC] dark:bg-[#0B1524] border border-[#CBD5E1] dark:border-[#243A59] rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Motif Sampul</label>
                  <select
                    value={bookForm.coverMotif}
                    onChange={(e) =>
                      setBookForm({ ...bookForm, coverMotif: e.target.value as CoverMotif })
                    }
                    className="w-full h-10 px-3 bg-[#F7F9FC] dark:bg-[#0B1524] border border-[#CBD5E1] dark:border-[#243A59] rounded-lg text-sm"
                  >
                    {ALLOWED_MOTIFS.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Sinopsis Ringkas</label>
                <textarea
                  required
                  rows={3}
                  maxLength={1500}
                  value={bookForm.synopsis}
                  onChange={(e) => setBookForm({ ...bookForm, synopsis: e.target.value })}
                  className="w-full p-3 bg-[#F7F9FC] dark:bg-[#0B1524] border border-[#CBD5E1] dark:border-[#243A59] rounded-lg text-sm"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4">
                <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={bookForm.featured}
                    onChange={(e) => setBookForm({ ...bookForm, featured: e.target.checked })}
                    className="w-4 h-4 accent-[#142B4A]"
                  />
                  <span>Tampilkan di Koleksi Pilihan Beranda</span>
                </label>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setBookEditorOpen(false)}
                    className="px-4 py-2 border border-[#CBD5E1] dark:border-[#243A59] text-xs font-semibold rounded-lg cursor-pointer"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    data-hc-primary="true"
                    disabled={savingBook}
                    className="px-5 py-2 bg-[#142B4A] hover:bg-[#245B91] text-white text-xs font-semibold rounded-lg cursor-pointer disabled:opacity-60"
                  >
                    {savingBook ? 'Menyimpan...' : 'Simpan Koleksi'}
                  </button>
                </div>
              </div>
            </form>
          )}

          <div className="bg-white dark:bg-[#112036] border border-[#E2E8F0] dark:border-[#243A59] rounded-2xl overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-[#F7F9FC] dark:bg-[#0B1524] border-b border-[#E2E8F0] dark:border-[#243A59] text-xs text-[#64748B] dark:text-slate-400">
                <tr>
                  <th className="py-3.5 px-4 font-semibold">Judul &amp; Penulis</th>
                  <th className="py-3.5 px-4 font-semibold">Kategori / Jenis</th>
                  <th className="py-3.5 px-4 font-semibold">Eksemplar</th>
                  <th className="py-3.5 px-4 font-semibold">Status</th>
                  <th className="py-3.5 px-4 font-semibold text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0] dark:divide-[#243A59]">
                {books.map((book) => {
                  const isCloud = cloudBookIds.has(book.id);
                  const isLocalManaged = localManagedBookIds.has(book.id);
                  const canDelete = isLocalSession ? isLocalManaged : isCloud;
                  return (
                    <tr key={book.id} className="hover:bg-[#F7F9FC]/60 dark:hover:bg-[#182B47]/40">
                      <td className="py-3.5 px-4">
                        <p className="font-semibold text-[#142B4A] dark:text-white">{book.title}</p>
                        <p className="text-xs text-[#64748B] dark:text-slate-400">
                          {book.author} · <span className="font-mono">{book.callNumber}</span>
                          {isCloud ? ' · Tersimpan Cloud' : isLocalManaged ? ' · Tersimpan Lokal' : ''}
                        </p>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-[#64748B] dark:text-slate-300">
                        <p>{book.category}</p>
                        <p>{book.collectionType}</p>
                      </td>
                      <td className="py-3.5 px-4 font-mono text-xs tabular-nums">
                        {book.availableCopies}/{book.totalCopies}
                      </td>
                      <td className="py-3.5 px-4 text-xs font-semibold text-[#142B4A] dark:text-sky-200">
                        {book.status}
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap space-x-3">
                        <button
                          type="button"
                          onClick={() => openEditBook(book)}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#245B91] dark:text-sky-300 hover:underline cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Sunting</span>
                        </button>
                        {canDelete && (
                          <button
                            type="button"
                            onClick={() => void handleDeleteManagedBook(book)}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-red-700 dark:text-red-300 hover:underline cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Hapus</span>
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: CIRCULATION, SERVICES & MESSAGES MODERATION */}
      {activeTab === 'circulation' && (
        <div className="space-y-8">
          {/* Reservations */}
          <section className="bg-white dark:bg-[#112036] border border-[#E2E8F0] dark:border-[#243A59] rounded-2xl p-6 space-y-4">
            <h2 className="text-base font-bold text-[#142B4A] dark:text-white">
              Persetujuan Reservasi &amp; Sirkulasi ({allReservations.length})
            </h2>
            {allReservations.length === 0 ? (
              <p className="text-sm text-[#64748B] dark:text-slate-400">
                Belum ada pengajuan reservasi dari anggota.
              </p>
            ) : (
              <div className="divide-y divide-[#E2E8F0] dark:divide-[#243A59]">
                {allReservations.map((res) => {
                  const draft = reservationDrafts[res.id] || {
                    status: res.status || 'Menunggu',
                    note: res.adminNote || '',
                  };
                  return (
                    <div
                      key={res.id}
                      className="py-4 grid grid-cols-1 lg:grid-cols-12 gap-4 items-center"
                    >
                      <div className="lg:col-span-5 space-y-1">
                        <p className="text-sm font-bold text-[#142B4A] dark:text-white">
                          {res.bookTitle}
                        </p>
                        <p className="text-xs text-[#64748B] dark:text-slate-400">
                          {res.memberName} ({res.memberEmail})
                        </p>
                        <p className="text-xs font-mono text-[#64748B] dark:text-slate-400">
                          {res.id} · Ambil: {res.pickupDate} · {res.createdAt}
                        </p>
                      </div>

                      <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <select
                          aria-label={`Status reservasi ${res.id}`}
                          value={draft.status}
                          onChange={(e) =>
                            setReservationDrafts((prev) => ({
                              ...prev,
                              [res.id]: {
                                ...draft,
                                status: e.target.value as ReservationStatus,
                              },
                            }))
                          }
                          className="h-10 px-3 bg-[#F7F9FC] dark:bg-[#0B1524] border border-[#CBD5E1] dark:border-[#243A59] rounded-lg text-xs font-semibold"
                        >
                          {ALLOWED_RESERVATION_STATUS.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                        <input
                          type="text"
                          maxLength={300}
                          value={draft.note}
                          onChange={(e) =>
                            setReservationDrafts((prev) => ({
                              ...prev,
                              [res.id]: { ...draft, note: e.target.value },
                            }))
                          }
                          placeholder="Catatan pustakawan (opsional)"
                          className="h-10 px-3 bg-[#F7F9FC] dark:bg-[#0B1524] border border-[#CBD5E1] dark:border-[#243A59] rounded-lg text-xs"
                        />
                      </div>

                      <div className="lg:col-span-2 lg:text-right">
                        <button
                          type="button"
                          onClick={() => void handleSaveReservationStatus(res.id)}
                          className="px-4 py-2 bg-[#142B4A] hover:bg-[#245B91] text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer"
                        >
                          Perbarui
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Service Requests */}
          <section className="bg-white dark:bg-[#112036] border border-[#E2E8F0] dark:border-[#243A59] rounded-2xl p-6 space-y-4">
            <h2 className="text-base font-bold text-[#142B4A] dark:text-white">
              Permohonan Layanan Perpustakaan ({allServiceRequests.length})
            </h2>
            {allServiceRequests.length === 0 ? (
              <p className="text-sm text-[#64748B] dark:text-slate-400">
                Belum ada pengajuan layanan masuk.
              </p>
            ) : (
              <div className="divide-y divide-[#E2E8F0] dark:divide-[#243A59]">
                {allServiceRequests.map((sr) => {
                  const draft = serviceDrafts[sr.id] || {
                    status: sr.status || 'Menunggu',
                    note: sr.adminNote || '',
                  };
                  return (
                    <div
                      key={sr.id}
                      className="py-4 grid grid-cols-1 lg:grid-cols-12 gap-4 items-center"
                    >
                      <div className="lg:col-span-5 space-y-1">
                        <p className="text-sm font-bold text-[#142B4A] dark:text-white">
                          {sr.serviceName}
                        </p>
                        <p className="text-xs text-[#64748B] dark:text-slate-400">
                          {sr.applicantName} ({sr.email}) · {sr.createdAt}
                        </p>
                        <p className="text-xs text-[#172B45] dark:text-slate-300">{sr.notes}</p>
                      </div>
                      <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <select
                          aria-label={`Status layanan ${sr.id}`}
                          value={draft.status}
                          onChange={(e) =>
                            setServiceDrafts((prev) => ({
                              ...prev,
                              [sr.id]: {
                                ...draft,
                                status: e.target.value as ServiceRequestStatus,
                              },
                            }))
                          }
                          className="h-10 px-3 bg-[#F7F9FC] dark:bg-[#0B1524] border border-[#CBD5E1] dark:border-[#243A59] rounded-lg text-xs font-semibold"
                        >
                          {ALLOWED_SERVICE_STATUS.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                        <input
                          type="text"
                          maxLength={300}
                          value={draft.note}
                          onChange={(e) =>
                            setServiceDrafts((prev) => ({
                              ...prev,
                              [sr.id]: { ...draft, note: e.target.value },
                            }))
                          }
                          placeholder="Tanggapan admin"
                          className="h-10 px-3 bg-[#F7F9FC] dark:bg-[#0B1524] border border-[#CBD5E1] dark:border-[#243A59] rounded-lg text-xs"
                        />
                      </div>
                      <div className="lg:col-span-2 lg:text-right">
                        <button
                          type="button"
                          onClick={() => void handleSaveServiceStatus(sr.id)}
                          className="px-4 py-2 bg-[#142B4A] hover:bg-[#245B91] text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer"
                        >
                          Simpan
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Contact Messages */}
          <section className="bg-white dark:bg-[#112036] border border-[#E2E8F0] dark:border-[#243A59] rounded-2xl p-6 space-y-4">
            <h2 className="text-base font-bold text-[#142B4A] dark:text-white flex items-center gap-2">
              <Mail className="w-4 h-4 text-[#245B91] dark:text-sky-300" aria-hidden="true" />
              <span>Pesan Kontak Masuk ({allContacts.length})</span>
            </h2>
            {allContacts.length === 0 ? (
              <p className="text-sm text-[#64748B] dark:text-slate-400">
                Belum ada pesan kontak dari anggota.
              </p>
            ) : (
              <div className="divide-y divide-[#E2E8F0] dark:divide-[#243A59]">
                {allContacts.map((msg) => {
                  const draft = contactDrafts[msg.id] || {
                    status: msg.status || 'Baru',
                    reply: msg.adminReply || '',
                  };
                  return (
                    <div
                      key={msg.id}
                      className="py-4 grid grid-cols-1 lg:grid-cols-12 gap-4 items-center"
                    >
                      <div className="lg:col-span-5 space-y-1">
                        <p className="text-sm font-bold text-[#142B4A] dark:text-white">
                          {msg.subject}
                        </p>
                        <p className="text-xs text-[#64748B] dark:text-slate-400">
                          {msg.name} ({msg.email}) · {msg.topic}
                        </p>
                        <p className="text-xs text-[#172B45] dark:text-slate-300">{msg.message}</p>
                      </div>
                      <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <select
                          aria-label={`Status pesan ${msg.id}`}
                          value={draft.status}
                          onChange={(e) =>
                            setContactDrafts((prev) => ({
                              ...prev,
                              [msg.id]: {
                                ...draft,
                                status: e.target.value as ContactStatus,
                              },
                            }))
                          }
                          className="h-10 px-3 bg-[#F7F9FC] dark:bg-[#0B1524] border border-[#CBD5E1] dark:border-[#243A59] rounded-lg text-xs font-semibold"
                        >
                          {ALLOWED_CONTACT_STATUS.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                        <input
                          type="text"
                          maxLength={1000}
                          value={draft.reply}
                          onChange={(e) =>
                            setContactDrafts((prev) => ({
                              ...prev,
                              [msg.id]: { ...draft, reply: e.target.value },
                            }))
                          }
                          placeholder="Balasan untuk anggota"
                          className="h-10 px-3 bg-[#F7F9FC] dark:bg-[#0B1524] border border-[#CBD5E1] dark:border-[#243A59] rounded-lg text-xs"
                        />
                      </div>
                      <div className="lg:col-span-2 lg:text-right">
                        <button
                          type="button"
                          onClick={() => void handleSaveContactStatus(msg.id)}
                          className="px-4 py-2 bg-[#142B4A] hover:bg-[#245B91] text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer"
                        >
                          Kirim Balasan
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      )}

      {/* TAB 4: MEMBERS & ADMIN ROLES */}
      {activeTab === 'members' && (
        <div className="bg-white dark:bg-[#112036] border border-[#E2E8F0] dark:border-[#243A59] rounded-2xl overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-[#F7F9FC] dark:bg-[#0B1524] border-b border-[#E2E8F0] dark:border-[#243A59] text-xs text-[#64748B] dark:text-slate-400">
              <tr>
                <th className="py-3.5 px-4 font-semibold">Anggota</th>
                <th className="py-3.5 px-4 font-semibold">No. Anggota</th>
                <th className="py-3.5 px-4 font-semibold">Peran</th>
                <th className="py-3.5 px-4 font-semibold">Status</th>
                <th className="py-3.5 px-4 font-semibold text-right">Pengaturan Akses</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0] dark:divide-[#243A59]">
              {allMembers.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 px-4 text-center text-sm text-[#64748B]">
                    Belum ada anggota terdaftar di basis data.
                  </td>
                </tr>
              ) : (
                allMembers.map((member) => {
                  const isBootstrap =
                    member.email.toLowerCase() === BOOTSTRAP_ADMIN_EMAIL.toLowerCase();
                  const hasAdminRole = isBootstrap || adminUidSet.has(member.uid);
                  return (
                    <tr
                      key={member.uid}
                      className="hover:bg-[#F7F9FC]/60 dark:hover:bg-[#182B47]/40"
                    >
                      <td className="py-3.5 px-4">
                        <p className="font-semibold text-[#142B4A] dark:text-white">
                          {member.displayName}
                        </p>
                        <p className="text-xs text-[#64748B] dark:text-slate-400">
                          {member.email}
                          {member.institution ? ` · ${member.institution}` : ''}
                        </p>
                      </td>
                      <td className="py-3.5 px-4 font-mono text-xs tabular-nums">
                        {member.memberNumber}
                      </td>
                      <td className="py-3.5 px-4 text-xs font-semibold text-[#245B91] dark:text-sky-300">
                        {isBootstrap ? 'Admin Utama' : hasAdminRole ? 'Admin' : 'Anggota'}
                      </td>
                      <td className="py-3.5 px-4 text-xs font-semibold">
                        {member.status}
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap space-x-3">
                        <button
                          type="button"
                          disabled={isBootstrap}
                          onClick={() => void handleToggleMemberStatus(member)}
                          className="text-xs font-semibold text-[#142B4A] dark:text-slate-200 hover:underline disabled:opacity-40 cursor-pointer"
                        >
                          {member.status === 'Aktif' ? 'Nonaktifkan' : 'Aktifkan'}
                        </button>
                        {!isBootstrap && (
                          <button
                            type="button"
                            onClick={() => void handleToggleAdminPrivilege(member)}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-[#245B91] dark:text-sky-300 hover:underline cursor-pointer"
                          >
                            {hasAdminRole ? (
                              <>
                                <ShieldOff className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>Cabut Admin</span>
                              </>
                            ) : (
                              <>
                                <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>Jadikan Admin</span>
                              </>
                            )}
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
