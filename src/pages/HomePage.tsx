import { FormEvent, useState } from 'react';
import {
  Accessibility,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Contrast,
  Database,
  ExternalLink,
  Eye,
  FileText,
  Keyboard,
  Navigation,
  Search,
  Square,
  Tablet,
  Type,
  Volume2,
} from 'lucide-react';
import {
  CATEGORY_SUMMARIES,
  ERESOURCES_DATA,
  INSTITUTION_CONTACT,
  LIBRARY_IMAGES,
  NEWS_DATA,
  OPERATING_HOURS,
  SERVICES_DATA,
} from '../data/libraryData';
import {
  Book,
  BookCategory,
  CollectionType,
  EResourceType,
  PageId,
} from '../types/library';
import { AnimatedCounter } from '../components/AnimatedCounter';
import { BookCover } from '../components/BookCover';
import { MediaFrame } from '../components/MediaFrame';
import { RevealSection } from '../components/RevealSection';
import { TiltFrame } from '../components/TiltFrame';
import { useAccessibility } from '../context/AccessibilityContext';

interface HomePageProps {
  books: Book[];
  onSearchCatalog: (
    query: string,
    category?: BookCategory | 'Semua',
    collectionType?: CollectionType | 'Semua'
  ) => void;
  onOpenEResources: (type?: EResourceType | 'Semua') => void;
  onOpenDisabilityServices: () => void;
  onSelectBook: (bookId: string) => void;
  onSelectNews: (newsId: string) => void;
  onNavigate: (page: PageId) => void;
}

export function HomePage({
  books,
  onSearchCatalog,
  onOpenEResources,
  onOpenDisabilityServices,
  onSelectBook,
  onSelectNews,
  onNavigate,
}: HomePageProps) {
  const [heroQuery, setHeroQuery] = useState('');
  const { setToolbarOpen, announce, speech, speakText, stopSpeech } =
    useAccessibility();

  // Real computed metrics from actual application datasets (no fictitious figures)
  const availableCount = books.filter((b) => b.status === 'Tersedia').length;
  const printBookCount = books.filter((b) => b.collectionType === 'Buku Cetak').length;
  const ebookCount = books.filter((b) => b.collectionType === 'E-Book').length;
  const referenceCount = books.filter((b) => b.category === 'Referensi & Arsip').length;
  const journalPortalCount = ERESOURCES_DATA.filter(
    (r) => r.type === 'Jurnal Elektronik'
  ).length;
  const totalCopies = books.reduce((sum, b) => sum + b.totalCopies, 0);
  const digitalCatalogTotal = ebookCount + ERESOURCES_DATA.length;

  const heroPrimaryBook = books[0];
  const heroSecondaryBook = books[1];

  const featuredBooks = (() => {
    const curated = books.filter((b) => b.featured);
    return (curated.length > 0 ? curated : books).slice(0, 4);
  })();

  const latestBooks = books
    .slice()
    .sort((a, b) => b.year - a.year || b.borrowCount - a.borrowCount)
    .slice(0, 4);

  const leadNews = NEWS_DATA[0];
  const secondaryNews = NEWS_DATA.slice(1, 4);

  const handleHeroSearch = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = heroQuery.trim();
    announce(
      cleaned
        ? `Mencari koleksi dengan kata kunci ${cleaned}`
        : 'Membuka seluruh katalog koleksi'
    );
    onSearchCatalog(cleaned, 'Semua', 'Semua');
  };

  const handleToggleHomeAudio = () => {
    if (speech.isSpeaking) {
      stopSpeech();
      return;
    }
    speakText(
      `Selamat datang di Perpustakaan Digital Inklusif Pustaka Cendekia. Saat ini tersedia ${books.length} judul koleksi katalog dengan ${availableCount} judul siap diakses, serta ${ERESOURCES_DATA.length} portal e-resources. Layanan gedung buka hari ini pukul ${OPERATING_HOURS[0].hours}. Gunakan tombol Aksesibilitas atau pintasan Alt tambah A untuk mengatur ukuran teks, mode gelap, kontras tinggi, font ramah disleksia, dan pembaca suara.`,
      'Ringkasan Beranda Pustaka Cendekia'
    );
  };

  const quickAccessCategories = [
    {
      title: 'Buku Cetak',
      description: 'Koleksi cetak terkurasi siap baca & pinjam di gedung.',
      meta: `${printBookCount} judul`,
      icon: BookOpen,
      onClick: () => onSearchCatalog('', 'Semua', 'Buku Cetak'),
    },
    {
      title: 'Buku Digital (E-Book)',
      description: 'Akses daring dengan pratinjau teks yang ramah pembaca.',
      meta: `${ebookCount} judul`,
      icon: Tablet,
      onClick: () => onSearchCatalog('', 'Semua', 'E-Book'),
    },
    {
      title: 'Jurnal Ilmiah',
      description: 'Portal jurnal elektronik terakreditasi untuk kebutuhan riset.',
      meta: `${journalPortalCount} portal`,
      icon: FileText,
      onClick: () => onOpenEResources('Jurnal Elektronik'),
    },
    {
      title: 'Referensi & Arsip',
      description: 'Ensiklopedia, katalog arsip, dan rujukan bidang ilmu.',
      meta: `${referenceCount} judul`,
      icon: Database,
      onClick: () => onSearchCatalog('', 'Referensi & Arsip', 'Semua'),
    },
    {
      title: 'Layanan Inklusif',
      description: 'Pengaturan aksesibilitas antarmuka dan layanan disabilitas.',
      meta: 'WCAG 2.2 AA',
      icon: Accessibility,
      onClick: onOpenDisabilityServices,
    },
  ];

  const inclusiveCapabilities = [
    {
      icon: FileText,
      title: 'Koleksi Digital Aksesibel',
      description:
        'Pratinjau baca dengan teks yang dapat diseleksi serta opsi unduh format teks polos (.txt) pada detail koleksi.',
    },
    {
      icon: Eye,
      title: 'Dukungan Pembaca Layar',
      description:
        'Struktur HTML semantik, landmark navigasi ARIA, tautan lompat ke konten utama, dan notifikasi live region.',
    },
    {
      icon: Type,
      title: 'Pengaturan Ukuran Teks',
      description:
        'Skala huruf fleksibel 90% hingga 130%, pengaturan spasi baris, serta opsi tipografi ramah disleksia.',
    },
    {
      icon: Contrast,
      title: 'Mode Kontras Tinggi & Gelap',
      description:
        'Pilihan tema gelap yang nyaman di mata serta mode kontras tinggi WCAG AAA untuk keterbacaan maksimal.',
    },
    {
      icon: Volume2,
      title: 'Audio Reading (Text-to-Speech)',
      description:
        'Pembacaan suara berbahasa Indonesia untuk mendengarkan ringkasan beranda maupun sinopsis koleksi.',
    },
    {
      icon: Keyboard,
      title: 'Navigasi Penuh Keyboard',
      description:
        'Seluruh tautan, filter, dan modal dapat dioperasikan dengan keyboard beserta pintasan Alt + A untuk aksesibilitas.',
    },
  ];

  const libraryStats = [
    {
      value: books.length,
      label: 'Judul Koleksi Katalog',
      detail: `Mencakup ${totalCopies} eksemplar & lisensi akses aktif yang terdata`,
    },
    {
      value: digitalCatalogTotal,
      label: 'E-Book & Portal E-Resources',
      detail: `${ebookCount} judul e-book katalog dan ${ERESOURCES_DATA.length} portal digital`,
    },
    {
      value: CATEGORY_SUMMARIES.length,
      label: 'Kategori Bidang Ilmu',
      detail: 'Tersusun mengikuti klasifikasi standar Dewey Decimal (DDC)',
    },
    {
      value: SERVICES_DATA.length,
      label: 'Layanan Inti Perpustakaan',
      detail: 'Mencakup layanan sirkulasi, referensi, riset, dan inklusi',
    },
  ];

  return (
    <div className="overflow-x-clip">
      {/* 1. HERO SECTION — CLEAN PREMIUM BALANCED POP-OUT */}
      <section
        aria-labelledby="hero-heading"
        className="relative bg-white dark:bg-[#112036] border-b border-[#E2E8F0] dark:border-[#243A59]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-16 lg:pt-20 lg:pb-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-12 items-center">
            {/* Left Column: Editorial Headline, Search & Primary CTA */}
            <div className="lg:col-span-6 space-y-6">
              <p
                className="animate-hero-enter text-xs font-semibold tracking-wider uppercase text-[#245B91] dark:text-sky-300"
                style={{ animationDelay: '40ms' }}
              >
                Perpustakaan Digital Inklusif
              </p>

              <h1
                id="hero-heading"
                className="animate-hero-enter text-3xl sm:text-5xl lg:text-[3rem] font-bold text-[#142B4A] dark:text-white leading-[1.12] tracking-tight"
                style={{ animationDelay: '110ms' }}
              >
                Temukan Pengetahuan, Buka Peluang Tanpa Batas.
              </h1>

              <p
                className="animate-hero-enter text-base sm:text-lg text-[#64748B] dark:text-slate-300 leading-relaxed max-w-xl"
                style={{ animationDelay: '180ms' }}
              >
                Jelajahi beragam koleksi pengetahuan dalam satu ruang digital yang mudah diakses,
                nyaman, dan inklusif untuk semua.
              </p>

              {/* Primary Search Bar + Secondary Action */}
              <form
                onSubmit={handleHeroSearch}
                role="search"
                aria-label="Pencarian utama katalog perpustakaan"
                className="animate-hero-enter pt-2 space-y-4"
                style={{ animationDelay: '240ms' }}
              >
                <div className="flex flex-col sm:flex-row gap-2.5">
                  <label htmlFor="hero-main-search" className="sr-only">
                    Cari judul buku, penulis, atau topik
                  </label>
                  <div className="relative flex-1">
                    <Search
                      className="w-5 h-5 text-[#64748B] dark:text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      id="hero-main-search"
                      type="search"
                      value={heroQuery}
                      onChange={(e) => setHeroQuery(e.target.value)}
                      placeholder="Cari judul buku, penulis, atau topik..."
                      className="w-full h-12 pl-11 pr-4 bg-[#F7F9FC] dark:bg-[#0B1524] border border-[#CBD5E1] dark:border-[#243A59] rounded-xl text-sm text-[#172B45] dark:text-white placeholder:text-[#64748B] dark:placeholder:text-slate-400 focus:bg-white dark:focus:bg-[#0B1524] focus:border-[#245B91] focus:outline-none transition-colors"
                    />
                  </div>
                  <button
                    type="submit"
                    data-hc-primary="true"
                    className="h-12 px-6 bg-[#142B4A] hover:bg-[#245B91] dark:bg-[#245B91] dark:hover:bg-[#3370AB] text-white text-sm font-semibold rounded-xl transition-[background-color,transform] duration-200 active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Cari
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    onClick={() => onSearchCatalog('', 'Semua', 'Semua')}
                    className="inline-flex items-center gap-2 px-5 py-2.5 border border-[#142B4A] dark:border-sky-400 text-[#142B4A] dark:text-sky-200 hover:bg-[#142B4A] hover:text-white dark:hover:bg-[#245B91] dark:hover:text-white text-sm font-semibold rounded-xl transition-[background-color,color,transform] duration-200 active:scale-[0.98] cursor-pointer"
                  >
                    <span>Jelajahi Koleksi</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    onClick={() => onOpenEResources('Semua')}
                    className="text-sm font-semibold text-[#245B91] dark:text-sky-300 hover:underline underline-offset-4 cursor-pointer"
                  >
                    Portal E-Resources
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 pt-1 text-xs text-[#64748B] dark:text-slate-400">
                  <span>Topik populer:</span>
                  {['Arsitektur', 'Nusantara', 'Literasi Informasi', 'Pembelajaran Mesin'].map(
                    (term) => (
                      <button
                        key={term}
                        type="button"
                        onClick={() => onSearchCatalog(term, 'Semua', 'Semua')}
                        className="text-[#172B45] dark:text-slate-200 font-medium hover:text-[#245B91] dark:hover:text-sky-300 underline decoration-[#CBD5E1] dark:decoration-slate-600 underline-offset-4 cursor-pointer"
                      >
                        {term}
                      </button>
                    )
                  )}
                </div>
              </form>
            </div>

            {/* Right Column: Balanced Pop-out Visual Composition */}
            <div className="lg:col-span-6 lg:pl-6">
              <TiltFrame maxTilt={3.5} className="relative mx-auto max-w-[560px] lg:max-w-none">
                <div className="relative pt-4 pb-8 sm:px-4 sm:pt-6 sm:pb-12">
                  {/* Subtle Offset Depth Frame (Back Layer) */}
                  <div
                    aria-hidden="true"
                    className="hidden sm:block absolute top-10 right-0 left-10 bottom-4 rounded-2xl bg-[#E8F1FA] dark:bg-[#182B47] border border-[#E2E8F0] dark:border-[#243A59]"
                  />

                  {/* Primary Library Photograph (Mid Layer) */}
                  <div
                    className="animate-hero-pop relative z-10 rounded-2xl overflow-hidden border border-[#E2E8F0] dark:border-[#243A59] shadow-[0_20px_42px_-24px_rgba(20,43,74,0.28)] bg-white dark:bg-[#0B1524]"
                    style={{ animationDelay: '150ms' }}
                  >
                    <MediaFrame
                      src={LIBRARY_IMAGES.heroHall}
                      alt="Ruang baca utama Perpustakaan Pustaka Cendekia dengan rak buku kayu dan pencahayaan alami"
                      fallbackTitle="Ruang Baca Utama Pustaka Cendekia"
                      className="w-full aspect-[16/11]"
                    />
                  </div>

                  {/* Pop-out Clickable Books (Front Layer) */}
                  {heroPrimaryBook && heroSecondaryBook && (
                    <div
                      className="hidden sm:flex items-end gap-3 absolute left-0 bottom-0 z-20 animate-hero-pop"
                      style={{ animationDelay: '300ms' }}
                    >
                      <button
                        type="button"
                        onClick={() => onSelectBook(heroPrimaryBook.id)}
                        aria-label={`Buka detail koleksi: ${heroPrimaryBook.title}`}
                        className="animate-gentle-float w-28 md:w-30 rounded-lg overflow-hidden border-2 border-white dark:border-[#112036] shadow-[0_16px_28px_-12px_rgba(20,43,74,0.4)] transition-transform duration-300 hover:-translate-y-1.5 cursor-pointer text-left"
                      >
                        <BookCover book={heroPrimaryBook} size="sm" />
                      </button>

                      <button
                        type="button"
                        onClick={() => onSelectBook(heroSecondaryBook.id)}
                        aria-label={`Buka detail koleksi: ${heroSecondaryBook.title}`}
                        className="animate-gentle-float-slow w-24 md:w-26 rounded-lg overflow-hidden border-2 border-white dark:border-[#112036] shadow-[0_14px_24px_-12px_rgba(20,43,74,0.34)] transition-transform duration-300 hover:-translate-y-1.5 cursor-pointer text-left"
                      >
                        <BookCover book={heroSecondaryBook} size="sm" />
                      </button>
                    </div>
                  )}

                  {/* Floating Info Card 1: Real Catalog Availability */}
                  <div
                    className="hidden md:block absolute top-0 right-0 z-20 max-w-[230px] bg-white dark:bg-[#112036] border border-[#E2E8F0] dark:border-[#243A59] rounded-xl px-4 py-3 shadow-[0_14px_28px_-18px_rgba(20,43,74,0.28)] animate-hero-pop"
                    style={{ animationDelay: '360ms' }}
                  >
                    <p className="text-[11px] font-semibold text-[#245B91] dark:text-sky-300">
                      Katalog Terbuka
                    </p>
                    <p className="mt-0.5 text-sm font-bold text-[#142B4A] dark:text-white tabular-nums">
                      {availableCount} dari {books.length} judul tersedia
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#64748B] dark:text-slate-400 tabular-nums">
                      {totalCopies} eksemplar &amp; akses terdata
                    </p>
                  </div>

                  {/* Floating Info Card 2: Digital Access & Hours */}
                  <div
                    className="hidden sm:block absolute right-0 bottom-2 z-20 max-w-[245px] bg-[#142B4A] dark:bg-[#0D1B30] text-white border border-[#243A59] rounded-xl px-4 py-3 shadow-[0_16px_30px_-16px_rgba(11,21,36,0.45)] animate-hero-pop"
                    style={{ animationDelay: '440ms' }}
                  >
                    <p className="text-[11px] font-semibold text-sky-300">
                      Akses Digital &amp; Layanan
                    </p>
                    <p className="mt-0.5 text-xs font-mono font-medium text-white tabular-nums">
                      Buka {OPERATING_HOURS[0].hours}
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-300 tabular-nums">
                      {ERESOURCES_DATA.length} portal e-resources · WCAG 2.2 AA
                    </p>
                  </div>
                </div>

                {/* Clean Mobile Summary Bar */}
                <div className="sm:hidden mt-2 pt-3 border-t border-[#E2E8F0] dark:border-[#243A59] flex items-center justify-between gap-4 text-xs">
                  <span className="font-semibold text-[#142B4A] dark:text-white tabular-nums">
                    {availableCount}/{books.length} judul tersedia
                  </span>
                  <span className="font-mono text-[#245B91] dark:text-sky-300 tabular-nums">
                    {OPERATING_HOURS[0].hours}
                  </span>
                </div>
              </TiltFrame>
            </div>
          </div>
        </div>
      </section>

      {/* 2. QUICK ACCESS CATEGORIES */}
      <section
        id="kategori-koleksi"
        aria-labelledby="quick-categories-heading"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20"
      >
        <RevealSection className="space-y-12">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-1.5">
              <p className="text-xs font-semibold text-[#245B91] dark:text-sky-300">
                Akses Cepat Kategori
              </p>
              <h2
                id="quick-categories-heading"
                className="text-2xl sm:text-3xl font-bold text-[#142B4A] dark:text-white"
              >
                Telusuri Berdasarkan Jenis &amp; Bidang Ilmu
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onSearchCatalog('', 'Semua', 'Semua')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#245B91] dark:text-sky-300 hover:underline underline-offset-4 whitespace-nowrap cursor-pointer"
            >
              <span>Buka seluruh katalog</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          {/* 5 Primary Supported Category Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {quickAccessCategories.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.title}
                  type="button"
                  onClick={item.onClick}
                  className="group text-left p-5 bg-white dark:bg-[#112036] border border-[#E2E8F0] dark:border-[#243A59] hover:border-[#245B91] dark:hover:border-sky-400 rounded-xl transition-[transform,border-color,box-shadow] duration-250 hover:-translate-y-1 hover:shadow-[0_14px_28px_-20px_rgba(20,43,74,0.28)] flex flex-col justify-between min-h-[152px] cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="w-9 h-9 rounded-lg bg-[#F2F7FC] dark:bg-[#182B47] text-[#245B91] dark:text-sky-300 flex items-center justify-center">
                      <Icon className="w-4.5 h-4.5" aria-hidden="true" />
                    </span>
                    <span className="font-mono text-[11px] font-medium text-[#64748B] dark:text-slate-400 tabular-nums">
                      {item.meta}
                    </span>
                  </div>

                  <div className="mt-4 space-y-1">
                    <h3 className="text-sm font-bold text-[#142B4A] dark:text-white group-hover:text-[#245B91] dark:group-hover:text-sky-300 transition-colors">
                      {item.title}
                    </h3>
                    <p className="text-xs text-[#64748B] dark:text-slate-400 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Dewey Decimal Subject Index (Clean Hairline Grid) */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold text-[#64748B] dark:text-slate-400">
                Indeks Subjek Klasifikasi DDC ({CATEGORY_SUMMARIES.length} bidang)
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border-t border-l border-[#E2E8F0] dark:border-[#243A59] bg-white dark:bg-[#112036] rounded-xl overflow-hidden">
              {CATEGORY_SUMMARIES.map((cat) => {
                const count = books.filter((b) => b.category === cat.name).length;
                return (
                  <button
                    key={cat.name}
                    type="button"
                    onClick={() => onSearchCatalog('', cat.name, 'Semua')}
                    className="group text-left p-5 border-r border-b border-[#E2E8F0] dark:border-[#243A59] hover:bg-[#F7F9FC] dark:hover:bg-[#182B47] transition-colors flex flex-col justify-between min-h-[132px] cursor-pointer"
                  >
                    <div>
                      <div className="flex items-center justify-between text-xs font-mono text-[#64748B] dark:text-slate-400 tabular-nums mb-2">
                        <span>DDC {cat.deweyRange}</span>
                        <span>{count} judul</span>
                      </div>
                      <h3 className="text-sm font-bold text-[#142B4A] dark:text-white group-hover:text-[#245B91] dark:group-hover:text-sky-300 transition-colors">
                        {cat.name}
                      </h3>
                      <p className="mt-1 text-xs text-[#64748B] dark:text-slate-400 leading-relaxed line-clamp-2">
                        {cat.summary}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </RevealSection>
      </section>

      {/* 3. FEATURED COLLECTIONS */}
      <section
        aria-labelledby="featured-collections-heading"
        className="bg-white dark:bg-[#112036] border-y border-[#E2E8F0] dark:border-[#243A59] py-16 lg:py-20"
      >
        <RevealSection className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div className="space-y-2 max-w-2xl">
              <p className="text-xs font-semibold text-[#245B91] dark:text-sky-300">
                Kurasi Pustakawan
              </p>
              <h2
                id="featured-collections-heading"
                className="text-2xl sm:text-3xl font-bold text-[#142B4A] dark:text-white"
              >
                Koleksi Pilihan
              </h2>
              <p className="text-sm sm:text-base text-[#64748B] dark:text-slate-300 leading-relaxed">
                Temukan berbagai sumber pengetahuan pilihan untuk mendukung kebutuhan informasi dan
                pembelajaran.
              </p>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('catalog')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#245B91] dark:text-sky-300 hover:underline underline-offset-4 whitespace-nowrap self-start md:self-auto cursor-pointer"
            >
              <span>Jelajahi semua koleksi</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          {featuredBooks.length === 0 ? (
            <div className="p-10 text-center bg-[#F7F9FC] dark:bg-[#0B1524] border border-[#E2E8F0] dark:border-[#243A59] rounded-xl space-y-3">
              <p className="text-sm font-semibold text-[#142B4A] dark:text-white">
                Koleksi pilihan belum tersedia saat ini.
              </p>
              <p className="text-xs text-[#64748B] dark:text-slate-400">
                Silakan telusuri halaman katalog untuk melihat daftar sumber informasi terbaru.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {featuredBooks.map((book) => (
                <article
                  key={book.id}
                  className="group bg-white dark:bg-[#0B1524] border border-[#E2E8F0] dark:border-[#243A59] hover:border-[#245B91] dark:hover:border-sky-400 rounded-xl overflow-hidden flex flex-col justify-between transition-[transform,border-color,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-[0_18px_32px_-22px_rgba(20,43,74,0.32)]"
                >
                  <button
                    type="button"
                    onClick={() => onSelectBook(book.id)}
                    className="text-left block w-full cursor-pointer"
                  >
                    <div className="overflow-hidden border-b border-[#E2E8F0] dark:border-[#243A59]">
                      <div className="transition-transform duration-300 group-hover:scale-[1.03]">
                        <BookCover book={book} size="md" />
                      </div>
                    </div>

                    <div className="p-5 space-y-2">
                      <p className="text-xs text-[#64748B] dark:text-slate-400 truncate">
                        {book.collectionType} ·{' '}
                        <span className="font-mono tabular-nums">{book.year}</span>
                      </p>
                      <h3 className="text-base font-bold text-[#142B4A] dark:text-white group-hover:text-[#245B91] dark:group-hover:text-sky-300 leading-snug line-clamp-2 transition-colors">
                        {book.title}
                      </h3>
                      <p className="text-xs font-medium text-[#172B45] dark:text-slate-300 truncate">
                        {book.author}
                      </p>
                    </div>
                  </button>

                  <div className="px-5 py-3.5 border-t border-[#E2E8F0] dark:border-[#243A59] flex items-center justify-between gap-2 text-xs">
                    <span className="inline-flex items-center gap-1.5 font-medium text-[#172B45] dark:text-slate-200">
                      {book.status === 'Tersedia' ? (
                        <CheckCircle2
                          className="w-3.5 h-3.5 text-[#245B91] dark:text-sky-300 shrink-0"
                          aria-hidden="true"
                        />
                      ) : (
                        <Clock
                          className="w-3.5 h-3.5 text-[#64748B] dark:text-slate-400 shrink-0"
                          aria-hidden="true"
                        />
                      )}
                      <span>{book.status}</span>
                    </span>

                    <button
                      type="button"
                      onClick={() => onSelectBook(book.id)}
                      className="font-semibold text-[#245B91] dark:text-sky-300 hover:underline underline-offset-4 cursor-pointer"
                    >
                      Lihat Detail
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </RevealSection>
      </section>

      {/* 4. LATEST COLLECTIONS */}
      <section
        aria-labelledby="latest-collections-heading"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20"
      >
        <RevealSection>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div className="space-y-1.5">
              <p className="text-xs font-semibold text-[#245B91] dark:text-sky-300">
                Pembaruan Katalog
              </p>
              <h2
                id="latest-collections-heading"
                className="text-2xl sm:text-3xl font-bold text-[#142B4A] dark:text-white"
              >
                Koleksi Terbaru
              </h2>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('catalog')}
              className="inline-flex items-center gap-2 px-4 py-2.5 border border-[#CBD5E1] dark:border-[#243A59] hover:border-[#142B4A] dark:hover:border-sky-400 bg-white dark:bg-[#112036] text-xs sm:text-sm font-semibold text-[#142B4A] dark:text-white rounded-xl transition-colors self-start sm:self-auto cursor-pointer"
            >
              <span>Lihat Semua Koleksi</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          {latestBooks.length === 0 ? (
            <div className="p-10 text-center bg-white dark:bg-[#112036] border border-[#E2E8F0] dark:border-[#243A59] rounded-xl space-y-2">
              <p className="text-sm font-semibold text-[#142B4A] dark:text-white">
                Belum ada koleksi terbaru yang tercatat.
              </p>
              <p className="text-xs text-[#64748B] dark:text-slate-400">
                Koleksi yang baru ditambahkan ke katalog akan tampil otomatis di bagian ini.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-[#E2E8F0] dark:divide-[#243A59] border-y border-[#E2E8F0] dark:border-[#243A59]">
              {latestBooks.map((book) => (
                <article
                  key={book.id}
                  className="group py-6 grid grid-cols-1 md:grid-cols-12 gap-5 items-center transition-colors hover:bg-white dark:hover:bg-[#112036]/80 px-3 sm:px-4 -mx-3 sm:-mx-4 rounded-xl"
                >
                  <div className="md:col-span-2 max-w-[92px] md:max-w-[96px]">
                    <button
                      type="button"
                      onClick={() => onSelectBook(book.id)}
                      className="block w-full rounded-lg overflow-hidden border border-[#E2E8F0] dark:border-[#243A59] cursor-pointer"
                    >
                      <div className="transition-transform duration-300 group-hover:scale-[1.03]">
                        <BookCover book={book} size="sm" />
                      </div>
                    </button>
                  </div>

                  <div className="md:col-span-7 space-y-1.5">
                    <p className="text-xs text-[#64748B] dark:text-slate-400">
                      {book.category} · {book.collectionType} ·{' '}
                      <span className="font-mono tabular-nums">{book.year}</span>
                    </p>
                    <h3 className="text-lg font-bold text-[#142B4A] dark:text-white leading-snug">
                      <button
                        type="button"
                        onClick={() => onSelectBook(book.id)}
                        className="text-left group-hover:text-[#245B91] dark:group-hover:text-sky-300 transition-colors cursor-pointer"
                      >
                        {book.title}
                      </button>
                    </h3>
                    <p className="text-sm text-[#172B45] dark:text-slate-200">
                      {book.author} ·{' '}
                      <span className="text-[#64748B] dark:text-slate-400">{book.publisher}</span>
                    </p>
                    <p className="text-xs text-[#64748B] dark:text-slate-400 line-clamp-1">
                      {book.synopsis}
                    </p>
                  </div>

                  <div className="md:col-span-3 flex flex-row md:flex-col items-center md:items-end justify-between gap-2.5">
                    <div className="text-left md:text-right space-y-0.5">
                      <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#142B4A] dark:text-white">
                        {book.status === 'Tersedia' ? (
                          <CheckCircle2
                            className="w-3.5 h-3.5 text-[#245B91] dark:text-sky-300"
                            aria-hidden="true"
                          />
                        ) : (
                          <Clock className="w-3.5 h-3.5 text-[#64748B]" aria-hidden="true" />
                        )}
                        <span>{book.status}</span>
                      </p>
                      <p className="font-mono text-[11px] text-[#64748B] dark:text-slate-400 tabular-nums">
                        {book.availableCopies} dari {book.totalCopies} tersedia
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onSelectBook(book.id)}
                      className="px-4 py-2 border border-[#CBD5E1] dark:border-[#243A59] hover:border-[#142B4A] hover:bg-[#142B4A] hover:text-white dark:hover:border-sky-400 dark:hover:bg-[#245B91] text-xs font-semibold text-[#142B4A] dark:text-white rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                    >
                      Buka Detail
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </RevealSection>
      </section>

      {/* 5. INCLUSIVE LIBRARY SERVICES */}
      <section
        aria-labelledby="inclusive-services-heading"
        className="bg-white dark:bg-[#112036] border-y border-[#E2E8F0] dark:border-[#243A59] py-16 lg:py-20"
      >
        <RevealSection className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            <div className="lg:col-span-7 space-y-3">
              <p className="text-xs font-semibold text-[#245B91] dark:text-sky-300">
                Komitmen Aksesibilitas &amp; Inklusi
              </p>
              <h2
                id="inclusive-services-heading"
                className="text-2xl sm:text-3xl font-bold text-[#142B4A] dark:text-white leading-tight"
              >
                Pengetahuan yang Dapat Diakses Semua Orang
              </h2>
              <p className="text-sm sm:text-base text-[#64748B] dark:text-slate-300 leading-relaxed max-w-2xl">
                Setiap orang berhak memperoleh akses informasi dan pengetahuan dengan pengalaman
                yang nyaman dan setara.
              </p>
            </div>

            <div className="lg:col-span-5 flex flex-wrap lg:justify-end gap-3">
              <button
                type="button"
                data-hc-primary="true"
                onClick={() => setToolbarOpen(true)}
                className="px-4 py-2.5 bg-[#142B4A] hover:bg-[#245B91] dark:bg-[#245B91] dark:hover:bg-[#3370AB] text-white text-xs sm:text-sm font-semibold rounded-xl transition-colors inline-flex items-center gap-2 cursor-pointer"
              >
                <Accessibility className="w-4 h-4" aria-hidden="true" />
                <span>Buka Alat Aksesibilitas</span>
              </button>

              {speech.supported && (
                <button
                  type="button"
                  onClick={handleToggleHomeAudio}
                  className="px-4 py-2.5 border border-[#CBD5E1] dark:border-[#243A59] hover:border-[#245B91] dark:hover:border-sky-400 text-[#142B4A] dark:text-white text-xs sm:text-sm font-semibold rounded-xl transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                >
                  {speech.isSpeaking ? (
                    <>
                      <Square className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Hentikan Suara</span>
                    </>
                  ) : (
                    <>
                      <Volume2 className="w-4 h-4 text-[#245B91] dark:text-sky-300" aria-hidden="true" />
                      <span>Dengarkan Ringkasan</span>
                    </>
                  )}
                </button>
              )}
            </div>
          </div>

          {/* 6 Genuinely Implemented Inclusive Capabilities */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 border-t border-l border-[#E2E8F0] dark:border-[#243A59] rounded-xl overflow-hidden bg-[#F7F9FC] dark:bg-[#0B1524]">
            {inclusiveCapabilities.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="p-6 border-r border-b border-[#E2E8F0] dark:border-[#243A59] bg-white dark:bg-[#112036] space-y-2.5"
                >
                  <div className="flex items-center gap-2.5">
                    <Icon
                      className="w-5 h-5 text-[#245B91] dark:text-sky-300 shrink-0"
                      aria-hidden="true"
                    />
                    <h3 className="text-sm font-bold text-[#142B4A] dark:text-white">
                      {item.title}
                    </h3>
                  </div>
                  <p className="text-xs sm:text-sm text-[#64748B] dark:text-slate-300 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2 border-t border-[#E2E8F0] dark:border-[#243A59]">
            <p className="text-xs sm:text-sm text-[#64748B] dark:text-slate-300">
              Butuh pendampingan khusus, akses koleksi ramah disabilitas, atau prosedur layanan
              perpustakaan lainnya?
            </p>
            <div className="flex flex-wrap items-center gap-4 shrink-0">
              <button
                type="button"
                onClick={onOpenDisabilityServices}
                className="text-xs sm:text-sm font-semibold text-[#245B91] dark:text-sky-300 hover:underline underline-offset-4 cursor-pointer"
              >
                Layanan Disabilitas
              </button>
              <button
                type="button"
                onClick={() => onNavigate('services')}
                className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#142B4A] dark:text-white hover:text-[#245B91] dark:hover:text-sky-300 cursor-pointer"
              >
                <span>Semua Layanan ({SERVICES_DATA.length})</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </RevealSection>
      </section>

      {/* 6. LIBRARY STATISTICS (ACTUAL COMPUTED DATA) */}
      <section
        aria-labelledby="library-stats-heading"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20"
      >
        <RevealSection>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-5">
              <figure>
                <MediaFrame
                  src={LIBRARY_IMAGES.readingRoom}
                  alt="Ruang riset dan zona komputer digital Perpustakaan Pustaka Cendekia"
                  fallbackTitle="Ruang Riset & Zona Digital"
                  className="w-full aspect-[4/3] rounded-2xl border border-[#E2E8F0] dark:border-[#243A59]"
                />
                <figcaption className="mt-3 text-xs text-[#64748B] dark:text-slate-400">
                  {INSTITUTION_CONTACT.address} · Buka {OPERATING_HOURS[0].day}{' '}
                  {OPERATING_HOURS[0].hours}
                </figcaption>
              </figure>
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <a
                  href={INSTITUTION_CONTACT.googleMapsDirectionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-hc-primary="true"
                  className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#142B4A] hover:bg-[#245B91] dark:bg-[#245B91] dark:hover:bg-[#3370AB] text-white text-xs font-semibold rounded-xl transition-colors"
                >
                  <Navigation className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Petunjuk Arah Google Maps</span>
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
                <button
                  type="button"
                  onClick={() => onNavigate('contact')}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 border border-[#CBD5E1] dark:border-[#243A59] hover:border-[#245B91] dark:hover:border-sky-400 bg-white dark:bg-[#112036] text-xs font-semibold text-[#142B4A] dark:text-white rounded-xl transition-colors cursor-pointer"
                >
                  <span>Lihat Denah &amp; Peta Lokasi</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="lg:col-span-7 space-y-8">
              <div className="space-y-2">
                <p className="text-xs font-semibold text-[#245B91] dark:text-sky-300">
                  Data Aktual Sistem
                </p>
                <h2
                  id="library-stats-heading"
                  className="text-2xl sm:text-3xl font-bold text-[#142B4A] dark:text-white"
                >
                  Ringkasan Koleksi &amp; Layanan Aktif
                </h2>
                <p className="text-sm text-[#64748B] dark:text-slate-300 leading-relaxed max-w-xl">
                  Seluruh angka di bawah dihitung langsung dari data katalog, portal e-resources,
                  dan direktori layanan yang tersedia di sistem saat ini.
                </p>
              </div>

              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-6 border-t border-[#E2E8F0] dark:border-[#243A59] pt-6">
                {libraryStats.map((stat, index) => (
                  <div
                    key={stat.label}
                    className={`space-y-1 ${
                      index >= 2
                        ? 'sm:pt-5 sm:border-t sm:border-[#E2E8F0] dark:sm:border-[#243A59]'
                        : ''
                    }`}
                  >
                    <dd className="text-3xl sm:text-4xl font-bold text-[#142B4A] dark:text-white tabular-nums">
                      <AnimatedCounter value={stat.value} />
                    </dd>
                    <dt className="text-sm font-semibold text-[#172B45] dark:text-slate-100">
                      {stat.label}
                    </dt>
                    <p className="text-xs text-[#64748B] dark:text-slate-400 leading-relaxed">
                      {stat.detail}
                    </p>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </RevealSection>
      </section>

      {/* 7. NEWS AND ANNOUNCEMENTS */}
      <section
        aria-labelledby="latest-news-heading"
        className="bg-white dark:bg-[#112036] border-t border-[#E2E8F0] dark:border-[#243A59] py-16 lg:py-20"
      >
        <RevealSection className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div className="space-y-1.5">
              <p className="text-xs font-semibold text-[#245B91] dark:text-sky-300">
                Warta &amp; Agenda Perpustakaan
              </p>
              <h2
                id="latest-news-heading"
                className="text-2xl sm:text-3xl font-bold text-[#142B4A] dark:text-white"
              >
                Berita &amp; Pengumuman Terbaru
              </h2>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('news')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#245B91] dark:text-sky-300 hover:underline underline-offset-4 whitespace-nowrap self-start sm:self-auto cursor-pointer"
            >
              <span>Lihat semua berita</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          {!leadNews ? (
            <div className="p-10 text-center bg-[#F7F9FC] dark:bg-[#0B1524] border border-[#E2E8F0] dark:border-[#243A59] rounded-xl space-y-2">
              <p className="text-sm font-semibold text-[#142B4A] dark:text-white">
                Belum ada berita atau pengumuman terbaru.
              </p>
              <p className="text-xs text-[#64748B] dark:text-slate-400">
                Informasi kegiatan dan pengumuman layanan akan ditampilkan di sini.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Lead Editorial Article */}
              <article className="lg:col-span-6 group bg-[#F7F9FC] dark:bg-[#0B1524] border border-[#E2E8F0] dark:border-[#243A59] rounded-2xl overflow-hidden flex flex-col">
                <button
                  type="button"
                  onClick={() => onSelectNews(leadNews.id)}
                  className="text-left block w-full cursor-pointer"
                >
                  <div className="overflow-hidden border-b border-[#E2E8F0] dark:border-[#243A59]">
                    <div className="transition-transform duration-300 group-hover:scale-[1.02]">
                      <MediaFrame
                        src={leadNews.image}
                        alt={leadNews.imageCaption || leadNews.title}
                        fallbackTitle={leadNews.title}
                        className="w-full aspect-[16/10]"
                      />
                    </div>
                  </div>

                  <div className="p-6 space-y-3">
                    <p className="text-xs text-[#64748B] dark:text-slate-400">
                      <span className="font-semibold text-[#245B91] dark:text-sky-300">
                        {leadNews.category}
                      </span>{' '}
                      · <time className="font-mono tabular-nums">{leadNews.date}</time>
                    </p>
                    <h3 className="text-xl font-bold text-[#142B4A] dark:text-white group-hover:text-[#245B91] dark:group-hover:text-sky-300 leading-snug transition-colors">
                      {leadNews.title}
                    </h3>
                    <p className="text-sm text-[#64748B] dark:text-slate-300 leading-relaxed line-clamp-3">
                      {leadNews.deck}
                    </p>
                    <span className="pt-1 inline-flex items-center gap-1.5 text-sm font-semibold text-[#245B91] dark:text-sky-300">
                      <span>Baca selengkapnya</span>
                      <ArrowRight
                        className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </span>
                  </div>
                </button>
              </article>

              {/* Secondary Editorial Articles List */}
              <div className="lg:col-span-6 divide-y divide-[#E2E8F0] dark:divide-[#243A59] border-y border-[#E2E8F0] dark:border-[#243A59]">
                {secondaryNews.map((item) => (
                  <article key={item.id} className="group py-5 first:pt-2 last:pb-2">
                    <button
                      type="button"
                      onClick={() => onSelectNews(item.id)}
                      className="w-full text-left grid grid-cols-1 sm:grid-cols-12 gap-4 items-center cursor-pointer"
                    >
                      {item.image && (
                        <div className="sm:col-span-4 rounded-xl overflow-hidden border border-[#E2E8F0] dark:border-[#243A59]">
                          <div className="transition-transform duration-300 group-hover:scale-[1.03]">
                            <MediaFrame
                              src={item.image}
                              alt={item.imageCaption || item.title}
                              fallbackTitle={item.title}
                              className="w-full aspect-[4/3]"
                            />
                          </div>
                        </div>
                      )}

                      <div
                        className={`${
                          item.image ? 'sm:col-span-8' : 'sm:col-span-12'
                        } space-y-1.5`}
                      >
                        <p className="text-xs text-[#64748B] dark:text-slate-400">
                          <span className="font-semibold text-[#245B91] dark:text-sky-300">
                            {item.category}
                          </span>{' '}
                          · <time className="font-mono tabular-nums">{item.date}</time>
                        </p>
                        <h3 className="text-base font-bold text-[#142B4A] dark:text-white group-hover:text-[#245B91] dark:group-hover:text-sky-300 leading-snug transition-colors line-clamp-2">
                          {item.title}
                        </h3>
                        <p className="text-xs sm:text-sm text-[#64748B] dark:text-slate-300 leading-relaxed line-clamp-2">
                          {item.deck}
                        </p>
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#245B91] dark:text-sky-300 pt-0.5">
                          <span>Baca selengkapnya</span>
                          <ArrowRight
                            className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
                            aria-hidden="true"
                          />
                        </span>
                      </div>
                    </button>
                  </article>
                ))}
              </div>
            </div>
          )}
        </RevealSection>
      </section>
    </div>
  );
}
