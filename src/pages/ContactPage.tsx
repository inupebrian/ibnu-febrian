import { FormEvent, useState } from 'react';
import {
  Building2,
  CheckCircle2,
  Clock,
  ExternalLink,
  Mail,
  MapPin,
  Navigation,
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
  originQuery?: string;
  x: number;
  y: number;
}

interface FloorZone {
  id: string;
  floor: 'Lantai 1' | 'Lantai 2' | 'Lantai 3';
  label: string;
  shortLabel: string;
  detail: string;
  accessibilityNote: string;
  x: number;
  y: number;
  w: number;
  h: number;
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
    originQuery: 'Halte TransJakarta Balai Kota Jakarta',
    x: 138,
    y: 120,
  },
  {
    id: 'gambir',
    label: 'Stasiun Gambir',
    distance: '650 m · 8 menit jalan kaki',
    detail:
      'Akses kereta antarkota dan bus bandara. Keluar melalui gerbang selatan menuju kawasan Merdeka Selatan.',
    originQuery: 'Stasiun Gambir Jakarta',
    x: 365,
    y: 95,
  },
  {
    id: 'mrt',
    label: 'Stasiun MRT Bundaran HI',
    distance: '1,6 km · 6 menit angkutan umum',
    detail:
      'Tersambung langsung dengan bus pengumpan TransJakarta menuju Balai Kota setiap 7 menit.',
    originQuery: 'Stasiun MRT Bundaran HI Jakarta',
    x: 155,
    y: 225,
  },
];

const FLOOR_ZONES: FloorZone[] = [
  {
    id: 'f1-lobby',
    floor: 'Lantai 1',
    label: 'Lobi Utama, Meja Sirkulasi & Ram Inklusif',
    shortLabel: 'Lobi & Sirkulasi',
    detail:
      'Pendaftaran keanggotaan, pengambilan reservasi buku, pengembalian mandiri, loker pengunjung, dan titik bantu disabilitas.',
    accessibilityNote: 'Ram kursi roda landai, ubin pemandu taktil, dan meja layanan ramah kursi roda.',
    x: 24,
    y: 34,
    w: 204,
    h: 102,
  },
  {
    id: 'f1-pop',
    floor: 'Lantai 1',
    label: 'Ruang Koleksi Umum & Baca Santai',
    shortLabel: 'Koleksi Umum',
    detail:
      'Koleksi sastra, buku terbitan terbaru, majalah literasi, dan sudut baca keluarga di sisi taman.',
    accessibilityNote: 'Lorong rak lebar 120 cm untuk aksesibilitas kursi roda.',
    x: 248,
    y: 34,
    w: 208,
    h: 102,
  },
  {
    id: 'f1-inclusion',
    floor: 'Lantai 1',
    label: 'Unit Layanan Disabilitas, Braille & Audio',
    shortLabel: 'Ruang Inklusi',
    detail:
      'Koleksi buku Braille, perangkat pembaca layar NVDA/JAWS, bilik dengar buku audio, dan pendampingan pustakawan.',
    accessibilityNote: 'Terhubung langsung dari lobi utama tanpa tangga.',
    x: 24,
    y: 154,
    w: 432,
    h: 96,
  },
  {
    id: 'f2-research',
    floor: 'Lantai 2',
    label: 'Ruang Riset & Zona Komputer E-Resources',
    shortLabel: 'Zona Riset Digital',
    detail:
      '40 terminal akses jurnal ilmiah, repositori institusi, database e-resources, serta meja konsultasi pustakawan subjek.',
    accessibilityNote: 'Tersedia lift berlabel Braille dan komputer dengan perangkat lunak pembaca layar.',
    x: 24,
    y: 34,
    w: 240,
    h: 216,
  },
  {
    id: 'f2-ddc',
    floor: 'Lantai 2',
    label: 'Rak Koleksi Referensi & Klasifikasi DDC 000–999',
    shortLabel: 'Koleksi DDC & Referensi',
    detail:
      'Koleksi buku ajar, ilmu komputer, ekonomi, arsitektur, sains, sejarah, serta ensiklopedia rujukan.',
    accessibilityNote: 'Pencahayaan alami merata dengan penanda kode rak kontras tinggi.',
    x: 284,
    y: 34,
    w: 172,
    h: 216,
  },
  {
    id: 'f3-quiet',
    floor: 'Lantai 3',
    label: 'Ruang Baca Hening & Studi Mandiri',
    shortLabel: 'Ruang Baca Hening',
    detail:
      'Zona tenang bebas suara dengan meja studi individual, pencahayaan fokus, dan stopkontak di setiap kursi.',
    accessibilityNote: 'Akses lift langsung dengan ruang gerak kursi roda luas.',
    x: 24,
    y: 34,
    w: 256,
    h: 216,
  },
  {
    id: 'f3-discussion',
    floor: 'Lantai 3',
    label: 'Ruang Diskusi Kelompok & Arsip Langka',
    shortLabel: 'Diskusi & Arsip',
    detail:
      '8 bilik diskusi kolaboratif yang dapat dipesan anggota serta ruang penyimpanan naskah dan arsip Nusantara.',
    accessibilityNote: 'Pintu kaca penanda visual kontras dan akustik peredam gema.',
    x: 300,
    y: 34,
    w: 156,
    h: 216,
  },
];

export function ContactPage({
  submissions,
  onSubmitContact,
  onNavigate,
}: ContactPageProps) {
  const { announce } = useAccessibility();
  const [selectedPoint, setSelectedPoint] = useState<TransitPoint>(TRANSIT_POINTS[0]);
  const [mapMode, setMapMode] = useState<'schematic' | 'floorplan' | 'osm'>('schematic');
  const [selectedFloor, setSelectedFloor] = useState<'Lantai 1' | 'Lantai 2' | 'Lantai 3'>(
    'Lantai 1'
  );
  const [selectedZoneId, setSelectedZoneId] = useState<string>(FLOOR_ZONES[0].id);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState('Pertanyaan Umum & Kunjungan');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [lastSubmitted, setLastSubmitted] = useState<ContactSubmission | null>(null);

  const floorZones = FLOOR_ZONES.filter((z) => z.floor === selectedFloor);
  const activeZone =
    floorZones.find((z) => z.id === selectedZoneId) ?? floorZones[0];

  const getGoogleMapsDirectionHref = (point: TransitPoint): string => {
    const dest = `${INSTITUTION_CONTACT.coordinates.lat},${INSTITUTION_CONTACT.coordinates.lng}`;
    if (!point.originQuery) {
      return `https://www.google.com/maps/dir/?api=1&destination=${dest}`;
    }
    return `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(
      point.originQuery
    )}&destination=${dest}&travelmode=walking`;
  };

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
            Kontak, Denah &amp; Lokasi
          </span>
        </nav>

        <header className="max-w-3xl space-y-3 pb-8 border-b border-[#E2E8F0] dark:border-[#243A59]">
          <p className="text-xs font-semibold text-[#245B91] dark:text-sky-300">
            Hubungi &amp; Kunjungi Kami
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold text-[#142B4A] dark:text-white">
            Kontak, Denah Gedung &amp; Petunjuk Arah
          </h1>
          <p className="text-base text-[#64748B] dark:text-slate-300 leading-relaxed">
            Kunjungi gedung perpustakaan kami di pusat kota Jakarta, jelajahi denah akses transit
            dan lantai gedung, atau buka navigasi langsung ke Google Maps.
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
              <div className="space-y-1.5">
                <dt className="text-xs text-[#64748B] dark:text-slate-400">Alamat Gedung</dt>
                <dd className="font-semibold text-[#142B4A] dark:text-white">
                  {INSTITUTION_CONTACT.address}
                </dd>
                <dd>
                  <a
                    href={INSTITUTION_CONTACT.googleMapsDirectionsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#245B91] dark:text-sky-300 hover:underline underline-offset-4"
                  >
                    <Navigation className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Buka Petunjuk Arah di Google Maps</span>
                    <ExternalLink className="w-3 h-3" aria-hidden="true" />
                  </a>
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
                  6°10&apos;52.3&quot;S, 106°49&apos;37.6&quot;E (-6.1812, 106.8271)
                </dd>
              </div>
            </div>
          </dl>
        </div>

        <div className="lg:col-span-7 space-y-4">
          <h2 className="text-2xl font-bold text-[#142B4A] dark:text-white">Jam Operasional</h2>
          <div className="border border-[#E2E8F0] dark:border-[#243A59] rounded-xl overflow-hidden bg-white dark:bg-[#112036]">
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

      {/* Interactive Location Map, Floor Plan & Google Maps Directions */}
      <section
        id="denah-lokasi"
        aria-labelledby="map-heading"
        className="border-t border-[#E2E8F0] dark:border-[#243A59] pt-12 space-y-6"
      >
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-semibold text-[#245B91] dark:text-sky-300">
              Petunjuk Denah, Akses Transit &amp; Navigasi Maps
            </p>
            <h2
              id="map-heading"
              className="text-2xl sm:text-3xl font-bold text-[#142B4A] dark:text-white"
            >
              Denah &amp; Peta Lokasi Perpustakaan
            </h2>
          </div>

          <div
            role="group"
            aria-label="Mode tampilan denah dan peta"
            className="inline-flex flex-wrap items-center gap-1 p-1 bg-white dark:bg-[#112036] border border-[#E2E8F0] dark:border-[#243A59] rounded-xl self-start"
          >
            <button
              type="button"
              aria-pressed={mapMode === 'schematic'}
              onClick={() => setMapMode('schematic')}
              className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                mapMode === 'schematic'
                  ? 'bg-[#142B4A] text-white dark:bg-[#245B91]'
                  : 'text-[#64748B] dark:text-slate-300 hover:text-[#142B4A] dark:hover:text-white'
              }`}
            >
              Denah Akses Transit
            </button>
            <button
              type="button"
              aria-pressed={mapMode === 'floorplan'}
              onClick={() => setMapMode('floorplan')}
              className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                mapMode === 'floorplan'
                  ? 'bg-[#142B4A] text-white dark:bg-[#245B91]'
                  : 'text-[#64748B] dark:text-slate-300 hover:text-[#142B4A] dark:hover:text-white'
              }`}
            >
              Denah Lantai Gedung
            </button>
            <button
              type="button"
              aria-pressed={mapMode === 'osm'}
              onClick={() => setMapMode('osm')}
              className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                mapMode === 'osm'
                  ? 'bg-[#142B4A] text-white dark:bg-[#245B91]'
                  : 'text-[#64748B] dark:text-slate-300 hover:text-[#142B4A] dark:hover:text-white'
              }`}
            >
              Peta Interaktif
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-8 border border-[#E2E8F0] dark:border-[#243A59] rounded-2xl overflow-hidden bg-white dark:bg-[#112036] min-h-[360px] flex flex-col">
            {mapMode === 'schematic' && (
              <div className="relative flex-1 p-4 flex flex-col justify-between gap-3">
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

                <div className="flex flex-wrap items-center justify-between gap-2 px-2 pt-2 border-t border-[#E2E8F0] dark:border-[#243A59] text-xs text-[#64748B] dark:text-slate-400">
                  <span>Klik titik pada denah untuk melihat rute dan tautan Google Maps.</span>
                  <a
                    href={INSTITUTION_CONTACT.googleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-[#245B91] dark:text-sky-300 hover:underline inline-flex items-center gap-1"
                  >
                    <span>Lihat Pin di Google Maps</span>
                    <ExternalLink className="w-3 h-3" aria-hidden="true" />
                  </a>
                </div>
              </div>
            )}

            {mapMode === 'floorplan' && (
              <div className="relative flex-1 p-5 flex flex-col justify-between gap-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="text-xs font-bold text-[#142B4A] dark:text-white flex items-center gap-1.5">
                    <Building2
                      className="w-4 h-4 text-[#245B91] dark:text-sky-300"
                      aria-hidden="true"
                    />
                    <span>Denah Ruang Gedung · {selectedFloor}</span>
                  </p>
                  <div className="inline-flex items-center gap-1 p-1 bg-[#F7F9FC] dark:bg-[#0B1524] border border-[#E2E8F0] dark:border-[#243A59] rounded-lg">
                    {(['Lantai 1', 'Lantai 2', 'Lantai 3'] as const).map((floor) => (
                      <button
                        key={floor}
                        type="button"
                        onClick={() => {
                          setSelectedFloor(floor);
                          const firstZone = FLOOR_ZONES.find((z) => z.floor === floor);
                          if (firstZone) setSelectedZoneId(firstZone.id);
                        }}
                        className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                          selectedFloor === floor
                            ? 'bg-[#142B4A] text-white dark:bg-[#245B91]'
                            : 'text-[#64748B] dark:text-slate-300'
                        }`}
                      >
                        {floor}
                      </button>
                    ))}
                  </div>
                </div>

                <svg
                  viewBox="0 0 480 274"
                  className="w-full h-full max-h-[300px]"
                  role="img"
                  aria-label={`Denah ruang ${selectedFloor} Perpustakaan Pustaka Cendekia`}
                >
                  <rect
                    x="8"
                    y="10"
                    width="464"
                    height="254"
                    rx="8"
                    fill="#F7F9FC"
                    stroke="#CBD5E1"
                    strokeWidth="2"
                  />
                  {floorZones.map((zone) => {
                    const isSelected = activeZone?.id === zone.id;
                    return (
                      <g
                        key={zone.id}
                        onClick={() => setSelectedZoneId(zone.id)}
                        className="cursor-pointer"
                      >
                        <rect
                          x={zone.x}
                          y={zone.y}
                          width={zone.w}
                          height={zone.h}
                          rx="6"
                          fill={isSelected ? '#142B4A' : '#E8F1FA'}
                          stroke={isSelected ? '#245B91' : '#94A3B8'}
                          strokeWidth={isSelected ? '2.5' : '1.5'}
                        />
                        <text
                          x={zone.x + zone.w / 2}
                          y={zone.y + zone.h / 2}
                          textAnchor="middle"
                          dominantBaseline="middle"
                          fontSize="11.5"
                          fontWeight="700"
                          fill={isSelected ? '#FFFFFF' : '#142B4A'}
                        >
                          {zone.shortLabel}
                        </text>
                      </g>
                    );
                  })}
                </svg>

                {activeZone && (
                  <div className="p-4 rounded-xl bg-[#F7F9FC] dark:bg-[#0B1524] border border-[#E2E8F0] dark:border-[#243A59] space-y-1">
                    <p className="text-xs font-bold text-[#142B4A] dark:text-white">
                      {activeZone.floor} · {activeZone.label}
                    </p>
                    <p className="text-xs text-[#64748B] dark:text-slate-300 leading-relaxed">
                      {activeZone.detail}
                    </p>
                    <p className="text-xs font-medium text-[#245B91] dark:text-sky-300">
                      Aksesibilitas: {activeZone.accessibilityNote}
                    </p>
                  </div>
                )}
              </div>
            )}

            {mapMode === 'osm' && (
              <div className="flex flex-col flex-1">
                <iframe
                  title="Peta Interaktif Lokasi Perpustakaan Pustaka Cendekia"
                  src="https://www.openstreetmap.org/export/embed.html?bbox=106.8190%2C-6.1865%2C106.8350%2C-6.1755&layer=mapnik&marker=-6.1812%2C106.8271"
                  className="w-full flex-1 min-h-[330px] border-0"
                  loading="lazy"
                />
                <div className="px-4 py-2.5 bg-[#F7F9FC] dark:bg-[#0B1524] border-t border-[#E2E8F0] dark:border-[#243A59] flex items-center justify-between text-xs">
                  <span className="text-[#64748B] dark:text-slate-400">
                    Jl. Merdeka Selatan No. 42, Jakarta Pusat
                  </span>
                  <a
                    href={INSTITUTION_CONTACT.googleMapsDirectionsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-[#245B91] dark:text-sky-300 hover:underline inline-flex items-center gap-1"
                  >
                    <span>Arahkan via Google Maps</span>
                    <ExternalLink className="w-3 h-3" aria-hidden="true" />
                  </a>
                </div>
              </div>
            )}
          </div>

          <div className="lg:col-span-4 border border-[#E2E8F0] dark:border-[#243A59] rounded-2xl p-6 bg-white dark:bg-[#112036] flex flex-col justify-between space-y-5">
            <div className="space-y-4">
              <p className="text-xs font-bold text-[#142B4A] dark:text-white flex items-center gap-1.5">
                <TrainFront
                  className="w-4 h-4 text-[#245B91] dark:text-sky-300"
                  aria-hidden="true"
                />
                Pilih Titik Akses &amp; Rute Terdekat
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
                      className={`w-full text-left p-3 rounded-xl border transition-colors cursor-pointer ${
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

            <div className="space-y-2.5 pt-1">
              <a
                href={getGoogleMapsDirectionHref(selectedPoint)}
                target="_blank"
                rel="noopener noreferrer"
                data-hc-primary="true"
                className="inline-flex items-center justify-center gap-2 w-full h-11 px-4 bg-[#142B4A] hover:bg-[#245B91] dark:bg-[#245B91] dark:hover:bg-[#3370AB] text-white text-xs font-semibold rounded-xl transition-colors"
              >
                <Navigation className="w-3.5 h-3.5" aria-hidden="true" />
                <span>
                  {selectedPoint.originQuery
                    ? `Rute dari ${selectedPoint.label.replace('Halte ', '').replace('Stasiun ', '')} (Google Maps)`
                    : 'Buka Petunjuk Arah di Google Maps'}
                </span>
                <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              </a>

              <a
                href="https://www.openstreetmap.org/?mlat=-6.1812&mlon=106.8271#map=16/-6.1812/106.8271"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 w-full h-10 px-4 border border-[#CBD5E1] dark:border-[#243A59] hover:border-[#142B4A] dark:hover:border-white text-xs font-semibold text-[#142B4A] dark:text-white rounded-xl transition-colors"
              >
                <span>Buka Peta di OpenStreetMap</span>
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </div>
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

        <div className="lg:col-span-7 bg-white dark:bg-[#112036] border border-[#E2E8F0] dark:border-[#243A59] rounded-2xl p-6 sm:p-8">
          {lastSubmitted && (
            <div
              role="status"
              className="mb-6 p-4 bg-[#E8F1FA] dark:bg-[#182B47] border border-[#245B91]/30 rounded-xl space-y-1"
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
                  className="w-full h-11 px-3.5 bg-[#F7F9FC] dark:bg-[#0B1524] border border-[#CBD5E1] dark:border-[#243A59] rounded-lg text-sm text-[#172B45] dark:text-white focus:border-[#245B91] focus:outline-none"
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
                  className="w-full h-11 px-3.5 bg-[#F7F9FC] dark:bg-[#0B1524] border border-[#CBD5E1] dark:border-[#243A59] rounded-lg text-sm text-[#172B45] dark:text-white focus:border-[#245B91] focus:outline-none"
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
                  className="w-full h-11 px-3.5 bg-[#F7F9FC] dark:bg-[#0B1524] border border-[#CBD5E1] dark:border-[#243A59] rounded-lg text-sm text-[#172B45] dark:text-white focus:border-[#245B91] focus:outline-none"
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
                  className="w-full h-11 px-3.5 bg-[#F7F9FC] dark:bg-[#0B1524] border border-[#CBD5E1] dark:border-[#243A59] rounded-lg text-sm text-[#172B45] dark:text-white focus:border-[#245B91] focus:outline-none"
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
                className="w-full p-3.5 bg-[#F7F9FC] dark:bg-[#0B1524] border border-[#CBD5E1] dark:border-[#243A59] rounded-lg text-sm text-[#172B45] dark:text-white focus:border-[#245B91] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              data-hc-primary="true"
              className="h-11 px-6 bg-[#142B4A] hover:bg-[#245B91] dark:bg-[#245B91] dark:hover:bg-[#3370AB] text-white text-sm font-semibold rounded-xl transition-colors cursor-pointer"
            >
              Kirim Pesan
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
