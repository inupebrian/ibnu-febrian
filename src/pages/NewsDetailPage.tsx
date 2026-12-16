import { FormEvent, useState } from 'react';
import { ArrowLeft, Calendar, CheckCircle2, Clock, MapPin } from 'lucide-react';
import { NewsItem, PageId } from '../types/library';
import { MediaFrame } from '../components/MediaFrame';

interface NewsDetailPageProps {
  item: NewsItem;
  isRegistered: boolean;
  onRegisterEvent: (newsId: string) => void;
  onNavigate: (page: PageId) => void;
}

export function NewsDetailPage({
  item,
  isRegistered,
  onRegisterEvent,
  onNavigate,
}: NewsDetailPageProps) {
  const [participantName, setParticipantName] = useState('');
  const [participantEmail, setParticipantEmail] = useState('');
  const [error, setError] = useState('');

  const handleRegister = (e: FormEvent) => {
    e.preventDefault();
    if (!participantName.trim() || !participantEmail.trim()) {
      setError('Mohon isi nama lengkap dan alamat email Anda.');
      return;
    }
    setError('');
    onRegisterEvent(item.id);
    setParticipantName('');
    setParticipantEmail('');
  };

  return (
    <article className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <nav aria-label="Breadcrumb" className="text-xs text-slate-500 flex items-center gap-2">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="hover:text-forest-900 cursor-pointer"
          >
            Beranda
          </button>
          <span aria-hidden="true">/</span>
          <button
            type="button"
            onClick={() => onNavigate('news')}
            className="hover:text-forest-900 cursor-pointer"
          >
            Berita &amp; Kegiatan
          </button>
          <span aria-hidden="true">/</span>
          <span className="text-slate-900 font-medium truncate max-w-[260px]">
            {item.title}
          </span>
        </nav>

        <button
          type="button"
          onClick={() => onNavigate('news')}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 hover:text-forest-900 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          Kembali ke Daftar Berita
        </button>
      </div>

      {/* Editorial Header */}
      <header className="max-w-3xl space-y-4 pb-8 border-b border-slate-200">
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
          <span className="font-medium text-forest-900">{item.category}</span>
          <span aria-hidden="true">·</span>
          <span>{item.date}</span>
          <span aria-hidden="true">·</span>
          <span>{item.readTime}</span>
        </div>
        <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-medium text-slate-950 leading-[1.15]">
          {item.title}
        </h1>
        <p className="text-lg text-slate-600 leading-relaxed">{item.deck}</p>
        <p className="text-sm text-slate-700 pt-1">
          Ditulis oleh <strong className="font-semibold text-slate-950">{item.author}</strong>
        </p>
      </header>

      {/* Asymmetric Reading Canvas (70% prose / 30% margin sidebar) */}
      <div className="pt-10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
        <div className="lg:col-span-8 space-y-8">
          {item.image && (
            <figure>
              <MediaFrame
                src={item.image}
                alt={item.title}
                fallbackTitle={item.title}
                className="w-full aspect-[16/10] rounded-lg border border-slate-200"
              />
              {item.imageCaption && (
                <figcaption className="mt-2.5 text-xs font-serif italic text-slate-500">
                  {item.imageCaption}
                </figcaption>
              )}
            </figure>
          )}

          <div className="space-y-6 max-w-prose text-base text-slate-800 leading-[1.8]">
            {item.body.map((paragraph, idx) => (
              <p
                key={paragraph}
                className={
                  idx === 0
                    ? 'first-letter:text-5xl first-letter:font-serif first-letter:font-medium first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:text-forest-900'
                    : ''
                }
              >
                {paragraph}
              </p>
            ))}
          </div>
        </div>

        {/* Margin Notes & Event Registration Sidebar */}
        <aside className="lg:col-span-4 space-y-6">
          <div className="border border-slate-200 rounded-lg p-6 bg-slate-50 space-y-2.5">
            <h2 className="font-serif text-base font-medium text-slate-950">
              {item.marginNote.heading}
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">{item.marginNote.content}</p>
          </div>

          {item.eventInfo && (
            <div className="border border-slate-200 rounded-lg p-6 bg-white space-y-5">
              <div className="space-y-2">
                <p className="text-xs font-medium text-forest-900">Informasi Pelaksanaan</p>
                <h2 className="font-serif text-xl font-medium text-slate-950">
                  Pendaftaran Kegiatan
                </h2>
              </div>

              <dl className="space-y-2.5 text-xs text-slate-700 border-t border-b border-slate-200 py-4">
                <div className="flex items-start gap-2.5">
                  <Calendar className="w-4 h-4 text-forest-900 shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <dt className="text-slate-500">Tanggal</dt>
                    <dd className="font-medium text-slate-900">{item.eventInfo.dateLabel}</dd>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <Clock className="w-4 h-4 text-forest-900 shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <dt className="text-slate-500">Waktu</dt>
                    <dd className="font-mono text-slate-900 tabular-nums">{item.eventInfo.time}</dd>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-forest-900 shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <dt className="text-slate-500">Lokasi</dt>
                    <dd className="font-medium text-slate-900">{item.eventInfo.venue}</dd>
                  </div>
                </div>
              </dl>

              {isRegistered ? (
                <div
                  role="status"
                  className="p-4 bg-forest-50 border border-forest-100 rounded-md space-y-1 text-xs text-forest-950"
                >
                  <p className="font-semibold flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-forest-900" aria-hidden="true" />
                    Anda terdaftar pada kegiatan ini
                  </p>
                  <p>
                    Silakan hadir 15 menit sebelum acara dimulai untuk daftar ulang di meja
                    panitia.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleRegister} className="space-y-3">
                  {error && (
                    <p role="alert" className="text-xs text-red-700">
                      {error}
                    </p>
                  )}
                  <div>
                    <label htmlFor="ev-name" className="block text-xs text-slate-600 mb-1">
                      Nama Peserta
                    </label>
                    <input
                      id="ev-name"
                      type="text"
                      required
                      value={participantName}
                      onChange={(e) => setParticipantName(e.target.value)}
                      placeholder="Nama lengkap Anda"
                      className="w-full h-10 px-3 border border-slate-300 rounded-md text-sm focus:border-forest-900 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="ev-email" className="block text-xs text-slate-600 mb-1">
                      Alamat Email
                    </label>
                    <input
                      id="ev-email"
                      type="email"
                      required
                      value={participantEmail}
                      onChange={(e) => setParticipantEmail(e.target.value)}
                      placeholder="nama@email.com"
                      className="w-full h-10 px-3 border border-slate-300 rounded-md text-sm focus:border-forest-900 focus:outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full py-2.5 px-4 bg-forest-900 hover:bg-forest-800 text-white text-sm font-medium rounded-md transition-colors cursor-pointer"
                  >
                    Daftar Gratis (Kuota {item.eventInfo.quota} kursi)
                  </button>
                </form>
              )}
            </div>
          )}
        </aside>
      </div>
    </article>
  );
}
