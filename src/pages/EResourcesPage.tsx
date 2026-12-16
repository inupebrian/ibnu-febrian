import { useMemo, useState } from 'react';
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

interface EResourcesPageProps {
  onNavigate: (page: PageId) => void;
}

const RESOURCE_TYPES: (EResourceType | 'Semua')[] = [
  'Semua',
  'Jurnal Elektronik',
  'E-Book',
  'Repositori Institusi',
  'Database Ilmiah',
];

export function EResourcesPage({ onNavigate }: EResourcesPageProps) {
  const [query, setQuery] = useState('');
  const [selectedType, setSelectedType] = useState<EResourceType | 'Semua'>('Semua');
  const [accessFilter, setAccessFilter] = useState<'Semua' | 'Akses Terbuka' | 'Akses Anggota'>(
    'Semua'
  );
  const [activeResource, setActiveResource] = useState<EResource | null>(null);
  const [copiedUrl, setCopiedUrl] = useState(false);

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
      setCopiedUrl(true);
      setTimeout(() => setCopiedUrl(false), 2000);
    } catch {
      setCopiedUrl(true);
      setTimeout(() => setCopiedUrl(false), 2000);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
      <nav aria-label="Breadcrumb" className="text-xs text-slate-500 mb-6 flex items-center gap-2">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="hover:text-forest-900 cursor-pointer"
        >
          Beranda
        </button>
        <span aria-hidden="true">/</span>
        <span className="text-slate-900 font-medium">E-Resources</span>
      </nav>

      <header className="max-w-3xl space-y-3 pb-10 border-b border-slate-200">
        <p className="text-xs font-medium text-forest-900">Gerbang Sumber Informasi Digital</p>
        <h1 className="font-serif text-3xl sm:text-4xl font-medium text-slate-950">
          E-Resources &amp; Database Ilmiah
        </h1>
        <p className="text-base text-slate-600 leading-relaxed">
          Akses jurnal elektronik terakreditasi, e-book akademik, repositori karya ilmiah, dan
          database penelitian internasional yang dikurasi serta dilanggan oleh Pustaka Cendekia.
        </p>
      </header>

      {/* Filter & Search Toolbar */}
      <section
        aria-label="Penyaringan sumber digital"
        className="py-6 border-b border-slate-200 space-y-4"
      >
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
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
              className="w-full h-11 pl-10 pr-4 bg-white border border-slate-300 rounded-md text-sm text-slate-900 placeholder:text-slate-400 focus:border-forest-900 focus:outline-none"
            />
          </div>

          <label htmlFor="er-access-filter" className="sr-only">
            Filter jenis akses
          </label>
          <select
            id="er-access-filter"
            value={accessFilter}
            onChange={(e) =>
              setAccessFilter(
                e.target.value as 'Semua' | 'Akses Terbuka' | 'Akses Anggota'
              )
            }
            className="h-11 px-3.5 bg-white border border-slate-300 rounded-md text-sm text-slate-800 focus:border-forest-900 focus:outline-none"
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
            className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-md"
          >
            {RESOURCE_TYPES.map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setSelectedType(type)}
                className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap cursor-pointer ${
                  selectedType === type
                    ? 'bg-white text-slate-950 shadow-xs'
                    : 'text-slate-600 hover:text-slate-950'
                }`}
              >
                {type}
              </button>
            ))}
          </div>

          <p className="text-xs text-slate-500 tabular-nums">
            Menampilkan <strong className="text-slate-900">{filteredResources.length}</strong> sumber digital
          </p>
        </div>
      </section>

      {/* Resource List */}
      {filteredResources.length === 0 ? (
        <section
          role="status"
          className="my-12 border border-slate-200 rounded-lg bg-slate-50 px-6 py-12 text-center max-w-xl mx-auto space-y-3"
        >
          <h2 className="font-serif text-2xl font-medium text-slate-950">
            Sumber digital tidak ditemukan
          </h2>
          <p className="text-sm text-slate-600">
            Tidak ada database atau jurnal digital yang cocok dengan pencarian Anda.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setSelectedType('Semua');
              setAccessFilter('Semua');
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-forest-900 hover:bg-forest-800 text-white text-sm font-medium rounded-md transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Atur Ulang Filter
          </button>
        </section>
      ) : (
        <section
          aria-label="Daftar portal e-resources"
          className="py-10 grid grid-cols-1 lg:grid-cols-2 gap-7"
        >
          {filteredResources.map((item) => (
            <article
              key={item.id}
              className="border border-slate-200 rounded-lg p-6 sm:p-7 bg-white flex flex-col justify-between gap-6"
            >
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                  <span className="font-medium text-forest-900">{item.type}</span>
                  <span className="inline-flex items-center gap-1 text-slate-700 font-medium">
                    {item.accessLevel === 'Akses Terbuka' ? (
                      <Globe className="w-3.5 h-3.5 text-forest-900" aria-hidden="true" />
                    ) : (
                      <Lock className="w-3.5 h-3.5 text-navy-900" aria-hidden="true" />
                    )}
                    {item.accessLevel}
                  </span>
                </div>

                <div>
                  <h2 className="font-serif text-xl font-medium text-slate-950 leading-snug">
                    {item.name}
                  </h2>
                  <p className="mt-1 text-xs text-slate-500">{item.provider}</p>
                </div>

                <p className="text-sm text-slate-600 leading-relaxed">{item.description}</p>

                <div className="pt-2 border-t border-slate-100 space-y-1 text-xs text-slate-600">
                  <p className="font-mono text-slate-800">{item.coverage}</p>
                  <p className="text-slate-500">
                    Bidang: {item.subjects.join(' · ')}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => {
                    setActiveResource(item);
                    setCopiedUrl(false);
                  }}
                  className="px-4 py-2 bg-forest-900 hover:bg-forest-800 text-white text-xs sm:text-sm font-medium rounded-md transition-colors cursor-pointer"
                >
                  Panduan &amp; Pratinjau Akses
                </button>
                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-navy-900 hover:text-forest-900 hover:underline whitespace-nowrap"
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
      <section className="mt-4 border border-slate-200 rounded-lg p-6 sm:p-8 bg-slate-50 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1.5 max-w-2xl">
          <h2 className="font-serif text-xl font-medium text-slate-950">
            Butuh akses jarak jauh (Remote Access) untuk jurnal berlangganan?
          </h2>
          <p className="text-sm text-slate-600">
            Anggota aktif Pustaka Cendekia dapat mengaktifkan akses dari rumah atau kampus untuk
            ScienceDirect, JSTOR, dan Cendekia Digital Bookshelf tanpa biaya tambahan.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('services')}
          className="px-5 py-2.5 bg-navy-950 hover:bg-navy-900 text-white text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          Ajukan Akses Digital
        </button>
      </section>

      {/* Interactive Access Preview Modal */}
      {activeResource && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-[1px] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="er-modal-title"
          onClick={() => setActiveResource(null)}
        >
          <div
            className="bg-white border border-slate-200 rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 space-y-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-4">
              <div>
                <p className="text-xs font-medium text-forest-900">
                  {activeResource.type} · {activeResource.accessLevel}
                </p>
                <h2
                  id="er-modal-title"
                  className="mt-1 font-serif text-2xl font-medium text-slate-950"
                >
                  {activeResource.name}
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">{activeResource.provider}</p>
              </div>
              <button
                type="button"
                onClick={() => setActiveResource(null)}
                aria-label="Tutup pratinjau sumber digital"
                className="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-md cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-5 text-sm">
              <p className="text-slate-700 leading-relaxed">{activeResource.description}</p>

              <div className="p-4 bg-slate-50 border border-slate-200 rounded-md space-y-1.5">
                <p className="text-xs font-semibold text-slate-900">Panduan Akses Pemustaka</p>
                <p className="text-slate-700 text-sm">{activeResource.accessGuide}</p>
              </div>

              <div className="space-y-2.5">
                <p className="text-xs font-semibold text-slate-900">
                  Contoh Publikasi Pilihan dalam Portal Ini
                </p>
                <ul className="divide-y divide-slate-200 border-t border-b border-slate-200">
                  {activeResource.featuredItems.map((fi) => (
                    <li key={fi.title} className="py-3">
                      <p className="font-medium text-slate-900">{fi.title}</p>
                      <p className="text-xs text-slate-500 mt-0.5">{fi.detail}</p>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => handleCopyLink(activeResource.url)}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 hover:text-forest-900 cursor-pointer"
              >
                {copiedUrl ? (
                  <>
                    <Check className="w-4 h-4 text-forest-900" aria-hidden="true" />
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
                  className="px-4 py-2 border border-slate-300 text-slate-700 text-sm font-medium rounded-md hover:bg-slate-50 cursor-pointer"
                >
                  Tutup
                </button>
                <a
                  href={activeResource.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-5 py-2 bg-forest-900 hover:bg-forest-800 text-white text-sm font-medium rounded-md transition-colors"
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
