import { useMemo, useState } from 'react';
import { ArrowRight, Calendar, RotateCcw, Search } from 'lucide-react';
import { NEWS_DATA } from '../data/libraryData';
import { NewsCategory, PageId } from '../types/library';
import { MediaFrame } from '../components/MediaFrame';

interface NewsPageProps {
  registeredEventIds: string[];
  onSelectNews: (newsId: string) => void;
  onNavigate: (page: PageId) => void;
}

const NEWS_CATEGORIES: (NewsCategory | 'Semua')[] = [
  'Semua',
  'Kegiatan',
  'Artikel Literasi',
  'Pengumuman',
  'Dokumentasi',
];

export function NewsPage({
  registeredEventIds,
  onSelectNews,
  onNavigate,
}: NewsPageProps) {
  const [selectedCategory, setSelectedCategory] = useState<NewsCategory | 'Semua'>('Semua');
  const [query, setQuery] = useState('');

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return NEWS_DATA.filter((item) => {
      if (selectedCategory !== 'Semua' && item.category !== selectedCategory) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.deck.toLowerCase().includes(q) ||
        item.author.toLowerCase().includes(q)
      );
    });
  }, [selectedCategory, query]);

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
        <span className="text-slate-900 font-medium">Berita &amp; Kegiatan</span>
      </nav>

      <header className="max-w-3xl space-y-3 pb-10 border-b border-slate-200">
        <p className="text-xs font-medium text-forest-900">Warta &amp; Agenda Literasi</p>
        <h1 className="font-serif text-3xl sm:text-4xl font-medium text-slate-950">
          Berita, Artikel Literasi &amp; Kegiatan
        </h1>
        <p className="text-base text-slate-600 leading-relaxed">
          Ikuti agenda lokakarya literasi informasi, pameran koleksi arsip, artikel edukasi dari
          pustakawan, pengumuman resmi, serta dokumentasi kegiatan bersama komunitas.
        </p>
      </header>

      {/* Filter & Search Bar */}
      <section className="py-6 border-b border-slate-200 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div
          role="group"
          aria-label="Filter kategori berita"
          className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-md self-start"
        >
          {NEWS_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-white text-slate-950 shadow-xs'
                  : 'text-slate-600 hover:text-slate-950'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative w-full lg:w-80">
          <Search
            className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <label htmlFor="news-search" className="sr-only">
            Cari berita atau agenda
          </label>
          <input
            id="news-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari judul kegiatan atau artikel..."
            className="w-full h-10 pl-10 pr-4 bg-white border border-slate-300 rounded-md text-sm text-slate-900 focus:border-forest-900 focus:outline-none"
          />
        </div>
      </section>

      {filteredItems.length === 0 ? (
        <section
          role="status"
          className="my-12 border border-slate-200 rounded-lg bg-slate-50 px-6 py-12 text-center max-w-xl mx-auto space-y-3"
        >
          <h2 className="font-serif text-2xl font-medium text-slate-950">
            Berita atau kegiatan tidak ditemukan
          </h2>
          <p className="text-sm text-slate-600">
            Coba gunakan kata kunci lain atau tampilkan semua kategori publikasi.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setSelectedCategory('Semua');
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-forest-900 hover:bg-forest-800 text-white text-sm font-medium rounded-md transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Tampilkan Semua
          </button>
        </section>
      ) : (
        <div className="py-10 space-y-10">
          {/* Editorial Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredItems.map((item) => {
              const isRegistered = registeredEventIds.includes(item.id);
              return (
                <article
                  key={item.id}
                  className="border border-slate-200 rounded-lg overflow-hidden bg-white flex flex-col justify-between group"
                >
                  <div>
                    {item.image && (
                      <button
                        type="button"
                        onClick={() => onSelectNews(item.id)}
                        className="block w-full cursor-pointer"
                      >
                        <MediaFrame
                          src={item.image}
                          alt={item.title}
                          fallbackTitle={item.title}
                          className="w-full aspect-[4/3]"
                        />
                      </button>
                    )}

                    <div className="p-6 space-y-3">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        <span className="font-medium text-forest-900">{item.category}</span>
                        <span aria-hidden="true">·</span>
                        <span>{item.date}</span>
                        <span aria-hidden="true">·</span>
                        <span>{item.readTime}</span>
                      </div>

                      <h2 className="font-serif text-xl font-medium text-slate-950 leading-snug">
                        <button
                          type="button"
                          onClick={() => onSelectNews(item.id)}
                          className="text-left group-hover:text-forest-900 transition-colors cursor-pointer"
                        >
                          {item.title}
                        </button>
                      </h2>

                      <p className="text-sm text-slate-600 leading-relaxed">{item.deck}</p>

                      {item.eventInfo && (
                        <div className="pt-2 text-xs text-slate-700 flex items-start gap-2">
                          <Calendar
                            className="w-3.5 h-3.5 text-forest-900 shrink-0 mt-0.5"
                            aria-hidden="true"
                          />
                          <span>
                            {item.eventInfo.dateLabel} · {item.eventInfo.venue}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="px-6 py-4 border-t border-slate-100 bg-slate-50/50 flex items-center justify-between gap-3">
                    <span className="text-xs text-slate-500 truncate">{item.author}</span>
                    <button
                      type="button"
                      onClick={() => onSelectNews(item.id)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-forest-900 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <span>
                        {isRegistered
                          ? 'Terdaftar · Lihat detail'
                          : item.eventInfo
                          ? 'Detail & Daftar'
                          : 'Baca artikel'}
                      </span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
