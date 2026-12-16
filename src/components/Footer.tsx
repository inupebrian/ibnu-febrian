import { BookOpen, Globe, Mail, MapPin, Phone } from 'lucide-react';
import { INSTITUTION_CONTACT } from '../data/libraryData';
import { PageId } from '../types/library';

interface FooterProps {
  onNavigate: (page: PageId) => void;
  onOpenAccessibility: () => void;
}

export function Footer({ onNavigate, onOpenAccessibility }: FooterProps) {
  return (
    <footer className="bg-[#142B4A] dark:bg-[#08101C] text-slate-300 border-t border-[#243A59] mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-white/10">
          {/* Institutional Identity & Contact */}
          <div className="lg:col-span-4 space-y-4">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="inline-flex items-center gap-2.5 text-xl font-bold text-white tracking-tight hover:text-sky-200 transition-colors cursor-pointer"
            >
              <span
                aria-hidden="true"
                className="w-8 h-8 rounded-md bg-[#245B91] text-white inline-flex items-center justify-center"
              >
                <BookOpen className="w-4 h-4" />
              </span>
              <span>Pustaka Cendekia</span>
            </button>
            <p className="text-sm leading-relaxed text-slate-300 max-w-sm">
              Platform perpustakaan digital dan pusat rujukan inklusif yang melayani pelajar,
              peneliti, serta masyarakat umum sejak 1984 dengan komitmen aksesibilitas WCAG 2.2 AA.
            </p>
            <ul className="space-y-2 text-xs text-slate-300 pt-1">
              <li className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-sky-300 shrink-0 mt-0.5" aria-hidden="true" />
                <div className="space-y-1">
                  <span className="block">{INSTITUTION_CONTACT.address}</span>
                  <a
                    href={INSTITUTION_CONTACT.googleMapsDirectionsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block text-sky-300 hover:text-white underline decoration-sky-300/40 underline-offset-4 font-semibold"
                  >
                    Buka Petunjuk Arah di Google Maps
                  </a>
                </div>
              </li>
              <li className="flex items-center gap-2 font-mono tabular-nums">
                <Phone className="w-4 h-4 text-sky-300 shrink-0" aria-hidden="true" />
                <span>{INSTITUTION_CONTACT.phone}</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-sky-300 shrink-0" aria-hidden="true" />
                <a
                  href={`mailto:${INSTITUTION_CONTACT.email}`}
                  className="hover:text-white underline decoration-white/30 underline-offset-4"
                >
                  {INSTITUTION_CONTACT.email}
                </a>
              </li>
            </ul>
          </div>

          {/* Tautan Koleksi & Layanan */}
          <div className="lg:col-span-3 space-y-3">
            <h3 className="text-sm font-bold text-white">Koleksi &amp; Layanan</h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('catalog')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Katalog Koleksi Digital (OPAC)
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('eresources')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  E-Resources &amp; Jurnal Ilmiah
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('services')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Layanan Perpustakaan &amp; Disabilitas
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenAccessibility}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Pengaturan Aksesibilitas (Alt + A)
                </button>
              </li>
            </ul>
          </div>

          {/* Institusi */}
          <div className="lg:col-span-2 space-y-3">
            <h3 className="text-sm font-bold text-white">Tentang Institusi</h3>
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

          {/* Jam Operasional & Kanal Resmi */}
          <div className="lg:col-span-3 space-y-4">
            <h3 className="text-sm font-bold text-white">Jam Operasional</h3>
            <dl className="space-y-2 text-xs">
              <div className="flex justify-between gap-4 border-b border-white/10 pb-1.5">
                <dt className="text-slate-300">Senin – Kamis</dt>
                <dd className="font-mono text-white tabular-nums">08.00 – 20.00 WIB</dd>
              </div>
              <div className="flex justify-between gap-4 border-b border-white/10 pb-1.5">
                <dt className="text-slate-300">Jumat</dt>
                <dd className="font-mono text-white tabular-nums">08.00 – 19.30 WIB</dd>
              </div>
              <div className="flex justify-between gap-4 border-b border-white/10 pb-1.5">
                <dt className="text-slate-300">Sabtu</dt>
                <dd className="font-mono text-white tabular-nums">09.00 – 17.00 WIB</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-slate-300">Minggu</dt>
                <dd className="font-mono text-white tabular-nums">09.00 – 15.00 WIB</dd>
              </div>
            </dl>

            <div className="pt-2 flex items-center gap-4 text-xs text-slate-300">
              <Globe className="w-3.5 h-3.5 text-sky-300 shrink-0" aria-hidden="true" />
              <button
                type="button"
                onClick={() => onNavigate('news')}
                className="hover:text-white cursor-pointer"
              >
                Buletin Literasi
              </button>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={() => onNavigate('contact')}
                className="hover:text-white cursor-pointer"
              >
                Kanal Pengaduan
              </button>
            </div>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-300">
          <p>© 2026 Perpustakaan Pustaka Cendekia. Seluruh hak cipta dilindungi.</p>
          <p>Dirancang dengan standar aksesibilitas WCAG 2.2 Level AA · Terbuka untuk semua kalangan</p>
        </div>
      </div>
    </footer>
  );
}
