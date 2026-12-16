import { useEffect, useState } from 'react';
import { Accessibility, BookOpen, Menu, Shield, User, X } from 'lucide-react';
import { PageId } from '../types/library';
import { useAccessibility } from '../context/AccessibilityContext';
import { useAuth } from '../context/AuthContext';

interface HeaderProps {
  currentPage: PageId;
  activityCount: number;
  onNavigate: (page: PageId) => void;
  onOpenCategories: () => void;
  onOpenAccount: () => void;
}

export function Header({
  currentPage,
  activityCount,
  onNavigate,
  onOpenCategories,
  onOpenAccount,
}: HeaderProps) {
  const { isToolbarOpen, setToolbarOpen, settings, announce } = useAccessibility();
  const { user, memberProfile, isSignedIn, isAdmin, activeMode, setActiveMode } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const hasCustomA11y =
    settings.fontScale !== 0 ||
    settings.darkMode ||
    settings.highContrast ||
    settings.dyslexiaFont ||
    settings.lineSpacing !== 'normal';

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 12);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  const handleSelect = (page: PageId) => {
    onNavigate(page);
    setMobileOpen(false);
  };

  const handleSelectCategories = () => {
    onOpenCategories();
    setMobileOpen(false);
  };

  const handleSwitchMode = (mode: 'member' | 'admin') => {
    setActiveMode(mode);
    onNavigate(mode === 'admin' ? 'admin' : 'member');
    setMobileOpen(false);
    announce(mode === 'admin' ? 'Beralih ke Mode Admin' : 'Beralih ke Mode Anggota');
  };

  const navLinkClass = (active: boolean) =>
    `relative py-1 text-sm whitespace-nowrap shrink-0 transition-colors duration-200 cursor-pointer ${
      active
        ? 'text-[#142B4A] dark:text-white font-semibold'
        : 'text-[#64748B] dark:text-slate-300 hover:text-[#142B4A] dark:hover:text-white font-medium'
    }`;

  const activeBar = (active: boolean) => (
    <span
      aria-hidden="true"
      className={`absolute inset-x-0 -bottom-[21px] h-[2px] bg-[#245B91] dark:bg-sky-400 transition-opacity duration-200 ${
        active ? 'opacity-100' : 'opacity-0'
      }`}
    />
  );

  const shortUserName = (
    memberProfile?.displayName ||
    user?.displayName ||
    'Anggota'
  ).split(' ')[0];

  return (
    <header
      className={`sticky top-0 z-40 border-b transition-[background-color,box-shadow,border-color] duration-200 ${
        scrolled
          ? 'bg-white/95 dark:bg-[#112036]/95 backdrop-blur-sm border-[#E2E8F0] dark:border-[#243A59] shadow-[0_6px_18px_-14px_rgba(20,43,74,0.22)]'
          : 'bg-white dark:bg-[#112036] border-[#E2E8F0] dark:border-[#243A59]'
      }`}
    >
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:bg-[#142B4A] focus:text-white focus:px-4 focus:py-2 focus:rounded-lg focus:text-sm focus:font-semibold"
      >
        Langsung ke konten utama
      </a>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6">
        {/* Kiri: Logo & Nama Perpustakaan */}
        <button
          type="button"
          onClick={() => handleSelect('home')}
          className="inline-flex items-center gap-2.5 text-lg font-bold tracking-tight text-[#142B4A] dark:text-white hover:text-[#245B91] dark:hover:text-sky-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          aria-label="Beranda Pustaka Cendekia"
        >
          <span
            aria-hidden="true"
            className="w-8 h-8 rounded-lg bg-[#142B4A] dark:bg-[#245B91] text-white inline-flex items-center justify-center shrink-0"
          >
            <BookOpen className="w-4 h-4" />
          </span>
          <span>Pustaka Cendekia</span>
        </button>

        {/* Tengah: Navigasi Utama */}
        <nav
          aria-label="Navigasi utama"
          className="hidden lg:flex items-center gap-6"
        >
          <button
            type="button"
            onClick={() => handleSelect('home')}
            aria-current={currentPage === 'home' ? 'page' : undefined}
            className={navLinkClass(currentPage === 'home')}
          >
            Beranda
            {activeBar(currentPage === 'home')}
          </button>

          <button
            type="button"
            onClick={() => handleSelect('catalog')}
            aria-current={
              currentPage === 'catalog' || currentPage === 'book-detail'
                ? 'page'
                : undefined
            }
            className={navLinkClass(
              currentPage === 'catalog' || currentPage === 'book-detail'
            )}
          >
            Katalog
            {activeBar(currentPage === 'catalog' || currentPage === 'book-detail')}
          </button>

          <button
            type="button"
            onClick={handleSelectCategories}
            className={navLinkClass(false)}
          >
            Kategori
          </button>

          <button
            type="button"
            onClick={() => handleSelect('services')}
            aria-current={
              currentPage === 'services' || currentPage === 'eresources'
                ? 'page'
                : undefined
            }
            className={navLinkClass(
              currentPage === 'services' || currentPage === 'eresources'
            )}
          >
            Layanan
            {activeBar(currentPage === 'services' || currentPage === 'eresources')}
          </button>

          <button
            type="button"
            onClick={() => handleSelect('profile')}
            aria-current={
              currentPage === 'profile' ||
              currentPage === 'news' ||
              currentPage === 'news-detail'
                ? 'page'
                : undefined
            }
            className={navLinkClass(
              currentPage === 'profile' ||
                currentPage === 'news' ||
                currentPage === 'news-detail'
            )}
          >
            Tentang Kami
            {activeBar(
              currentPage === 'profile' ||
                currentPage === 'news' ||
                currentPage === 'news-detail'
            )}
          </button>

          <button
            type="button"
            onClick={() => handleSelect('contact')}
            aria-current={currentPage === 'contact' ? 'page' : undefined}
            className={navLinkClass(currentPage === 'contact')}
          >
            Lokasi &amp; Denah
            {activeBar(currentPage === 'contact')}
          </button>
        </nav>

        {/* Kanan: Mode Switcher (Admin), Accessibility Control, Profil / Masuk */}
        <div className="flex items-center gap-2 shrink-0">
          {isAdmin && (
            <div
              role="group"
              aria-label="Pilih mode tampilan Anggota atau Admin"
              className="hidden md:inline-flex items-center p-0.5 bg-[#F7F9FC] dark:bg-[#0B1524] border border-[#E2E8F0] dark:border-[#243A59] rounded-lg"
            >
              <button
                type="button"
                onClick={() => handleSwitchMode('member')}
                aria-pressed={activeMode === 'member' && currentPage !== 'admin'}
                className={`px-2.5 h-8 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  currentPage === 'member' || (activeMode === 'member' && currentPage !== 'admin')
                    ? 'bg-[#142B4A] text-white dark:bg-[#245B91]'
                    : 'text-[#64748B] dark:text-slate-300 hover:text-[#142B4A] dark:hover:text-white'
                }`}
              >
                Anggota
              </button>
              <button
                type="button"
                onClick={() => handleSwitchMode('admin')}
                aria-pressed={currentPage === 'admin' || activeMode === 'admin'}
                className={`px-2.5 h-8 text-xs font-semibold rounded-md inline-flex items-center gap-1 transition-colors cursor-pointer ${
                  currentPage === 'admin'
                    ? 'bg-[#142B4A] text-white dark:bg-[#245B91]'
                    : 'text-[#64748B] dark:text-slate-300 hover:text-[#142B4A] dark:hover:text-white'
                }`}
              >
                <Shield className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Admin</span>
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => setToolbarOpen(!isToolbarOpen)}
            aria-expanded={isToolbarOpen}
            aria-label="Pengaturan aksesibilitas (Pintasan Alt + A)"
            title="Alat Aksesibilitas (Alt + A)"
            className={`w-10 h-10 inline-flex items-center justify-center rounded-lg border transition-colors cursor-pointer ${
              isToolbarOpen || hasCustomA11y
                ? 'border-[#245B91] bg-[#E8F1FA] text-[#142B4A] dark:border-sky-400 dark:bg-[#182B47] dark:text-sky-300'
                : 'border-[#E2E8F0] dark:border-[#243A59] text-[#142B4A] dark:text-slate-200 hover:bg-[#F7F9FC] dark:hover:bg-[#182B47]'
            }`}
          >
            <Accessibility className="w-4 h-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            data-hc-primary="true"
            onClick={onOpenAccount}
            className="hidden md:inline-flex items-center justify-center gap-2 h-10 px-4 text-sm font-semibold text-white bg-[#142B4A] hover:bg-[#245B91] dark:bg-[#245B91] dark:hover:bg-[#3370AB] rounded-lg transition-[background-color,transform] duration-200 active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <User className="w-4 h-4" aria-hidden="true" />
            <span>
              {isSignedIn
                ? `${shortUserName}${activityCount > 0 ? ` (${activityCount})` : ''}`
                : `Masuk${activityCount > 0 ? ` (${activityCount})` : ''}`}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden inline-flex items-center justify-center w-11 h-11 text-[#142B4A] dark:text-white hover:bg-[#F7F9FC] dark:hover:bg-[#182B47] rounded-lg transition-colors cursor-pointer"
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation"
            aria-label={mobileOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Animated Mobile Navigation Drawer */}
      <div
        id="mobile-navigation"
        aria-hidden={!mobileOpen}
        className={`lg:hidden grid transition-[grid-template-rows,opacity] duration-200 ease-out ${
          mobileOpen
            ? 'grid-rows-[1fr] opacity-100'
            : 'grid-rows-[0fr] opacity-0 pointer-events-none'
        }`}
      >
        <nav
          aria-label="Navigasi seluler"
          className="overflow-hidden border-t border-[#E2E8F0] dark:border-[#243A59] bg-white dark:bg-[#112036]"
        >
          <div className="px-4 py-3 space-y-3">
            {isAdmin && (
              <div className="grid grid-cols-2 gap-2 pt-1">
                <button
                  type="button"
                  tabIndex={mobileOpen ? 0 : -1}
                  onClick={() => handleSwitchMode('member')}
                  className={`h-10 rounded-lg text-xs font-semibold border cursor-pointer ${
                    currentPage === 'member'
                      ? 'bg-[#142B4A] text-white border-[#142B4A]'
                      : 'border-[#E2E8F0] dark:border-[#243A59] text-[#142B4A] dark:text-slate-200'
                  }`}
                >
                  Mode Anggota
                </button>
                <button
                  type="button"
                  tabIndex={mobileOpen ? 0 : -1}
                  onClick={() => handleSwitchMode('admin')}
                  className={`h-10 rounded-lg text-xs font-semibold border inline-flex items-center justify-center gap-1.5 cursor-pointer ${
                    currentPage === 'admin'
                      ? 'bg-[#142B4A] text-white border-[#142B4A]'
                      : 'border-[#E2E8F0] dark:border-[#243A59] text-[#142B4A] dark:text-slate-200'
                  }`}
                >
                  <Shield className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Mode Admin</span>
                </button>
              </div>
            )}

            <ul className="divide-y divide-[#E2E8F0] dark:divide-[#243A59]">
              {[
                { id: 'home' as PageId, label: 'Beranda' },
                { id: 'catalog' as PageId, label: 'Katalog Koleksi' },
                { id: 'eresources' as PageId, label: 'E-Resources & Jurnal' },
                { id: 'services' as PageId, label: 'Layanan & Inklusi' },
                { id: 'profile' as PageId, label: 'Tentang Kami (Profil)' },
                { id: 'news' as PageId, label: 'Berita & Kegiatan' },
                { id: 'contact' as PageId, label: 'Kontak & Lokasi' },
                { id: 'member' as PageId, label: 'Portal Anggota' },
              ].map((item) => {
                const active = currentPage === item.id;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      tabIndex={mobileOpen ? 0 : -1}
                      onClick={() => handleSelect(item.id)}
                      aria-current={active ? 'page' : undefined}
                      className={`w-full min-h-[44px] text-left py-2.5 px-2 text-sm flex items-center justify-between cursor-pointer ${
                        active
                          ? 'text-[#245B91] dark:text-sky-300 font-semibold'
                          : 'text-[#172B45] dark:text-slate-200 font-medium'
                      }`}
                    >
                      <span>{item.label}</span>
                      {active && <span className="text-xs font-mono">Aktif</span>}
                    </button>
                  </li>
                );
              })}
            </ul>

            <div className="pt-1">
              <button
                type="button"
                tabIndex={mobileOpen ? 0 : -1}
                data-hc-primary="true"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenAccount();
                }}
                className="w-full h-11 inline-flex items-center justify-center gap-2 bg-[#142B4A] hover:bg-[#245B91] dark:bg-[#245B91] text-white text-sm font-semibold rounded-lg cursor-pointer"
              >
                <User className="w-4 h-4" aria-hidden="true" />
                <span>
                  {isSignedIn
                    ? `Akun: ${shortUserName} (${activityCount})`
                    : `Masuk / Portal Anggota (${activityCount})`}
                </span>
              </button>
            </div>
          </div>
        </nav>
      </div>
    </header>
  );
}
