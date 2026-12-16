import { FormEvent, useState } from 'react';
import { ArrowRight, CheckCircle2, Clock, Search } from 'lucide-react';
import {
  CATEGORY_SUMMARIES,
  INSTITUTION_CONTACT,
  LIBRARY_IMAGES,
  NEWS_DATA,
  OPERATING_HOURS,
  SERVICES_DATA,
} from '../data/libraryData';
import { Book, BookCategory, PageId } from '../types/library';
import { BookCover } from '../components/BookCover';
import { MediaFrame } from '../components/MediaFrame';

interface HomePageProps {
  books: Book[];
  onSearchCatalog: (query: string, category?: BookCategory | 'Semua') => void;
  onSelectBook: (bookId: string) => void;
  onSelectNews: (newsId: string) => void;
  onNavigate: (page: PageId) => void;
}

export function HomePage({
  books,
  onSearchCatalog,
  onSelectBook,
  onSelectNews,
  onNavigate,
}: HomePageProps) {
  const [heroQuery, setHeroQuery] = useState('');

  const featuredBooks = books
    .slice()
    .sort((a, b) => b.borrowCount - a.borrowCount)
    .slice(0, 4);

  const leadNews = NEWS_DATA[0];
  const secondaryNews = NEWS_DATA.slice(1, 3);
  const recentAnnouncements = NEWS_DATA.slice(3, 5);

  const handleHeroSearch = (e: FormEvent) => {
    e.preventDefault();
    onSearchCatalog(heroQuery.trim(), 'Semua');
  };

  return (
    <div>
      {/* Operational Utility Ribbon */}
      <div className="border-b border-slate-200 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex flex-wrap items-center justify-between gap-x-6 gap-y-1 text-xs text-slate-600">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="font-medium text-slate-900">Jam Layanan Hari Ini: 08.00 – 20.00 WIB</span>
            <span aria-hidden="true">·</span>
            <span>Keanggotaan Gratis untuk Umum</span>
            <span aria-hidden="true" className="hidden sm:inline">·</span>
            <span className="hidden sm:inline">{INSTITUTION_CONTACT.address}</span>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('contact')}
            className="font-medium text-forest-900 hover:underline whitespace-nowrap cursor-pointer"
          >
            Rencanakan Kunjungan
          </button>
        </div>
      </div>

      {/* Hero Split Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-12 lg:pt-14 lg:pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-between space-y-8">
            <div className="space-y-5">
              <p className="text-xs font-medium tracking-wider text-forest-900">
                Perpustakaan Umum &amp; Pusat Riset Jakarta Pusat · Est. 1984
              </p>
              <h1 className="font-serif text-4xl sm:text-5xl font-medium text-slate-950 leading-[1.12] tracking-tight">
                Ruang tenang untuk menelusuri ilmu, arsip, dan gagasan.
              </h1>
              <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
                Selamat datang di Perpustakaan Pustaka Cendekia. Temukan lebih dari 210 ribu
                koleksi cetak dan digital, akses jurnal ilmiah terverifikasi, serta ruang baca
                inklusif yang terbuka bagi setiap pembelajar.
              </p>
            </div>

            {/* Integrated Catalog Search Form */}
            <div className="space-y-3 pt-2">
              <form
                onSubmit={handleHeroSearch}
                role="search"
                aria-label="Pencarian cepat katalog koleksi"
                className="flex flex-col sm:flex-row gap-2.5"
              >
                <label htmlFor="hero-catalog-search" className="sr-only">
                  Cari judul buku, pengarang, atau subjek
                </label>
                <div className="relative flex-1">
                  <Search
                    className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    id="hero-catalog-search"
                    type="search"
                    value={heroQuery}
                    onChange={(e) => setHeroQuery(e.target.value)}
                    placeholder="Cari judul buku, nama pengarang, atau subjek..."
                    className="w-full h-12 pl-10 pr-4 bg-white border border-slate-300 rounded-md text-sm text-slate-900 placeholder:text-slate-400 focus:border-forest-900 focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="h-12 px-6 bg-forest-900 hover:bg-forest-800 text-white text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Cari Koleksi
                </button>
              </form>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-500">
                <span>Penelusuran populer:</span>
                {['Arsitektur', 'Nusantara', 'Literasi Informasi', 'Pembelajaran Mesin'].map(
                  (term) => (
                    <button
                      key={term}
                      type="button"
                      onClick={() => onSearchCatalog(term, 'Semua')}
                      className="text-slate-700 hover:text-forest-900 underline decoration-slate-300 underline-offset-4 transition-colors cursor-pointer"
                    >
                      {term}
                    </button>
                  )
                )}
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <figure className="h-full flex flex-col">
              <MediaFrame
                src={LIBRARY_IMAGES.heroHall}
                alt="Atrium ruang baca utama Perpustakaan Pustaka Cendekia dengan rak kayu dan cahaya alami"
                fallbackTitle="Ruang Baca Utama Pustaka Cendekia"
                className="w-full aspect-[16/10] lg:aspect-auto lg:flex-1 rounded-lg border border-slate-200"
              />
              <figcaption className="mt-2.5 text-xs text-slate-500 flex items-center justify-between gap-4">
                <span>Galeri Baca Utama Lantai 1–2, Gedung Pustaka Cendekia</span>
                <span className="font-mono tabular-nums shrink-0">420 kursi baca</span>
              </figcaption>
            </figure>
          </div>
        </div>

        {/* Institutional Proof Metrics Row */}
        <div className="mt-12 pt-8 border-t border-slate-200 grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
          <div>
            <p className="font-serif text-2xl sm:text-3xl font-medium text-slate-950 tabular-nums">
              148.500+
            </p>
            <p className="mt-1 text-sm text-slate-600">Koleksi buku cetak &amp; arsip langka</p>
          </div>
          <div>
            <p className="font-serif text-2xl sm:text-3xl font-medium text-slate-950 tabular-nums">
              62.400+
            </p>
            <p className="mt-1 text-sm text-slate-600">E-book &amp; jurnal ilmiah berlangganan</p>
          </div>
          <div>
            <p className="font-serif text-2xl sm:text-3xl font-medium text-slate-950 tabular-nums">
              420 Kursi
            </p>
            <p className="mt-1 text-sm text-slate-600">Ruang baca tenang &amp; ruang diskusi</p>
          </div>
          <div>
            <p className="font-serif text-2xl sm:text-3xl font-medium text-slate-950 tabular-nums">
              Rp 0
            </p>
            <p className="mt-1 text-sm text-slate-600">Biaya pendaftaran keanggotaan umum</p>
          </div>
        </div>
      </section>

      {/* Kategori Koleksi */}
      <section className="border-t border-slate-200 bg-slate-50/70 py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div className="max-w-2xl">
              <p className="text-xs font-medium text-forest-900 mb-2">Klasifikasi Subjek</p>
              <h2 className="font-serif text-3xl font-medium text-slate-950">
                Kategori Koleksi Utama
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onSearchCatalog('', 'Semua')}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-forest-900 hover:text-forest-800 whitespace-nowrap cursor-pointer"
            >
              <span>Jelajahi seluruh katalog</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border-t border-l border-slate-200 bg-white">
            {CATEGORY_SUMMARIES.map((cat) => {
              const count = books.filter((b) => b.category === cat.name).length;
              return (
                <button
                  key={cat.name}
                  type="button"
                  onClick={() => onSearchCatalog('', cat.name)}
                  className="group text-left p-6 border-r border-b border-slate-200 hover:bg-forest-50/60 transition-colors flex flex-col justify-between min-h-[168px] cursor-pointer"
                >
                  <div>
                    <div className="flex items-center justify-between text-xs font-mono text-slate-500 mb-3 tabular-nums">
                      <span>DDC {cat.deweyRange}</span>
                      <span>{count} judul katalog</span>
                    </div>
                    <h3 className="font-serif text-lg font-medium text-slate-950 group-hover:text-forest-900 transition-colors">
                      {cat.name}
                    </h3>
                    <p className="mt-2 text-sm text-slate-600 leading-relaxed line-clamp-2">
                      {cat.summary}
                    </p>
                  </div>
                  <span className="mt-4 inline-flex items-center gap-1 text-xs font-medium text-forest-900">
                    Lihat koleksi
                    <ArrowRight
                      className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Buku Populer & Rekomendasi */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-forest-900 mb-2">Pilihan Pustakawan</p>
            <h2 className="font-serif text-3xl font-medium text-slate-950">
              Buku Populer &amp; Rekomendasi
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('catalog')}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-forest-900 hover:text-forest-800 whitespace-nowrap cursor-pointer"
          >
            <span>Lihat semua {books.length} judul pilihan</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {featuredBooks.map((book) => (
            <article key={book.id} className="group flex flex-col">
              <button
                type="button"
                onClick={() => onSelectBook(book.id)}
                className="text-left block w-full cursor-pointer"
              >
                <div className="rounded-md overflow-hidden border border-slate-200 transition-transform duration-200 group-hover:-translate-y-1">
                  <BookCover book={book} size="md" />
                </div>
                <div className="mt-4 space-y-1.5">
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span className="truncate">{book.category}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums shrink-0">{book.year}</span>
                  </div>
                  <h3 className="font-serif text-lg font-medium text-slate-950 group-hover:text-forest-900 transition-colors leading-snug">
                    {book.title}
                  </h3>
                  <p className="text-sm text-slate-600">{book.author}</p>
                  <div className="pt-1 flex items-center gap-1.5 text-xs font-medium">
                    {book.status === 'Tersedia' ? (
                      <span className="inline-flex items-center gap-1 text-forest-900">
                        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                        Tersedia ({book.collectionType === 'E-Book' ? 'Akses Digital' : `${book.availableCopies} eksemplar`})
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-slate-600">
                        <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                        {book.status}
                      </span>
                    )}
                  </div>
                </div>
              </button>
            </article>
          ))}
        </div>
      </section>

      {/* Ringkasan Layanan Perpustakaan */}
      <section className="border-t border-slate-200 bg-white py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-4 space-y-4">
              <p className="text-xs font-medium text-forest-900">Layanan Pemustaka</p>
              <h2 className="font-serif text-3xl font-medium text-slate-950">
                Mendampingi setiap tahap pencarian informasi Anda.
              </h2>
              <p className="text-sm leading-relaxed text-slate-600">
                Dari peminjaman koleksi harian hingga penelusuran literatur ilmiah bersama
                pustakawan subjek, seluruh layanan inti tersedia bagi masyarakat dan akademisi.
              </p>
              <div className="pt-2 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => onNavigate('services')}
                  className="px-4 py-2.5 bg-forest-900 hover:bg-forest-800 text-white text-sm font-medium rounded-md transition-colors cursor-pointer"
                >
                  Seluruh Layanan
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('eresources')}
                  className="px-4 py-2.5 border border-slate-300 hover:border-slate-900 text-slate-900 text-sm font-medium rounded-md transition-colors cursor-pointer"
                >
                  Akses E-Resources
                </button>
              </div>
            </div>

            <div className="lg:col-span-8 divide-y divide-slate-200 border-t border-b border-slate-200">
              {SERVICES_DATA.map((service) => (
                <div
                  key={service.id}
                  className="py-5 flex flex-col sm:flex-row sm:items-baseline justify-between gap-3 sm:gap-8"
                >
                  <div className="sm:w-5/12">
                    <button
                      type="button"
                      onClick={() => onNavigate('services')}
                      className="font-serif text-lg font-medium text-slate-950 hover:text-forest-900 text-left transition-colors cursor-pointer"
                    >
                      <span className="font-mono text-sm text-forest-900 mr-2.5 tabular-nums">
                        {service.index}
                      </span>
                      {service.name}
                    </button>
                  </div>
                  <p className="sm:w-7/12 text-sm text-slate-600 leading-relaxed">
                    {service.shortDesc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Berita & Kegiatan Terbaru (3-Tier Editorial Salience) */}
      <section className="border-t border-slate-200 bg-slate-50/70 py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-medium text-forest-900 mb-2">Agenda &amp; Publikasi</p>
              <h2 className="font-serif text-3xl font-medium text-slate-950">
                Berita &amp; Kegiatan Terbaru
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('news')}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-forest-900 hover:text-forest-800 whitespace-nowrap cursor-pointer"
            >
              <span>Arsip berita &amp; agenda</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
            {/* Tier 1: Lead Story */}
            <article className="lg:col-span-7 bg-white border border-slate-200 rounded-lg overflow-hidden flex flex-col">
              <button
                type="button"
                onClick={() => onSelectNews(leadNews.id)}
                className="text-left group flex flex-col flex-1 cursor-pointer"
              >
                <MediaFrame
                  src={leadNews.image}
                  alt={leadNews.title}
                  fallbackTitle={leadNews.title}
                  className="w-full aspect-[16/10]"
                />
                <div className="p-6 sm:p-8 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className="font-medium text-forest-900">{leadNews.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{leadNews.date}</span>
                      <span aria-hidden="true">·</span>
                      <span>{leadNews.readTime}</span>
                    </div>
                    <h3 className="font-serif text-2xl font-medium text-slate-950 group-hover:text-forest-900 transition-colors leading-snug">
                      {leadNews.title}
                    </h3>
                    <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                      {leadNews.deck}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-sm font-medium text-forest-900 pt-2">
                    Baca selengkapnya &amp; pendaftaran
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </span>
                </div>
              </button>
            </article>

            {/* Tier 2 & 3: Secondary Features + Announcements */}
            <div className="lg:col-span-5 flex flex-col justify-between gap-6">
              <div className="space-y-6">
                {secondaryNews.map((item) => (
                  <article
                    key={item.id}
                    className="bg-white border border-slate-200 rounded-lg overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() => onSelectNews(item.id)}
                      className="w-full text-left group grid grid-cols-1 sm:grid-cols-12 items-stretch cursor-pointer"
                    >
                      <div className="sm:col-span-4">
                        <MediaFrame
                          src={item.image}
                          alt={item.title}
                          fallbackTitle={item.title}
                          className="w-full aspect-[4/3] sm:aspect-auto sm:h-full"
                        />
                      </div>
                      <div className="sm:col-span-8 p-5 space-y-2">
                        <div className="flex items-center gap-2 text-xs text-slate-500">
                          <span className="font-medium text-forest-900">{item.category}</span>
                          <span aria-hidden="true">·</span>
                          <span>{item.date}</span>
                        </div>
                        <h3 className="font-serif text-base font-medium text-slate-950 group-hover:text-forest-900 transition-colors leading-snug">
                          {item.title}
                        </h3>
                      </div>
                    </button>
                  </article>
                ))}
              </div>

              <div className="border-t border-slate-200 pt-5 space-y-4">
                <p className="text-xs font-medium text-slate-500">Artikel &amp; Pengumuman Terbaru</p>
                {recentAnnouncements.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelectNews(item.id)}
                    className="block w-full text-left group cursor-pointer"
                  >
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <span className="text-forest-900 font-medium">{item.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{item.date}</span>
                    </div>
                    <p className="mt-1 font-serif text-base text-slate-900 group-hover:text-forest-900 transition-colors">
                      {item.title}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Jam Operasional & Informasi Kunjungan */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 lg:pt-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start border border-slate-200 rounded-lg p-6 sm:p-10 bg-white">
          <div className="lg:col-span-5 space-y-4">
            <p className="text-xs font-medium text-forest-900">Kunjungan Perpustakaan</p>
            <h2 className="font-serif text-3xl font-medium text-slate-950">
              Jam Operasional &amp; Lokasi
            </h2>
            <p className="text-sm leading-relaxed text-slate-600">
              Gedung perpustakaan berjarak 4 menit berjalan kaki dari Halte TransJakarta Balai Kota
              dan mudah dijangkau melalui transportasi umum. Ruang baca terbuka bagi anggota maupun
              pengunjung harian.
            </p>
            <div className="pt-2 space-y-1 text-sm text-slate-700">
              <p className="font-medium text-slate-950">{INSTITUTION_CONTACT.address}</p>
              <p className="font-mono text-xs text-slate-500 tabular-nums">
                Telepon: {INSTITUTION_CONTACT.phone} · Email: {INSTITUTION_CONTACT.email}
              </p>
            </div>
            <div className="pt-3">
              <button
                type="button"
                onClick={() => onNavigate('contact')}
                className="px-5 py-2.5 bg-navy-950 hover:bg-navy-900 text-white text-sm font-medium rounded-md transition-colors cursor-pointer"
              >
                Lihat Peta &amp; Kirim Pesan
              </button>
            </div>
          </div>

          <div className="lg:col-span-7">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs text-slate-500">
                  <th className="py-3 font-medium">Hari</th>
                  <th className="py-3 font-medium">Jam Layanan</th>
                  <th className="py-3 font-medium hidden sm:table-cell">Keterangan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {OPERATING_HOURS.map((row) => (
                  <tr key={row.day}>
                    <td className="py-3.5 pr-4 font-medium text-slate-900">{row.day}</td>
                    <td className="py-3.5 pr-4 font-mono text-xs sm:text-sm text-forest-900 tabular-nums whitespace-nowrap">
                      {row.hours}
                    </td>
                    <td className="py-3.5 text-slate-600 hidden sm:table-cell">{row.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
}
