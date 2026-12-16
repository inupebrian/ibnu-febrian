import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  BookOpen,
  FileText,
  LogIn,
  LogOut,
  Shield,
  Trash2,
  UserCheck,
  X,
} from 'lucide-react';
import {
  Book,
  PageId,
  ReservationRecord,
  ServiceRequestRecord,
} from '../types/library';
import { useAuth } from '../context/AuthContext';

interface AccountModalProps {
  isOpen: boolean;
  onClose: () => void;
  books: Book[];
  savedBookIds: string[];
  reservations: ReservationRecord[];
  serviceRequests: ServiceRequestRecord[];
  onSelectBook: (bookId: string) => void;
  onCancelReservation: (id: string) => void;
  onNavigate: (page: PageId) => void;
}

export function AccountModal({
  isOpen,
  onClose,
  books,
  savedBookIds,
  reservations,
  serviceRequests,
  onSelectBook,
  onCancelReservation,
  onNavigate,
}: AccountModalProps) {
  const {
    user,
    memberProfile,
    isAdmin,
    setActiveMode,
    authLoading,
    authError,
    signInWithGoogle,
    signOutUser,
  } = useAuth();
  const [activeTab, setActiveTab] = useState<'account' | 'activity'>('account');
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    closeBtnRef.current?.focus();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const savedBooks = books.filter((b) => savedBookIds.includes(b.id));

  const openModePage = (mode: 'member' | 'admin') => {
    setActiveMode(mode);
    onNavigate(mode);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0B1524]/60 backdrop-blur-[1px] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="account-modal-title"
      onClick={onClose}
    >
      <div
        className="bg-white dark:bg-[#112036] border border-[#E2E8F0] dark:border-[#243A59] rounded-2xl max-w-2xl w-full max-h-[88vh] overflow-y-auto p-6 sm:p-8 text-[#172B45] dark:text-slate-100 space-y-6"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#E2E8F0] dark:border-[#243A59]">
          <div>
            <p className="text-xs font-semibold text-[#245B91] dark:text-sky-300">
              Portal Akun Pustaka Cendekia
            </p>
            <h2
              id="account-modal-title"
              className="text-xl sm:text-2xl font-bold text-[#142B4A] dark:text-white mt-1"
            >
              {user ? 'Mode Anggota & Admin' : 'Masuk Akun Perpustakaan'}
            </h2>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Tutup jendela akun"
            className="w-10 h-10 inline-flex items-center justify-center rounded-lg text-[#64748B] hover:text-[#142B4A] dark:text-slate-300 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-[#182B47] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Bar */}
        <div
          role="tablist"
          aria-label="Bagian akun pemustaka"
          className="inline-flex items-center gap-1 p-1 bg-[#F7F9FC] dark:bg-[#0B1524] border border-[#E2E8F0] dark:border-[#243A59] rounded-lg"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'account'}
            onClick={() => setActiveTab('account')}
            className={`px-4 py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
              activeTab === 'account'
                ? 'bg-[#142B4A] text-white dark:bg-[#245B91]'
                : 'text-[#64748B] dark:text-slate-300 hover:text-[#142B4A] dark:hover:text-white'
            }`}
          >
            Akun &amp; Mode Akses
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'activity'}
            onClick={() => setActiveTab('activity')}
            className={`px-4 py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
              activeTab === 'activity'
                ? 'bg-[#142B4A] text-white dark:bg-[#245B91]'
                : 'text-[#64748B] dark:text-slate-300 hover:text-[#142B4A] dark:hover:text-white'
            }`}
          >
            Aktivitas Saya ({savedBooks.length + reservations.length})
          </button>
        </div>

        {activeTab === 'account' ? (
          <div className="space-y-5">
            {!user ? (
              <div className="space-y-5">
                <div className="p-5 rounded-xl bg-[#F7F9FC] dark:bg-[#0B1524] border border-[#E2E8F0] dark:border-[#243A59] space-y-3">
                  <p className="text-sm font-bold text-[#142B4A] dark:text-white">
                    Masuk untuk Mengaktifkan Mode Anggota atau Admin
                  </p>
                  <p className="text-xs sm:text-sm text-[#64748B] dark:text-slate-300 leading-relaxed">
                    Gunakan akun Google Anda untuk mengakses kartu anggota digital, menyimpan
                    daftar baca lintas perangkat, dan mengajukan peminjaman buku. Jika akun Anda
                    terdaftar sebagai administrator, Anda juga dapat membuka Panel Admin untuk
                    mengelola katalog, peminjaman, dan anggota.
                  </p>
                </div>

                {authError && (
                  <p
                    role="alert"
                    className="text-xs font-medium text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 rounded-lg p-3"
                  >
                    {authError}
                  </p>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    data-hc-primary="true"
                    disabled={authLoading}
                    onClick={() => void signInWithGoogle()}
                    className="px-5 py-3 bg-[#142B4A] hover:bg-[#245B91] dark:bg-[#245B91] dark:hover:bg-[#3370AB] text-white text-sm font-semibold rounded-xl transition-colors inline-flex items-center gap-2 cursor-pointer disabled:opacity-60"
                  >
                    <LogIn className="w-4 h-4" aria-hidden="true" />
                    <span>{authLoading ? 'Menghubungkan...' : 'Masuk dengan Akun Google'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => openModePage('member')}
                    className="text-xs font-semibold text-[#245B91] dark:text-sky-300 hover:underline cursor-pointer"
                  >
                    Buka Halaman Portal Anggota
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-5">
                <div className="p-5 rounded-xl bg-[#F7F9FC] dark:bg-[#0B1524] border border-[#E2E8F0] dark:border-[#243A59] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <p className="text-xs font-semibold text-[#245B91] dark:text-sky-300">
                      {isAdmin ? 'Admin Pustakawan · Terverifikasi' : 'Anggota Terverifikasi'}
                    </p>
                    <p className="text-base font-bold text-[#142B4A] dark:text-white">
                      {memberProfile?.displayName || user.displayName || 'Anggota'}
                    </p>
                    <p className="text-xs text-[#64748B] dark:text-slate-400">
                      {memberProfile?.email || user.email} · No.{' '}
                      <span className="font-mono">{memberProfile?.memberNumber || '-'}</span>
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => void signOutUser()}
                    disabled={authLoading}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-[#E2E8F0] dark:border-[#243A59] hover:border-red-400 text-xs font-semibold text-[#172B45] dark:text-slate-200 hover:text-red-700 dark:hover:text-red-300 rounded-lg transition-colors self-start sm:self-auto cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Keluar</span>
                  </button>
                </div>

                {/* Mode Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <button
                    type="button"
                    onClick={() => openModePage('member')}
                    className="group text-left p-5 bg-white dark:bg-[#0B1524] border border-[#E2E8F0] dark:border-[#243A59] hover:border-[#245B91] dark:hover:border-sky-400 rounded-xl space-y-2 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center justify-between">
                      <UserCheck className="w-5 h-5 text-[#245B91] dark:text-sky-300" aria-hidden="true" />
                      <ArrowRight className="w-4 h-4 text-[#64748B] group-hover:translate-x-0.5 transition-transform" />
                    </div>
                    <h3 className="text-sm font-bold text-[#142B4A] dark:text-white">
                      Mode Anggota
                    </h3>
                    <p className="text-xs text-[#64748B] dark:text-slate-400 leading-relaxed">
                      Kartu anggota digital, daftar baca tersimpan, status peminjaman, dan profil
                      pribadi.
                    </p>
                  </button>

                  {isAdmin ? (
                    <button
                      type="button"
                      onClick={() => openModePage('admin')}
                      className="group text-left p-5 bg-[#142B4A] dark:bg-[#182B47] text-white border border-[#243A59] hover:bg-[#245B91] rounded-xl space-y-2 transition-colors cursor-pointer"
                    >
                      <div className="flex items-center justify-between">
                        <Shield className="w-5 h-5 text-sky-300" aria-hidden="true" />
                        <ArrowRight className="w-4 h-4 text-sky-200 group-hover:translate-x-0.5 transition-transform" />
                      </div>
                      <h3 className="text-sm font-bold text-white">Mode Admin</h3>
                      <p className="text-xs text-slate-200 leading-relaxed">
                        Kelola katalog buku, setujui reservasi peminjaman, proses layanan, dan atur
                        peran anggota.
                      </p>
                    </button>
                  ) : (
                    <div className="p-5 bg-[#F7F9FC] dark:bg-[#0B1524] border border-[#E2E8F0] dark:border-[#243A59] rounded-xl space-y-2">
                      <Shield className="w-5 h-5 text-[#64748B] dark:text-slate-400" aria-hidden="true" />
                      <h3 className="text-sm font-bold text-[#142B4A] dark:text-white">
                        Akses Administrator
                      </h3>
                      <p className="text-xs text-[#64748B] dark:text-slate-400 leading-relaxed">
                        Hanya tersedia untuk akun pustakawan yang telah diberi hak akses Admin.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-6">
            {/* Saved Books */}
            <section className="space-y-3">
              <h3 className="text-sm font-bold text-[#142B4A] dark:text-white flex items-center gap-2">
                <Bookmark className="w-4 h-4 text-[#245B91] dark:text-sky-300" aria-hidden="true" />
                Daftar Baca Tersimpan ({savedBooks.length})
              </h3>
              {savedBooks.length === 0 ? (
                <p className="text-sm text-[#64748B] dark:text-slate-400">
                  Belum ada buku yang disimpan. Tandai koleksi dari Katalog untuk menyimpannya di
                  sini.
                </p>
              ) : (
                <ul className="divide-y divide-[#E2E8F0] dark:divide-[#243A59] border-t border-b border-[#E2E8F0] dark:border-[#243A59]">
                  {savedBooks.map((book) => (
                    <li key={book.id} className="py-3 flex items-center justify-between gap-4">
                      <div className="min-w-0">
                        <button
                          type="button"
                          onClick={() => {
                            onSelectBook(book.id);
                            onClose();
                          }}
                          className="text-sm font-semibold text-[#142B4A] dark:text-white hover:text-[#245B91] dark:hover:text-sky-300 text-left truncate block cursor-pointer"
                        >
                          {book.title}
                        </button>
                        <p className="text-xs text-[#64748B] dark:text-slate-400">
                          {book.author} · {book.callNumber}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          onSelectBook(book.id);
                          onClose();
                        }}
                        className="text-xs font-semibold text-[#245B91] dark:text-sky-300 hover:underline shrink-0 cursor-pointer"
                      >
                        Buka
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            {/* Reservations */}
            <section className="space-y-3">
              <h3 className="text-sm font-bold text-[#142B4A] dark:text-white flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-[#245B91] dark:text-sky-300" aria-hidden="true" />
                Reservasi Peminjaman ({reservations.length})
              </h3>
              {reservations.length === 0 ? (
                <p className="text-sm text-[#64748B] dark:text-slate-400">
                  Belum ada reservasi buku aktif.
                </p>
              ) : (
                <ul className="divide-y divide-[#E2E8F0] dark:divide-[#243A59] border-t border-b border-[#E2E8F0] dark:border-[#243A59]">
                  {reservations.map((res) => (
                    <li key={res.id} className="py-3 flex items-center justify-between gap-4">
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#142B4A] dark:text-white truncate">
                          {res.bookTitle}
                        </p>
                        <p className="text-xs text-[#64748B] dark:text-slate-400 font-mono">
                          {res.id} · {res.status || 'Menunggu'} · Ambil: {res.pickupDate}
                        </p>
                      </div>
                      {(res.status || 'Menunggu') === 'Menunggu' && (
                        <button
                          type="button"
                          onClick={() => onCancelReservation(res.id)}
                          className="inline-flex items-center gap-1 text-xs font-medium text-red-700 dark:text-red-300 hover:underline shrink-0 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          Batalkan
                        </button>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </section>

            {/* Service Tickets */}
            <section className="space-y-2">
              <h3 className="text-sm font-bold text-[#142B4A] dark:text-white flex items-center gap-2">
                <FileText className="w-4 h-4 text-[#245B91] dark:text-sky-300" aria-hidden="true" />
                Pengajuan Layanan ({serviceRequests.length})
              </h3>
              {serviceRequests.length === 0 ? (
                <p className="text-sm text-[#64748B] dark:text-slate-400">
                  Belum ada permohonan layanan yang dikirim.
                </p>
              ) : (
                <ul className="space-y-2 text-xs">
                  {serviceRequests.slice(0, 3).map((sr) => (
                    <li
                      key={sr.id}
                      className="p-3 rounded-lg bg-[#F7F9FC] dark:bg-[#0B1524] border border-[#E2E8F0] dark:border-[#243A59] flex items-center justify-between gap-3"
                    >
                      <span className="font-medium text-[#172B45] dark:text-slate-100">
                        {sr.serviceName}
                      </span>
                      <span className="font-mono text-[#245B91] dark:text-sky-300">
                        {sr.status || 'Menunggu'} · {sr.id}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        )}
      </div>
    </div>
  );
}
