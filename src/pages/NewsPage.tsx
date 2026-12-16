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
          Berita &amp; Kegiatan
        </span>
      </nav>

      <header className="max-w-3xl space-y-3 pb-8 border-b border-[#E2E8F0] dark:border-[#243A59]">
        <p className="text-xs font-semibold text-[#245B91] dark:text-sky-300">
          Warta &amp; Agenda Literasi
        </p>
        <h1 className="text-3xl sm:text-4xl font-bold text-[#142B4A] dark:text-white">
          Berita, Artikel Literasi &amp; Kegiatan
        </h1>
        <p className="text-base text-[#64748B] dark:text-slate-300 leading-relaxed">
          Ikuti agenda lokakarya literasi informasi, pameran arsip, artikel edukasi pustakawan,
          pengumuman resmi, serta dokumentasi kegiatan bersama komunitas.
        </p>
      </header>

      {/* Filter & Search Bar */}
      <section className="mt-6 p-4 bg-white dark:bg-[#112036] border border-[#E2E8F0] dark:border-[#243A59] rounded-lg flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div
          role="group"
          aria-label="Filter kategori berita"
          className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#F7F9FC] dark:bg-[#0B1524] border border-[#E2E8F0] dark:border-[#243A59] rounded-md self-start"
        >
          {NEWS_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              aria-pressed={selectedCategory === cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 text-xs font-semibold rounded transition-colors whitespace-nowrap cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-[#142B4A] text-white dark:bg-[#245B91]'
                  : 'text-[#64748B] dark:text-slate-300 hover:text-[#142B4A] dark:hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative w-full lg:w-80">
          <Search
            className="w-4 h-4 text-[#64748B] dark:text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <label htmlFor="news-search" className="sr-only">
            Cari berita atau kegiatan
          </label>
          <input
            id="news-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari judul kegiatan atau artikel..."
            className="w-full h-10 pl-10 pr-4 bg-[#F7F9FC] dark:bg-[#0B1524] border border-[#CBD5E1] dark:border-[#243A59] rounded-md text-sm text-[#172B45] dark:text-white focus:border-[#245B91] focus:outline-none"
          />
        </div>
      </section>

      {filteredItems.length === 0 ? (
        <section
          role="status"
          className="my-10 border border-[#E2E8F0] dark:border-[#243A59] rounded-lg bg-white dark:bg-[#112036] px-6 py-12 text-center max-w-xl mx-auto space-y-3"
        >
          <h2 className="text-2xl font-bold text-[#142B4A] dark:text-white">
            Berita atau kegiatan tidak ditemukan
          </h2>
          <p className="text-sm text-[#64748B] dark:text-slate-300">
            Coba gunakan kata kunci lain atau tampilkan semua kategori publikasi.
          </p>
          <button
            type="button"
            data-hc-primary="true"
            onClick={() => {
              setQuery('');
              setSelectedCategory('Semua');
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-[#142B4A] hover:bg-[#245B91] text-white text-sm font-semibold rounded-md transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Tampilkan Semua
          </button>
        </section>
      ) : (
        <div className="py-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredItems.map((item) => {
            const isRegistered = registeredEventIds.includes(item.id);
            return (
              <article
                key={item.id}
                className="border border-[#E2E8F0] dark:border-[#243A59] hover:border-[#245B91] dark:hover:border-sky-400 rounded-lg overflow-hidden bg-white dark:bg-[#112036] flex flex-col justify-between group transition-colors"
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
                    <p className="text-xs text-[#64748B] dark:text-slate-400">
                      <span className="font-semibold text-[#245B91] dark:text-sky-300">
                        {item.category}
                      </span>{' '}
                      · {item.date} · {item.readTime}
                    </p>

                    <h2 className="text-lg font-bold text-[#142B4A] dark:text-white leading-snug">
                      <button
                        type="button"
                        onClick={() => onSelectNews(item.id)}
                        className="text-left group-hover:text-[#245B91] dark:group-hover:text-sky-300 transition-colors cursor-pointer"
                      >
                        {item.title}
                      </button>
                    </h2>

                    <p className="text-sm text-[#64748B] dark:text-slate-300 leading-relaxed">
                      {item.deck}
                    </p>

                    {item.eventInfo && (
                      <div className="pt-2 text-xs text-[#172B45] dark:text-slate-200 flex items-start gap-2">
                        <Calendar
                          className="w-3.5 h-3.5 text-[#245B91] dark:text-sky-300 shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                        <span>
                          {item.eventInfo.dateLabel} · {item.eventInfo.venue}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="px-6 py-3.5 border-t border-[#E2E8F0] dark:border-[#243A59] bg-[#F7F9FC] dark:bg-[#0B1524]/60 flex items-center justify-between gap-3">
                  <span className="text-xs text-[#64748B] dark:text-slate-400 truncate">
                    {item.author}
                  </span>
                  <button
                    type="button"
                    onClick={() => onSelectNews(item.id)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#245B91] dark:text-sky-300 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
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
      )}
    </div>
  );
}
