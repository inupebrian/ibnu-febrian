import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { PageId } from '../types/library';

interface HeaderProps {
  currentPage: PageId;
  onNavigate: (page: PageId) => void;
}

const DESKTOP_NAV_ITEMS: { id: PageId; label: string }[] = [
  { id: 'catalog', label: 'Katalog' },
  { id: 'services', label: 'Layanan' },
  { id: 'eresources', label: 'E-Resources' },
  { id: 'profile', label: 'Profil' },
  { id: 'news', label: 'Berita' },
];

const MOBILE_NAV_ITEMS: { id: PageId; label: string }[] = [
  { id: 'home', label: 'Beranda' },
  { id: 'catalog', label: 'Katalog Koleksi' },
  { id: 'services', label: 'Layanan Perpustakaan' },
  { id: 'eresources', label: 'E-Resources' },
  { id: 'profile', label: 'Profil Perpustakaan' },
  { id: 'news', label: 'Berita & Kegiatan' },
  { id: 'contact', label: 'Kontak & Lokasi' },
];

export function Header({ currentPage, onNavigate }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const isNavActive = (id: PageId) => {
    if (id === 'catalog' && currentPage === 'book-detail') return true;
    if (id === 'news' && currentPage === 'news-detail') return true;
    return currentPage === id;
  };

  const handleSelect = (page: PageId) => {
    onNavigate(page);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-slate-200">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:bg-forest-900 focus:text-white focus:px-4 focus:py-2 focus:text-sm"
      >
        Langsung ke konten utama
      </a>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleSelect('home')}
          className="font-serif text-xl font-semibold tracking-tight text-slate-950 hover:text-forest-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          aria-label="Beranda Pustaka Cendekia"
        >
          Pustaka Cendekia
        </button>

        {/* Zone 2: 5 concise single-line text nav links */}
        <nav
          aria-label="Navigasi utama"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600"
        >
          {DESKTOP_NAV_ITEMS.map((item) => {
            const active = isNavActive(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                aria-current={active ? 'page' : undefined}
                className={`relative py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'text-forest-900 font-semibold'
                    : 'text-slate-600 hover:text-slate-950'
                }`}
              >
                {item.label}
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-0 -bottom-[21px] h-[2px] bg-forest-900 transition-opacity ${
                    active ? 'opacity-100' : 'opacity-0'
                  }`}
                />
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action (Desktop) / Mobile menu toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleSelect('contact')}
            aria-current={currentPage === 'contact' ? 'page' : undefined}
            className={`hidden md:inline-flex items-center justify-center px-4 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              currentPage === 'contact'
                ? 'bg-navy-950 text-white'
                : 'bg-forest-900 text-white hover:bg-forest-800'
            }`}
          >
            Kontak &amp; Lokasi
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 text-slate-800 hover:bg-slate-100 rounded-md transition-colors cursor-pointer"
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation"
            aria-label={mobileOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <nav
          id="mobile-navigation"
          aria-label="Navigasi seluler"
          className="md:hidden border-t border-slate-200 bg-white px-4 py-3"
        >
          <ul className="divide-y divide-slate-100">
            {MOBILE_NAV_ITEMS.map((item) => {
              const active = isNavActive(item.id);
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => handleSelect(item.id)}
                    aria-current={active ? 'page' : undefined}
                    className={`w-full text-left py-3 px-2 text-sm font-medium flex items-center justify-between cursor-pointer ${
                      active
                        ? 'text-forest-900 font-semibold'
                        : 'text-slate-700 hover:text-slate-950'
                    }`}
                  >
                    <span>{item.label}</span>
                    {active && (
                      <span className="text-xs font-mono text-forest-900">Aktif</span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>
      )}
    </header>
  );
}
