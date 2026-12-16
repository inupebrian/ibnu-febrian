import { FormEvent, useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Clock,
  MapPin,
  Pause,
  Play,
  Square,
  Volume2,
} from 'lucide-react';
import { NewsItem, PageId } from '../types/library';
import { MediaFrame } from '../components/MediaFrame';
import { useAccessibility } from '../context/AccessibilityContext';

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
  const { announce, speech, speakText, pauseOrResumeSpeech, stopSpeech } =
    useAccessibility();
  const [participantName, setParticipantName] = useState('');
  const [participantEmail, setParticipantEmail] = useState('');
  const [error, setError] = useState('');

  const fullArticleText = `${item.title}. ${item.deck}. ${item.body.join(' ')}`;

  const handleRegister = (e: FormEvent) => {
    e.preventDefault();
    if (!participantName.trim() || !participantEmail.trim()) {
      setError('Mohon isi nama lengkap dan alamat email Anda.');
      return;
    }
    setError('');
    onRegisterEvent(item.id);
    announce(`Pendaftaran untuk kegiatan ${item.title} berhasil`);
    setParticipantName('');
    setParticipantEmail('');
  };

  return (
    <article className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <nav
          aria-label="Breadcrumb"
          className="text-xs text-[#64748B] dark:text-slate-400 flex items-center gap-2"
        >
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="hover:text-[#142B4A] dark:hover:text-white cursor-pointer"
          >
            Beranda
          </button>
          <span aria-hidden="true">/</span>
          <button
            type="button"
            onClick={() => onNavigate('news')}
            className="hover:text-[#142B4A] dark:hover:text-white cursor-pointer"
          >
            Berita &amp; Kegiatan
          </button>
          <span aria-hidden="true">/</span>
          <span className="text-[#142B4A] dark:text-white font-semibold truncate max-w-[260px]">
            {item.title}
          </span>
        </nav>

        <button
          type="button"
          onClick={() => onNavigate('news')}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#245B91] dark:text-sky-300 hover:underline cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          Kembali ke Daftar Berita
        </button>
      </div>

      {/* Editorial Header + Audio Reader */}
      <header className="max-w-3xl space-y-4 pb-8 border-b border-[#E2E8F0] dark:border-[#243A59]">
        <p className="text-xs text-[#64748B] dark:text-slate-400">
          <span className="font-semibold text-[#245B91] dark:text-sky-300">
            {item.category}
          </span>{' '}
          · {item.date} · {item.readTime}
        </p>
        <h1 className="text-3xl sm:text-4xl font-bold text-[#142B4A] dark:text-white leading-[1.18]">
          {item.title}
        </h1>
        <p className="text-base sm:text-lg text-[#64748B] dark:text-slate-300 leading-relaxed">
          {item.deck}
        </p>
        <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
          <p className="text-sm text-[#172B45] dark:text-slate-200">
            Ditulis oleh{' '}
            <strong className="font-bold text-[#142B4A] dark:text-white">{item.author}</strong>
          </p>

          {speech.supported && (
            <div className="inline-flex items-center gap-2">
              {speech.isSpeaking ? (
                <>
                  <button
                    type="button"
                    onClick={pauseOrResumeSpeech}
                    className="h-9 px-3 inline-flex items-center gap-1.5 bg-[#142B4A] dark:bg-[#245B91] text-white text-xs font-semibold rounded-md cursor-pointer"
                  >
                    {speech.isPaused ? (
                      <>
                        <Play className="w-3.5 h-3.5" aria-hidden="true" />
                        Lanjutkan
                      </>
                    ) : (
                      <>
                        <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                        Jeda
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={stopSpeech}
                    className="h-9 px-3 inline-flex items-center gap-1.5 border border-[#CBD5E1] dark:border-[#243A59] text-xs font-semibold text-[#172B45] dark:text-slate-200 rounded-md cursor-pointer"
                  >
                    <Square className="w-3.5 h-3.5" aria-hidden="true" />
                    Stop
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => speakText(fullArticleText, item.title)}
                  className="h-9 px-3.5 inline-flex items-center gap-1.5 border border-[#245B91] text-[#245B91] dark:border-sky-400 dark:text-sky-300 hover:bg-[#E8F1FA] dark:hover:bg-[#182B47] text-xs font-semibold rounded-md transition-colors cursor-pointer"
                >
                  <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                  Dengarkan Artikel
                </button>
              )}
            </div>
          )}
        </div>
      </header>

      {/* Reading Layout */}
      <div className="pt-10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
        <div className="lg:col-span-8 space-y-8">
          {item.image && (
            <figure>
              <MediaFrame
                src={item.image}
                alt={item.title}
                fallbackTitle={item.title}
                className="w-full aspect-[16/10] rounded-lg border border-[#E2E8F0] dark:border-[#243A59]"
              />
              {item.imageCaption && (
                <figcaption className="mt-2.5 text-xs text-[#64748B] dark:text-slate-400">
                  {item.imageCaption}
                </figcaption>
              )}
            </figure>
          )}

          <div className="space-y-6 max-w-prose text-base text-[#172B45] dark:text-slate-200 leading-[1.8]">
            {item.body.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        </div>

        {/* Margin Notes & Registration */}
        <aside className="lg:col-span-4 space-y-6">
          <div className="border border-[#E2E8F0] dark:border-[#243A59] rounded-lg p-6 bg-white dark:bg-[#112036] space-y-2.5">
            <h2 className="text-base font-bold text-[#142B4A] dark:text-white">
              {item.marginNote.heading}
            </h2>
            <p className="text-sm text-[#64748B] dark:text-slate-300 leading-relaxed">
              {item.marginNote.content}
            </p>
          </div>

          {item.eventInfo && (
            <div className="border border-[#E2E8F0] dark:border-[#243A59] rounded-lg p-6 bg-white dark:bg-[#112036] space-y-5">
              <div className="space-y-1">
                <p className="text-xs font-semibold text-[#245B91] dark:text-sky-300">
                  Informasi Pelaksanaan
                </p>
                <h2 className="text-xl font-bold text-[#142B4A] dark:text-white">
                  Pendaftaran Kegiatan
                </h2>
              </div>

              <dl className="space-y-2.5 text-xs text-[#172B45] dark:text-slate-200 border-t border-b border-[#E2E8F0] dark:border-[#243A59] py-4">
                <div className="flex items-start gap-2.5">
                  <Calendar
                    className="w-4 h-4 text-[#245B91] dark:text-sky-300 shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div>
                    <dt className="text-[#64748B] dark:text-slate-400">Tanggal</dt>
                    <dd className="font-semibold text-[#142B4A] dark:text-white">
                      {item.eventInfo.dateLabel}
                    </dd>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <Clock
                    className="w-4 h-4 text-[#245B91] dark:text-sky-300 shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div>
                    <dt className="text-[#64748B] dark:text-slate-400">Waktu</dt>
                    <dd className="font-mono text-[#142B4A] dark:text-white tabular-nums">
                      {item.eventInfo.time}
                    </dd>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <MapPin
                    className="w-4 h-4 text-[#245B91] dark:text-sky-300 shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div>
                    <dt className="text-[#64748B] dark:text-slate-400">Lokasi</dt>
                    <dd className="font-semibold text-[#142B4A] dark:text-white">
                      {item.eventInfo.venue}
                    </dd>
                  </div>
                </div>
              </dl>

              {isRegistered ? (
                <div
                  role="status"
                  className="p-4 bg-[#E8F1FA] dark:bg-[#182B47] border border-[#245B91]/30 rounded-md space-y-1 text-xs text-[#142B4A] dark:text-slate-100"
                >
                  <p className="font-bold flex items-center gap-1.5">
                    <CheckCircle2
                      className="w-4 h-4 text-[#245B91] dark:text-sky-300"
                      aria-hidden="true"
                    />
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
                    <p role="alert" className="text-xs text-red-700 dark:text-red-300">
                      {error}
                    </p>
                  )}
                  <div>
                    <label
                      htmlFor="ev-name"
                      className="block text-xs font-semibold text-[#172B45] dark:text-slate-200 mb-1"
                    >
                      Nama Peserta
                    </label>
                    <input
                      id="ev-name"
                      type="text"
                      required
                      value={participantName}
                      onChange={(e) => setParticipantName(e.target.value)}
                      placeholder="Nama lengkap Anda"
                      className="w-full h-10 px-3 bg-[#F7F9FC] dark:bg-[#0B1524] border border-[#CBD5E1] dark:border-[#243A59] rounded-md text-sm text-[#172B45] dark:text-white focus:border-[#245B91] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="ev-email"
                      className="block text-xs font-semibold text-[#172B45] dark:text-slate-200 mb-1"
                    >
                      Alamat Email
                    </label>
                    <input
                      id="ev-email"
                      type="email"
                      required
                      value={participantEmail}
                      onChange={(e) => setParticipantEmail(e.target.value)}
                      placeholder="nama@email.com"
                      className="w-full h-10 px-3 bg-[#F7F9FC] dark:bg-[#0B1524] border border-[#CBD5E1] dark:border-[#243A59] rounded-md text-sm text-[#172B45] dark:text-white focus:border-[#245B91] focus:outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    data-hc-primary="true"
                    className="w-full h-11 px-4 bg-[#142B4A] hover:bg-[#245B91] dark:bg-[#245B91] text-white text-sm font-semibold rounded-md transition-colors cursor-pointer"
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
