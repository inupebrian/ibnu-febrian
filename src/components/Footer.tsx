import { INSTITUTION_CONTACT } from '../data/libraryData';
import { PageId } from '../types/library';

interface FooterProps {
  onNavigate: (page: PageId) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="bg-navy-950 text-slate-300 border-t border-slate-800 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-slate-800/80">
          {/* Institutional Identity */}
          <div className="lg:col-span-4 space-y-4">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="font-serif text-2xl font-semibold text-white tracking-tight hover:text-emerald-200 transition-colors cursor-pointer"
            >
              Pustaka Cendekia
            </button>
            <p className="text-sm leading-relaxed text-slate-400 max-w-sm">
              Perpustakaan umum, riset, dan pusat informasi digital yang melayani masyarakat,
              pelajar, dan akademisi sejak 1984 dengan prinsip akses pengetahuan terbuka.
            </p>
            <div className="text-sm text-slate-300 space-y-1 pt-2">
              <p>{INSTITUTION_CONTACT.address}</p>
              <p className="font-mono text-xs text-slate-400 tabular-nums">
                Telp. {INSTITUTION_CONTACT.phone} · {INSTITUTION_CONTACT.email}
              </p>
            </div>
          </div>

          {/* Navigation Column 1 */}
          <div className="lg:col-span-3 space-y-3">
            <h3 className="font-sans text-sm font-semibold text-white tracking-wide">
              Eksplorasi Perpustakaan
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('home')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Beranda
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('catalog')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Katalog Koleksi (OPAC)
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('eresources')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Portal E-Resources
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('services')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Layanan Perpustakaan
                </button>
              </li>
            </ul>
          </div>

          {/* Navigation Column 2 */}
          <div className="lg:col-span-2 space-y-3">
            <h3 className="font-sans text-sm font-semibold text-white tracking-wide">
              Institusi
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('profile')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Profil &amp; Sejarah
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('news')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Berita &amp; Kegiatan
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('contact')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Kontak &amp; Peta Lokasi
                </button>
              </li>
            </ul>
          </div>

          {/* Operational Hours */}
          <div className="lg:col-span-3 space-y-3">
            <h3 className="font-sans text-sm font-semibold text-white tracking-wide">
              Jam Operasional
            </h3>
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between gap-4 border-b border-slate-800/80 pb-1.5">
                <dt className="text-slate-400">Senin – Kamis</dt>
                <dd className="font-mono text-xs text-slate-200 tabular-nums">08.00 – 20.00</dd>
              </div>
              <div className="flex justify-between gap-4 border-b border-slate-800/80 pb-1.5">
                <dt className="text-slate-400">Jumat</dt>
                <dd className="font-mono text-xs text-slate-200 tabular-nums">08.00 – 19.30</dd>
              </div>
              <div className="flex justify-between gap-4 border-b border-slate-800/80 pb-1.5">
                <dt className="text-slate-400">Sabtu</dt>
                <dd className="font-mono text-xs text-slate-200 tabular-nums">09.00 – 17.00</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-slate-400">Minggu</dt>
                <dd className="font-mono text-xs text-slate-200 tabular-nums">09.00 – 15.00</dd>
              </div>
            </dl>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-400">
          <p>© 2026 Perpustakaan Pustaka Cendekia. Seluruh hak cipta dilindungi.</p>
          <p>Terbuka untuk umum · Keanggotaan gratis · Standar Aksesibilitas WCAG AA</p>
        </div>
      </div>
    </footer>
  );
}
