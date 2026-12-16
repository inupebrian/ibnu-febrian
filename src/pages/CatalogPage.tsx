import { useEffect, useMemo, useState } from 'react';
import {
  Bookmark,
  BookmarkCheck,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  LayoutGrid,
  List,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Trash2,
} from 'lucide-react';
import { CATEGORY_SUMMARIES } from '../data/libraryData';
import {
  Book,
  BookCategory,
  CollectionType,
  PageId,
  ReservationRecord,
} from '../types/library';
import { BookCover } from '../components/BookCover';
import { useAccessibility } from '../context/AccessibilityContext';

interface CatalogPageProps {
  books: Book[];
  initialQuery: string;
  initialCategory: BookCategory | 'Semua';
  initialCollectionType: CollectionType | 'Semua';
  savedBookIds: string[];
  reservations: ReservationRecord[];
  onToggleSaveBook: (bookId: string) => void;
  onCancelReservation: (reservationId: string) => void;
  onSelectBook: (bookId: string) => void;
  onNavigate: (page: PageId) => void;
}

type SearchField = 'all' | 'title' | 'author' | 'subject' | 'isbn';
type SortOption = 'newest' | 'popular' | 'title-asc' | 'title-desc' | 'author-asc';
type ViewTab = 'catalog' | 'saved' | 'reservations';
type DisplayMode = 'grid' | 'list';

const ITEMS_PER_PAGE = 8;

const COLLECTION_TYPES: (CollectionType | 'Semua')[] = [
  'Semua',
  'Buku Cetak',
  'E-Book',
  'Referensi',
  'Jurnal & Prosiding',
];

export function CatalogPage({
  books,
  initialQuery,
  initialCategory,
  initialCollectionType,
  savedBookIds,
  reservations,
  onToggleSaveBook,
  onCancelReservation,
  onSelectBook,
  onNavigate,
}: CatalogPageProps) {
  const { announce } = useAccessibility();

  const [query, setQuery] = useState(initialQuery);
  const [searchField, setSearchField] = useState<SearchField>('all');
  const [selectedCategory, setSelectedCategory] = useState<BookCategory | 'Semua'>(
    initialCategory
  );
  const [selectedType, setSelectedType] = useState<CollectionType | 'Semua'>(
    initialCollectionType
  );
  const [selectedYear, setSelectedYear] = useState<string>('Semua');
  const [selectedAuthor, setSelectedAuthor] = useState<string>('Semua');
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>('newest');
  const [activeTab, setActiveTab] = useState<ViewTab>('catalog');
  const [displayMode, setDisplayMode] = useState<DisplayMode>('grid');
  const [currentPage, setCurrentPage] = useState(1);
  const [isUpdating, setIsUpdating] = useState(false);

  const availableYears = useMemo(
    () =>
      Array.from(new Set(books.map((b) => b.year))).sort((a, b) => b - a),
    [books]
  );

  const availableAuthors = useMemo(
    () =>
      Array.from(new Set(books.map((b) => b.author))).sort((a, b) =>
        a.localeCompare(b, 'id')
      ),
    [books]
  );

  const filteredBooks = useMemo(() => {
    const q = query.trim().toLowerCase();

    const baseList =
      activeTab === 'saved'
        ? books.filter((b) => savedBookIds.includes(b.id))
        : books;

    const matched = baseList.filter((book) => {
      if (selectedCategory !== 'Semua' && book.category !== selectedCategory) {
        return false;
      }
      if (selectedType !== 'Semua' && book.collectionType !== selectedType) {
        return false;
      }
      if (selectedYear !== 'Semua' && String(book.year) !== selectedYear) {
        return false;
      }
      if (selectedAuthor !== 'Semua' && book.author !== selectedAuthor) {
        return false;
      }
      if (onlyAvailable && book.status !== 'Tersedia') {
        return false;
      }
      if (!q) return true;

      if (searchField === 'title') {
        return (
          book.title.toLowerCase().includes(q) ||
          (book.subtitle?.toLowerCase().includes(q) ?? false)
        );
      }
      if (searchField === 'author') {
        return book.author.toLowerCase().includes(q);
      }
      if (searchField === 'isbn') {
        return (
          book.isbn.toLowerCase().includes(q) ||
          book.callNumber.toLowerCase().includes(q)
        );
      }
      if (searchField === 'subject') {
        return (
          book.subjects.some((s) => s.toLowerCase().includes(q)) ||
          book.category.toLowerCase().includes(q)
        );
      }

      return (
        book.title.toLowerCase().includes(q) ||
        (book.subtitle?.toLowerCase().includes(q) ?? false) ||
        book.author.toLowerCase().includes(q) ||
        book.publisher.toLowerCase().includes(q) ||
        book.isbn.toLowerCase().includes(q) ||
        book.callNumber.toLowerCase().includes(q) ||
        book.category.toLowerCase().includes(q) ||
        book.subjects.some((s) => s.toLowerCase().includes(q))
      );
    });

    return matched.slice().sort((a, b) => {
      switch (sortBy) {
        case 'popular':
          return b.borrowCount - a.borrowCount;
        case 'title-asc':
          return a.title.localeCompare(b.title, 'id');
        case 'title-desc':
          return b.title.localeCompare(a.title, 'id');
        case 'author-asc':
          return a.author.localeCompare(b.author, 'id');
        case 'newest':
        default:
          return b.year - a.year || b.borrowCount - a.borrowCount;
      }
    });
  }, [
    books,
    savedBookIds,
    activeTab,
    query,
    searchField,
    selectedCategory,
    selectedType,
    selectedYear,
    selectedAuthor,
    onlyAvailable,
    sortBy,
  ]);

  const totalPages = Math.max(1, Math.ceil(filteredBooks.length / ITEMS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);

  const paginatedBooks = useMemo(() => {
    const start = (safePage - 1) * ITEMS_PER_PAGE;
    return filteredBooks.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredBooks, safePage]);

  // Reset to page 1 when filters change + subtle accessible update state
  useEffect(() => {
    setCurrentPage(1);
    setIsUpdating(true);
    const timer = window.setTimeout(() => setIsUpdating(false), 120);
    return () => window.clearTimeout(timer);
  }, [
    query,
    searchField,
    selectedCategory,
    selectedType,
    selectedYear,
    selectedAuthor,
    onlyAvailable,
    sortBy,
    activeTab,
  ]);

  const hasActiveFilters =
    query.trim().length > 0 ||
    selectedCategory !== 'Semua' ||
    selectedType !== 'Semua' ||
    selectedYear !== 'Semua' ||
    selectedAuthor !== 'Semua' ||
    onlyAvailable;

  const resetAllFilters = () => {
    setQuery('');
    setSearchField('all');
    setSelectedCategory('Semua');
    setSelectedType('Semua');
    setSelectedYear('Semua');
    setSelectedAuthor('Semua');
    setOnlyAvailable(false);
    setSortBy('newest');
    setCurrentPage(1);
    announce('Semua filter katalog telah diatur ulang');
  };

  const handlePageChange = (nextPage: number) => {
    setCurrentPage(nextPage);
    announce(`Menampilkan halaman ${nextPage} dari ${totalPages}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="text-xs text-[#64748B] dark:text-slate-400 mb-5 flex items-center gap-2"
      >
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="hover:text-[#142B4A] dark:hover:text-white cursor-pointer"
        >
          Beranda
        </button>
        <span aria-hidden="true">/</span>
        <span className="text-[#142B4A] dark:text-white font-semibold">
          Katalog Koleksi Digital
        </span>
      </nav>

      {/* Header + Workspace Tabs */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[#E2E8F0] dark:border-[#243A59]">
        <div className="max-w-2xl space-y-2">
          <p className="text-xs font-semibold text-[#245B91] dark:text-sky-300">
            Online Public Access Catalog (OPAC)
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold text-[#142B4A] dark:text-white">
            Katalog Koleksi Perpustakaan
          </h1>
          <p className="text-sm sm:text-base text-[#64748B] dark:text-slate-300 leading-relaxed">
            Telusuri koleksi buku cetak, e-book, referensi, dan prosiding ilmiah dengan filter
            kategori, tahun terbit, penulis, jenis koleksi, serta tampilan grid atau daftar.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Bagian katalog pemustaka"
          className="inline-flex flex-wrap items-center gap-1 p-1 bg-white dark:bg-[#112036] border border-[#E2E8F0] dark:border-[#243A59] rounded-lg self-start lg:self-end"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'catalog'}
            onClick={() => setActiveTab('catalog')}
            className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'catalog'
                ? 'bg-[#142B4A] text-white dark:bg-[#245B91]'
                : 'text-[#64748B] dark:text-slate-300 hover:text-[#142B4A] dark:hover:text-white'
            }`}
          >
            Semua Koleksi ({books.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'saved'}
            onClick={() => setActiveTab('saved')}
            className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'saved'
                ? 'bg-[#142B4A] text-white dark:bg-[#245B91]'
                : 'text-[#64748B] dark:text-slate-300 hover:text-[#142B4A] dark:hover:text-white'
            }`}
          >
            Daftar Baca ({savedBookIds.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'reservations'}
            onClick={() => setActiveTab('reservations')}
            className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'reservations'
                ? 'bg-[#142B4A] text-white dark:bg-[#245B91]'
                : 'text-[#64748B] dark:text-slate-300 hover:text-[#142B4A] dark:hover:text-white'
            }`}
          >
            Reservasi ({reservations.length})
          </button>
        </div>
      </div>

      {activeTab === 'reservations' ? (
        <section className="py-10">
          <div className="max-w-3xl space-y-6">
            <div>
              <h2 className="text-2xl font-bold text-[#142B4A] dark:text-white">
                Daftar Reservasi Peminjaman Anda
              </h2>
              <p className="text-sm text-[#64748B] dark:text-slate-300 mt-1">
                Tunjukkan kode reservasi di Meja Sirkulasi Lantai 1 pada tanggal pengambilan yang
                telah ditentukan.
              </p>
            </div>

            {reservations.length === 0 ? (
              <div className="border border-[#E2E8F0] dark:border-[#243A59] rounded-lg p-8 bg-white dark:bg-[#112036] space-y-3">
                <p className="text-lg font-bold text-[#142B4A] dark:text-white">
                  Belum ada reservasi buku aktif.
                </p>
                <p className="text-sm text-[#64748B] dark:text-slate-300">
                  Buka halaman detail koleksi pada katalog untuk mengajukan reservasi pengambilan
                  buku cetak atau meja referensi.
                </p>
                <button
                  type="button"
                  data-hc-primary="true"
                  onClick={() => setActiveTab('catalog')}
                  className="mt-2 px-4 py-2.5 bg-[#142B4A] hover:bg-[#245B91] text-white text-sm font-semibold rounded-md transition-colors cursor-pointer"
                >
                  Kembali ke Katalog
                </button>
              </div>
            ) : (
              <div className="divide-y divide-[#E2E8F0] dark:divide-[#243A59] border border-[#E2E8F0] dark:border-[#243A59] rounded-lg bg-white dark:bg-[#112036] px-6">
                {reservations.map((res) => (
                  <div
                    key={res.id}
                    className="py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <p className="text-xs font-mono text-[#245B91] dark:text-sky-300">
                        Kode: {res.id} · No. Panggil: {res.callNumber}
                      </p>
                      <button
                        type="button"
                        onClick={() => onSelectBook(res.bookId)}
                        className="text-base font-bold text-[#142B4A] dark:text-white hover:text-[#245B91] dark:hover:text-sky-300 text-left cursor-pointer"
                      >
                        {res.bookTitle}
                      </button>
                      <p className="text-xs text-[#64748B] dark:text-slate-400">
                        Pemesan: {res.memberName} ({res.memberEmail}) · Pengambilan: {res.pickupDate}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        onCancelReservation(res.id);
                        announce(`Reservasi ${res.bookTitle} telah dibatalkan`);
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-red-700 dark:text-red-300 border border-red-200 dark:border-red-900/60 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-md transition-colors self-start sm:self-center cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      Batalkan
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      ) : (
        <>
          {/* Comprehensive Filter & Search Panel */}
          <section
            aria-label="Pencarian dan filter katalog"
            className="mt-6 p-5 sm:p-6 bg-white dark:bg-[#112036] border border-[#E2E8F0] dark:border-[#243A59] rounded-lg space-y-5"
          >
            {/* Row 1: Search Input + Field Scope + Sorting */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
              <div className="md:col-span-6 relative">
                <Search
                  className="w-4 h-4 text-[#64748B] dark:text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <label htmlFor="catalog-search-input" className="sr-only">
                  Kata kunci pencarian koleksi
                </label>
                <input
                  id="catalog-search-input"
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Cari judul, penulis, ISBN, penerbit, atau subjek..."
                  className="w-full h-11 pl-10 pr-4 bg-[#F7F9FC] dark:bg-[#0B1524] border border-[#CBD5E1] dark:border-[#243A59] rounded-md text-sm text-[#172B45] dark:text-white placeholder:text-[#64748B] dark:placeholder:text-slate-400 focus:bg-white dark:focus:bg-[#0B1524] focus:border-[#245B91] focus:outline-none"
                />
              </div>

              <div className="md:col-span-3">
                <label htmlFor="search-field-select" className="sr-only">
                  Bidang pencarian
                </label>
                <select
                  id="search-field-select"
                  value={searchField}
                  onChange={(e) => setSearchField(e.target.value as SearchField)}
                  className="w-full h-11 px-3 bg-white dark:bg-[#0B1524] border border-[#CBD5E1] dark:border-[#243A59] rounded-md text-sm text-[#172B45] dark:text-white focus:border-[#245B91] focus:outline-none"
                >
                  <option value="all">Bidang: Semua Metadata</option>
                  <option value="title">Bidang: Judul Buku</option>
                  <option value="author">Bidang: Penulis</option>
                  <option value="isbn">Bidang: ISBN / No. Panggil</option>
                  <option value="subject">Bidang: Subjek &amp; Topik</option>
                </select>
              </div>

              <div className="md:col-span-3">
                <label htmlFor="sort-select" className="sr-only">
                  Urutkan hasil katalog
                </label>
                <select
                  id="sort-select"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  className="w-full h-11 px-3 bg-white dark:bg-[#0B1524] border border-[#CBD5E1] dark:border-[#243A59] rounded-md text-sm text-[#172B45] dark:text-white focus:border-[#245B91] focus:outline-none"
                >
                  <option value="newest">Urutkan: Terbaru</option>
                  <option value="popular">Urutkan: Terpopuler</option>
                  <option value="title-asc">Urutkan: Alfabetis (A – Z)</option>
                  <option value="title-desc">Urutkan: Alfabetis (Z – A)</option>
                  <option value="author-asc">Urutkan: Penulis (A – Z)</option>
                </select>
              </div>
            </div>

            {/* Row 2: Structured 4 Filters (Category, Year, Author, Collection Type) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-1">
              <div>
                <label
                  htmlFor="category-filter"
                  className="block text-xs font-semibold text-[#64748B] dark:text-slate-400 mb-1"
                >
                  Kategori Subjek
                </label>
                <select
                  id="category-filter"
                  value={selectedCategory}
                  onChange={(e) =>
                    setSelectedCategory(e.target.value as BookCategory | 'Semua')
                  }
                  className="w-full h-10 px-3 bg-[#F7F9FC] dark:bg-[#0B1524] border border-[#E2E8F0] dark:border-[#243A59] rounded-md text-xs font-medium text-[#172B45] dark:text-white focus:border-[#245B91] focus:outline-none"
                >
                  <option value="Semua">Semua Kategori</option>
                  {CATEGORY_SUMMARIES.map((cat) => (
                    <option key={cat.name} value={cat.name}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="year-filter"
                  className="block text-xs font-semibold text-[#64748B] dark:text-slate-400 mb-1"
                >
                  Tahun Terbit
                </label>
                <select
                  id="year-filter"
                  value={selectedYear}
                  onChange={(e) => setSelectedYear(e.target.value)}
                  className="w-full h-10 px-3 bg-[#F7F9FC] dark:bg-[#0B1524] border border-[#E2E8F0] dark:border-[#243A59] rounded-md text-xs font-medium text-[#172B45] dark:text-white focus:border-[#245B91] focus:outline-none"
                >
                  <option value="Semua">Semua Tahun</option>
                  {availableYears.map((yr) => (
                    <option key={yr} value={String(yr)}>
                      Tahun {yr}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="author-filter"
                  className="block text-xs font-semibold text-[#64748B] dark:text-slate-400 mb-1"
                >
                  Penulis
                </label>
                <select
                  id="author-filter"
                  value={selectedAuthor}
                  onChange={(e) => setSelectedAuthor(e.target.value)}
                  className="w-full h-10 px-3 bg-[#F7F9FC] dark:bg-[#0B1524] border border-[#E2E8F0] dark:border-[#243A59] rounded-md text-xs font-medium text-[#172B45] dark:text-white focus:border-[#245B91] focus:outline-none"
                >
                  <option value="Semua">Semua Penulis</option>
                  {availableAuthors.map((author) => (
                    <option key={author} value={author}>
                      {author}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="collection-type-filter"
                  className="block text-xs font-semibold text-[#64748B] dark:text-slate-400 mb-1"
                >
                  Jenis Koleksi
                </label>
                <select
                  id="collection-type-filter"
                  value={selectedType}
                  onChange={(e) =>
                    setSelectedType(e.target.value as CollectionType | 'Semua')
                  }
                  className="w-full h-10 px-3 bg-[#F7F9FC] dark:bg-[#0B1524] border border-[#E2E8F0] dark:border-[#243A59] rounded-md text-xs font-medium text-[#172B45] dark:text-white focus:border-[#245B91] focus:outline-none"
                >
                  {COLLECTION_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {type === 'Semua' ? 'Semua Jenis Koleksi' : type}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Row 3: Availability + Reset + View Switcher (Grid / List) + Live Count */}
            <div className="pt-4 border-t border-[#E2E8F0] dark:border-[#243A59] flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-4">
                <label className="inline-flex items-center gap-2 text-xs font-medium text-[#172B45] dark:text-slate-200 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={onlyAvailable}
                    onChange={(e) => setOnlyAvailable(e.target.checked)}
                    className="w-4 h-4 accent-[#142B4A] rounded cursor-pointer"
                  />
                  <span>Hanya koleksi tersedia</span>
                </label>

                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={resetAllFilters}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#245B91] dark:text-sky-300 hover:underline cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    Atur ulang semua filter
                  </button>
                )}
              </div>

              <div className="flex items-center gap-4">
                <p
                  role="status"
                  aria-live="polite"
                  className="text-xs text-[#64748B] dark:text-slate-400 tabular-nums"
                >
                  Menampilkan{' '}
                  <strong className="text-[#142B4A] dark:text-white">
                    {filteredBooks.length}
                  </strong>{' '}
                  hasil
                  {totalPages > 1 ? ` · Hal. ${safePage}/${totalPages}` : ''}
                </p>

                <div
                  role="group"
                  aria-label="Mode tampilan daftar koleksi"
                  className="inline-flex items-center p-1 bg-[#F7F9FC] dark:bg-[#0B1524] border border-[#E2E8F0] dark:border-[#243A59] rounded-md"
                >
                  <button
                    type="button"
                    aria-pressed={displayMode === 'grid'}
                    aria-label="Tampilan kisi (grid)"
                    onClick={() => setDisplayMode('grid')}
                    className={`p-1.5 rounded transition-colors cursor-pointer ${
                      displayMode === 'grid'
                        ? 'bg-[#142B4A] text-white dark:bg-[#245B91]'
                        : 'text-[#64748B] dark:text-slate-400 hover:text-[#142B4A] dark:hover:text-white'
                    }`}
                  >
                    <LayoutGrid className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    aria-pressed={displayMode === 'list'}
                    aria-label="Tampilan daftar (list)"
                    onClick={() => setDisplayMode('list')}
                    className={`p-1.5 rounded transition-colors cursor-pointer ${
                      displayMode === 'list'
                        ? 'bg-[#142B4A] text-white dark:bg-[#245B91]'
                        : 'text-[#64748B] dark:text-slate-400 hover:text-[#142B4A] dark:hover:text-white'
                    }`}
                  >
                    <List className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* Subtle Loading State / Empty State / Results */}
          {isUpdating ? (
            <section
              aria-busy="true"
              aria-label="Memuat daftar koleksi"
              className="py-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
            >
              {Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className="bg-white dark:bg-[#112036] border border-[#E2E8F0] dark:border-[#243A59] rounded-lg overflow-hidden animate-pulse"
                >
                  <div className="aspect-[3/4] bg-slate-200 dark:bg-[#182B47]" />
                  <div className="p-5 space-y-2.5">
                    <div className="h-3 w-1/2 bg-slate-200 dark:bg-[#182B47] rounded" />
                    <div className="h-4 w-5/6 bg-slate-200 dark:bg-[#182B47] rounded" />
                    <div className="h-3 w-2/3 bg-slate-200 dark:bg-[#182B47] rounded" />
                  </div>
                </div>
              ))}
            </section>
          ) : filteredBooks.length === 0 ? (
            <section
              role="status"
              aria-live="polite"
              className="my-10 border border-[#E2E8F0] dark:border-[#243A59] rounded-lg bg-white dark:bg-[#112036] px-6 py-14 text-center max-w-2xl mx-auto"
            >
              <SlidersHorizontal
                className="w-8 h-8 text-[#64748B] dark:text-slate-400 mx-auto mb-4"
                aria-hidden="true"
              />
              <h2 className="text-2xl font-bold text-[#142B4A] dark:text-white">
                {activeTab === 'saved' && savedBookIds.length === 0
                  ? 'Daftar baca Anda masih kosong'
                  : 'Koleksi tidak ditemukan'}
              </h2>
              <p className="mt-2.5 text-sm text-[#64748B] dark:text-slate-300 leading-relaxed max-w-md mx-auto">
                {activeTab === 'saved' && savedBookIds.length === 0
                  ? 'Klik ikon simpan pada buku mana pun di katalog untuk menyusun daftar baca pribadi Anda.'
                  : `Tidak ada koleksi yang cocok dengan kriteria pencarian${
                      query.trim() ? ` "${query.trim()}"` : ''
                    }. Periksa kembali ejaan atau atur ulang sebagian filter yang aktif.`}
              </p>
              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                {activeTab === 'saved' && savedBookIds.length === 0 ? (
                  <button
                    type="button"
                    data-hc-primary="true"
                    onClick={() => setActiveTab('catalog')}
                    className="px-5 py-2.5 bg-[#142B4A] hover:bg-[#245B91] text-white text-sm font-semibold rounded-md transition-colors cursor-pointer"
                  >
                    Jelajahi Katalog Koleksi
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      data-hc-primary="true"
                      onClick={resetAllFilters}
                      className="px-5 py-2.5 bg-[#142B4A] hover:bg-[#245B91] text-white text-sm font-semibold rounded-md transition-colors cursor-pointer"
                    >
                      Tampilkan Semua Koleksi
                    </button>
                    <button
                      type="button"
                      onClick={() => onNavigate('contact')}
                      className="px-5 py-2.5 border border-[#CBD5E1] dark:border-[#243A59] hover:border-[#142B4A] dark:hover:border-white text-[#142B4A] dark:text-white text-sm font-semibold rounded-md transition-colors cursor-pointer"
                    >
                      Usulkan Pengadaan Buku
                    </button>
                  </>
                )}
              </div>
            </section>
          ) : displayMode === 'grid' ? (
            <section
              aria-label="Hasil pencarian katalog tampilan kisi"
              className="py-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
            >
              {paginatedBooks.map((book) => {
                const isSaved = savedBookIds.includes(book.id);
                return (
                  <article
                    key={book.id}
                    className="flex flex-col justify-between group border border-[#E2E8F0] dark:border-[#243A59] rounded-lg overflow-hidden bg-white dark:bg-[#112036] transition-colors hover:border-[#245B91] dark:hover:border-sky-400"
                  >
                    <div>
                      <button
                        type="button"
                        onClick={() => onSelectBook(book.id)}
                        className="block w-full text-left cursor-pointer"
                      >
                        <BookCover book={book} size="md" />
                      </button>

                      <div className="p-5 space-y-2">
                        <p className="text-xs text-[#64748B] dark:text-slate-400 truncate">
                          {book.category} ·{' '}
                          <span className="font-mono tabular-nums">{book.year}</span>
                        </p>

                        <h2 className="text-base font-bold text-[#142B4A] dark:text-white leading-snug">
                          <button
                            type="button"
                            onClick={() => onSelectBook(book.id)}
                            className="text-left hover:text-[#245B91] dark:hover:text-sky-300 transition-colors cursor-pointer"
                          >
                            {book.title}
                          </button>
                        </h2>

                        <p className="text-sm text-[#172B45] dark:text-slate-200 truncate">
                          {book.author}
                        </p>
                        <p className="text-xs text-[#64748B] dark:text-slate-400 truncate">
                          {book.publisher} · {book.collectionType}
                        </p>
                      </div>
                    </div>

                    <div className="px-5 py-3.5 border-t border-[#E2E8F0] dark:border-[#243A59] flex items-center justify-between gap-2 bg-[#F7F9FC] dark:bg-[#0B1524]/60">
                      <div className="text-xs font-semibold flex items-center gap-1.5 min-w-0">
                        {book.status === 'Tersedia' ? (
                          <span className="inline-flex items-center gap-1 text-[#142B4A] dark:text-emerald-300 truncate">
                            <CheckCircle2
                              className="w-3.5 h-3.5 text-[#245B91] dark:text-emerald-300 shrink-0"
                              aria-hidden="true"
                            />
                            <span className="truncate">
                              {book.collectionType === 'E-Book'
                                ? 'Tersedia Digital'
                                : `Tersedia (${book.availableCopies}/${book.totalCopies})`}
                            </span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[#64748B] dark:text-slate-400 truncate">
                            <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            <span className="truncate">{book.status}</span>
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            onToggleSaveBook(book.id);
                            announce(
                              isSaved
                                ? `${book.title} dihapus dari daftar baca`
                                : `${book.title} disimpan ke daftar baca`
                            );
                          }}
                          aria-label={
                            isSaved
                              ? `Hapus ${book.title} dari daftar baca`
                              : `Simpan ${book.title} ke daftar baca`
                          }
                          aria-pressed={isSaved}
                          className={`w-9 h-9 inline-flex items-center justify-center rounded-md transition-colors cursor-pointer ${
                            isSaved
                              ? 'text-[#245B91] dark:text-sky-300 bg-[#E8F1FA] dark:bg-[#182B47]'
                              : 'text-[#64748B] dark:text-slate-400 hover:text-[#142B4A] dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-[#182B47]'
                          }`}
                        >
                          {isSaved ? (
                            <BookmarkCheck className="w-4 h-4" />
                          ) : (
                            <Bookmark className="w-4 h-4" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => onSelectBook(book.id)}
                          className="px-2.5 py-1.5 text-xs font-semibold text-[#245B91] dark:text-sky-300 hover:underline whitespace-nowrap cursor-pointer"
                        >
                          Detail
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </section>
          ) : (
            /* List View */
            <section
              aria-label="Hasil pencarian katalog tampilan daftar"
              className="py-8 space-y-4"
            >
              {paginatedBooks.map((book) => {
                const isSaved = savedBookIds.includes(book.id);
                return (
                  <article
                    key={book.id}
                    className="bg-white dark:bg-[#112036] border border-[#E2E8F0] dark:border-[#243A59] hover:border-[#245B91] dark:hover:border-sky-400 rounded-lg p-5 grid grid-cols-1 sm:grid-cols-12 gap-5 items-center transition-colors"
                  >
                    <div className="sm:col-span-2 max-w-[120px] sm:max-w-none">
                      <button
                        type="button"
                        onClick={() => onSelectBook(book.id)}
                        className="block w-full rounded overflow-hidden border border-[#E2E8F0] dark:border-[#243A59] cursor-pointer"
                      >
                        <BookCover book={book} size="sm" />
                      </button>
                    </div>

                    <div className="sm:col-span-7 space-y-1.5">
                      <p className="text-xs text-[#64748B] dark:text-slate-400">
                        <span className="font-mono text-[#245B91] dark:text-sky-300">
                          {book.callNumber}
                        </span>{' '}
                        · {book.category} · {book.collectionType}
                      </p>
                      <h2 className="text-lg font-bold text-[#142B4A] dark:text-white leading-snug">
                        <button
                          type="button"
                          onClick={() => onSelectBook(book.id)}
                          className="text-left hover:text-[#245B91] dark:hover:text-sky-300 cursor-pointer"
                        >
                          {book.title}
                        </button>
                      </h2>
                      <p className="text-sm text-[#172B45] dark:text-slate-200">
                        {book.author} · {book.publisher},{' '}
                        <span className="font-mono tabular-nums">{book.year}</span>
                      </p>
                      <p className="text-xs text-[#64748B] dark:text-slate-400 line-clamp-2 leading-relaxed pt-1">
                        {book.synopsis}
                      </p>
                    </div>

                    <div className="sm:col-span-3 flex flex-col sm:items-end justify-between gap-3 pt-3 sm:pt-0 border-t sm:border-t-0 border-[#E2E8F0] dark:border-[#243A59]">
                      <div className="text-xs font-semibold">
                        {book.status === 'Tersedia' ? (
                          <span className="inline-flex items-center gap-1.5 text-[#142B4A] dark:text-emerald-300">
                            <CheckCircle2
                              className="w-4 h-4 text-[#245B91] dark:text-emerald-300"
                              aria-hidden="true"
                            />
                            {book.collectionType === 'E-Book'
                              ? 'Tersedia Digital'
                              : `Tersedia (${book.availableCopies}/${book.totalCopies})`}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 text-[#64748B] dark:text-slate-400">
                            <Clock className="w-4 h-4" aria-hidden="true" />
                            {book.status}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            onToggleSaveBook(book.id);
                            announce(
                              isSaved
                                ? `${book.title} dihapus dari daftar baca`
                                : `${book.title} disimpan ke daftar baca`
                            );
                          }}
                          aria-pressed={isSaved}
                          className="h-10 px-3 inline-flex items-center gap-1.5 border border-[#CBD5E1] dark:border-[#243A59] rounded-md text-xs font-medium text-[#172B45] dark:text-slate-200 hover:bg-[#F7F9FC] dark:hover:bg-[#182B47] cursor-pointer"
                        >
                          {isSaved ? (
                            <BookmarkCheck className="w-4 h-4 text-[#245B91] dark:text-sky-300" />
                          ) : (
                            <Bookmark className="w-4 h-4" />
                          )}
                          <span>{isSaved ? 'Tersimpan' : 'Simpan'}</span>
                        </button>

                        <button
                          type="button"
                          data-hc-primary="true"
                          onClick={() => onSelectBook(book.id)}
                          className="h-10 px-4 bg-[#142B4A] hover:bg-[#245B91] dark:bg-[#245B91] dark:hover:bg-[#3370AB] text-white text-xs font-semibold rounded-md transition-colors cursor-pointer"
                        >
                          Detail
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </section>
          )}

          {/* Pagination */}
          {!isUpdating && filteredBooks.length > ITEMS_PER_PAGE && (
            <nav
              aria-label="Navigasi halaman katalog"
              className="pt-6 border-t border-[#E2E8F0] dark:border-[#243A59] flex flex-wrap items-center justify-between gap-4"
            >
              <p className="text-xs text-[#64748B] dark:text-slate-400 tabular-nums">
                Halaman {safePage} dari {totalPages} · Menampilkan{' '}
                {(safePage - 1) * ITEMS_PER_PAGE + 1}–
                {Math.min(safePage * ITEMS_PER_PAGE, filteredBooks.length)} dari{' '}
                {filteredBooks.length} koleksi
              </p>

              <div className="inline-flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => handlePageChange(safePage - 1)}
                  className="h-10 px-3 inline-flex items-center gap-1 text-xs font-semibold border border-[#CBD5E1] dark:border-[#243A59] rounded-md text-[#142B4A] dark:text-white hover:bg-white dark:hover:bg-[#182B47] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                  Sebelumnya
                </button>

                {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
                  <button
                    key={pageNum}
                    type="button"
                    aria-current={pageNum === safePage ? 'page' : undefined}
                    onClick={() => handlePageChange(pageNum)}
                    className={`w-10 h-10 text-xs font-mono font-semibold rounded-md transition-colors cursor-pointer ${
                      pageNum === safePage
                        ? 'bg-[#142B4A] text-white dark:bg-[#245B91]'
                        : 'border border-[#CBD5E1] dark:border-[#243A59] text-[#172B45] dark:text-slate-200 hover:bg-white dark:hover:bg-[#182B47]'
                    }`}
                  >
                    {pageNum}
                  </button>
                ))}

                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() => handlePageChange(safePage + 1)}
                  className="h-10 px-3 inline-flex items-center gap-1 text-xs font-semibold border border-[#CBD5E1] dark:border-[#243A59] rounded-md text-[#142B4A] dark:text-white hover:bg-white dark:hover:bg-[#182B47] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                >
                  Berikutnya
                  <ChevronRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </nav>
          )}
        </>
      )}
    </div>
  );
}
