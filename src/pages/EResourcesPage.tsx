import { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Copy,
  ExternalLink,
  Globe,
  Lock,
  RotateCcw,
  Search,
  X,
} from 'lucide-react';
import { ERESOURCES_DATA } from '../data/libraryData';
import { EResource, EResourceType, PageId } from '../types/library';
import { useAccessibility } from '../context/AccessibilityContext';

interface EResourcesPageProps {
  initialType?: EResourceType | 'Semua';
  onNavigate: (page: PageId) => void;
}

const RESOURCE_TYPES: (EResourceType | 'Semua')[] = [
  'Semua',
  'Jurnal Elektronik',
  'E-Book',
  'Repositori Institusi',
  'Database Ilmiah',
];

export function EResourcesPage({
  initialType = 'Semua',
  onNavigate,
}: EResourcesPageProps) {
  const { announce } = useAccessibility();
  const [query, setQuery] = useState('');
  const [selectedType, setSelectedType] = useState<EResourceType | 'Semua'>(initialType);
  const [accessFilter, setAccessFilter] = useState<'Semua' | 'Akses Terbuka' | 'Akses Anggota'>(
    'Semua'
  );
  const [activeResource, setActiveResource] = useState<EResource | null>(null);
  const [copiedUrl, setCopiedUrl] = useState(false);

  useEffect(() => {
    setSelectedType(initialType);
  }, [initialType]);

  useEffect(() => {
    if (!activeResource) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveResource(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeResource]);

  const filteredResources = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ERESOURCES_DATA.filter((item) => {
      if (selectedType !== 'Semua' && item.type !== selectedType) return false;
      if (accessFilter !== 'Semua' && item.accessLevel !== accessFilter) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.provider.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.subjects.some((s) => s.toLowerCase().includes(q))
      );
    });
  }, [query, selectedType, accessFilter]);

  const handleCopyLink = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      // Fallback
    }
    setCopiedUrl(true);
    announce('Tautan portal e-resources telah disalin');
    setTimeout(() => setCopiedUrl(false), 2000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
      <nav
        aria-label="Breadcrumb"
        className="text-xs text-[#64748B] dark:text-slate-400 mb-5 flex items-center gap-2"
      >
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="hover:text-[#142B4A] dark:hover:text-white cursor-pointer"
        >
          Beranda
        </button>
        <span aria-hidden="true">/</span>
        <span className="text-[#142B4A] dark:text-white font-semibold">
          E-Resources &amp; Koleksi Digital
        </span>
      </nav>

      <header className="max-w-3xl space-y-3 pb-8 border-b border-[#E2E8F0] dark:border-[#243A59]">
        <p className="text-xs font-semibold text-[#245B91] dark:text-sky-300">
          Gerbang Sumber Informasi Digital
        </p>
        <h1 className="text-3xl sm:text-4xl font-bold text-[#142B4A] dark:text-white">
          E-Resources, Jurnal &amp; Database Ilmiah
        </h1>
        <p className="text-base text-[#64748B] dark:text-slate-300 leading-relaxed">
          Akses jurnal elektronik terakreditasi, buku elektronik akademik, repositori karya ilmiah,
          dan database penelitian internasional yang dikurasi Pustaka Cendekia.
        </p>
      </header>

      {/* Filter Toolbar */}
      <section
        aria-label="Penyaringan sumber digital"
        className="mt-6 p-5 bg-white dark:bg-[#112036] border border-[#E2E8F0] dark:border-[#243A59] rounded-lg space-y-4"
      >
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search
              className="w-4 h-4 text-[#64748B] dark:text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <label htmlFor="er-search" className="sr-only">
              Cari portal e-resources atau bidang ilmu
            </label>
            <input
              id="er-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari nama database, penerbit, atau subjek (mis. Arsitektur, Sains, Naskah)..."
              className="w-full h-11 pl-10 pr-4 bg-[#F7F9FC] dark:bg-[#0B1524] border border-[#CBD5E1] dark:border-[#243A59] rounded-md text-sm text-[#172B45] dark:text-white placeholder:text-[#64748B] dark:placeholder:text-slate-400 focus:border-[#245B91] focus:outline-none"
            />
          </div>

          <label htmlFor="er-access-filter" className="sr-only">
            Filter tingkat akses
          </label>
          <select
            id="er-access-filter"
            value={accessFilter}
            onChange={(e) =>
              setAccessFilter(
                e.target.value as 'Semua' | 'Akses Terbuka' | 'Akses Anggota'
              )
            }
            className="h-11 px-3.5 bg-white dark:bg-[#0B1524] border border-[#CBD5E1] dark:border-[#243A59] rounded-md text-sm text-[#172B45] dark:text-white focus:border-[#245B91] focus:outline-none"
          >
            <option value="Semua">Semua Tingkat Akses</option>
            <option value="Akses Terbuka">Akses Terbuka (Umum)</option>
            <option value="Akses Anggota">Akses Anggota Terdaftar</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div
            role="group"
            aria-label="Filter kategori e-resources"
            className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#F7F9FC] dark:bg-[#0B1524] border border-[#E2E8F0] dark:border-[#243A59] rounded-md"
          >
            {RESOURCE_TYPES.map((type) => (
              <button
                key={type}
                type="button"
                aria-pressed={selectedType === type}
                onClick={() => setSelectedType(type)}
                className={`px-3 py-1.5 text-xs font-semibold rounded transition-colors whitespace-nowrap cursor-pointer ${
                  selectedType === type
                    ? 'bg-[#142B4A] text-white dark:bg-[#245B91]'
                    : 'text-[#64748B] dark:text-slate-300 hover:text-[#142B4A] dark:hover:text-white'
                }`}
              >
                {type}
              </button>
            ))}
          </div>

          <p
            role="status"
            aria-live="polite"
            className="text-xs text-[#64748B] dark:text-slate-400 tabular-nums"
          >
            Menampilkan{' '}
            <strong className="text-[#142B4A] dark:text-white">
              {filteredResources.length}
            </strong>{' '}
            sumber digital
          </p>
        </div>
      </section>

      {/* Results */}
      {filteredResources.length === 0 ? (
        <section
          role="status"
          className="my-10 border border-[#E2E8F0] dark:border-[#243A59] rounded-lg bg-white dark:bg-[#112036] px-6 py-12 text-center max-w-xl mx-auto space-y-3"
        >
          <h2 className="text-2xl font-bold text-[#142B4A] dark:text-white">
            Sumber digital tidak ditemukan
          </h2>
          <p className="text-sm text-[#64748B] dark:text-slate-300">
            Tidak ada database atau jurnal digital yang cocok dengan filter yang dipilih.
          </p>
          <button
            type="button"
            data-hc-primary="true"
            onClick={() => {
              setQuery('');
              setSelectedType('Semua');
              setAccessFilter('Semua');
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-[#142B4A] hover:bg-[#245B91] text-white text-sm font-semibold rounded-md transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Atur Ulang Filter
          </button>
        </section>
      ) : (
        <section
          aria-label="Daftar portal e-resources"
          className="py-8 grid grid-cols-1 lg:grid-cols-2 gap-6"
        >
          {filteredResources.map((item) => (
            <article
              key={item.id}
              className="border border-[#E2E8F0] dark:border-[#243A59] rounded-lg p-6 bg-white dark:bg-[#112036] flex flex-col justify-between gap-5"
            >
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-[#245B91] dark:text-sky-300">
                    {item.type}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[#172B45] dark:text-slate-200 font-semibold">
                    {item.accessLevel === 'Akses Terbuka' ? (
                      <Globe
                        className="w-3.5 h-3.5 text-[#245B91] dark:text-sky-300"
                        aria-hidden="true"
                      />
                    ) : (
                      <Lock
                        className="w-3.5 h-3.5 text-[#142B4A] dark:text-slate-300"
                        aria-hidden="true"
                      />
                    )}
                    {item.accessLevel}
                  </span>
                </div>

                <div>
                  <h2 className="text-xl font-bold text-[#142B4A] dark:text-white leading-snug">
                    {item.name}
                  </h2>
                  <p className="mt-1 text-xs text-[#64748B] dark:text-slate-400">
                    {item.provider}
                  </p>
                </div>

                <p className="text-sm text-[#172B45] dark:text-slate-200 leading-relaxed">
                  {item.description}
                </p>

                <div className="pt-3 border-t border-[#E2E8F0] dark:border-[#243A59] space-y-1 text-xs">
                  <p className="font-mono font-medium text-[#142B4A] dark:text-slate-200">
                    {item.coverage}
                  </p>
                  <p className="text-[#64748B] dark:text-slate-400">
                    Bidang: {item.subjects.join(' · ')}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#E2E8F0] dark:border-[#243A59]">
                <button
                  type="button"
                  data-hc-primary="true"
                  onClick={() => {
                    setActiveResource(item);
                    setCopiedUrl(false);
                  }}
                  className="px-4 py-2 bg-[#142B4A] hover:bg-[#245B91] dark:bg-[#245B91] dark:hover:bg-[#3370AB] text-white text-xs sm:text-sm font-semibold rounded-md transition-colors cursor-pointer"
                >
                  Panduan &amp; Pratinjau Akses
                </button>
                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#245B91] dark:text-sky-300 hover:underline whitespace-nowrap"
                >
                  <span>Buka Portal Resmi</span>
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </div>
            </article>
          ))}
        </section>
      )}

      {/* Remote Access Help Strip */}
      <section className="mt-4 border border-[#E2E8F0] dark:border-[#243A59] rounded-lg p-6 sm:p-8 bg-white dark:bg-[#112036] flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1.5 max-w-2xl">
          <h2 className="text-xl font-bold text-[#142B4A] dark:text-white">
            Butuh akses jarak jauh (Remote Access) untuk jurnal berlangganan?
          </h2>
          <p className="text-sm text-[#64748B] dark:text-slate-300">
            Anggota aktif Pustaka Cendekia dapat mengajukan aktivasi akses dari luar gedung untuk
            ScienceDirect, JSTOR, dan koleksi E-Book berlangganan tanpa biaya tambahan.
          </p>
        </div>
        <button
          type="button"
          data-hc-primary="true"
          onClick={() => onNavigate('services')}
          className="px-5 py-2.5 bg-[#142B4A] hover:bg-[#245B91] dark:bg-[#245B91] text-white text-sm font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          Ajukan Akses Digital
        </button>
      </section>

      {/* Preview Modal */}
      {activeResource && (
        <div
          className="fixed inset-0 z-50 bg-[#0B1524]/60 backdrop-blur-[1px] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="er-modal-title"
          onClick={() => setActiveResource(null)}
        >
          <div
            className="bg-white dark:bg-[#112036] border border-[#E2E8F0] dark:border-[#243A59] rounded-lg max-w-2xl w-full max-h-[88vh] overflow-y-auto p-6 sm:p-8 space-y-6 text-[#172B45] dark:text-slate-100"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#E2E8F0] dark:border-[#243A59] pb-4">
              <div>
                <p className="text-xs font-semibold text-[#245B91] dark:text-sky-300">
                  {activeResource.type} · {activeResource.accessLevel}
                </p>
                <h2
                  id="er-modal-title"
                  className="mt-1 text-2xl font-bold text-[#142B4A] dark:text-white"
                >
                  {activeResource.name}
                </h2>
                <p className="text-xs text-[#64748B] dark:text-slate-400 mt-0.5">
                  {activeResource.provider}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveResource(null)}
                aria-label="Tutup pratinjau sumber digital"
                className="w-10 h-10 inline-flex items-center justify-center text-[#64748B] hover:text-[#142B4A] dark:text-slate-300 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-[#182B47] rounded-md cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-5 text-sm">
              <p className="text-[#172B45] dark:text-slate-200 leading-relaxed">
                {activeResource.description}
              </p>

              <div className="p-4 bg-[#F7F9FC] dark:bg-[#0B1524] border border-[#E2E8F0] dark:border-[#243A59] rounded-md space-y-1.5">
                <p className="text-xs font-bold text-[#142B4A] dark:text-white">
                  Panduan Akses Pemustaka
                </p>
                <p className="text-[#172B45] dark:text-slate-200 text-sm">
                  {activeResource.accessGuide}
                </p>
              </div>

              <div className="space-y-2.5">
                <p className="text-xs font-bold text-[#142B4A] dark:text-white">
                  Contoh Publikasi Pilihan dalam Portal Ini
                </p>
                <ul className="divide-y divide-[#E2E8F0] dark:divide-[#243A59] border-t border-b border-[#E2E8F0] dark:border-[#243A59]">
                  {activeResource.featuredItems.map((fi) => (
                    <li key={fi.title} className="py-3">
                      <p className="font-semibold text-[#142B4A] dark:text-white">{fi.title}</p>
                      <p className="text-xs text-[#64748B] dark:text-slate-400 mt-0.5">
                        {fi.detail}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => handleCopyLink(activeResource.url)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#245B91] dark:text-sky-300 hover:underline cursor-pointer"
              >
                {copiedUrl ? (
                  <>
                    <Check className="w-4 h-4" aria-hidden="true" />
                    Tautan portal tersalin
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" aria-hidden="true" />
                    Salin URL Portal
                  </>
                )}
              </button>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setActiveResource(null)}
                  className="px-4 py-2 border border-[#CBD5E1] dark:border-[#243A59] text-[#172B45] dark:text-slate-200 text-sm font-semibold rounded-md hover:bg-slate-50 dark:hover:bg-[#182B47] cursor-pointer"
                >
                  Tutup
                </button>
                <a
                  href={activeResource.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-hc-primary="true"
                  className="inline-flex items-center gap-1.5 px-5 py-2 bg-[#142B4A] hover:bg-[#245B91] dark:bg-[#245B91] text-white text-sm font-semibold rounded-md transition-colors"
                >
                  <span>Kunjungi Sumber</span>
                  <ExternalLink className="w-4 h-4" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
