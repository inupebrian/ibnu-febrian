import { useMemo, useState } from 'react';
import {
  Bookmark,
  BookmarkCheck,
  CheckCircle2,
  Clock,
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

interface CatalogPageProps {
  books: Book[];
  initialQuery: string;
  initialCategory: BookCategory | 'Semua';
  savedBookIds: string[];
  reservations: ReservationRecord[];
  onToggleSaveBook: (bookId: string) => void;
  onCancelReservation: (reservationId: string) => void;
  onSelectBook: (bookId: string) => void;
  onNavigate: (page: PageId) => void;
}

type SearchField = 'all' | 'title' | 'author' | 'subject';
type SortOption = 'popular' | 'newest' | 'oldest' | 'title-asc' | 'author-asc';
type ViewTab = 'catalog' | 'saved' | 'reservations';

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
  savedBookIds,
  reservations,
  onToggleSaveBook,
  onCancelReservation,
  onSelectBook,
  onNavigate,
}: CatalogPageProps) {
  const [query, setQuery] = useState(initialQuery);
  const [searchField, setSearchField] = useState<SearchField>('all');
  const [selectedCategory, setSelectedCategory] = useState<BookCategory | 'Semua'>(
    initialCategory
  );
  const [selectedType, setSelectedType] = useState<CollectionType | 'Semua'>('Semua');
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>('popular');
  const [activeTab, setActiveTab] = useState<ViewTab>('catalog');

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
        case 'newest':
          return b.year - a.year;
        case 'oldest':
          return a.year - b.year;
        case 'title-asc':
          return a.title.localeCompare(b.title, 'id');
        case 'author-asc':
          return a.author.localeCompare(b.author, 'id');
        case 'popular':
        default:
          return b.borrowCount - a.borrowCount;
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
    onlyAvailable,
    sortBy,
  ]);

  const hasActiveFilters =
    query.trim().length > 0 ||
    selectedCategory !== 'Semua' ||
    selectedType !== 'Semua' ||
    onlyAvailable;

  const resetAllFilters = () => {
    setQuery('');
    setSearchField('all');
    setSelectedCategory('Semua');
    setSelectedType('Semua');
    setOnlyAvailable(false);
    setSortBy('popular');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
      {/* Breadcrumb & Header */}
      <nav aria-label="Breadcrumb" className="text-xs text-slate-500 mb-6 flex items-center gap-2">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="hover:text-forest-900 cursor-pointer"
        >
          Beranda
        </button>
        <span aria-hidden="true">/</span>
        <span className="text-slate-900 font-medium">Katalog Koleksi</span>
      </nav>

      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-slate-200">
        <div className="max-w-2xl space-y-2">
          <p className="text-xs font-medium text-forest-900">
            Online Public Access Catalog (OPAC)
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-medium text-slate-950">
            Katalog Koleksi Perpustakaan
          </h1>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            Telusuri buku cetak, e-book, referensi, serta prosiding ilmiah berdasarkan judul,
            pengarang, subjek, atau nomor panggil Dewey Decimal.
          </p>
        </div>

        {/* Workspace View Switcher (Catalog / Saved / Reservations) */}
        <div
          role="tablist"
          aria-label="Tampilan katalog"
          className="inline-flex items-center p-1 bg-slate-100 rounded-lg self-start lg:self-end"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'catalog'}
            onClick={() => setActiveTab('catalog')}
            className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'catalog'
                ? 'bg-white text-slate-950 shadow-xs'
                : 'text-slate-600 hover:text-slate-950'
            }`}
          >
            Semua Koleksi ({books.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'saved'}
            onClick={() => setActiveTab('saved')}
            className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'saved'
                ? 'bg-white text-slate-950 shadow-xs'
                : 'text-slate-600 hover:text-slate-950'
            }`}
          >
            Daftar Baca ({savedBookIds.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'reservations'}
            onClick={() => setActiveTab('reservations')}
            className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'reservations'
                ? 'bg-white text-slate-950 shadow-xs'
                : 'text-slate-600 hover:text-slate-950'
            }`}
          >
            Reservasi ({reservations.length})
          </button>
        </div>
      </div>

      {activeTab === 'reservations' ? (
        <section className="py-10">
          <div className="max-w-3xl">
            <h2 className="font-serif text-2xl font-medium text-slate-950 mb-2">
              Daftar Reservasi Peminjaman Anda
            </h2>
            <p className="text-sm text-slate-600 mb-8">
              Tunjukkan kode reservasi di Meja Sirkulasi Lantai 1 pada tanggal pengambilan yang
              Anda pilih.
            </p>

            {reservations.length === 0 ? (
              <div className="border border-slate-200 rounded-lg p-8 bg-slate-50 space-y-3">
                <p className="font-serif text-lg text-slate-900">
                  Belum ada reservasi buku aktif.
                </p>
                <p className="text-sm text-slate-600">
                  Buka halaman detail buku dari katalog untuk mengajukan reservasi pengambilan
                  buku cetak.
                </p>
                <button
                  type="button"
                  onClick={() => setActiveTab('catalog')}
                  className="mt-2 px-4 py-2 bg-forest-900 hover:bg-forest-800 text-white text-sm font-medium rounded-md transition-colors cursor-pointer"
                >
                  Kembali ke Katalog
                </button>
              </div>
            ) : (
              <div className="divide-y divide-slate-200 border-t border-b border-slate-200">
                {reservations.map((res) => (
                  <div
                    key={res.id}
                    className="py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-xs font-mono text-forest-900">
                        <span>Kode: {res.id}</span>
                        <span aria-hidden="true">·</span>
                        <span>No. Panggil: {res.callNumber}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => onSelectBook(res.bookId)}
                        className="font-serif text-lg font-medium text-slate-950 hover:text-forest-900 text-left cursor-pointer"
                      >
                        {res.bookTitle}
                      </button>
                      <p className="text-xs text-slate-600">
                        Pemesan: {res.memberName} ({res.memberEmail}) · Pengambilan: {res.pickupDate}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onCancelReservation(res.id)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 hover:text-red-700 border border-slate-300 hover:border-red-300 rounded-md transition-colors self-start sm:self-center cursor-pointer"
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
          {/* Search & Filter Toolbar */}
          <section
            aria-label="Pencarian dan penyaringan katalog"
            className="py-6 border-b border-slate-200 space-y-5"
          >
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
              <div className="md:col-span-6 relative">
                <Search
                  className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <label htmlFor="catalog-search-input" className="sr-only">
                  Kata kunci pencarian katalog
                </label>
                <input
                  id="catalog-search-input"
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Ketik judul, pengarang, subjek, penerbit, atau ISBN..."
                  className="w-full h-11 pl-10 pr-4 bg-white border border-slate-300 rounded-md text-sm text-slate-900 placeholder:text-slate-400 focus:border-forest-900 focus:outline-none"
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
                  className="w-full h-11 px-3.5 bg-white border border-slate-300 rounded-md text-sm text-slate-800 focus:border-forest-900 focus:outline-none"
                >
                  <option value="all">Cari di: Semua Bidang</option>
                  <option value="title">Cari di: Judul Koleksi</option>
                  <option value="author">Cari di: Nama Pengarang</option>
                  <option value="subject">Cari di: Subjek &amp; Topik</option>
                </select>
              </div>

              <div className="md:col-span-3">
                <label htmlFor="sort-select" className="sr-only">
                  Urutkan koleksi
                </label>
                <select
                  id="sort-select"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  className="w-full h-11 px-3.5 bg-white border border-slate-300 rounded-md text-sm text-slate-800 focus:border-forest-900 focus:outline-none"
                >
                  <option value="popular">Urutkan: Paling Populer</option>
                  <option value="newest">Urutkan: Tahun Terbaru</option>
                  <option value="oldest">Urutkan: Tahun Terlama</option>
                  <option value="title-asc">Urutkan: Judul (A – Z)</option>
                  <option value="author-asc">Urutkan: Pengarang (A – Z)</option>
                </select>
              </div>
            </div>

            {/* Category & Collection Type Controls */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-2 text-xs font-medium text-slate-600">
                  <SlidersHorizontal className="w-3.5 h-3.5 text-forest-900" aria-hidden="true" />
                  <span>Filter:</span>
                </div>

                <label htmlFor="category-filter" className="sr-only">
                  Filter kategori subjek
                </label>
                <select
                  id="category-filter"
                  value={selectedCategory}
                  onChange={(e) =>
                    setSelectedCategory(e.target.value as BookCategory | 'Semua')
                  }
                  className="h-9 px-3 bg-slate-50 border border-slate-200 rounded-md text-xs font-medium text-slate-800 focus:border-forest-900 focus:outline-none"
                >
                  <option value="Semua">Semua Kategori Subjek</option>
                  {CATEGORY_SUMMARIES.map((cat) => (
                    <option key={cat.name} value={cat.name}>
                      {cat.name}
                    </option>
                  ))}
                </select>

                <div
                  className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-md"
                  role="group"
                  aria-label="Filter jenis koleksi"
                >
                  {COLLECTION_TYPES.map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setSelectedType(type)}
                      className={`px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap cursor-pointer ${
                        selectedType === type
                          ? 'bg-white text-slate-950 shadow-xs'
                          : 'text-slate-600 hover:text-slate-950'
                      }`}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-4">
                <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={onlyAvailable}
                    onChange={(e) => setOnlyAvailable(e.target.checked)}
                    className="w-4 h-4 accent-forest-900 rounded cursor-pointer"
                  />
                  <span>Hanya yang tersedia</span>
                </label>

                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={resetAllFilters}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-forest-900 hover:underline whitespace-nowrap cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    Atur ulang filter
                  </button>
                )}
              </div>
            </div>

            <div className="flex items-center justify-between text-xs text-slate-500 pt-1">
              <p className="tabular-nums">
                Menampilkan <strong className="text-slate-900">{filteredBooks.length}</strong> dari{' '}
                {activeTab === 'saved' ? savedBookIds.length : books.length} koleksi
                {query.trim() ? ` untuk kata kunci "${query.trim()}"` : ''}
              </p>
              {selectedCategory !== 'Semua' && (
                <p>Kategori aktif: {selectedCategory}</p>
              )}
            </div>
          </section>

          {/* Results Grid or Empty Notification State */}
          {filteredBooks.length === 0 ? (
            <section
              role="status"
              aria-live="polite"
              className="my-12 border border-slate-200 rounded-lg bg-slate-50 px-6 py-14 text-center max-w-2xl mx-auto"
            >
              <Search className="w-8 h-8 text-slate-400 mx-auto mb-4" aria-hidden="true" />
              <h2 className="font-serif text-2xl font-medium text-slate-950">
                {activeTab === 'saved' && savedBookIds.length === 0
                  ? 'Daftar baca Anda masih kosong'
                  : 'Koleksi tidak ditemukan'}
              </h2>
              <p className="mt-2.5 text-sm text-slate-600 leading-relaxed max-w-md mx-auto">
                {activeTab === 'saved' && savedBookIds.length === 0
                  ? 'Tandai buku yang menarik dari katalog untuk menyimpannya di daftar baca pribadi Anda.'
                  : `Tidak ada koleksi yang sesuai dengan kriteria pencarian${
                      query.trim() ? ` "${query.trim()}"` : ''
                    }. Coba periksa ejaan, perluas bidang pencarian, atau atur ulang filter aktif.`}
              </p>
              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                {activeTab === 'saved' && savedBookIds.length === 0 ? (
                  <button
                    type="button"
                    onClick={() => setActiveTab('catalog')}
                    className="px-4 py-2.5 bg-forest-900 hover:bg-forest-800 text-white text-sm font-medium rounded-md transition-colors cursor-pointer"
                  >
                    Jelajahi Katalog Koleksi
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={resetAllFilters}
                      className="px-4 py-2.5 bg-forest-900 hover:bg-forest-800 text-white text-sm font-medium rounded-md transition-colors cursor-pointer"
                    >
                      Tampilkan Semua Koleksi
                    </button>
                    <button
                      type="button"
                      onClick={() => onNavigate('contact')}
                      className="px-4 py-2.5 border border-slate-300 hover:border-slate-900 text-slate-800 text-sm font-medium rounded-md transition-colors cursor-pointer"
                    >
                      Usulkan Pengadaan Buku
                    </button>
                  </>
                )}
              </div>
            </section>
          ) : (
            <section
              aria-label="Daftar hasil katalog"
              className="py-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-7 gap-y-10"
            >
              {filteredBooks.map((book) => {
                const isSaved = savedBookIds.includes(book.id);
                return (
                  <article
                    key={book.id}
                    className="flex flex-col justify-between group border border-slate-200 rounded-lg overflow-hidden bg-white transition-colors hover:border-slate-300"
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
                        <div className="flex items-center gap-2 text-xs text-slate-500">
                          <span className="truncate">{book.collectionType}</span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums shrink-0">{book.year}</span>
                        </div>

                        <h2 className="font-serif text-lg font-medium text-slate-950 leading-snug">
                          <button
                            type="button"
                            onClick={() => onSelectBook(book.id)}
                            className="text-left hover:text-forest-900 transition-colors cursor-pointer"
                          >
                            {book.title}
                          </button>
                        </h2>

                        <p className="text-sm text-slate-700">{book.author}</p>
                        <p className="text-xs text-slate-500 truncate">
                          {book.publisher} · {book.category}
                        </p>
                      </div>
                    </div>

                    <div className="px-5 py-3.5 border-t border-slate-100 flex items-center justify-between gap-2 bg-slate-50/60">
                      <div className="text-xs font-medium flex items-center gap-1.5 min-w-0">
                        {book.status === 'Tersedia' ? (
                          <span className="inline-flex items-center gap-1 text-forest-900 truncate">
                            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            <span className="truncate">
                              {book.collectionType === 'E-Book'
                                ? 'Tersedia Digital'
                                : `Tersedia (${book.availableCopies}/${book.totalCopies})`}
                            </span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-slate-600 truncate">
                            <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            <span className="truncate">{book.status}</span>
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => onToggleSaveBook(book.id)}
                          aria-label={
                            isSaved
                              ? `Hapus ${book.title} dari daftar baca`
                              : `Simpan ${book.title} ke daftar baca`
                          }
                          title={isSaved ? 'Tersimpan di Daftar Baca' : 'Simpan ke Daftar Baca'}
                          className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                            isSaved
                              ? 'text-forest-900 bg-forest-100'
                              : 'text-slate-500 hover:text-slate-900 hover:bg-slate-200/70'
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
                          className="text-xs font-medium text-forest-900 hover:underline whitespace-nowrap cursor-pointer"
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
        </>
      )}
    </div>
  );
}
