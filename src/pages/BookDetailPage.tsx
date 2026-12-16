import { FormEvent, useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  BookmarkCheck,
  BookOpen,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Download,
  Headphones,
  MapPin,
  Pause,
  Play,
  Square,
  Volume2,
} from 'lucide-react';
import { Book, BookCategory, PageId, ReservationRecord } from '../types/library';
import { BookCover } from '../components/BookCover';
import { useAccessibility } from '../context/AccessibilityContext';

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
type ReaderTextSize = 'sm' | 'md' | 'lg' | 'xl';

const READER_SIZE_CLASS: Record<ReaderTextSize, string> = {
  sm: 'text-sm leading-relaxed',
  md: 'text-base leading-relaxed',
  lg: 'text-lg leading-loose',
  xl: 'text-xl leading-loose',
};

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
  const {
    announce,
    speech,
    speakText,
    pauseOrResumeSpeech,
    stopSpeech,
    setSpeechRate,
  } = useAccessibility();

  const [showReserveForm, setShowReserveForm] = useState(false);
  const [memberName, setMemberName] = useState('');
  const [memberEmail, setMemberEmail] = useState('');
  const [pickupDate, setPickupDate] = useState('2026-12-18');
  const [formError, setFormError] = useState('');
  const [citationStyle, setCitationStyle] = useState<CitationStyle>('APA');
  const [copiedCitation, setCopiedCitation] = useState(false);
  const [readerOpen, setReaderOpen] = useState(false);
  const [readerSize, setReaderSize] = useState<ReaderTextSize>('md');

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

  const accessibleScript = `${book.title}. ${
    book.subtitle ? book.subtitle + '. ' : ''
  }Ditulis oleh ${book.author}, diterbitkan oleh ${book.publisher} tahun ${
    book.year
  }. Ringkasan koleksi: ${book.synopsis} Daftar isi utama meliputi: ${book.tableOfContents.join(
    ', '
  )}.`;

  const handleCopyCitation = async () => {
    try {
      await navigator.clipboard.writeText(citationText);
    } catch {
      // Fallback visual confirmation
    }
    setCopiedCitation(true);
    announce(`Sitasi format ${citationStyle} telah disalin`);
    setTimeout(() => setCopiedCitation(false), 2200);
  };

  const handleDownloadAccessibleText = () => {
    const content = [
      `PERPUSTAKAAN PUSTAKA CENDEKIA — RINGKASAN TEKS AKSESIBEL (UTF-8)`,
      `================================================================`,
      `Judul       : ${book.title}`,
      book.subtitle ? `Subjudul    : ${book.subtitle}` : '',
      `Penulis     : ${book.author}`,
      `Penerbit    : ${book.publisher} (${book.year})`,
      `ISBN        : ${book.isbn}`,
      `No. Panggil : ${book.callNumber}`,
      `Lokasi      : ${book.location}`,
      ``,
      `RINGKASAN KOLEKSI`,
      book.synopsis,
      ``,
      `IKHTISAR DAFTAR ISI`,
      ...book.tableOfContents.map((ch, idx) => `${idx + 1}. ${ch}`),
      ``,
      `SITASI (APA)`,
      citationText,
    ]
      .filter(Boolean)
      .join('\n');

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${book.id}-ringkasan-aksesibel.txt`;
    link.click();
    URL.revokeObjectURL(url);
    announce(`Ringkasan teks aksesibel untuk ${book.title} mulai diunduh`);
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
    announce(`Reservasi untuk buku ${book.title} berhasil dicatat`);
    setShowReserveForm(false);
    setMemberName('');
    setMemberEmail('');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
      {/* Breadcrumb */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <nav
          aria-label="Breadcrumb"
          className="text-xs text-[#64748B] dark:text-slate-400 flex items-center gap-2"
        >
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="hover:text-[#142B4A] dark:hover:text-white cursor-pointer"
          >
            Beranda
          </button>
          <span aria-hidden="true">/</span>
          <button
            type="button"
            onClick={() => onNavigate('catalog')}
            className="hover:text-[#142B4A] dark:hover:text-white cursor-pointer"
          >
            Katalog Koleksi
          </button>
          <span aria-hidden="true">/</span>
          <span className="text-[#142B4A] dark:text-white font-semibold truncate max-w-[260px]">
            {book.title}
          </span>
        </nav>

        <button
          type="button"
          onClick={() => onNavigate('catalog')}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#245B91] dark:text-sky-300 hover:underline cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          Kembali ke Katalog
        </button>
      </div>

      {/* Main Split View */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 pb-14 border-b border-[#E2E8F0] dark:border-[#243A59]">
        {/* Left Column: Cover + Availability + Reservation */}
        <div className="lg:col-span-4 space-y-6">
          <div className="p-6 bg-white dark:bg-[#112036] border border-[#E2E8F0] dark:border-[#243A59] rounded-lg">
            <div className="max-w-[260px] mx-auto rounded-md overflow-hidden border border-[#E2E8F0] dark:border-[#243A59]">
              <BookCover book={book} size="lg" />
            </div>
          </div>

          <div className="border border-[#E2E8F0] dark:border-[#243A59] rounded-lg p-5 space-y-4 bg-white dark:bg-[#112036]">
            <div>
              <p className="text-xs text-[#64748B] dark:text-slate-400">Status Ketersediaan</p>
              <p className="mt-1 text-sm font-bold flex items-center gap-1.5">
                {book.status === 'Tersedia' ? (
                  <span className="inline-flex items-center gap-1.5 text-[#142B4A] dark:text-emerald-300">
                    <CheckCircle2
                      className="w-4 h-4 text-[#245B91] dark:text-emerald-300"
                      aria-hidden="true"
                    />
                    {book.collectionType === 'E-Book'
                      ? 'Tersedia untuk Akses Digital'
                      : `Tersedia (${book.availableCopies} dari ${book.totalCopies} eksemplar)`}
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 text-[#64748B] dark:text-slate-300">
                    <Clock className="w-4 h-4" aria-hidden="true" />
                    {book.status}
                  </span>
                )}
              </p>
            </div>

            <div className="pt-3 border-t border-[#E2E8F0] dark:border-[#243A59] text-xs text-[#64748B] dark:text-slate-300 flex items-start gap-2">
              <MapPin
                className="w-4 h-4 text-[#245B91] dark:text-sky-300 shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <span>{book.location}</span>
            </div>

            {existingReservation ? (
              <div
                role="status"
                className="p-3.5 bg-[#E8F1FA] dark:bg-[#182B47] border border-[#245B91]/30 rounded-md text-xs text-[#142B4A] dark:text-slate-100 space-y-1"
              >
                <p className="font-bold">Reservasi Anda telah tercatat</p>
                <p className="font-mono">Kode: {existingReservation.id}</p>
                <p>Jadwal ambil: {existingReservation.pickupDate}</p>
              </div>
            ) : (
              <div className="space-y-2.5 pt-1">
                {book.collectionType === 'E-Book' ? (
                  <button
                    type="button"
                    data-hc-primary="true"
                    onClick={() => onNavigate('eresources')}
                    className="w-full h-11 px-4 bg-[#142B4A] hover:bg-[#245B91] dark:bg-[#245B91] dark:hover:bg-[#3370AB] text-white text-sm font-semibold rounded-md transition-colors cursor-pointer"
                  >
                    Baca melalui Portal E-Resources
                  </button>
                ) : book.status === 'Baca di Tempat' ? (
                  <button
                    type="button"
                    data-hc-primary="true"
                    onClick={() => setShowReserveForm((prev) => !prev)}
                    className="w-full h-11 px-4 bg-[#142B4A] hover:bg-[#245B91] dark:bg-[#245B91] dark:hover:bg-[#3370AB] text-white text-sm font-semibold rounded-md transition-colors cursor-pointer"
                  >
                    Pesan Meja Baca Referensi
                  </button>
                ) : (
                  <button
                    type="button"
                    data-hc-primary="true"
                    onClick={() => setShowReserveForm((prev) => !prev)}
                    className="w-full h-11 px-4 bg-[#142B4A] hover:bg-[#245B91] dark:bg-[#245B91] dark:hover:bg-[#3370AB] text-white text-sm font-semibold rounded-md transition-colors cursor-pointer"
                  >
                    {book.status === 'Tersedia'
                      ? 'Ajukan Reservasi Peminjaman'
                      : 'Masuk Daftar Antrean'}
                  </button>
                )}

                <button
                  type="button"
                  aria-pressed={isSaved}
                  onClick={() => {
                    onToggleSave(book.id);
                    announce(
                      isSaved
                        ? `${book.title} dihapus dari daftar baca`
                        : `${book.title} disimpan ke daftar baca`
                    );
                  }}
                  className="w-full h-11 px-4 border border-[#CBD5E1] dark:border-[#243A59] hover:border-[#142B4A] dark:hover:border-white text-[#142B4A] dark:text-white text-sm font-semibold rounded-md transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  {isSaved ? (
                    <>
                      <BookmarkCheck
                        className="w-4 h-4 text-[#245B91] dark:text-sky-300"
                        aria-hidden="true"
                      />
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

            {showReserveForm && !existingReservation && (
              <form
                onSubmit={handleReserveSubmit}
                className="pt-4 border-t border-[#E2E8F0] dark:border-[#243A59] space-y-3"
              >
                <p className="text-xs font-bold text-[#142B4A] dark:text-white">
                  Formulir Reservasi Pengambilan
                </p>
                {formError && (
                  <p className="text-xs text-red-700 dark:text-red-300" role="alert">
                    {formError}
                  </p>
                )}
                <div>
                  <label
                    htmlFor="res-name"
                    className="block text-xs font-medium text-[#64748B] dark:text-slate-300 mb-1"
                  >
                    Nama Lengkap
                  </label>
                  <input
                    id="res-name"
                    type="text"
                    required
                    value={memberName}
                    onChange={(e) => setMemberName(e.target.value)}
                    placeholder="Contoh: Nadia Kusuma"
                    className="w-full h-10 px-3 bg-white dark:bg-[#0B1524] border border-[#CBD5E1] dark:border-[#243A59] rounded-md text-sm text-[#172B45] dark:text-white focus:border-[#245B91] focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="res-email"
                    className="block text-xs font-medium text-[#64748B] dark:text-slate-300 mb-1"
                  >
                    Email Anggota
                  </label>
                  <input
                    id="res-email"
                    type="email"
                    required
                    value={memberEmail}
                    onChange={(e) => setMemberEmail(e.target.value)}
                    placeholder="nama@email.com"
                    className="w-full h-10 px-3 bg-white dark:bg-[#0B1524] border border-[#CBD5E1] dark:border-[#243A59] rounded-md text-sm text-[#172B45] dark:text-white focus:border-[#245B91] focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="res-date"
                    className="block text-xs font-medium text-[#64748B] dark:text-slate-300 mb-1"
                  >
                    Rencana Tanggal Pengambilan
                  </label>
                  <input
                    id="res-date"
                    type="date"
                    value={pickupDate}
                    onChange={(e) => setPickupDate(e.target.value)}
                    className="w-full h-10 px-3 bg-white dark:bg-[#0B1524] border border-[#CBD5E1] dark:border-[#243A59] rounded-md text-sm font-mono text-[#172B45] dark:text-white focus:border-[#245B91] focus:outline-none"
                  />
                </div>
                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="submit"
                    data-hc-primary="true"
                    className="flex-1 h-10 px-3 bg-[#142B4A] hover:bg-[#245B91] text-white text-xs font-semibold rounded-md transition-colors cursor-pointer"
                  >
                    Konfirmasi Reservasi
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowReserveForm(false)}
                    className="h-10 px-3 border border-[#CBD5E1] dark:border-[#243A59] text-[#172B45] dark:text-slate-200 text-xs font-medium rounded-md hover:bg-slate-50 dark:hover:bg-[#182B47] cursor-pointer"
                  >
                    Batal
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>

        {/* Right Column: Bibliographic Record + Accessible Reading Studio */}
        <div className="lg:col-span-8 space-y-8">
          <header className="space-y-3 border-b border-[#E2E8F0] dark:border-[#243A59] pb-6">
            <p className="text-xs text-[#64748B] dark:text-slate-400">
              <span className="font-mono font-semibold text-[#245B91] dark:text-sky-300">
                {book.callNumber}
              </span>{' '}
              · {book.collectionType} · {book.category}
            </p>
            <h1 className="text-3xl sm:text-4xl font-bold text-[#142B4A] dark:text-white leading-tight">
              {book.title}
            </h1>
            {book.subtitle && (
              <p className="text-base sm:text-lg text-[#64748B] dark:text-slate-300">
                {book.subtitle}
              </p>
            )}
            <p className="text-sm text-[#172B45] dark:text-slate-200 pt-1">
              Penulis:{' '}
              <strong className="font-bold text-[#142B4A] dark:text-white">
                {book.author}
              </strong>
            </p>
          </header>

          {/* Accessible Reading & Audio Controls Panel (Section 5.D) */}
          <section
            aria-labelledby="accessible-reading-heading"
            className="p-5 sm:p-6 bg-white dark:bg-[#112036] border border-[#E2E8F0] dark:border-[#243A59] rounded-lg space-y-4"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2
                  id="accessible-reading-heading"
                  className="text-sm font-bold text-[#142B4A] dark:text-white flex items-center gap-2"
                >
                  <Headphones
                    className="w-4 h-4 text-[#245B91] dark:text-sky-300"
                    aria-hidden="true"
                  />
                  Fitur Baca Aksesibel &amp; Pembaca Suara (Text-to-Speech)
                </h2>
                <p className="text-xs text-[#64748B] dark:text-slate-400 mt-0.5">
                  Dengarkan ringkasan koleksi, buka mode baca teks yang dapat diseleksi, atau unduh
                  ringkasan teks ramah pembaca layar.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {speech.supported &&
                (speech.isSpeaking ? (
                  <>
                    <button
                      type="button"
                      onClick={pauseOrResumeSpeech}
                      className="h-10 px-4 inline-flex items-center gap-2 bg-[#142B4A] hover:bg-[#245B91] dark:bg-[#245B91] text-white text-xs font-semibold rounded-md cursor-pointer"
                    >
                      {speech.isPaused ? (
                        <>
                          <Play className="w-3.5 h-3.5" aria-hidden="true" />
                          Lanjutkan Suara
                        </>
                      ) : (
                        <>
                          <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                          Jeda Suara
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={stopSpeech}
                      className="h-10 px-3.5 inline-flex items-center gap-1.5 border border-[#CBD5E1] dark:border-[#243A59] text-xs font-semibold text-[#172B45] dark:text-slate-200 rounded-md hover:bg-[#F7F9FC] dark:hover:bg-[#182B47] cursor-pointer"
                    >
                      <Square className="w-3.5 h-3.5" aria-hidden="true" />
                      Hentikan
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    data-hc-primary="true"
                    onClick={() => speakText(accessibleScript, book.title)}
                    className="h-10 px-4 inline-flex items-center gap-2 bg-[#142B4A] hover:bg-[#245B91] dark:bg-[#245B91] text-white text-xs font-semibold rounded-md transition-colors cursor-pointer"
                  >
                    <Volume2 className="w-4 h-4" aria-hidden="true" />
                    Dengarkan Ringkasan
                  </button>
                ))}

              <button
                type="button"
                aria-expanded={readerOpen}
                onClick={() => setReaderOpen((prev) => !prev)}
                className="h-10 px-4 inline-flex items-center gap-2 border border-[#245B91] text-[#245B91] dark:border-sky-400 dark:text-sky-300 hover:bg-[#E8F1FA] dark:hover:bg-[#182B47] text-xs font-semibold rounded-md transition-colors cursor-pointer"
              >
                <BookOpen className="w-4 h-4" aria-hidden="true" />
                {readerOpen ? 'Tutup Mode Baca' : 'Mode Baca Teks Aksesibel'}
              </button>

              <button
                type="button"
                onClick={handleDownloadAccessibleText}
                className="h-10 px-4 inline-flex items-center gap-2 border border-[#CBD5E1] dark:border-[#243A59] text-[#172B45] dark:text-slate-200 hover:bg-[#F7F9FC] dark:hover:bg-[#182B47] text-xs font-semibold rounded-md transition-colors cursor-pointer"
              >
                <Download className="w-4 h-4" aria-hidden="true" />
                Unduh Ringkasan (.TXT)
              </button>

              {speech.supported && (
                <div className="inline-flex items-center gap-1.5 text-xs text-[#64748B] dark:text-slate-400 ml-auto">
                  <label htmlFor="tts-rate">Kecepatan:</label>
                  <select
                    id="tts-rate"
                    value={speech.rate}
                    onChange={(e) => setSpeechRate(Number(e.target.value))}
                    className="h-8 px-2 bg-[#F7F9FC] dark:bg-[#0B1524] border border-[#CBD5E1] dark:border-[#243A59] rounded text-xs font-mono text-[#172B45] dark:text-white"
                  >
                    <option value={0.85}>0.85x</option>
                    <option value={1}>1.0x</option>
                    <option value={1.25}>1.25x</option>
                  </select>
                </div>
              )}
            </div>

            {readerOpen && (
              <div className="mt-4 pt-4 border-t border-[#E2E8F0] dark:border-[#243A59] space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="text-xs font-semibold text-[#142B4A] dark:text-white">
                    Pratinjau Teks Digital &amp; Transkrip Ringkas (Teks dapat diseleksi)
                  </p>
                  <div
                    role="group"
                    aria-label="Ukuran teks mode baca"
                    className="inline-flex items-center gap-1 p-1 bg-[#F7F9FC] dark:bg-[#0B1524] border border-[#E2E8F0] dark:border-[#243A59] rounded"
                  >
                    {(
                      [
                        { id: 'sm', label: 'Kecil' },
                        { id: 'md', label: 'Sedang' },
                        { id: 'lg', label: 'Besar' },
                        { id: 'xl', label: 'Ekstra' },
                      ] as { id: ReaderTextSize; label: string }[]
                    ).map((sz) => (
                      <button
                        key={sz.id}
                        type="button"
                        aria-pressed={readerSize === sz.id}
                        onClick={() => setReaderSize(sz.id)}
                        className={`px-2.5 py-1 text-xs font-medium rounded cursor-pointer ${
                          readerSize === sz.id
                            ? 'bg-[#142B4A] text-white dark:bg-[#245B91]'
                            : 'text-[#64748B] dark:text-slate-300'
                        }`}
                      >
                        {sz.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div
                  className={`p-5 rounded-md bg-[#F7F9FC] dark:bg-[#0B1524] border border-[#E2E8F0] dark:border-[#243A59] text-[#172B45] dark:text-slate-100 space-y-4 select-text max-w-prose ${READER_SIZE_CLASS[readerSize]}`}
                >
                  <p className="font-bold text-[#142B4A] dark:text-white">
                    {book.title} — {book.author} ({book.year})
                  </p>
                  <p>{book.synopsis}</p>
                  <p>
                    Pokok bahasan dalam koleksi ini disusun secara sistematis mulai dari{' '}
                    {book.tableOfContents.join('; ')}. Untuk mengakses berkas PDF/UA lengkap
                    berlisensi atau permintaan konversi Braille, silakan gunakan layanan repositori
                    digital institusi atau hubungi Unit Layanan Disabilitas Pustaka Cendekia.
                  </p>
                </div>
              </div>
            )}
          </section>

          {/* Synopsis */}
          <section className="space-y-2.5">
            <h2 className="text-xl font-bold text-[#142B4A] dark:text-white">
              Deskripsi &amp; Ringkasan Koleksi
            </h2>
            <p className="text-base text-[#172B45] dark:text-slate-200 leading-relaxed max-w-prose">
              {book.synopsis}
            </p>
          </section>

          {/* Bibliographic Metadata */}
          <section className="space-y-3">
            <h2 className="text-xl font-bold text-[#142B4A] dark:text-white">
              Metadata Bibliografi Lengkap
            </h2>
            <dl className="grid grid-cols-1 sm:grid-cols-2 border-t border-[#E2E8F0] dark:border-[#243A59] text-sm">
              {[
                { label: 'Nomor Panggil (DDC)', value: book.callNumber, mono: true },
                { label: 'ISBN', value: book.isbn, mono: true },
                { label: 'Penulis', value: book.author, mono: false },
                { label: 'Penerbit', value: book.publisher, mono: false },
                { label: 'Tahun Terbit', value: String(book.year), mono: true },
                { label: 'Edisi', value: book.edition, mono: false },
                { label: 'Deskripsi Fisik', value: `${book.pages} halaman`, mono: true },
                { label: 'Bahasa', value: book.language, mono: false },
                { label: 'Jenis Koleksi', value: book.collectionType, mono: false },
                { label: 'Lokasi Rak / Akses', value: book.location, mono: false },
              ].map((row) => (
                <div
                  key={row.label}
                  className="py-3.5 pr-6 border-b border-[#E2E8F0] dark:border-[#243A59] flex flex-col gap-0.5"
                >
                  <dt className="text-xs text-[#64748B] dark:text-slate-400">{row.label}</dt>
                  <dd
                    className={`text-[#142B4A] dark:text-slate-100 font-semibold ${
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
            <h2 className="text-xl font-bold text-[#142B4A] dark:text-white">
              Ikhtisar Daftar Isi
            </h2>
            <ol className="divide-y divide-[#E2E8F0] dark:divide-[#243A59] border-t border-b border-[#E2E8F0] dark:border-[#243A59] text-sm text-[#172B45] dark:text-slate-200">
              {book.tableOfContents.map((chapter, idx) => (
                <li key={chapter} className="py-3 flex items-baseline gap-4">
                  <span className="font-mono text-xs text-[#245B91] dark:text-sky-300 tabular-nums">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span>{chapter}</span>
                </li>
              ))}
            </ol>
          </section>

          {/* Subjects & Citation Copy */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
            <section className="space-y-3">
              <h2 className="text-lg font-bold text-[#142B4A] dark:text-white">
                Subjek Terkait
              </h2>
              <p className="text-xs text-[#64748B] dark:text-slate-400">
                Pilih subjek untuk menelusuri koleksi serupa di katalog:
              </p>
              <div className="flex flex-wrap gap-x-4 gap-y-2 text-sm">
                {book.subjects.map((subj) => (
                  <button
                    key={subj}
                    type="button"
                    onClick={() => onSearchSubject(subj, 'Semua')}
                    className="font-medium text-[#245B91] dark:text-sky-300 hover:underline underline-offset-4 cursor-pointer"
                  >
                    {subj}
                  </button>
                ))}
              </div>
            </section>

            <section className="space-y-3 p-5 bg-white dark:bg-[#112036] border border-[#E2E8F0] dark:border-[#243A59] rounded-lg">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-base font-bold text-[#142B4A] dark:text-white">
                  Format Sitasi
                </h2>
                <div className="inline-flex items-center gap-1 p-0.5 bg-[#F7F9FC] dark:bg-[#0B1524] border border-[#E2E8F0] dark:border-[#243A59] rounded">
                  {(['APA', 'MLA', 'Chicago'] as CitationStyle[]).map((style) => (
                    <button
                      key={style}
                      type="button"
                      onClick={() => setCitationStyle(style)}
                      className={`px-2 py-1 text-xs font-semibold rounded transition-colors cursor-pointer ${
                        citationStyle === style
                          ? 'bg-[#142B4A] text-white dark:bg-[#245B91]'
                          : 'text-[#64748B] dark:text-slate-300'
                      }`}
                    >
                      {style}
                    </button>
                  ))}
                </div>
              </div>
              <p className="text-xs leading-relaxed text-[#172B45] dark:text-slate-200 font-mono bg-[#F7F9FC] dark:bg-[#0B1524] p-3 border border-[#E2E8F0] dark:border-[#243A59] rounded select-text">
                {citationText}
              </p>
              <button
                type="button"
                onClick={handleCopyCitation}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#245B91] dark:text-sky-300 hover:underline cursor-pointer"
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
        <section className="pt-12">
          <h2 className="text-2xl font-bold text-[#142B4A] dark:text-white mb-6">
            Koleksi Terkait Lainnya
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {relatedBooks.map((rel) => (
              <button
                key={rel.id}
                type="button"
                onClick={() => onSelectBook(rel.id)}
                className="group text-left flex flex-col bg-white dark:bg-[#112036] border border-[#E2E8F0] dark:border-[#243A59] hover:border-[#245B91] dark:hover:border-sky-400 rounded-lg overflow-hidden transition-colors cursor-pointer"
              >
                <BookCover book={rel} size="sm" />
                <div className="p-4 space-y-1">
                  <p className="text-xs text-[#64748B] dark:text-slate-400">
                    {rel.category} · <span className="font-mono">{rel.year}</span>
                  </p>
                  <h3 className="text-sm font-bold text-[#142B4A] dark:text-white group-hover:text-[#245B91] dark:group-hover:text-sky-300 leading-snug">
                    {rel.title}
                  </h3>
                  <p className="text-xs text-[#64748B] dark:text-slate-300">{rel.author}</p>
                </div>
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
