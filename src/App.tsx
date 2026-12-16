import { useEffect, useMemo, useState } from 'react';
import { BOOKS_DATA, NEWS_DATA } from './data/libraryData';
import {
  Book,
  BookCategory,
  CollectionType,
  ContactStatus,
  ContactSubmission,
  EResourceType,
  PageId,
  ReservationRecord,
  ReservationStatus,
  ServiceRequestRecord,
  ServiceRequestStatus,
} from './types/library';
import {
  AccessibilityProvider,
  useAccessibility,
} from './context/AccessibilityContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { AccessibilityToolbar } from './components/AccessibilityToolbar';
import { AccountModal } from './components/AccountModal';
import { HomePage } from './pages/HomePage';
import { CatalogPage } from './pages/CatalogPage';
import { BookDetailPage } from './pages/BookDetailPage';
import { ServicesPage } from './pages/ServicesPage';
import { EResourcesPage } from './pages/EResourcesPage';
import { ProfilePage } from './pages/ProfilePage';
import { NewsPage } from './pages/NewsPage';
import { NewsDetailPage } from './pages/NewsDetailPage';
import { ContactPage } from './pages/ContactPage';
import { MemberDashboardPage } from './pages/MemberDashboardPage';
import { AdminPage } from './pages/AdminPage';
import {
  cancelMemberReservationCloud,
  createContactSubmissionCloud,
  createReservationCloud,
  createServiceRequestCloud,
  registerUserEventCloud,
  subscribeCatalogBooks,
  subscribeMemberContacts,
  subscribeMemberReservations,
  subscribeMemberServiceRequests,
  subscribeUserEvents,
  subscribeUserSavedBooks,
  toggleUserSavedBookCloud,
} from './lib/libraryStore';

const STORAGE_KEYS = {
  localBooks: 'pustaka_cendekia_local_books_v1',
  savedBooks: 'pustaka_cendekia_saved_books_v1',
  reservations: 'pustaka_cendekia_reservations_v1',
  serviceRequests: 'pustaka_cendekia_service_requests_v1',
  contactSubmissions: 'pustaka_cendekia_contact_submissions_v1',
  registeredEvents: 'pustaka_cendekia_registered_events_v1',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function formatShortDate(): string {
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date());
}

function LibraryShell() {
  const { setToolbarOpen, announce } = useAccessibility();
  const { user, memberProfile, authReady } = useAuth();

  const [currentPage, setCurrentPage] = useState<PageId>('home');
  const [selectedBookId, setSelectedBookId] = useState<string>(BOOKS_DATA[0].id);
  const [selectedNewsId, setSelectedNewsId] = useState<string>(NEWS_DATA[0].id);
  const [accountModalOpen, setAccountModalOpen] = useState(false);

  // Handoff state for Catalog, E-Resources, and Disability Services
  const [catalogSeedQuery, setCatalogSeedQuery] = useState('');
  const [catalogSeedCategory, setCatalogSeedCategory] = useState<BookCategory | 'Semua'>(
    'Semua'
  );
  const [catalogSeedType, setCatalogSeedType] = useState<CollectionType | 'Semua'>('Semua');
  const [catalogSessionKey, setCatalogSessionKey] = useState(0);

  const [eresourceSeedType, setEresourceSeedType] = useState<EResourceType | 'Semua'>(
    'Semua'
  );
  const [focusDisabilitySection, setFocusDisabilitySection] = useState(false);

  // Cloud-managed catalog books (merged with base library catalog)
  const [cloudBooks, setCloudBooks] = useState<Book[]>([]);
  const [localCatalogBooks, setLocalCatalogBooks] = useState<Book[]>(() =>
    readStorage<Book[]>(STORAGE_KEYS.localBooks, [])
  );

  // Local guest fallback states
  const [localSavedBookIds, setLocalSavedBookIds] = useState<string[]>(() =>
    readStorage<string[]>(STORAGE_KEYS.savedBooks, ['bk-001', 'bk-003'])
  );
  const [localReservations, setLocalReservations] = useState<ReservationRecord[]>(() =>
    readStorage<ReservationRecord[]>(STORAGE_KEYS.reservations, [])
  );
  const [localServiceRequests, setLocalServiceRequests] = useState<ServiceRequestRecord[]>(() =>
    readStorage<ServiceRequestRecord[]>(STORAGE_KEYS.serviceRequests, [])
  );
  const [localContactSubmissions, setLocalContactSubmissions] = useState<ContactSubmission[]>(
    () => readStorage<ContactSubmission[]>(STORAGE_KEYS.contactSubmissions, [])
  );
  const [localRegisteredEventIds, setLocalRegisteredEventIds] = useState<string[]>(() =>
    readStorage<string[]>(STORAGE_KEYS.registeredEvents, [])
  );

  // Authenticated member cloud states
  const [cloudSavedBookIds, setCloudSavedBookIds] = useState<string[]>([]);
  const [cloudReservations, setCloudReservations] = useState<ReservationRecord[]>([]);
  const [cloudServiceRequests, setCloudServiceRequests] = useState<ServiceRequestRecord[]>([]);
  const [cloudContactSubmissions, setCloudContactSubmissions] = useState<ContactSubmission[]>(
    []
  );
  const [cloudRegisteredEventIds, setCloudRegisteredEventIds] = useState<string[]>([]);

  const isCloudMember = Boolean(authReady && user && memberProfile);
  const uid = user?.uid ?? null;

  // Subscribe to public catalogBooks collection
  useEffect(() => {
    const unsubscribe = subscribeCatalogBooks(setCloudBooks);
    return unsubscribe;
  }, []);

  // Subscribe to member-scoped cloud data when signed in
  useEffect(() => {
    if (!isCloudMember || !uid) {
      setCloudSavedBookIds([]);
      setCloudReservations([]);
      setCloudServiceRequests([]);
      setCloudContactSubmissions([]);
      setCloudRegisteredEventIds([]);
      return;
    }

    const unsubSaved = subscribeUserSavedBooks(uid, setCloudSavedBookIds);
    const unsubEvents = subscribeUserEvents(uid, setCloudRegisteredEventIds);
    const unsubRes = subscribeMemberReservations(uid, setCloudReservations);
    const unsubSvc = subscribeMemberServiceRequests(uid, setCloudServiceRequests);
    const unsubMsg = subscribeMemberContacts(uid, setCloudContactSubmissions);

    return () => {
      unsubSaved();
      unsubEvents();
      unsubRes();
      unsubSvc();
      unsubMsg();
    };
  }, [isCloudMember, uid]);

  // Persist guest/local preview localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEYS.localBooks,
        JSON.stringify(localCatalogBooks)
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [localCatalogBooks]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.savedBooks, JSON.stringify(localSavedBookIds));
    } catch {
      // Ignore storage quota errors
    }
  }, [localSavedBookIds]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.reservations, JSON.stringify(localReservations));
    } catch {
      // Ignore storage quota errors
    }
  }, [localReservations]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEYS.serviceRequests,
        JSON.stringify(localServiceRequests)
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [localServiceRequests]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEYS.contactSubmissions,
        JSON.stringify(localContactSubmissions)
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [localContactSubmissions]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEYS.registeredEvents,
        JSON.stringify(localRegisteredEventIds)
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [localRegisteredEventIds]);

  const savedBookIds = isCloudMember ? cloudSavedBookIds : localSavedBookIds;
  const reservations = isCloudMember ? cloudReservations : localReservations;
  const serviceRequests = isCloudMember ? cloudServiceRequests : localServiceRequests;
  const contactSubmissions = isCloudMember
    ? cloudContactSubmissions
    : localContactSubmissions;
  const registeredEventIds = isCloudMember
    ? cloudRegisteredEventIds
    : localRegisteredEventIds;

  const cloudBookIds = useMemo(() => new Set(cloudBooks.map((b) => b.id)), [cloudBooks]);
  const localManagedBookIds = useMemo(
    () => new Set(localCatalogBooks.map((b) => b.id)),
    [localCatalogBooks]
  );

  const mergedCatalog: Book[] = useMemo(() => {
    const cloudMap = new Map(cloudBooks.map((b) => [b.id, b]));
    const localMap = new Map(localCatalogBooks.map((b) => [b.id, b]));
    const updatedBase = BOOKS_DATA.map((baseBook) => {
      const override = localMap.get(baseBook.id) ?? cloudMap.get(baseBook.id);
      if (!override) return baseBook;
      return {
        ...baseBook,
        ...override,
        accessibilityFormats: baseBook.accessibilityFormats,
        accessibleExcerpt: baseBook.accessibleExcerpt,
      };
    });
    const baseIdSet = new Set(BOOKS_DATA.map((b) => b.id));
    const newlyAddedCloud = cloudBooks.filter(
      (b) => !baseIdSet.has(b.id) && !localMap.has(b.id)
    );
    const newlyAddedLocal = localCatalogBooks.filter((b) => !baseIdSet.has(b.id));
    return [...newlyAddedLocal, ...newlyAddedCloud, ...updatedBase];
  }, [cloudBooks, localCatalogBooks]);

  const liveBooks: Book[] = useMemo(
    () =>
      mergedCatalog.map((book) => {
        if (book.collectionType === 'E-Book' || book.status === 'Baca di Tempat') {
          return book;
        }
        const activeReservedCount = reservations.filter(
          (r) =>
            r.bookId === book.id &&
            r.status !== 'Dibatalkan' &&
            r.status !== 'Dikembalikan'
        ).length;
        const adjustedCopies = Math.max(0, book.availableCopies - activeReservedCount);
        return {
          ...book,
          availableCopies: adjustedCopies,
          status: adjustedCopies > 0 ? 'Tersedia' : 'Dipinjam',
        };
      }),
    [mergedCatalog, reservations]
  );

  const navigateTo = (page: PageId) => {
    setFocusDisabilitySection(false);
    if (page === 'catalog' && currentPage !== 'catalog') {
      setCatalogSeedQuery('');
      setCatalogSeedCategory('Semua');
      setCatalogSeedType('Semua');
      setCatalogSessionKey((k) => k + 1);
    }
    if (page === 'eresources') {
      setEresourceSeedType('Semua');
    }
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenCategories = () => {
    if (currentPage === 'home') {
      document
        .getElementById('kategori-koleksi')
        ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      announce('Menuju bagian kategori koleksi');
    } else {
      setCurrentPage('home');
      window.setTimeout(() => {
        document
          .getElementById('kategori-koleksi')
          ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 100);
    }
  };

  const handleSearchCatalog = (
    query: string,
    category: BookCategory | 'Semua' = 'Semua',
    collectionType: CollectionType | 'Semua' = 'Semua'
  ) => {
    setCatalogSeedQuery(query);
    setCatalogSeedCategory(category);
    setCatalogSeedType(collectionType);
    setCatalogSessionKey((k) => k + 1);
    setCurrentPage('catalog');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenEResources = (type: EResourceType | 'Semua' = 'Semua') => {
    setEresourceSeedType(type);
    setCurrentPage('eresources');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenDisabilityServices = () => {
    setFocusDisabilitySection(true);
    setCurrentPage('services');
  };

  const handleSelectBook = (bookId: string) => {
    setSelectedBookId(bookId);
    setCurrentPage('book-detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectNews = (newsId: string) => {
    setSelectedNewsId(newsId);
    setCurrentPage('news-detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleSaveBook = (bookId: string) => {
    if (isCloudMember && uid) {
      const targetBook = liveBooks.find((b) => b.id === bookId);
      const currentlySaved = cloudSavedBookIds.includes(bookId);
      void toggleUserSavedBookCloud(
        uid,
        bookId,
        targetBook?.title || 'Koleksi Buku',
        currentlySaved
      );
      return;
    }
    setLocalSavedBookIds((prev) =>
      prev.includes(bookId) ? prev.filter((id) => id !== bookId) : [...prev, bookId]
    );
  };

  const handleCreateReservation = (
    payload: Omit<ReservationRecord, 'id' | 'createdAt'>
  ) => {
    if (isCloudMember && uid) {
      void createReservationCloud(uid, {
        bookId: payload.bookId,
        bookTitle: payload.bookTitle,
        callNumber: payload.callNumber,
        memberName: memberProfile?.displayName || payload.memberName,
        memberEmail: memberProfile?.email || payload.memberEmail,
        pickupDate: payload.pickupDate,
      });
      return;
    }
    const code = `RSV-${Math.floor(100000 + Math.random() * 900000)}`;
    const record: ReservationRecord = {
      ...payload,
      id: code,
      status: 'Menunggu',
      createdAt: formatShortDate(),
    };
    setLocalReservations((prev) => [record, ...prev]);
  };

  const handleCancelReservation = (reservationId: string) => {
    if (isCloudMember && uid) {
      void cancelMemberReservationCloud(reservationId);
      return;
    }
    setLocalReservations((prev) => prev.filter((r) => r.id !== reservationId));
  };

  const handleCreateServiceRequest = (
    payload: Omit<ServiceRequestRecord, 'id' | 'createdAt'>
  ): ServiceRequestRecord => {
    const code = `LYN-${Math.floor(10000 + Math.random() * 90000)}`;
    const optimistic: ServiceRequestRecord = {
      ...payload,
      id: code,
      status: 'Menunggu',
      createdAt: formatShortDate(),
    };
    if (isCloudMember && uid) {
      void createServiceRequestCloud(uid, {
        serviceName: payload.serviceName,
        applicantName: memberProfile?.displayName || payload.applicantName,
        email: memberProfile?.email || payload.email,
        notes: payload.notes,
      });
      return optimistic;
    }
    setLocalServiceRequests((prev) => [optimistic, ...prev]);
    return optimistic;
  };

  const handleSubmitContact = (
    payload: Omit<ContactSubmission, 'id' | 'createdAt'>
  ): ContactSubmission => {
    const code = `MSG-${Math.floor(10000 + Math.random() * 90000)}`;
    const optimistic: ContactSubmission = {
      ...payload,
      id: code,
      status: 'Baru',
      createdAt: formatShortDate(),
    };
    if (isCloudMember && uid) {
      void createContactSubmissionCloud(uid, {
        name: memberProfile?.displayName || payload.name,
        email: memberProfile?.email || payload.email,
        topic: payload.topic,
        subject: payload.subject,
        message: payload.message,
      });
      return optimistic;
    }
    setLocalContactSubmissions((prev) => [optimistic, ...prev]);
    return optimistic;
  };

  const handleRegisterEvent = (newsId: string) => {
    if (isCloudMember && uid) {
      const ev = NEWS_DATA.find((n) => n.id === newsId);
      void registerUserEventCloud(uid, newsId, ev?.title || 'Kegiatan Perpustakaan');
      return;
    }
    setLocalRegisteredEventIds((prev) =>
      prev.includes(newsId) ? prev : [...prev, newsId]
    );
  };

  // Local preview Admin callbacks
  const handleSaveLocalBook = (book: Book) => {
    setLocalCatalogBooks((prev) => {
      const exists = prev.some((b) => b.id === book.id);
      return exists ? prev.map((b) => (b.id === book.id ? book : b)) : [book, ...prev];
    });
  };

  const handleDeleteLocalBook = (bookId: string) => {
    setLocalCatalogBooks((prev) => prev.filter((b) => b.id !== bookId));
  };

  const handleUpdateLocalReservation = (
    reservationId: string,
    status: ReservationStatus,
    adminNote: string
  ) => {
    setLocalReservations((prev) =>
      prev.map((r) => (r.id === reservationId ? { ...r, status, adminNote } : r))
    );
  };

  const handleUpdateLocalService = (
    requestId: string,
    status: ServiceRequestStatus,
    adminNote: string
  ) => {
    setLocalServiceRequests((prev) =>
      prev.map((s) => (s.id === requestId ? { ...s, status, adminNote } : s))
    );
  };

  const handleUpdateLocalContact = (
    messageId: string,
    status: ContactStatus,
    adminReply: string
  ) => {
    setLocalContactSubmissions((prev) =>
      prev.map((c) => (c.id === messageId ? { ...c, status, adminReply } : c))
    );
  };

  const selectedBook =
    liveBooks.find((b) => b.id === selectedBookId) ?? liveBooks[0];
  const relatedBooks = liveBooks
    .filter((b) => b.id !== selectedBook.id && b.category === selectedBook.category)
    .concat(
      liveBooks.filter(
        (b) => b.id !== selectedBook.id && b.category !== selectedBook.category
      )
    )
    .slice(0, 4);

  const selectedNews =
    NEWS_DATA.find((n) => n.id === selectedNewsId) ?? NEWS_DATA[0];

  const activeReservationCount = reservations.filter(
    (r) => r.status !== 'Dibatalkan' && r.status !== 'Dikembalikan'
  ).length;

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F9FC] dark:bg-[#0B1524] text-[#172B45] dark:text-slate-100">
      <Header
        currentPage={currentPage}
        activityCount={savedBookIds.length + activeReservationCount}
        onNavigate={navigateTo}
        onOpenCategories={handleOpenCategories}
        onOpenAccount={() => setAccountModalOpen(true)}
      />

      <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
        {currentPage === 'home' && (
          <HomePage
            books={liveBooks}
            onSearchCatalog={handleSearchCatalog}
            onOpenEResources={handleOpenEResources}
            onOpenDisabilityServices={handleOpenDisabilityServices}
            onSelectBook={handleSelectBook}
            onSelectNews={handleSelectNews}
            onNavigate={navigateTo}
          />
        )}

        {currentPage === 'catalog' && (
          <CatalogPage
            key={catalogSessionKey}
            books={liveBooks}
            initialQuery={catalogSeedQuery}
            initialCategory={catalogSeedCategory}
            initialCollectionType={catalogSeedType}
            savedBookIds={savedBookIds}
            reservations={reservations}
            onToggleSaveBook={handleToggleSaveBook}
            onCancelReservation={handleCancelReservation}
            onSelectBook={handleSelectBook}
            onNavigate={navigateTo}
          />
        )}

        {currentPage === 'book-detail' && (
          <BookDetailPage
            book={selectedBook}
            relatedBooks={relatedBooks}
            isSaved={savedBookIds.includes(selectedBook.id)}
            existingReservation={reservations.find(
              (r) =>
                r.bookId === selectedBook.id &&
                r.status !== 'Dibatalkan' &&
                r.status !== 'Dikembalikan'
            )}
            onToggleSave={handleToggleSaveBook}
            onCreateReservation={handleCreateReservation}
            onSelectBook={handleSelectBook}
            onSearchSubject={(subject, category) =>
              handleSearchCatalog(subject, category, 'Semua')
            }
            onNavigate={navigateTo}
          />
        )}

        {currentPage === 'services' && (
          <ServicesPage
            focusDisability={focusDisabilitySection}
            serviceRequests={serviceRequests}
            onCreateServiceRequest={handleCreateServiceRequest}
            onNavigate={navigateTo}
          />
        )}

        {currentPage === 'eresources' && (
          <EResourcesPage
            initialType={eresourceSeedType}
            onNavigate={navigateTo}
          />
        )}

        {currentPage === 'profile' && <ProfilePage onNavigate={navigateTo} />}

        {currentPage === 'news' && (
          <NewsPage
            registeredEventIds={registeredEventIds}
            onSelectNews={handleSelectNews}
            onNavigate={navigateTo}
          />
        )}

        {currentPage === 'news-detail' && (
          <NewsDetailPage
            item={selectedNews}
            isRegistered={registeredEventIds.includes(selectedNews.id)}
            onRegisterEvent={handleRegisterEvent}
            onNavigate={navigateTo}
          />
        )}

        {currentPage === 'contact' && (
          <ContactPage
            submissions={contactSubmissions}
            onSubmitContact={handleSubmitContact}
            onNavigate={navigateTo}
          />
        )}

        {currentPage === 'member' && (
          <MemberDashboardPage
            books={liveBooks}
            savedBookIds={savedBookIds}
            reservations={reservations}
            serviceRequests={serviceRequests}
            contactSubmissions={contactSubmissions}
            registeredEventIds={registeredEventIds}
            onSelectBook={handleSelectBook}
            onSelectNews={handleSelectNews}
            onToggleSaveBook={handleToggleSaveBook}
            onCancelReservation={handleCancelReservation}
            onNavigate={navigateTo}
          />
        )}

        {currentPage === 'admin' && (
          <AdminPage
            books={mergedCatalog}
            cloudBookIds={cloudBookIds}
            localManagedBookIds={localManagedBookIds}
            localReservations={localReservations}
            localServiceRequests={localServiceRequests}
            localContacts={localContactSubmissions}
            onSaveLocalBook={handleSaveLocalBook}
            onDeleteLocalBook={handleDeleteLocalBook}
            onUpdateLocalReservation={handleUpdateLocalReservation}
            onUpdateLocalService={handleUpdateLocalService}
            onUpdateLocalContact={handleUpdateLocalContact}
            onNavigate={navigateTo}
          />
        )}
      </main>

      <Footer
        onNavigate={navigateTo}
        onOpenAccessibility={() => setToolbarOpen(true)}
      />

      <AccessibilityToolbar />

      <AccountModal
        isOpen={accountModalOpen}
        onClose={() => setAccountModalOpen(false)}
        books={liveBooks}
        savedBookIds={savedBookIds}
        reservations={reservations}
        serviceRequests={serviceRequests}
        onSelectBook={handleSelectBook}
        onCancelReservation={handleCancelReservation}
        onNavigate={navigateTo}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <AccessibilityProvider>
          <LibraryShell />
        </AccessibilityProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}
