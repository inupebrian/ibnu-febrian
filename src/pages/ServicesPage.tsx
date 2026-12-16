import { FormEvent, useRef, useState } from 'react';
import { ArrowRight, CheckCircle2, Clock, MapPin } from 'lucide-react';
import { SERVICES_DATA } from '../data/libraryData';
import { PageId, ServiceRequestRecord } from '../types/library';

interface ServicesPageProps {
  serviceRequests: ServiceRequestRecord[];
  onCreateServiceRequest: (
    req: Omit<ServiceRequestRecord, 'id' | 'createdAt'>
  ) => ServiceRequestRecord;
  onNavigate: (page: PageId) => void;
}

export function ServicesPage({
  serviceRequests,
  onCreateServiceRequest,
  onNavigate,
}: ServicesPageProps) {
  const [selectedService, setSelectedService] = useState(SERVICES_DATA[0].name);
  const [applicantName, setApplicantName] = useState('');
  const [email, setEmail] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [latestTicket, setLatestTicket] = useState<ServiceRequestRecord | null>(null);
  const formRef = useRef<HTMLElement>(null);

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
    setApplicantName('');
    setEmail('');
    setNotes('');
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
        <span className="text-slate-900 font-medium">Layanan Perpustakaan</span>
      </nav>

      {/* Page Header */}
      <header className="max-w-3xl space-y-3 pb-10 border-b border-slate-200">
        <p className="text-xs font-medium text-forest-900">Standar Pelayanan Pemustaka</p>
        <h1 className="font-serif text-3xl sm:text-4xl font-medium text-slate-950">
          Layanan Perpustakaan Pustaka Cendekia
        </h1>
        <p className="text-base text-slate-600 leading-relaxed">
          Seluruh layanan inti perpustakaan dirancang agar mudah diakses oleh pelajar, mahasiswa,
          peneliti, dan masyarakat umum—baik secara langsung di gedung maupun melalui kanal daring.
        </p>
      </header>

      {/* Six Core Services */}
      <section aria-label="Daftar layanan utama" className="divide-y divide-slate-200">
        {SERVICES_DATA.map((service) => (
          <article
            key={service.id}
            id={service.id}
            className="py-10 lg:py-12 grid grid-cols-1 lg:grid-cols-12 gap-8"
          >
            <div className="lg:col-span-5 space-y-3">
              <p className="font-mono text-xs text-forest-900 tabular-nums">{service.index}</p>
              <h2 className="font-serif text-2xl font-medium text-slate-950">
                {service.name}
              </h2>
              <div className="pt-2 space-y-2 text-xs text-slate-600">
                <p className="flex items-start gap-2">
                  <Clock className="w-4 h-4 text-forest-900 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{service.hours}</span>
                </p>
                <p className="flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-forest-900 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{service.location}</span>
                </p>
                <p className="pt-1 text-slate-500">
                  Syarat pengguna: <span className="text-slate-800">{service.eligibility}</span>
                </p>
              </div>
            </div>

            <div className="lg:col-span-7 space-y-5">
              <p className="text-base text-slate-700 leading-relaxed">{service.description}</p>

              <div className="space-y-2.5">
                <h3 className="font-sans text-xs font-semibold text-slate-900">
                  Prosedur Pemanfaatan Layanan
                </h3>
                <ol className="space-y-2 text-sm text-slate-600">
                  {service.steps.map((step, i) => (
                    <li key={step} className="flex items-baseline gap-3">
                      <span className="font-mono text-xs text-forest-900 tabular-nums">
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
                  onClick={() => handleSelectServiceAction(service.name)}
                  className="px-4 py-2.5 bg-forest-900 hover:bg-forest-800 text-white text-sm font-medium rounded-md transition-colors cursor-pointer"
                >
                  {service.ctaLabel}
                </button>
                {service.id === 'srv-digital' && (
                  <button
                    type="button"
                    onClick={() => onNavigate('eresources')}
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-forest-900 hover:underline cursor-pointer"
                  >
                    Buka Portal E-Resources
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                )}
                {service.id === 'srv-sirkulasi' && (
                  <button
                    type="button"
                    onClick={() => onNavigate('catalog')}
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-forest-900 hover:underline cursor-pointer"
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

      {/* Interactive Service Request & Membership Form */}
      <section
        ref={formRef}
        aria-labelledby="service-request-heading"
        className="mt-10 pt-12 border-t border-slate-200 grid grid-cols-1 lg:grid-cols-12 gap-10"
      >
        <div className="lg:col-span-5 space-y-4">
          <p className="text-xs font-medium text-forest-900">Formulir Daring</p>
          <h2 id="service-request-heading" className="font-serif text-3xl font-medium text-slate-950">
            Ajukan Layanan atau Pendaftaran Keanggotaan
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Gunakan formulir ini untuk mendaftar keanggotaan baru, menjadwalkan konsultasi
            referensi, mengajukan penelusuran literatur, atau merencanakan kunjungan kelas literasi.
          </p>

          {serviceRequests.length > 0 && (
            <div className="pt-4 space-y-3">
              <p className="text-xs font-semibold text-slate-900">
                Riwayat Pengajuan Anda ({serviceRequests.length})
              </p>
              <ul className="divide-y divide-slate-200 border-t border-b border-slate-200 text-xs">
                {serviceRequests.slice(0, 4).map((req) => (
                  <li key={req.id} className="py-3 space-y-0.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-medium text-slate-900">{req.serviceName}</span>
                      <span className="font-mono text-forest-900">{req.id}</span>
                    </div>
                    <p className="text-slate-500 truncate">
                      {req.applicantName} · {req.createdAt}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="lg:col-span-7 bg-slate-50 border border-slate-200 rounded-lg p-6 sm:p-8">
          {latestTicket && (
            <div
              role="status"
              className="mb-6 p-4 bg-white border border-forest-900/30 rounded-md space-y-1.5"
            >
              <p className="text-sm font-semibold text-forest-900 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                Permohonan layanan berhasil dicatat
              </p>
              <p className="text-xs text-slate-700">
                Nomor tiket: <span className="font-mono font-medium">{latestTicket.id}</span> ·
                Layanan: {latestTicket.serviceName}. Pustakawan akan menghubungi Anda melalui{' '}
                <span className="font-medium">{latestTicket.email}</span> dalam 1 hari kerja.
              </p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <p role="alert" className="text-xs font-medium text-red-700">
                {error}
              </p>
            )}

            <div>
              <label htmlFor="srv-select" className="block text-xs font-medium text-slate-700 mb-1.5">
                Jenis Layanan
              </label>
              <select
                id="srv-select"
                value={selectedService}
                onChange={(e) => setSelectedService(e.target.value)}
                className="w-full h-11 px-3.5 bg-white border border-slate-300 rounded-md text-sm text-slate-900 focus:border-forest-900 focus:outline-none"
              >
                {SERVICES_DATA.map((srv) => (
                  <option key={srv.id} value={srv.name}>
                    {srv.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="srv-name" className="block text-xs font-medium text-slate-700 mb-1.5">
                  Nama Lengkap
                </label>
                <input
                  id="srv-name"
                  type="text"
                  required
                  value={applicantName}
                  onChange={(e) => setApplicantName(e.target.value)}
                  placeholder="Nama sesuai identitas"
                  className="w-full h-11 px-3.5 bg-white border border-slate-300 rounded-md text-sm text-slate-900 focus:border-forest-900 focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="srv-email" className="block text-xs font-medium text-slate-700 mb-1.5">
                  Alamat Email
                </label>
                <input
                  id="srv-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@institusi.ac.id"
                  className="w-full h-11 px-3.5 bg-white border border-slate-300 rounded-md text-sm text-slate-900 focus:border-forest-900 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label htmlFor="srv-notes" className="block text-xs font-medium text-slate-700 mb-1.5">
                Rincian Kebutuhan / Topik Riset / Jadwal yang Diinginkan
              </label>
              <textarea
                id="srv-notes"
                rows={4}
                required
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Jelaskan kebutuhan layanan, nomor keanggotaan (jika sudah terdaftar), atau topik yang ingin dikonsultasikan..."
                className="w-full p-3.5 bg-white border border-slate-300 rounded-md text-sm text-slate-900 focus:border-forest-900 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="px-6 py-2.5 bg-forest-900 hover:bg-forest-800 text-white text-sm font-medium rounded-md transition-colors cursor-pointer"
            >
              Kirim Permohonan Layanan
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
