import { FormEvent, useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  BookmarkCheck,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  MapPin,
} from 'lucide-react';
import { Book, BookCategory, PageId, ReservationRecord } from '../types/library';
import { BookCover } from '../components/BookCover';

interface BookDetailPageProps {
  book: Book;
  relatedBooks: Book[];
  isSaved: boolean;
  existingReservation?: ReservationRecord;
  onToggleSave: (bookId: string) => void;
  onCreateReservation: (record: Omit<ReservationRecord, 'id' | 'createdAt'>) => void;
  onSelectBook: (bookId: string) => void;
  onSearchSubject: (subject: string, category?: BookCategory | 'Semua') => void;
  onNavigate: (page: PageId) => void;
}

type CitationStyle = 'APA' | 'MLA' | 'Chicago';

export function BookDetailPage({
  book,
  relatedBooks,
  isSaved,
  existingReservation,
  onToggleSave,
  onCreateReservation,
  onSelectBook,
  onSearchSubject,
  onNavigate,
}: BookDetailPageProps) {
  const [showReserveForm, setShowReserveForm] = useState(false);
  const [memberName, setMemberName] = useState('');
  const [memberEmail, setMemberEmail] = useState('');
  const [pickupDate, setPickupDate] = useState('2026-12-17');
  const [formError, setFormError] = useState('');
  const [citationStyle, setCitationStyle] = useState<CitationStyle>('APA');
  const [copiedCitation, setCopiedCitation] = useState(false);

  const citationText = (() => {
    if (citationStyle === 'MLA') {
      return `${book.author}. ${book.title}. ${book.publisher}, ${book.year}.`;
    }
    if (citationStyle === 'Chicago') {
      return `${book.author}. ${book.title}. Jakarta: ${book.publisher}, ${book.year}.`;
    }
    return `${book.author} (${book.year}). ${book.title}${
      book.subtitle ? `: ${book.subtitle}` : ''
    }. ${book.publisher}. ISBN ${book.isbn}.`;
  })();

  const handleCopyCitation = async () => {
    try {
      await navigator.clipboard.writeText(citationText);
      setCopiedCitation(true);
      setTimeout(() => setCopiedCitation(false), 2200);
    } catch {
      setCopiedCitation(true);
      setTimeout(() => setCopiedCitation(false), 2200);
    }
  };

  const handleReserveSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!memberName.trim() || !memberEmail.trim()) {
      setFormError('Mohon lengkapi nama lengkap dan alamat email Anda.');
      return;
    }
    setFormError('');
    onCreateReservation({
      bookId: book.id,
      bookTitle: book.title,
      callNumber: book.callNumber,
      memberName: memberName.trim(),
      memberEmail: memberEmail.trim(),
      pickupDate,
    });
    setShowReserveForm(false);
    setMemberName('');
    setMemberEmail('');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
      {/* Breadcrumb */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <nav aria-label="Breadcrumb" className="text-xs text-slate-500 flex items-center gap-2">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="hover:text-forest-900 cursor-pointer"
          >
            Beranda
          </button>
          <span aria-hidden="true">/</span>
          <button
            type="button"
            onClick={() => onNavigate('catalog')}
            className="hover:text-forest-900 cursor-pointer"
          >
            Katalog Koleksi
          </button>
          <span aria-hidden="true">/</span>
          <span className="text-slate-900 font-medium truncate max-w-[260px]">
            {book.title}
          </span>
        </nav>

        <button
          type="button"
          onClick={() => onNavigate('catalog')}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 hover:text-forest-900 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          Kembali ke Katalog
        </button>
      </div>

      {/* Main Accession Split View */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 pb-16 border-b border-slate-200">
        {/* Left Column: Cover Presentation & Primary Actions */}
        <div className="lg:col-span-4 space-y-6">
          <div className="p-6 bg-slate-50 border border-slate-200 rounded-lg">
            <div className="max-w-[280px] mx-auto rounded-md overflow-hidden border border-slate-300/60">
              <BookCover book={book} size="lg" />
            </div>
          </div>

          {/* Availability Summary Box */}
          <div className="border border-slate-200 rounded-lg p-5 space-y-4 bg-white">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs text-slate-500">Status Ketersediaan</p>
                <p className="mt-1 text-sm font-semibold flex items-center gap-1.5">
                  {book.status === 'Tersedia' ? (
                    <span className="inline-flex items-center gap-1.5 text-forest-900">
                      <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                      {book.collectionType === 'E-Book'
                        ? 'Tersedia untuk Akses Digital'
                        : `Tersedia (${book.availableCopies} dari ${book.totalCopies} eksemplar)`}
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 text-slate-700">
                      <Clock className="w-4 h-4" aria-hidden="true" />
                      {book.status}
                    </span>
                  )}
                </p>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 text-xs text-slate-600 flex items-start gap-2">
              <MapPin className="w-4 h-4 text-forest-900 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{book.location}</span>
            </div>

            {existingReservation ? (
              <div className="p-3.5 bg-forest-50 border border-forest-100 rounded-md text-xs text-forest-950 space-y-1">
                <p className="font-semibold">Reservasi Anda telah tercatat</p>
                <p className="font-mono">Kode: {existingReservation.id}</p>
                <p>Jadwal ambil: {existingReservation.pickupDate}</p>
              </div>
            ) : (
              <div className="space-y-2.5 pt-1">
                {book.collectionType === 'E-Book' ? (
                  <button
                    type="button"
                    onClick={() => onNavigate('eresources')}
                    className="w-full py-2.5 px-4 bg-forest-900 hover:bg-forest-800 text-white text-sm font-medium rounded-md transition-colors cursor-pointer"
                  >
                    Baca melalui Portal E-Resources
                  </button>
                ) : book.status === 'Baca di Tempat' ? (
                  <button
                    type="button"
                    onClick={() => setShowReserveForm((prev) => !prev)}
                    className="w-full py-2.5 px-4 bg-navy-950 hover:bg-navy-900 text-white text-sm font-medium rounded-md transition-colors cursor-pointer"
                  >
                    Pesan Meja Baca Referensi
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setShowReserveForm((prev) => !prev)}
                    className="w-full py-2.5 px-4 bg-forest-900 hover:bg-forest-800 text-white text-sm font-medium rounded-md transition-colors cursor-pointer"
                  >
                    {book.status === 'Tersedia'
                      ? 'Ajukan Reservasi Peminjaman'
                      : 'Masuk Daftar Antrean'}
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => onToggleSave(book.id)}
                  className="w-full py-2.5 px-4 border border-slate-300 hover:border-slate-900 text-slate-800 text-sm font-medium rounded-md transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  {isSaved ? (
                    <>
                      <BookmarkCheck className="w-4 h-4 text-forest-900" aria-hidden="true" />
                      <span>Tersimpan di Daftar Baca</span>
                    </>
                  ) : (
                    <>
                      <Bookmark className="w-4 h-4" aria-hidden="true" />
                      <span>Simpan ke Daftar Baca</span>
                    </>
                  )}
                </button>
              </div>
            )}

            {/* Inline Reservation Form */}
            {showReserveForm && !existingReservation && (
              <form
                onSubmit={handleReserveSubmit}
                className="pt-4 border-t border-slate-200 space-y-3"
              >
                <p className="text-xs font-semibold text-slate-900">
                  Formulir Reservasi Pengambilan
                </p>
                {formError && (
                  <p className="text-xs text-red-700" role="alert">
                    {formError}
                  </p>
                )}
                <div>
                  <label htmlFor="res-name" className="block text-xs text-slate-600 mb-1">
                    Nama Lengkap
                  </label>
                  <input
                    id="res-name"
                    type="text"
                    required
                    value={memberName}
                    onChange={(e) => setMemberName(e.target.value)}
                    placeholder="Contoh: Nadia Kusuma"
                    className="w-full h-10 px-3 border border-slate-300 rounded-md text-sm focus:border-forest-900 focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="res-email" className="block text-xs text-slate-600 mb-1">
                    Email Anggota
                  </label>
                  <input
                    id="res-email"
                    type="email"
                    required
                    value={memberEmail}
                    onChange={(e) => setMemberEmail(e.target.value)}
                    placeholder="nama@email.com"
                    className="w-full h-10 px-3 border border-slate-300 rounded-md text-sm focus:border-forest-900 focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="res-date" className="block text-xs text-slate-600 mb-1">
                    Rencana Tanggal Pengambilan
                  </label>
                  <input
                    id="res-date"
                    type="date"
                    value={pickupDate}
                    onChange={(e) => setPickupDate(e.target.value)}
                    className="w-full h-10 px-3 border border-slate-300 rounded-md text-sm font-mono focus:border-forest-900 focus:outline-none"
                  />
                </div>
                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="submit"
                    className="flex-1 py-2 px-3 bg-forest-900 hover:bg-forest-800 text-white text-xs font-medium rounded-md transition-colors cursor-pointer"
                  >
                    Konfirmasi Reservasi
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowReserveForm(false)}
                    className="py-2 px-3 border border-slate-300 text-slate-700 text-xs font-medium rounded-md hover:bg-slate-50 cursor-pointer"
                  >
                    Batal
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>

        {/* Right Column: Bibliographic Record & Content */}
        <div className="lg:col-span-8 space-y-10">
          <header className="space-y-3 border-b border-slate-200 pb-6">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span className="font-mono text-forest-900">{book.callNumber}</span>
              <span aria-hidden="true">·</span>
              <span>{book.collectionType}</span>
              <span aria-hidden="true">·</span>
              <span>{book.category}</span>
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl font-medium text-slate-950 leading-tight">
              {book.title}
            </h1>
            {book.subtitle && (
              <p className="text-base sm:text-lg text-slate-600">{book.subtitle}</p>
            )}
            <p className="text-sm text-slate-700 pt-1">
              Oleh <strong className="font-semibold text-slate-950">{book.author}</strong>
            </p>
          </header>

          {/* Synopsis */}
          <section className="space-y-3">
            <h2 className="font-serif text-xl font-medium text-slate-950">Ringkasan Koleksi</h2>
            <p className="text-base text-slate-700 leading-relaxed max-w-prose">
              {book.synopsis}
            </p>
          </section>

          {/* Accession Bibliographic Metadata Table (dl) */}
          <section className="space-y-3">
            <h2 className="font-serif text-xl font-medium text-slate-950">
              Data Bibliografi
            </h2>
            <dl className="grid grid-cols-1 sm:grid-cols-2 border-t border-slate-200 text-sm">
              {[
                { label: 'Nomor Panggil', value: book.callNumber, mono: true },
                { label: 'ISBN', value: book.isbn, mono: true },
                { label: 'Pengarang', value: book.author, mono: false },
                { label: 'Penerbit', value: book.publisher, mono: false },
                { label: 'Tahun Terbit', value: String(book.year), mono: true },
                { label: 'Edisi', value: book.edition, mono: false },
                { label: 'Deskripsi Fisik', value: `${book.pages} halaman`, mono: true },
                { label: 'Bahasa', value: book.language, mono: false },
                { label: 'Jenis Koleksi', value: book.collectionType, mono: false },
                { label: 'Lokasi Rak', value: book.location, mono: false },
              ].map((row) => (
                <div
                  key={row.label}
                  className="py-3.5 pr-6 border-b border-slate-200 flex flex-col gap-0.5"
                >
                  <dt className="text-xs text-slate-500">{row.label}</dt>
                  <dd
                    className={`text-slate-900 font-medium ${
                      row.mono ? 'font-mono text-xs sm:text-sm tabular-nums' : ''
                    }`}
                  >
                    {row.value}
                  </dd>
                </div>
              ))}
            </dl>
          </section>

          {/* Table of Contents */}
          <section className="space-y-3">
            <h2 className="font-serif text-xl font-medium text-slate-950">
              Ikhtisar Daftar Isi
            </h2>
            <ol className="divide-y divide-slate-200 border-t border-b border-slate-200 text-sm text-slate-700">
              {book.tableOfContents.map((chapter, idx) => (
                <li key={chapter} className="py-3 flex items-baseline gap-4">
                  <span className="font-mono text-xs text-slate-400 tabular-nums">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span>{chapter}</span>
                </li>
              ))}
            </ol>
          </section>

          {/* Subjects & Quick Citation Generator */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-2">
            <section className="space-y-3">
              <h2 className="font-serif text-lg font-medium text-slate-950">
                Subjek Terkait
              </h2>
              <p className="text-xs text-slate-500">
                Pilih subjek untuk menelusuri koleksi serupa di katalog:
              </p>
              <div className="flex flex-wrap gap-x-4 gap-y-2 text-sm">
                {book.subjects.map((subj) => (
                  <button
                    key={subj}
                    type="button"
                    onClick={() => onSearchSubject(subj, 'Semua')}
                    className="text-forest-900 hover:underline underline-offset-4 cursor-pointer"
                  >
                    {subj}
                  </button>
                ))}
              </div>
            </section>

            <section className="space-y-3 p-5 bg-slate-50 border border-slate-200 rounded-lg">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-serif text-lg font-medium text-slate-950">
                  Format Sitasi
                </h2>
                <div className="inline-flex items-center gap-1 p-0.5 bg-white border border-slate-200 rounded">
                  {(['APA', 'MLA', 'Chicago'] as CitationStyle[]).map((style) => (
                    <button
                      key={style}
                      type="button"
                      onClick={() => setCitationStyle(style)}
                      className={`px-2 py-1 text-xs font-medium rounded transition-colors cursor-pointer ${
                        citationStyle === style
                          ? 'bg-forest-900 text-white'
                          : 'text-slate-600 hover:text-slate-950'
                      }`}
                    >
                      {style}
                    </button>
                  ))}
                </div>
              </div>
              <p className="text-xs leading-relaxed text-slate-700 font-mono bg-white p-3 border border-slate-200 rounded">
                {citationText}
              </p>
              <button
                type="button"
                onClick={handleCopyCitation}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-forest-900 hover:underline cursor-pointer"
              >
                {copiedCitation ? (
                  <>
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    Sitasi tersalin ke papan klip
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    Salin sitasi ({citationStyle})
                  </>
                )}
              </button>
            </section>
          </div>
        </div>
      </div>

      {/* Related Books */}
      {relatedBooks.length > 0 && (
        <section className="pt-14">
          <h2 className="font-serif text-2xl font-medium text-slate-950 mb-8">
            Koleksi Terkait Lainnya
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-7">
            {relatedBooks.map((rel) => (
              <button
                key={rel.id}
                type="button"
                onClick={() => onSelectBook(rel.id)}
                className="group text-left flex flex-col cursor-pointer"
              >
                <div className="rounded-md overflow-hidden border border-slate-200 transition-transform duration-200 group-hover:-translate-y-1">
                  <BookCover book={rel} size="sm" />
                </div>
                <div className="mt-3 space-y-1">
                  <p className="text-xs text-slate-500">
                    {rel.category} · {rel.year}
                  </p>
                  <h3 className="font-serif text-base font-medium text-slate-950 group-hover:text-forest-900 transition-colors leading-snug">
                    {rel.title}
                  </h3>
                  <p className="text-xs text-slate-600">{rel.author}</p>
                </div>
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
