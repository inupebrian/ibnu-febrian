import { FormEvent, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  ExternalLink,
  Mail,
  MapPin,
  Phone,
  TrainFront,
} from 'lucide-react';
import { INSTITUTION_CONTACT, OPERATING_HOURS } from '../data/libraryData';
import { ContactSubmission, PageId } from '../types/library';
import { useAccessibility } from '../context/AccessibilityContext';

interface ContactPageProps {
  submissions: ContactSubmission[];
  onSubmitContact: (
    data: Omit<ContactSubmission, 'id' | 'createdAt'>
  ) => ContactSubmission;
  onNavigate: (page: PageId) => void;
}

interface TransitPoint {
  id: string;
  label: string;
  distance: string;
  detail: string;
  x: number;
  y: number;
}

const TRANSIT_POINTS: TransitPoint[] = [
  {
    id: 'lib',
    label: 'Perpustakaan Pustaka Cendekia',
    distance: 'Titik Lokasi Utama',
    detail:
      'Jl. Merdeka Selatan No. 42, Gambir, Jakarta Pusat 10110. Akses ram kursi roda dan jalur pemandu tersedia di lobi utama.',
    x: 240,
    y: 135,
  },
  {
    id: 'tj',
    label: 'Halte TransJakarta Balai Kota',
    distance: '300 m · 4 menit jalan kaki',
    detail:
      'Dilayani Koridor 1A, 2, 5C, dan 6A. Trotoar dilengkapi ubin pemandu ramah tunanetra menuju gerbang perpustakaan.',
    x: 138,
    y: 120,
  },
  {
    id: 'gambir',
    label: 'Stasiun Gambir',
    distance: '650 m · 8 menit jalan kaki',
    detail:
      'Akses kereta antarkota dan bus bandara. Keluar melalui gerbang selatan menuju kawasan Merdeka Selatan.',
    x: 365,
    y: 95,
  },
  {
    id: 'mrt',
    label: 'Stasiun MRT Bundaran HI',
    distance: '1,6 km · 6 menit angkutan umum',
    detail:
      'Tersambung langsung dengan bus pengumpan TransJakarta menuju Balai Kota setiap 7 menit.',
    x: 155,
    y: 225,
  },
];

export function ContactPage({
  submissions,
  onSubmitContact,
  onNavigate,
}: ContactPageProps) {
  const { announce } = useAccessibility();
  const [selectedPoint, setSelectedPoint] = useState<TransitPoint>(TRANSIT_POINTS[0]);
  const [mapMode, setMapMode] = useState<'schematic' | 'osm'>('schematic');

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState('Pertanyaan Umum & Kunjungan');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [lastSubmitted, setLastSubmitted] = useState<ContactSubmission | null>(null);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !subject.trim() || !message.trim()) {
      setError('Mohon lengkapi seluruh kolom formulir sebelum mengirim pesan.');
      return;
    }
    setError('');
    const saved = onSubmitContact({
      name: name.trim(),
      email: email.trim(),
      topic,
      subject: subject.trim(),
      message: message.trim(),
    });
    setLastSubmitted(saved);
    announce(`Pesan Anda berhasil dikirim dengan nomor referensi ${saved.id}`);
    setName('');
    setEmail('');
    setSubject('');
    setMessage('');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12 space-y-14">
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
            Kontak &amp; Lokasi
          </span>
        </nav>

        <header className="max-w-3xl space-y-3 pb-8 border-b border-[#E2E8F0] dark:border-[#243A59]">
          <p className="text-xs font-semibold text-[#245B91] dark:text-sky-300">Hubungi Kami</p>
          <h1 className="text-3xl sm:text-4xl font-bold text-[#142B4A] dark:text-white">
            Kontak, Jam Operasional &amp; Lokasi
          </h1>
          <p className="text-base text-[#64748B] dark:text-slate-300 leading-relaxed">
            Kunjungi gedung perpustakaan kami di pusat kota Jakarta, hubungi meja layanan referensi,
            atau sampaikan pertanyaan, saran, serta usulan pengadaan buku baru.
          </p>
        </header>
      </div>

      {/* Contact Directory + Hours */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-5 space-y-5">
          <h2 className="text-2xl font-bold text-[#142B4A] dark:text-white">Informasi Kontak</h2>

          <dl className="divide-y divide-[#E2E8F0] dark:divide-[#243A59] border-t border-b border-[#E2E8F0] dark:border-[#243A59] text-sm">
            <div className="py-4 flex items-start gap-3">
              <MapPin
                className="w-4 h-4 text-[#245B91] dark:text-sky-300 shrink-0 mt-1"
                aria-hidden="true"
              />
              <div>
                <dt className="text-xs text-[#64748B] dark:text-slate-400">Alamat Gedung</dt>
                <dd className="font-semibold text-[#142B4A] dark:text-white mt-0.5">
                  {INSTITUTION_CONTACT.address}
                </dd>
              </div>
            </div>

            <div className="py-4 flex items-start gap-3">
              <Phone
                className="w-4 h-4 text-[#245B91] dark:text-sky-300 shrink-0 mt-1"
                aria-hidden="true"
              />
              <div>
                <dt className="text-xs text-[#64748B] dark:text-slate-400">
                  Telepon &amp; Meja Referensi
                </dt>
                <dd className="font-mono text-[#142B4A] dark:text-white mt-0.5 tabular-nums">
                  {INSTITUTION_CONTACT.phone} (Layanan Umum)
                </dd>
                <dd className="font-mono text-xs text-[#64748B] dark:text-slate-300 mt-0.5 tabular-nums">
                  {INSTITUTION_CONTACT.referenceDesk} (Meja Referensi)
                </dd>
              </div>
            </div>

            <div className="py-4 flex items-start gap-3">
              <Mail
                className="w-4 h-4 text-[#245B91] dark:text-sky-300 shrink-0 mt-1"
                aria-hidden="true"
              />
              <div>
                <dt className="text-xs text-[#64748B] dark:text-slate-400">Surat Elektronik</dt>
                <dd className="mt-0.5">
                  <a
                    href={`mailto:${INSTITUTION_CONTACT.email}`}
                    className="font-semibold text-[#245B91] dark:text-sky-300 hover:underline"
                  >
                    {INSTITUTION_CONTACT.email}
                  </a>
                </dd>
                <dd className="text-xs text-[#64748B] dark:text-slate-300 mt-0.5">
                  Rujukan &amp; Katalog: {INSTITUTION_CONTACT.catalogEmail}
                </dd>
              </div>
            </div>

            <div className="py-4 flex items-start gap-3">
              <Clock
                className="w-4 h-4 text-[#245B91] dark:text-sky-300 shrink-0 mt-1"
                aria-hidden="true"
              />
              <div>
                <dt className="text-xs text-[#64748B] dark:text-slate-400">
                  Koordinat Geografis
                </dt>
                <dd className="font-mono text-xs text-[#172B45] dark:text-slate-200 mt-0.5 tabular-nums">
                  6°10&apos;52.3&quot;S, 106°49&apos;37.6&quot;E
                </dd>
              </div>
            </div>
          </dl>
        </div>

        <div className="lg:col-span-7 space-y-4">
          <h2 className="text-2xl font-bold text-[#142B4A] dark:text-white">Jam Operasional</h2>
          <div className="border border-[#E2E8F0] dark:border-[#243A59] rounded-lg overflow-hidden bg-white dark:bg-[#112036]">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-[#F7F9FC] dark:bg-[#0B1524] border-b border-[#E2E8F0] dark:border-[#243A59] text-xs text-[#64748B] dark:text-slate-400">
                  <th className="py-3 px-5 font-semibold">Hari</th>
                  <th className="py-3 px-4 font-semibold">Jam Buka</th>
                  <th className="py-3 px-5 font-semibold">Keterangan Layanan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0] dark:divide-[#243A59]">
                {OPERATING_HOURS.map((row) => (
                  <tr key={row.day}>
                    <td className="py-3.5 px-5 font-semibold text-[#142B4A] dark:text-white">
                      {row.day}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-xs sm:text-sm font-medium text-[#245B91] dark:text-sky-300 tabular-nums whitespace-nowrap">
                      {row.hours}
                    </td>
                    <td className="py-3.5 px-5 text-[#64748B] dark:text-slate-300">{row.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Interactive Location Map */}
      <section
        aria-labelledby="map-heading"
        className="border-t border-[#E2E8F0] dark:border-[#243A59] pt-12 space-y-6"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-semibold text-[#245B91] dark:text-sky-300">
              Akses &amp; Transportasi
            </p>
            <h2
              id="map-heading"
              className="text-2xl sm:text-3xl font-bold text-[#142B4A] dark:text-white"
            >
              Peta Lokasi Perpustakaan
            </h2>
          </div>

          <div
            role="group"
            aria-label="Mode tampilan peta"
            className="inline-flex items-center p-1 bg-white dark:bg-[#112036] border border-[#E2E8F0] dark:border-[#243A59] rounded-md self-start"
          >
            <button
              type="button"
              aria-pressed={mapMode === 'schematic'}
              onClick={() => setMapMode('schematic')}
              className={`px-3 py-1.5 text-xs font-semibold rounded transition-colors cursor-pointer ${
                mapMode === 'schematic'
                  ? 'bg-[#142B4A] text-white dark:bg-[#245B91]'
                  : 'text-[#64748B] dark:text-slate-300'
              }`}
            >
              Denah Akses Transit
            </button>
            <button
              type="button"
              aria-pressed={mapMode === 'osm'}
              onClick={() => setMapMode('osm')}
              className={`px-3 py-1.5 text-xs font-semibold rounded transition-colors cursor-pointer ${
                mapMode === 'osm'
                  ? 'bg-[#142B4A] text-white dark:bg-[#245B91]'
                  : 'text-[#64748B] dark:text-slate-300'
              }`}
            >
              Peta Interaktif (OSM)
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-8 border border-[#E2E8F0] dark:border-[#243A59] rounded-lg overflow-hidden bg-white dark:bg-[#112036] min-h-[340px] flex flex-col">
            {mapMode === 'schematic' ? (
              <div className="relative flex-1 p-4 flex items-center justify-center">
                <svg
                  viewBox="0 0 480 280"
                  className="w-full h-full max-h-[340px]"
                  role="img"
                  aria-label="Denah lokasi Perpustakaan Pustaka Cendekia di Jl. Merdeka Selatan Jakarta Pusat beserta titik transit terdekat"
                >
                  <rect x="0" y="0" width="480" height="280" fill="#F7F9FC" />
                  <rect
                    x="110"
                    y="20"
                    width="230"
                    height="82"
                    rx="4"
                    fill="#E8F1FA"
                    stroke="#B8D2EC"
                  />
                  <text
                    x="225"
                    y="65"
                    textAnchor="middle"
                    fill="#142B4A"
                    fontSize="11"
                    fontWeight="700"
                  >
                    Taman Monumen Nasional (Monas)
                  </text>

                  <line x1="20" y1="115" x2="460" y2="115" stroke="#CBD5E1" strokeWidth="10" />
                  <line
                    x1="20"
                    y1="115"
                    x2="460"
                    y2="115"
                    stroke="#FFFFFF"
                    strokeWidth="1.5"
                    strokeDasharray="6 6"
                  />
                  <line x1="95" y1="10" x2="95" y2="270" stroke="#CBD5E1" strokeWidth="8" />
                  <line x1="355" y1="10" x2="355" y2="270" stroke="#CBD5E1" strokeWidth="8" />
                  <line x1="20" y1="215" x2="460" y2="215" stroke="#E2E8F0" strokeWidth="6" />

                  <text
                    x="240"
                    y="118"
                    textAnchor="middle"
                    fill="#475569"
                    fontSize="8.5"
                    fontWeight="700"
                  >
                    JL. MERDEKA SELATAN
                  </text>
                  <text
                    x="86"
                    y="190"
                    fill="#64748B"
                    fontSize="8"
                    transform="rotate(-90 86 190)"
                  >
                    JL. M.H. THAMRIN
                  </text>

                  <rect
                    x="208"
                    y="126"
                    width="64"
                    height="36"
                    rx="3"
                    fill="#245B91"
                    opacity="0.16"
                    stroke="#142B4A"
                    strokeWidth="1.5"
                  />

                  {TRANSIT_POINTS.map((pt) => {
                    const isSelected = selectedPoint.id === pt.id;
                    const isMain = pt.id === 'lib';
                    return (
                      <g
                        key={pt.id}
                        onClick={() => setSelectedPoint(pt)}
                        className="cursor-pointer"
                      >
                        <circle
                          cx={pt.x}
                          cy={pt.y}
                          r={isSelected ? 11 : 8}
                          fill={isMain ? '#142B4A' : isSelected ? '#245B91' : '#FFFFFF'}
                          stroke="#142B4A"
                          strokeWidth="2"
                        />
                        <text
                          x={pt.x}
                          y={pt.y + 3}
                          textAnchor="middle"
                          fontSize="8"
                          fontWeight="700"
                          fill={isMain || isSelected ? '#FFFFFF' : '#142B4A'}
                        >
                          {isMain ? 'P' : 'T'}
                        </text>
                        <text
                          x={pt.x}
                          y={pt.y + 23}
                          textAnchor="middle"
                          fontSize="9"
                          fontWeight={isSelected ? '700' : '600'}
                          fill="#142B4A"
                        >
                          {pt.id === 'lib'
                            ? 'Pustaka Cendekia'
                            : pt.label.replace('Halte ', '').replace('Stasiun ', '')}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>
            ) : (
              <iframe
                title="Peta OpenStreetMap Perpustakaan Pustaka Cendekia"
                src="https://www.openstreetmap.org/export/embed.html?bbox=106.8190%2C-6.1865%2C106.8350%2C-6.1755&layer=mapnik&marker=-6.1812%2C106.8271"
                className="w-full h-[340px] border-0"
                loading="lazy"
              />
            )}
          </div>

          <div className="lg:col-span-4 border border-[#E2E8F0] dark:border-[#243A59] rounded-lg p-6 bg-white dark:bg-[#112036] flex flex-col justify-between space-y-5">
            <div className="space-y-4">
              <p className="text-xs font-bold text-[#142B4A] dark:text-white flex items-center gap-1.5">
                <TrainFront
                  className="w-4 h-4 text-[#245B91] dark:text-sky-300"
                  aria-hidden="true"
                />
                Pilih Titik Akses Terdekat
              </p>
              <div className="space-y-2">
                {TRANSIT_POINTS.map((pt) => {
                  const active = selectedPoint.id === pt.id;
                  return (
                    <button
                      key={pt.id}
                      type="button"
                      onClick={() => {
                        setSelectedPoint(pt);
                        setMapMode('schematic');
                      }}
                      className={`w-full text-left p-3 rounded-md border transition-colors cursor-pointer ${
                        active
                          ? 'border-[#245B91] bg-[#E8F1FA]/70 dark:bg-[#182B47]'
                          : 'border-[#E2E8F0] dark:border-[#243A59] bg-white dark:bg-[#0B1524] hover:border-[#245B91]'
                      }`}
                    >
                      <p className="text-xs font-bold text-[#142B4A] dark:text-white">{pt.label}</p>
                      <p className="text-xs text-[#245B91] dark:text-sky-300 font-mono mt-0.5">
                        {pt.distance}
                      </p>
                    </button>
                  );
                })}
              </div>

              <p className="text-xs text-[#64748B] dark:text-slate-300 leading-relaxed pt-2 border-t border-[#E2E8F0] dark:border-[#243A59]">
                {selectedPoint.detail}
              </p>
            </div>

            <a
              href="https://www.openstreetmap.org/?mlat=-6.1812&mlon=106.8271#map=16/-6.1812/106.8271"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 w-full h-10 px-4 border border-[#CBD5E1] dark:border-[#243A59] hover:border-[#142B4A] dark:hover:border-white text-xs font-semibold text-[#142B4A] dark:text-white rounded-md transition-colors"
            >
              <span>Buka Petunjuk Arah di OpenStreetMap</span>
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>

      {/* Contact / Suggestion Form */}
      <section
        aria-labelledby="contact-form-heading"
        className="border-t border-[#E2E8F0] dark:border-[#243A59] pt-12 grid grid-cols-1 lg:grid-cols-12 gap-10"
      >
        <div className="lg:col-span-5 space-y-4">
          <p className="text-xs font-semibold text-[#245B91] dark:text-sky-300">
            Interaksi Pemustaka
          </p>
          <h2
            id="contact-form-heading"
            className="text-2xl sm:text-3xl font-bold text-[#142B4A] dark:text-white"
          >
            Formulir Pertanyaan, Saran &amp; Usulan Koleksi
          </h2>
          <p className="text-sm text-[#64748B] dark:text-slate-300 leading-relaxed">
            Sampaikan pertanyaan seputar layanan, usulan judul buku baru, atau masukan peningkatan
            aksesibilitas fasilitas maupun website kami.
          </p>

          {submissions.length > 0 && (
            <div className="pt-4 space-y-3">
              <p className="text-xs font-bold text-[#142B4A] dark:text-white">
                Pesan Terkirim Anda ({submissions.length})
              </p>
              <ul className="divide-y divide-[#E2E8F0] dark:divide-[#243A59] border-t border-b border-[#E2E8F0] dark:border-[#243A59] text-xs">
                {submissions.slice(0, 4).map((sub) => (
                  <li key={sub.id} className="py-3 space-y-0.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-[#142B4A] dark:text-white truncate">
                        {sub.subject}
                      </span>
                      <span className="font-mono text-[#245B91] dark:text-sky-300 shrink-0">
                        {sub.id}
                      </span>
                    </div>
                    <p className="text-[#64748B] dark:text-slate-400">
                      {sub.topic} · {sub.createdAt}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="lg:col-span-7 bg-white dark:bg-[#112036] border border-[#E2E8F0] dark:border-[#243A59] rounded-lg p-6 sm:p-8">
          {lastSubmitted && (
            <div
              role="status"
              className="mb-6 p-4 bg-[#E8F1FA] dark:bg-[#182B47] border border-[#245B91]/30 rounded-md space-y-1"
            >
              <p className="text-sm font-bold text-[#142B4A] dark:text-white flex items-center gap-2">
                <CheckCircle2
                  className="w-4 h-4 text-[#245B91] dark:text-sky-300 shrink-0"
                  aria-hidden="true"
                />
                Terima kasih, pesan Anda telah kami terima
              </p>
              <p className="text-xs text-[#172B45] dark:text-slate-200">
                Nomor referensi:{' '}
                <span className="font-mono font-semibold">{lastSubmitted.id}</span>. Tim layanan
                pemustaka akan merespons ke{' '}
                <span className="font-semibold">{lastSubmitted.email}</span> dalam 1–2 hari kerja.
              </p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <p role="alert" className="text-xs font-semibold text-red-700 dark:text-red-300">
                {error}
              </p>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="c-name"
                  className="block text-xs font-semibold text-[#172B45] dark:text-slate-200 mb-1.5"
                >
                  Nama Lengkap
                </label>
                <input
                  id="c-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Nama Anda"
                  className="w-full h-11 px-3.5 bg-[#F7F9FC] dark:bg-[#0B1524] border border-[#CBD5E1] dark:border-[#243A59] rounded-md text-sm text-[#172B45] dark:text-white focus:border-[#245B91] focus:outline-none"
                />
              </div>
              <div>
                <label
                  htmlFor="c-email"
                  className="block text-xs font-semibold text-[#172B45] dark:text-slate-200 mb-1.5"
                >
                  Alamat Email
                </label>
                <input
                  id="c-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@email.com"
                  className="w-full h-11 px-3.5 bg-[#F7F9FC] dark:bg-[#0B1524] border border-[#CBD5E1] dark:border-[#243A59] rounded-md text-sm text-[#172B45] dark:text-white focus:border-[#245B91] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="c-topic"
                  className="block text-xs font-semibold text-[#172B45] dark:text-slate-200 mb-1.5"
                >
                  Kategori Pesan
                </label>
                <select
                  id="c-topic"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="w-full h-11 px-3.5 bg-[#F7F9FC] dark:bg-[#0B1524] border border-[#CBD5E1] dark:border-[#243A59] rounded-md text-sm text-[#172B45] dark:text-white focus:border-[#245B91] focus:outline-none"
                >
                  <option value="Pertanyaan Umum & Kunjungan">Pertanyaan Umum &amp; Kunjungan</option>
                  <option value="Usulan Pengadaan Buku Baru">Usulan Pengadaan Buku Baru</option>
                  <option value="Bantuan Referensi & E-Resources">
                    Bantuan Referensi &amp; E-Resources
                  </option>
                  <option value="Aksesibilitas & Layanan Disabilitas">
                    Aksesibilitas &amp; Layanan Disabilitas
                  </option>
                  <option value="Saran & Masukan Fasilitas">Saran &amp; Masukan Fasilitas</option>
                </select>
              </div>
              <div>
                <label
                  htmlFor="c-subject"
                  className="block text-xs font-semibold text-[#172B45] dark:text-slate-200 mb-1.5"
                >
                  Subjek Pesan
                </label>
                <input
                  id="c-subject"
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Ringkasan singkat pesan Anda"
                  className="w-full h-11 px-3.5 bg-[#F7F9FC] dark:bg-[#0B1524] border border-[#CBD5E1] dark:border-[#243A59] rounded-md text-sm text-[#172B45] dark:text-white focus:border-[#245B91] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="c-msg"
                className="block text-xs font-semibold text-[#172B45] dark:text-slate-200 mb-1.5"
              >
                Isi Pertanyaan atau Saran
              </label>
              <textarea
                id="c-msg"
                rows={4}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tuliskan pertanyaan, judul buku yang diusulkan, atau saran Anda di sini..."
                className="w-full p-3.5 bg-[#F7F9FC] dark:bg-[#0B1524] border border-[#CBD5E1] dark:border-[#243A59] rounded-md text-sm text-[#172B45] dark:text-white focus:border-[#245B91] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              data-hc-primary="true"
              className="h-11 px-6 bg-[#142B4A] hover:bg-[#245B91] dark:bg-[#245B91] dark:hover:bg-[#3370AB] text-white text-sm font-semibold rounded-md transition-colors cursor-pointer"
            >
              Kirim Pesan
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
