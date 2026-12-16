import { useEffect, useState } from 'react';
import { BOOKS_DATA, NEWS_DATA } from './data/libraryData';
import {
  Book,
  BookCategory,
  ContactSubmission,
  PageId,
  ReservationRecord,
  ServiceRequestRecord,
} from './types/library';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { HomePage } from './pages/HomePage';
import { CatalogPage } from './pages/CatalogPage';
import { BookDetailPage } from './pages/BookDetailPage';
import { ServicesPage } from './pages/ServicesPage';
import { EResourcesPage } from './pages/EResourcesPage';
import { ProfilePage } from './pages/ProfilePage';
import { NewsPage } from './pages/NewsPage';
import { NewsDetailPage } from './pages/NewsDetailPage';
import { ContactPage } from './pages/ContactPage';

const STORAGE_KEYS = {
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

export default function App() {
  const [currentPage, setCurrentPage] = useState<PageId>('home');
  const [selectedBookId, setSelectedBookId] = useState<string>(BOOKS_DATA[0].id);
  const [selectedNewsId, setSelectedNewsId] = useState<string>(NEWS_DATA[0].id);

  // Catalog handoff state when coming from Home search or BookDetail subject link
  const [catalogSeedQuery, setCatalogSeedQuery] = useState('');
  const [catalogSeedCategory, setCatalogSeedCategory] = useState<BookCategory | 'Semua'>(
    'Semua'
  );
  const [catalogSessionKey, setCatalogSessionKey] = useState(0);

  // Local interactive states persisted in localStorage
  const [savedBookIds, setSavedBookIds] = useState<string[]>(() =>
    readStorage<string[]>(STORAGE_KEYS.savedBooks, ['bk-001', 'bk-003'])
  );
  const [reservations, setReservations] = useState<ReservationRecord[]>(() =>
    readStorage<ReservationRecord[]>(STORAGE_KEYS.reservations, [])
  );
  const [serviceRequests, setServiceRequests] = useState<ServiceRequestRecord[]>(() =>
    readStorage<ServiceRequestRecord[]>(STORAGE_KEYS.serviceRequests, [])
  );
  const [contactSubmissions, setContactSubmissions] = useState<ContactSubmission[]>(() =>
    readStorage<ContactSubmission[]>(STORAGE_KEYS.contactSubmissions, [])
  );
  const [registeredEventIds, setRegisteredEventIds] = useState<string[]>(() =>
    readStorage<string[]>(STORAGE_KEYS.registeredEvents, [])
  );

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.savedBooks, JSON.stringify(savedBookIds));
    } catch {
      // Ignore storage quota errors
    }
  }, [savedBookIds]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.reservations, JSON.stringify(reservations));
    } catch {
      // Ignore storage quota errors
    }
  }, [reservations]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEYS.serviceRequests,
        JSON.stringify(serviceRequests)
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [serviceRequests]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEYS.contactSubmissions,
        JSON.stringify(contactSubmissions)
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [contactSubmissions]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEYS.registeredEvents,
        JSON.stringify(registeredEventIds)
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [registeredEventIds]);

  // Compute live book availability reflecting active user reservations
  const liveBooks: Book[] = BOOKS_DATA.map((book) => {
    if (book.collectionType === 'E-Book' || book.status === 'Baca di Tempat') {
      return book;
    }
    const reservedCount = reservations.filter((r) => r.bookId === book.id).length;
    const adjustedCopies = Math.max(0, book.availableCopies - reservedCount);
    return {
      ...book,
      availableCopies: adjustedCopies,
      status: adjustedCopies > 0 ? 'Tersedia' : 'Dipinjam',
    };
  });

  const navigateTo = (page: PageId) => {
    if (page === 'catalog' && currentPage !== 'catalog') {
      setCatalogSeedQuery('');
      setCatalogSeedCategory('Semua');
      setCatalogSessionKey((k) => k + 1);
    }
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSearchCatalog = (
    query: string,
    category: BookCategory | 'Semua' = 'Semua'
  ) => {
    setCatalogSeedQuery(query);
    setCatalogSeedCategory(category);
    setCatalogSessionKey((k) => k + 1);
    setCurrentPage('catalog');
    window.scrollTo({ top: 0, behavior: 'smooth' });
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
    setSavedBookIds((prev) =>
      prev.includes(bookId) ? prev.filter((id) => id !== bookId) : [...prev, bookId]
    );
  };

  const handleCreateReservation = (
    payload: Omit<ReservationRecord, 'id' | 'createdAt'>
  ) => {
    const code = `RSV-${Math.floor(100000 + Math.random() * 900000)}`;
    const record: ReservationRecord = {
      ...payload,
      id: code,
      createdAt: formatShortDate(),
    };
    setReservations((prev) => [record, ...prev]);
  };

  const handleCancelReservation = (reservationId: string) => {
    setReservations((prev) => prev.filter((r) => r.id !== reservationId));
  };

  const handleCreateServiceRequest = (
    payload: Omit<ServiceRequestRecord, 'id' | 'createdAt'>
  ): ServiceRequestRecord => {
    const code = `LYN-${Math.floor(10000 + Math.random() * 90000)}`;
    const record: ServiceRequestRecord = {
      ...payload,
      id: code,
      createdAt: formatShortDate(),
    };
    setServiceRequests((prev) => [record, ...prev]);
    return record;
  };

  const handleSubmitContact = (
    payload: Omit<ContactSubmission, 'id' | 'createdAt'>
  ): ContactSubmission => {
    const code = `MSG-${Math.floor(10000 + Math.random() * 90000)}`;
    const record: ContactSubmission = {
      ...payload,
      id: code,
      createdAt: formatShortDate(),
    };
    setContactSubmissions((prev) => [record, ...prev]);
    return record;
  };

  const handleRegisterEvent = (newsId: string) => {
    setRegisteredEventIds((prev) => (prev.includes(newsId) ? prev : [...prev, newsId]));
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

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900">
      <Header currentPage={currentPage} onNavigate={navigateTo} />

      <main id="main-content" className="flex-1">
        {currentPage === 'home' && (
          <HomePage
            books={liveBooks}
            onSearchCatalog={handleSearchCatalog}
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
              (r) => r.bookId === selectedBook.id
            )}
            onToggleSave={handleToggleSaveBook}
            onCreateReservation={handleCreateReservation}
            onSelectBook={handleSelectBook}
            onSearchSubject={handleSearchCatalog}
            onNavigate={navigateTo}
          />
        )}

        {currentPage === 'services' && (
          <ServicesPage
            serviceRequests={serviceRequests}
            onCreateServiceRequest={handleCreateServiceRequest}
            onNavigate={navigateTo}
          />
        )}

        {currentPage === 'eresources' && (
          <EResourcesPage onNavigate={navigateTo} />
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
      </main>

      <Footer onNavigate={navigateTo} />
    </div>
  );
}
