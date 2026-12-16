import { FormEvent, useEffect, useRef, useState } from 'react';
import {
  Accessibility,
  ArrowRight,
  CheckCircle2,
  Clock,
  Headphones,
  MapPin,
} from 'lucide-react';
import { SERVICES_DATA } from '../data/libraryData';
import { PageId, ServiceRequestRecord } from '../types/library';
import { useAccessibility } from '../context/AccessibilityContext';

interface ServicesPageProps {
  focusDisability?: boolean;
  serviceRequests: ServiceRequestRecord[];
  onCreateServiceRequest: (
    req: Omit<ServiceRequestRecord, 'id' | 'createdAt'>
  ) => ServiceRequestRecord;
  onNavigate: (page: PageId) => void;
}

const DISABILITY_SERVICE_OPTION = 'Layanan Disabilitas & Aksesibilitas Inklusif';

export function ServicesPage({
  focusDisability = false,
  serviceRequests,
  onCreateServiceRequest,
  onNavigate,
}: ServicesPageProps) {
  const { announce, setToolbarOpen } = useAccessibility();
  const [selectedService, setSelectedService] = useState(
    focusDisability ? DISABILITY_SERVICE_OPTION : SERVICES_DATA[0].name
  );
  const [applicantName, setApplicantName] = useState('');
  const [email, setEmail] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [latestTicket, setLatestTicket] = useState<ServiceRequestRecord | null>(null);
  const formRef = useRef<HTMLElement>(null);
  const disabilityRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (focusDisability) {
      disabilityRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [focusDisability]);

  const handleSelectServiceAction = (serviceName: string) => {
    setSelectedService(serviceName);
    setLatestTicket(null);
    formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!applicantName.trim() || !email.trim() || !notes.trim()) {
      setError('Mohon lengkapi nama, email, dan keterangan permohonan layanan.');
      return;
    }
    setError('');
    const record = onCreateServiceRequest({
      serviceName: selectedService,
      applicantName: applicantName.trim(),
      email: email.trim(),
      notes: notes.trim(),
    });
    setLatestTicket(record);
    announce(`Permohonan layanan ${selectedService} berhasil dicatat dengan nomor ${record.id}`);
    setApplicantName('');
    setEmail('');
    setNotes('');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12 space-y-12">
      <div>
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
            Layanan Perpustakaan
          </span>
        </nav>

        <header className="max-w-3xl space-y-3 pb-8 border-b border-[#E2E8F0] dark:border-[#243A59]">
          <p className="text-xs font-semibold text-[#245B91] dark:text-sky-300">
            Standar Pelayanan Pemustaka
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold text-[#142B4A] dark:text-white">
            Layanan Perpustakaan &amp; Aksesibilitas Inklusif
          </h1>
          <p className="text-base text-[#64748B] dark:text-slate-300 leading-relaxed">
            Seluruh layanan perpustakaan dirancang agar mudah dijangkau oleh pelajar, peneliti,
            masyarakat umum, dan pemustaka penyandang disabilitas—baik di gedung maupun daring.
          </p>
        </header>
      </div>

      {/* Dedicated Inclusive & Disability Services Section */}
      <section
        id="layanan-disabilitas"
        ref={disabilityRef}
        aria-labelledby="disability-services-heading"
        className="bg-[#142B4A] dark:bg-[#112036] text-white border border-[#243A59] rounded-lg p-6 sm:p-8 lg:p-10 space-y-6"
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-semibold text-sky-300 inline-flex items-center gap-1.5">
              <Accessibility className="w-4 h-4" aria-hidden="true" />
              Unit Layanan Disabilitas &amp; Inklusi · Lantai Dasar
            </p>
            <h2
              id="disability-services-heading"
              className="text-2xl sm:text-3xl font-bold text-white"
            >
              Layanan Perpustakaan Ramah Disabilitas
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              Kami menyediakan koleksi format khusus, fasilitas fisik aksesibel, perangkat bantu
              baca, serta pendampingan pustakawan inklusif tanpa biaya tambahan.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <button
              type="button"
              data-hc-primary="true"
              onClick={() => handleSelectServiceAction(DISABILITY_SERVICE_OPTION)}
              className="px-5 py-2.5 bg-white hover:bg-sky-50 text-[#142B4A] text-sm font-semibold rounded-md transition-colors cursor-pointer"
            >
              Ajukan Pendampingan
            </button>
            <button
              type="button"
              onClick={() => setToolbarOpen(true)}
              className="px-4 py-2.5 border border-white/30 hover:border-white text-white text-sm font-semibold rounded-md transition-colors cursor-pointer"
            >
              Buka Alat Aksesibilitas
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
          {[
            {
              title: 'Koleksi Braille & Buku Audio',
              desc: 'Tersedia 1.400+ judul buku Braille dan koleksi buku audio dengan transkrip teks terstruktur.',
            },
            {
              title: 'Permintaan Format Teks Aksesibel',
              desc: 'Pustakawan membantu mengonversi bahan bacaan rujukan menjadi teks digital ramah pembaca layar.',
            },
            {
              title: 'Pendampingan Membaca & Riset',
              desc: 'Layanan pendampingan langsung oleh pustakawan inklusif untuk penelusuran rak dan katalog.',
            },
            {
              title: 'Akses Fisik Universal',
              desc: 'Jalur pemandu tunanetra, lift dengan tombol Braille, ram kursi roda, serta meja baca khusus.',
            },
          ].map((feat) => (
            <div
              key={feat.title}
              className="p-4 rounded-md bg-white/5 border border-white/15 space-y-1.5"
            >
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Headphones className="w-4 h-4 text-sky-300 shrink-0" aria-hidden="true" />
                <span>{feat.title}</span>
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed">{feat.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Six Core Services */}
      <section
        aria-label="Daftar enam layanan utama"
        className="divide-y divide-[#E2E8F0] dark:divide-[#243A59] border-t border-[#E2E8F0] dark:border-[#243A59]"
      >
        {SERVICES_DATA.map((service) => (
          <article
            key={service.id}
            id={service.id}
            className="py-9 grid grid-cols-1 lg:grid-cols-12 gap-8"
          >
            <div className="lg:col-span-5 space-y-3">
              <p className="font-mono text-xs font-semibold text-[#245B91] dark:text-sky-300 tabular-nums">
                {service.index}
              </p>
              <h2 className="text-2xl font-bold text-[#142B4A] dark:text-white">
                {service.name}
              </h2>
              <div className="pt-2 space-y-2 text-xs text-[#64748B] dark:text-slate-300">
                <p className="flex items-start gap-2">
                  <Clock
                    className="w-4 h-4 text-[#245B91] dark:text-sky-300 shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <span>{service.hours}</span>
                </p>
                <p className="flex items-start gap-2">
                  <MapPin
                    className="w-4 h-4 text-[#245B91] dark:text-sky-300 shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <span>{service.location}</span>
                </p>
                <p className="pt-1">
                  Syarat pengguna:{' '}
                  <span className="text-[#172B45] dark:text-white font-medium">
                    {service.eligibility}
                  </span>
                </p>
              </div>
            </div>

            <div className="lg:col-span-7 space-y-5">
              <p className="text-base text-[#172B45] dark:text-slate-200 leading-relaxed">
                {service.description}
              </p>

              <div className="space-y-2.5">
                <h3 className="text-xs font-bold text-[#142B4A] dark:text-white">
                  Prosedur Pemanfaatan Layanan
                </h3>
                <ol className="space-y-2 text-sm text-[#64748B] dark:text-slate-300">
                  {service.steps.map((step, i) => (
                    <li key={step} className="flex items-baseline gap-3">
                      <span className="font-mono text-xs font-semibold text-[#245B91] dark:text-sky-300 tabular-nums">
                        {i + 1}.
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="pt-2 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  data-hc-primary="true"
                  onClick={() => handleSelectServiceAction(service.name)}
                  className="px-4 py-2.5 bg-[#142B4A] hover:bg-[#245B91] dark:bg-[#245B91] dark:hover:bg-[#3370AB] text-white text-sm font-semibold rounded-md transition-colors cursor-pointer"
                >
                  {service.ctaLabel}
                </button>
                {service.id === 'srv-digital' && (
                  <button
                    type="button"
                    onClick={() => onNavigate('eresources')}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#245B91] dark:text-sky-300 hover:underline cursor-pointer"
                  >
                    Buka Portal E-Resources
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                )}
                {service.id === 'srv-sirkulasi' && (
                  <button
                    type="button"
                    onClick={() => onNavigate('catalog')}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#245B91] dark:text-sky-300 hover:underline cursor-pointer"
                  >
                    Cek Katalog Buku
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>
          </article>
        ))}
      </section>

      {/* Interactive Service Request Form */}
      <section
        ref={formRef}
        aria-labelledby="service-request-heading"
        className="pt-10 border-t border-[#E2E8F0] dark:border-[#243A59] grid grid-cols-1 lg:grid-cols-12 gap-10"
      >
        <div className="lg:col-span-5 space-y-4">
          <p className="text-xs font-semibold text-[#245B91] dark:text-sky-300">Formulir Daring</p>
          <h2
            id="service-request-heading"
            className="text-2xl sm:text-3xl font-bold text-[#142B4A] dark:text-white"
          >
            Ajukan Layanan, Keanggotaan, atau Pendampingan
          </h2>
          <p className="text-sm text-[#64748B] dark:text-slate-300 leading-relaxed">
            Gunakan formulir ini untuk mendaftar keanggotaan gratis, menjadwalkan konsultasi
            referensi, mengajukan kelas literasi, atau meminta layanan pendampingan disabilitas.
          </p>

          {serviceRequests.length > 0 && (
            <div className="pt-4 space-y-3">
              <p className="text-xs font-bold text-[#142B4A] dark:text-white">
                Riwayat Pengajuan Anda ({serviceRequests.length})
              </p>
              <ul className="divide-y divide-[#E2E8F0] dark:divide-[#243A59] border-t border-b border-[#E2E8F0] dark:border-[#243A59] text-xs">
                {serviceRequests.slice(0, 4).map((req) => (
                  <li key={req.id} className="py-3 space-y-0.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-[#142B4A] dark:text-white">
                        {req.serviceName}
                      </span>
                      <span className="font-mono text-[#245B91] dark:text-sky-300">{req.id}</span>
                    </div>
                    <p className="text-[#64748B] dark:text-slate-400 truncate">
                      {req.applicantName} · {req.createdAt}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="lg:col-span-7 bg-white dark:bg-[#112036] border border-[#E2E8F0] dark:border-[#243A59] rounded-lg p-6 sm:p-8">
          {latestTicket && (
            <div
              role="status"
              className="mb-6 p-4 bg-[#E8F1FA] dark:bg-[#182B47] border border-[#245B91]/30 rounded-md space-y-1.5"
            >
              <p className="text-sm font-bold text-[#142B4A] dark:text-white flex items-center gap-2">
                <CheckCircle2
                  className="w-4 h-4 text-[#245B91] dark:text-sky-300 shrink-0"
                  aria-hidden="true"
                />
                Permohonan layanan berhasil dicatat
              </p>
              <p className="text-xs text-[#172B45] dark:text-slate-200">
                Nomor tiket: <span className="font-mono font-semibold">{latestTicket.id}</span> ·
                Layanan: {latestTicket.serviceName}. Pustakawan akan menghubungi Anda melalui{' '}
                <span className="font-semibold">{latestTicket.email}</span> dalam 1 hari kerja.
              </p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <p role="alert" className="text-xs font-semibold text-red-700 dark:text-red-300">
                {error}
              </p>
            )}

            <div>
              <label
                htmlFor="srv-select"
                className="block text-xs font-semibold text-[#172B45] dark:text-slate-200 mb-1.5"
              >
                Jenis Layanan
              </label>
              <select
                id="srv-select"
                value={selectedService}
                onChange={(e) => setSelectedService(e.target.value)}
                className="w-full h-11 px-3.5 bg-[#F7F9FC] dark:bg-[#0B1524] border border-[#CBD5E1] dark:border-[#243A59] rounded-md text-sm text-[#172B45] dark:text-white focus:border-[#245B91] focus:outline-none"
              >
                <option value={DISABILITY_SERVICE_OPTION}>{DISABILITY_SERVICE_OPTION}</option>
                {SERVICES_DATA.map((srv) => (
                  <option key={srv.id} value={srv.name}>
                    {srv.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="srv-name"
                  className="block text-xs font-semibold text-[#172B45] dark:text-slate-200 mb-1.5"
                >
                  Nama Lengkap
                </label>
                <input
                  id="srv-name"
                  type="text"
                  required
                  value={applicantName}
                  onChange={(e) => setApplicantName(e.target.value)}
                  placeholder="Nama sesuai identitas"
                  className="w-full h-11 px-3.5 bg-[#F7F9FC] dark:bg-[#0B1524] border border-[#CBD5E1] dark:border-[#243A59] rounded-md text-sm text-[#172B45] dark:text-white focus:border-[#245B91] focus:outline-none"
                />
              </div>
              <div>
                <label
                  htmlFor="srv-email"
                  className="block text-xs font-semibold text-[#172B45] dark:text-slate-200 mb-1.5"
                >
                  Alamat Email
                </label>
                <input
                  id="srv-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@institusi.ac.id"
                  className="w-full h-11 px-3.5 bg-[#F7F9FC] dark:bg-[#0B1524] border border-[#CBD5E1] dark:border-[#243A59] rounded-md text-sm text-[#172B45] dark:text-white focus:border-[#245B91] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="srv-notes"
                className="block text-xs font-semibold text-[#172B45] dark:text-slate-200 mb-1.5"
              >
                Rincian Kebutuhan / Topik Riset / Kebutuhan Aksesibilitas
              </label>
              <textarea
                id="srv-notes"
                rows={4}
                required
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Jelaskan kebutuhan layanan, nomor keanggotaan (jika ada), atau kebutuhan pendampingan khusus..."
                className="w-full p-3.5 bg-[#F7F9FC] dark:bg-[#0B1524] border border-[#CBD5E1] dark:border-[#243A59] rounded-md text-sm text-[#172B45] dark:text-white focus:border-[#245B91] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              data-hc-primary="true"
              className="h-11 px-6 bg-[#142B4A] hover:bg-[#245B91] dark:bg-[#245B91] dark:hover:bg-[#3370AB] text-white text-sm font-semibold rounded-md transition-colors cursor-pointer"
            >
              Kirim Permohonan Layanan
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
