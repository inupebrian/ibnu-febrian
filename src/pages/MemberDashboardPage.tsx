import { FormEvent, useEffect, useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  BookOpen,
  Calendar,
  CheckCircle2,
  CreditCard,
  ExternalLink,
  FileText,
  LogIn,
  LogOut,
  Mail,
  Shield,
  Trash2,
  UserCheck,
} from 'lucide-react';
import { CATEGORY_SUMMARIES, NEWS_DATA } from '../data/libraryData';
import { FIREBASE_AUTH_DOMAINS_URL } from '../lib/firebase';
import {
  Book,
  ContactSubmission,
  PageId,
  ReservationRecord,
  ServiceRequestRecord,
} from '../types/library';
import { useAuth } from '../context/AuthContext';
import { useAccessibility } from '../context/AccessibilityContext';
import { BookCover } from '../components/BookCover';

interface MemberDashboardPageProps {
  books: Book[];
  savedBookIds: string[];
  reservations: ReservationRecord[];
  serviceRequests: ServiceRequestRecord[];
  contactSubmissions: ContactSubmission[];
  registeredEventIds: string[];
  onSelectBook: (bookId: string) => void;
  onSelectNews: (newsId: string) => void;
  onToggleSaveBook: (bookId: string) => void;
  onCancelReservation: (reservationId: string) => void;
  onNavigate: (page: PageId) => void;
}

export function MemberDashboardPage({
  books,
  savedBookIds,
  reservations,
  serviceRequests,
  contactSubmissions,
  registeredEventIds,
  onSelectBook,
  onSelectNews,
  onToggleSaveBook,
  onCancelReservation,
  onNavigate,
}: MemberDashboardPageProps) {
  const {
    user,
    memberProfile,
    isSignedIn,
    isLocalSession,
    isAdmin,
    setActiveMode,
    authReady,
    authLoading,
    authError,
    authErrorCode,
    signInWithGoogle,
    startLocalSession,
    signOutUser,
    updateMemberProfile,
  } = useAuth();
  const { announce } = useAccessibility();

  const [displayName, setDisplayName] = useState('');
  const [institution, setInstitution] = useState('');
  const [preferredCategory, setPreferredCategory] = useState('Semua');
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileSavedNotice, setProfileSavedNotice] = useState(false);

  useEffect(() => {
    if (!memberProfile) return;
    setDisplayName(memberProfile.displayName);
    setInstitution(memberProfile.institution);
    setPreferredCategory(memberProfile.preferredCategory || 'Semua');
  }, [memberProfile]);

  const savedBooks = books.filter((b) => savedBookIds.includes(b.id));
  const registeredEvents = NEWS_DATA.filter((n) => registeredEventIds.includes(n.id));
  const activeReservationsCount = reservations.filter(
    (r) => r.status !== 'Dibatalkan' && r.status !== 'Dikembalikan'
  ).length;

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    if (!memberProfile) return;
    setSavingProfile(true);
    setProfileSavedNotice(false);
    try {
      await updateMemberProfile({
        displayName,
        institution,
        preferredCategory,
      });
      setProfileSavedNotice(true);
      announce('Profil anggota berhasil diperbarui');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleSwitchToAdmin = () => {
    setActiveMode('admin');
    onNavigate('admin');
    announce('Beralih ke Mode Admin');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14 space-y-10">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 pb-6 border-b border-[#E2E8F0] dark:border-[#243A59]">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold text-[#245B91] dark:text-sky-300">
            Mode Anggota · Portal Pemustaka
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#142B4A] dark:text-white">
            Dasbor Anggota Perpustakaan
          </h1>
          <p className="text-sm text-[#64748B] dark:text-slate-300 max-w-2xl">
            Kelola kartu keanggotaan digital, daftar baca tersimpan, status persetujuan peminjaman,
            dan riwayat pengajuan layanan Anda.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {isAdmin && (
            <button
              type="button"
              onClick={handleSwitchToAdmin}
              className="inline-flex items-center gap-2 px-4 py-2.5 border border-[#245B91] dark:border-sky-400 text-[#142B4A] dark:text-sky-200 hover:bg-[#142B4A] hover:text-white dark:hover:bg-[#245B91] text-xs sm:text-sm font-semibold rounded-xl transition-colors cursor-pointer"
            >
              <Shield className="w-4 h-4" aria-hidden="true" />
              <span>Buka Mode Admin</span>
            </button>
          )}

          {isSignedIn && (
            <button
              type="button"
              onClick={() => void signOutUser()}
              disabled={authLoading}
              className="inline-flex items-center gap-2 px-4 py-2.5 border border-[#E2E8F0] dark:border-[#243A59] hover:border-red-400 text-xs sm:text-sm font-semibold text-[#172B45] dark:text-slate-200 hover:text-red-700 dark:hover:text-red-300 rounded-xl transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" aria-hidden="true" />
              <span>Keluar</span>
            </button>
          )}
        </div>
      </div>

      {/* Sign-In Gate / Member Identity Card */}
      {!authReady ? (
        <div className="p-8 bg-white dark:bg-[#112036] border border-[#E2E8F0] dark:border-[#243A59] rounded-xl text-sm text-[#64748B] dark:text-slate-300">
          Memeriksa status sesi akun Anda...
        </div>
      ) : !isSignedIn ? (
        <section
          aria-labelledby="member-signin-heading"
          className="bg-white dark:bg-[#112036] border border-[#E2E8F0] dark:border-[#243A59] rounded-2xl p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
        >
          <div className="lg:col-span-7 space-y-4">
            <p className="text-xs font-semibold text-[#245B91] dark:text-sky-300">
              Autentikasi Akun Pustaka Cendekia
            </p>
            <h2
              id="member-signin-heading"
              className="text-xl sm:text-2xl font-bold text-[#142B4A] dark:text-white"
            >
              Masuk untuk Menyinkronkan Keanggotaan &amp; Peminjaman
            </h2>
            <p className="text-sm text-[#64748B] dark:text-slate-300 leading-relaxed">
              Masuk menggunakan akun Google Anda untuk memperoleh nomor kartu anggota digital
              otomatis, memantau persetujuan reservasi dari pustakawan secara langsung, serta
              menyimpan daftar baca lintas perangkat. Akun admin yang terdaftar juga dapat beralih
              ke Mode Admin setelah masuk.
            </p>

            {authError && (
              <div
                role="alert"
                className="space-y-2 text-xs font-medium text-amber-950 dark:text-amber-100 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 rounded-xl p-3.5"
              >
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

            <div className="pt-2 flex flex-wrap items-center gap-3">
              <button
                type="button"
                data-hc-primary="true"
                disabled={authLoading}
                onClick={() => void signInWithGoogle()}
                className="inline-flex items-center gap-2.5 px-6 py-3 bg-[#142B4A] hover:bg-[#245B91] dark:bg-[#245B91] dark:hover:bg-[#3370AB] text-white text-sm font-semibold rounded-xl transition-colors cursor-pointer disabled:opacity-60"
              >
                <LogIn className="w-4 h-4" aria-hidden="true" />
                <span>{authLoading ? 'Menghubungkan...' : 'Masuk dengan Akun Google'}</span>
              </button>

              <button
                type="button"
                onClick={() => startLocalSession('member')}
                className="px-4 py-3 border border-[#CBD5E1] dark:border-[#243A59] hover:border-[#245B91] text-xs sm:text-sm font-semibold text-[#142B4A] dark:text-white rounded-xl transition-colors cursor-pointer"
              >
                Coba Mode Anggota (Lokal)
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 bg-[#F7F9FC] dark:bg-[#0B1524] border border-[#E2E8F0] dark:border-[#243A59] rounded-xl p-6 space-y-4">
            <h3 className="text-sm font-bold text-[#142B4A] dark:text-white">
              Fasilitas Mode Anggota
            </h3>
            <ul className="space-y-3 text-xs sm:text-sm text-[#64748B] dark:text-slate-300">
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#245B91] dark:text-sky-300 shrink-0 mt-0.5" />
                <span>Kartu anggota digital resmi dengan nomor anggota unik.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#245B91] dark:text-sky-300 shrink-0 mt-0.5" />
                <span>Pemantauan status reservasi buku (Menunggu, Disetujui, Diambil, Dikembalikan).</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#245B91] dark:text-sky-300 shrink-0 mt-0.5" />
                <span>Daftar baca tersimpan dan riwayat pengajuan layanan tersinkronisasi.</span>
              </li>
            </ul>
          </div>
        </section>
      ) : (
        /* Signed-in Member Identity & Profile Form */
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Digital Member Card */}
          <div className="lg:col-span-5 bg-[#142B4A] dark:bg-[#0D1B30] text-white border border-[#243A59] rounded-2xl p-6 sm:p-7 space-y-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold text-sky-300">
                  Kartu Anggota Digital · {isLocalSession ? 'Pratinjau Lokal' : 'Pustaka Cendekia'}
                </p>
                <h2 className="text-xl font-bold mt-1">
                  {memberProfile?.displayName || user?.displayName || 'Anggota'}
                </h2>
                <p className="text-xs text-slate-300 mt-0.5">
                  {memberProfile?.email || user?.email}
                </p>
              </div>
              <CreditCard className="w-6 h-6 text-sky-300 shrink-0" aria-hidden="true" />
            </div>

            <dl className="grid grid-cols-2 gap-4 pt-4 border-t border-white/15 text-xs">
              <div>
                <dt className="text-slate-300">Nomor Anggota</dt>
                <dd className="font-mono text-sm font-bold text-white mt-0.5 tabular-nums">
                  {memberProfile?.memberNumber || 'Memuat...'}
                </dd>
              </div>
              <div>
                <dt className="text-slate-300">Peran &amp; Status</dt>
                <dd className="font-semibold text-sky-200 mt-0.5">
                  {isAdmin ? 'Admin Pustakawan' : 'Anggota'} · {memberProfile?.status || 'Aktif'}
                </dd>
              </div>
              <div>
                <dt className="text-slate-300">Terdaftar Sejak</dt>
                <dd className="font-mono text-white mt-0.5">
                  {memberProfile?.createdAtLabel || '-'}
                </dd>
              </div>
              <div>
                <dt className="text-slate-300">Aktivitas Aktif</dt>
                <dd className="font-mono text-white mt-0.5 tabular-nums">
                  {activeReservationsCount} reservasi · {savedBooks.length} tersimpan
                </dd>
              </div>
            </dl>

            {memberProfile?.status === 'Nonaktif' && (
              <p className="text-xs bg-amber-500/20 border border-amber-300/40 text-amber-100 rounded-lg p-3">
                Keanggotaan Anda sedang dinonaktifkan sementara oleh admin. Hubungi pustakawan
                untuk mengaktifkan kembali layanan peminjaman.
              </p>
            )}
          </div>

          {/* Profile Settings Form */}
          <form
            onSubmit={handleSaveProfile}
            className="lg:col-span-7 bg-white dark:bg-[#112036] border border-[#E2E8F0] dark:border-[#243A59] rounded-2xl p-6 space-y-5"
          >
            <div className="flex items-center justify-between gap-4 border-b border-[#E2E8F0] dark:border-[#243A59] pb-4">
              <div className="flex items-center gap-2">
                <UserCheck className="w-4 h-4 text-[#245B91] dark:text-sky-300" aria-hidden="true" />
                <h2 className="text-base font-bold text-[#142B4A] dark:text-white">
                  Informasi Profil Anggota
                </h2>
              </div>
              {profileSavedNotice && (
                <span className="text-xs font-semibold text-[#245B91] dark:text-sky-300">
                  Perubahan tersimpan
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="member-display-name"
                  className="block text-xs font-semibold text-[#172B45] dark:text-slate-200 mb-1.5"
                >
                  Nama Lengkap
                </label>
                <input
                  id="member-display-name"
                  type="text"
                  required
                  maxLength={100}
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="w-full h-11 px-3.5 bg-[#F7F9FC] dark:bg-[#0B1524] border border-[#CBD5E1] dark:border-[#243A59] rounded-lg text-sm text-[#172B45] dark:text-white focus:border-[#245B91] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="member-institution"
                  className="block text-xs font-semibold text-[#172B45] dark:text-slate-200 mb-1.5"
                >
                  Institusi / Fakultas / Komunitas (Opsional)
                </label>
                <input
                  id="member-institution"
                  type="text"
                  maxLength={120}
                  value={institution}
                  onChange={(e) => setInstitution(e.target.value)}
                  placeholder="Contoh: Universitas Nusantara / Masyarakat Umum"
                  className="w-full h-11 px-3.5 bg-[#F7F9FC] dark:bg-[#0B1524] border border-[#CBD5E1] dark:border-[#243A59] rounded-lg text-sm text-[#172B45] dark:text-white focus:border-[#245B91] focus:outline-none"
                />
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="flex-1 max-w-xs">
                <label
                  htmlFor="member-preferred-category"
                  className="block text-xs font-semibold text-[#172B45] dark:text-slate-200 mb-1.5"
                >
                  Bidang Minat Bacaan Utama
                </label>
                <select
                  id="member-preferred-category"
                  value={preferredCategory}
                  onChange={(e) => setPreferredCategory(e.target.value)}
                  className="w-full h-11 px-3 bg-[#F7F9FC] dark:bg-[#0B1524] border border-[#CBD5E1] dark:border-[#243A59] rounded-lg text-sm text-[#172B45] dark:text-white focus:border-[#245B91] focus:outline-none"
                >
                  <option value="Semua">Semua Bidang Ilmu</option>
                  {CATEGORY_SUMMARIES.map((cat) => (
                    <option key={cat.name} value={cat.name}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                data-hc-primary="true"
                disabled={savingProfile}
                className="h-11 px-5 bg-[#142B4A] hover:bg-[#245B91] dark:bg-[#245B91] dark:hover:bg-[#3370AB] text-white text-sm font-semibold rounded-xl transition-colors cursor-pointer disabled:opacity-60"
              >
                {savingProfile ? 'Menyimpan...' : 'Simpan Profil'}
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Member Activity Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Reservations & Service Requests */}
        <div className="lg:col-span-7 space-y-8">
          {/* Reservations */}
          <section className="bg-white dark:bg-[#112036] border border-[#E2E8F0] dark:border-[#243A59] rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between gap-4 border-b border-[#E2E8F0] dark:border-[#243A59] pb-4">
              <h2 className="text-base font-bold text-[#142B4A] dark:text-white flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-[#245B91] dark:text-sky-300" aria-hidden="true" />
                <span>Reservasi &amp; Peminjaman Saya ({reservations.length})</span>
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('catalog')}
                className="text-xs font-semibold text-[#245B91] dark:text-sky-300 hover:underline cursor-pointer"
              >
                Pinjam Buku Baru
              </button>
            </div>

            {reservations.length === 0 ? (
              <div className="py-6 text-center space-y-2">
                <p className="text-sm text-[#64748B] dark:text-slate-300">
                  Belum ada reservasi peminjaman buku.
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('catalog')}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#245B91] dark:text-sky-300 hover:underline cursor-pointer"
                >
                  <span>Telusuri Katalog Koleksi</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            ) : (
              <ul className="divide-y divide-[#E2E8F0] dark:divide-[#243A59]">
                {reservations.map((res) => {
                  const status = res.status || 'Menunggu';
                  const canCancel = status === 'Menunggu';
                  return (
                    <li key={res.id} className="py-4 first:pt-1 last:pb-1 space-y-2">
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                        <div className="min-w-0 space-y-1">
                          <button
                            type="button"
                            onClick={() => onSelectBook(res.bookId)}
                            className="text-sm font-bold text-[#142B4A] dark:text-white hover:text-[#245B91] dark:hover:text-sky-300 text-left cursor-pointer"
                          >
                            {res.bookTitle}
                          </button>
                          <p className="text-xs text-[#64748B] dark:text-slate-400 font-mono">
                            {res.id} · No. Panggil {res.callNumber} · Ambil: {res.pickupDate}
                          </p>
                        </div>

                        <div className="flex items-center gap-3 shrink-0">
                          <span className="text-xs font-semibold text-[#245B91] dark:text-sky-300">
                            Status: {status}
                          </span>
                          {canCancel && (
                            <button
                              type="button"
                              onClick={() => onCancelReservation(res.id)}
                              className="inline-flex items-center gap-1 text-xs font-medium text-red-700 dark:text-red-300 hover:underline cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Batalkan</span>
                            </button>
                          )}
                        </div>
                      </div>

                      {res.adminNote && (
                        <p className="text-xs text-[#172B45] dark:text-slate-200 bg-[#F7F9FC] dark:bg-[#0B1524] border border-[#E2E8F0] dark:border-[#243A59] rounded-lg px-3 py-2">
                          <span className="font-semibold">Catatan Pustakawan:</span> {res.adminNote}
                        </p>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          {/* Service Requests */}
          <section className="bg-white dark:bg-[#112036] border border-[#E2E8F0] dark:border-[#243A59] rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between gap-4 border-b border-[#E2E8F0] dark:border-[#243A59] pb-4">
              <h2 className="text-base font-bold text-[#142B4A] dark:text-white flex items-center gap-2">
                <FileText className="w-4 h-4 text-[#245B91] dark:text-sky-300" aria-hidden="true" />
                <span>Pengajuan Layanan ({serviceRequests.length})</span>
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('services')}
                className="text-xs font-semibold text-[#245B91] dark:text-sky-300 hover:underline cursor-pointer"
              >
                Ajukan Layanan
              </button>
            </div>

            {serviceRequests.length === 0 ? (
              <p className="text-sm text-[#64748B] dark:text-slate-300 py-2">
                Belum ada permohonan layanan yang dikirim.
              </p>
            ) : (
              <ul className="divide-y divide-[#E2E8F0] dark:divide-[#243A59]">
                {serviceRequests.map((sr) => (
                  <li key={sr.id} className="py-3.5 space-y-1.5">
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-sm font-semibold text-[#142B4A] dark:text-white">
                        {sr.serviceName}
                      </p>
                      <span className="text-xs font-semibold text-[#245B91] dark:text-sky-300">
                        {sr.status || 'Menunggu'}
                      </span>
                    </div>
                    <p className="text-xs text-[#64748B] dark:text-slate-400 font-mono">
                      {sr.id} · {sr.createdAt}
                    </p>
                    <p className="text-xs text-[#64748B] dark:text-slate-300">{sr.notes}</p>
                    {sr.adminNote && (
                      <p className="text-xs text-[#172B45] dark:text-slate-200 bg-[#F7F9FC] dark:bg-[#0B1524] border border-[#E2E8F0] dark:border-[#243A59] rounded-lg px-3 py-2">
                        <span className="font-semibold">Tanggapan Admin:</span> {sr.adminNote}
                      </p>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Contact Messages */}
          {contactSubmissions.length > 0 && (
            <section className="bg-white dark:bg-[#112036] border border-[#E2E8F0] dark:border-[#243A59] rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between gap-4 border-b border-[#E2E8F0] dark:border-[#243A59] pb-4">
                <h2 className="text-base font-bold text-[#142B4A] dark:text-white flex items-center gap-2">
                  <Mail className="w-4 h-4 text-[#245B91] dark:text-sky-300" aria-hidden="true" />
                  <span>Pesan ke Pustakawan ({contactSubmissions.length})</span>
                </h2>
              </div>
              <ul className="divide-y divide-[#E2E8F0] dark:divide-[#243A59]">
                {contactSubmissions.map((msg) => (
                  <li key={msg.id} className="py-3.5 space-y-1.5">
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-sm font-semibold text-[#142B4A] dark:text-white">
                        {msg.subject}
                      </p>
                      <span className="text-xs font-semibold text-[#245B91] dark:text-sky-300">
                        {msg.status || 'Baru'}
                      </span>
                    </div>
                    <p className="text-xs text-[#64748B] dark:text-slate-400">
                      {msg.topic} · {msg.createdAt}
                    </p>
                    {msg.adminReply && (
                      <p className="text-xs text-[#172B45] dark:text-slate-200 bg-[#F7F9FC] dark:bg-[#0B1524] border border-[#E2E8F0] dark:border-[#243A59] rounded-lg px-3 py-2">
                        <span className="font-semibold">Balasan Pustakawan:</span> {msg.adminReply}
                      </p>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        {/* Right Column: Saved Reading List & Registered Events */}
        <div className="lg:col-span-5 space-y-8">
          <section className="bg-white dark:bg-[#112036] border border-[#E2E8F0] dark:border-[#243A59] rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between gap-4 border-b border-[#E2E8F0] dark:border-[#243A59] pb-4">
              <h2 className="text-base font-bold text-[#142B4A] dark:text-white flex items-center gap-2">
                <Bookmark className="w-4 h-4 text-[#245B91] dark:text-sky-300" aria-hidden="true" />
                <span>Daftar Baca Tersimpan ({savedBooks.length})</span>
              </h2>
            </div>

            {savedBooks.length === 0 ? (
              <p className="text-sm text-[#64748B] dark:text-slate-300 py-2">
                Belum ada koleksi yang ditandai. Klik simpan pada halaman Katalog atau Detail Buku.
              </p>
            ) : (
              <ul className="divide-y divide-[#E2E8F0] dark:divide-[#243A59]">
                {savedBooks.map((book) => (
                  <li key={book.id} className="py-3.5 flex items-center gap-3.5">
                    <button
                      type="button"
                      onClick={() => onSelectBook(book.id)}
                      className="w-12 shrink-0 rounded overflow-hidden border border-[#E2E8F0] dark:border-[#243A59] cursor-pointer"
                    >
                      <BookCover book={book} size="sm" />
                    </button>
                    <div className="min-w-0 flex-1">
                      <button
                        type="button"
                        onClick={() => onSelectBook(book.id)}
                        className="text-sm font-semibold text-[#142B4A] dark:text-white hover:text-[#245B91] dark:hover:text-sky-300 truncate block text-left w-full cursor-pointer"
                      >
                        {book.title}
                      </button>
                      <p className="text-xs text-[#64748B] dark:text-slate-400 truncate">
                        {book.author} · {book.status}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onToggleSaveBook(book.id)}
                      aria-label={`Hapus ${book.title} dari daftar baca`}
                      className="text-xs font-medium text-[#64748B] hover:text-red-700 dark:text-slate-400 dark:hover:text-red-300 shrink-0 cursor-pointer"
                    >
                      Hapus
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="bg-white dark:bg-[#112036] border border-[#E2E8F0] dark:border-[#243A59] rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between gap-4 border-b border-[#E2E8F0] dark:border-[#243A59] pb-4">
              <h2 className="text-base font-bold text-[#142B4A] dark:text-white flex items-center gap-2">
                <Calendar className="w-4 h-4 text-[#245B91] dark:text-sky-300" aria-hidden="true" />
                <span>Agenda Kegiatan Diikuti ({registeredEvents.length})</span>
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('news')}
                className="text-xs font-semibold text-[#245B91] dark:text-sky-300 hover:underline cursor-pointer"
              >
                Lihat Agenda
              </button>
            </div>

            {registeredEvents.length === 0 ? (
              <p className="text-sm text-[#64748B] dark:text-slate-300 py-2">
                Anda belum mendaftar pada kegiatan literasi atau lokakarya perpustakaan.
              </p>
            ) : (
              <ul className="divide-y divide-[#E2E8F0] dark:divide-[#243A59]">
                {registeredEvents.map((ev) => (
                  <li key={ev.id} className="py-3">
                    <button
                      type="button"
                      onClick={() => onSelectNews(ev.id)}
                      className="text-left block w-full group cursor-pointer"
                    >
                      <p className="text-sm font-semibold text-[#142B4A] dark:text-white group-hover:text-[#245B91] dark:group-hover:text-sky-300">
                        {ev.title}
                      </p>
                      <p className="text-xs text-[#64748B] dark:text-slate-400 mt-0.5">
                        {ev.eventInfo?.dateLabel || ev.date} · {ev.eventInfo?.venue || 'Perpustakaan'}
                      </p>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
