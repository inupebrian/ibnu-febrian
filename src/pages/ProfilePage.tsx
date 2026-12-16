import { ArrowRight, Mail } from 'lucide-react';
import {
  FACILITIES_DATA,
  HISTORY_TIMELINE,
  LIBRARIANS_DATA,
  LIBRARY_IMAGES,
  ORG_STRUCTURE,
} from '../data/libraryData';
import { PageId } from '../types/library';
import { MediaFrame } from '../components/MediaFrame';

interface ProfilePageProps {
  onNavigate: (page: PageId) => void;
}

export function ProfilePage({ onNavigate }: ProfilePageProps) {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14 space-y-16 lg:space-y-20">
      {/* Header & Exterior Architectural Feature */}
      <div>
        <nav aria-label="Breadcrumb" className="text-xs text-slate-500 mb-6 flex items-center gap-2">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="hover:text-forest-900 cursor-pointer"
          >
            Beranda
          </button>
          <span aria-hidden="true">/</span>
          <span className="text-slate-900 font-medium">Profil Perpustakaan</span>
        </nav>

        <header className="max-w-3xl space-y-3 mb-8">
          <p className="text-xs font-medium text-forest-900">Tentang Institusi · Berdiri 1984</p>
          <h1 className="font-serif text-3xl sm:text-4xl font-medium text-slate-950">
            Profil Perpustakaan Pustaka Cendekia
          </h1>
          <p className="text-base text-slate-600 leading-relaxed">
            Sebagai pusat pengetahuan terbuka selama lebih dari empat dekade, Pustaka Cendekia
            berkomitmen merawat memori kolektif bangsa, memperluas akses sumber ilmiah, dan
            menghadirkan ruang belajar publik yang inklusif.
          </p>
        </header>

        <figure>
          <MediaFrame
            src={LIBRARY_IMAGES.exterior}
            alt="Tampak depan Gedung Perpustakaan Pustaka Cendekia dengan fasad batu putih, kisi kayu, dan taman hijau"
            fallbackTitle="Gedung Perpustakaan Pustaka Cendekia"
            className="w-full aspect-[16/8] rounded-lg border border-slate-200"
          />
          <figcaption className="mt-2.5 text-xs text-slate-500 font-serif italic">
            Gedung utama Perpustakaan Pustaka Cendekia di Jl. Merdeka Selatan No. 42, Jakarta Pusat,
            hasil revitalisasi berkonsep arsitektur hijau tahun 2023.
          </figcaption>
        </figure>
      </div>

      {/* Sejarah Perpustakaan */}
      <section aria-labelledby="sejarah-heading" className="grid grid-cols-1 lg:grid-cols-12 gap-10 border-t border-slate-200 pt-12">
        <div className="lg:col-span-4 space-y-3">
          <p className="text-xs font-medium text-forest-900">Jejak Institusi</p>
          <h2 id="sejarah-heading" className="font-serif text-3xl font-medium text-slate-950">
            Sejarah Perpustakaan
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Berawal dari balai baca rujukan berukuran sederhana, kini berkembang menjadi ekosistem
            perpustakaan hibrida yang memadukan koleksi fisik, arsip langka, dan layanan digital.
          </p>
        </div>

        <ol className="lg:col-span-8 divide-y divide-slate-200 border-t border-b border-slate-200">
          {HISTORY_TIMELINE.map((milestone) => (
            <li
              key={milestone.year}
              className="py-6 grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-6 items-baseline"
            >
              <span className="sm:col-span-3 font-mono text-sm font-medium text-forest-900 tabular-nums">
                {milestone.year}
              </span>
              <div className="sm:col-span-9 space-y-1.5">
                <h3 className="font-serif text-lg font-medium text-slate-950">
                  {milestone.title}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">{milestone.detail}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* Visi & Misi */}
      <section
        aria-labelledby="visimisi-heading"
        className="grid grid-cols-1 lg:grid-cols-12 gap-10 border-t border-slate-200 pt-12"
      >
        <div className="lg:col-span-5 bg-navy-950 text-white rounded-lg p-8 sm:p-10 flex flex-col justify-between space-y-6">
          <div className="space-y-3">
            <p className="text-xs font-medium text-emerald-200">Visi Institusi</p>
            <h2 id="visimisi-heading" className="font-serif text-2xl sm:text-3xl font-medium leading-snug text-white">
              Menjadi pusat informasi dan ruang literasi publik yang terpercaya, inklusif, dan
              adaptif bagi kemajuan ilmu pengetahuan.
            </h2>
          </div>
          <p className="text-xs text-slate-300 border-t border-slate-800 pt-4">
            Rencana Strategis Perpustakaan Pustaka Cendekia 2024 – 2029
          </p>
        </div>

        <div className="lg:col-span-7 space-y-4">
          <p className="text-xs font-medium text-forest-900">Misi Perpustakaan</p>
          <h3 className="font-serif text-2xl font-medium text-slate-950">
            Lima Pilar Pengabdian Informasi
          </h3>
          <ol className="divide-y divide-slate-200 border-t border-b border-slate-200 text-sm text-slate-700">
            {[
              'Menghimpun, mengolah, dan melestarikan koleksi cetak, digital, serta arsip Nusantara secara terstandar dan berkelanjutan.',
              'Menyelenggarakan layanan penelusuran informasi, sirkulasi, dan referensi yang cepat, ramah, serta setara bagi seluruh lapisan masyarakat.',
              'Memperluas akses terhadap jurnal ilmiah dan sumber belajar digital terverifikasi untuk mendukung riset dan pendidikan.',
              'Menyelenggarakan program literasi informasi secara berkala guna membangun budaya baca kritis dan etika akademik.',
              'Mengembangkan fasilitas ruang baca yang nyaman, tenang, serta ramah penyandang disabilitas dan ramah lingkungan.',
            ].map((mission, idx) => (
              <li key={mission} className="py-4 flex items-baseline gap-4">
                <span className="font-mono text-xs text-forest-900 tabular-nums">
                  0{idx + 1}.
                </span>
                <span className="leading-relaxed">{mission}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Struktur Organisasi */}
      <section aria-labelledby="struktur-heading" className="border-t border-slate-200 pt-12 space-y-8">
        <div className="max-w-2xl space-y-2">
          <p className="text-xs font-medium text-forest-900">Tata Kelola</p>
          <h2 id="struktur-heading" className="font-serif text-3xl font-medium text-slate-950">
            Struktur Organisasi
          </h2>
          <p className="text-sm text-slate-600">
            Pengelolaan perpustakaan dipimpin oleh Kepala Perpustakaan dan didukung oleh tiga
            bidang fungsional utama.
          </p>
        </div>

        <div className="space-y-6">
          {/* Top Leadership Card */}
          <div className="border border-slate-300 bg-slate-50 rounded-lg p-6 max-w-2xl">
            <p className="text-xs font-mono text-forest-900">{ORG_STRUCTURE[0].level}</p>
            <h3 className="mt-1 font-serif text-xl font-medium text-slate-950">
              {ORG_STRUCTURE[0].title}
            </h3>
            <p className="text-sm font-medium text-slate-800 mt-1">{ORG_STRUCTURE[0].holder}</p>
            <p className="text-sm text-slate-600 mt-2 leading-relaxed">
              {ORG_STRUCTURE[0].mandate}
            </p>
          </div>

          {/* Three Functional Divisions */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {ORG_STRUCTURE.slice(1).map((unit) => (
              <div
                key={unit.title}
                className="border border-slate-200 bg-white rounded-lg p-6 space-y-2"
              >
                <p className="text-xs font-mono text-forest-900">{unit.level}</p>
                <h3 className="font-serif text-lg font-medium text-slate-950 leading-snug">
                  {unit.title}
                </h3>
                <p className="text-sm font-medium text-slate-800">{unit.holder}</p>
                <p className="text-sm text-slate-600 leading-relaxed pt-1">{unit.mandate}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Informasi Pustakawan */}
      <section aria-labelledby="pustakawan-heading" className="border-t border-slate-200 pt-12 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-medium text-forest-900">Tim Profesional</p>
            <h2 id="pustakawan-heading" className="font-serif text-3xl font-medium text-slate-950">
              Direktori Pustakawan
            </h2>
            <p className="text-sm text-slate-600">
              Tim pustakawan subjek dan spesialis informasi kami siap mendampingi kebutuhan riset,
              kurasi koleksi, maupun literasi Anda.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('services')}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-forest-900 hover:underline whitespace-nowrap cursor-pointer"
          >
            <span>Jadwalkan konsultasi referensi</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {LIBRARIANS_DATA.map((person) => (
            <article
              key={person.id}
              className="border border-slate-200 rounded-lg p-6 bg-white flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                <div className="flex items-center gap-3.5">
                  <div
                    aria-hidden="true"
                    className="w-11 h-11 rounded-md bg-forest-900 text-white font-serif text-base font-medium flex items-center justify-center shrink-0"
                  >
                    {person.initials}
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-serif text-base font-medium text-slate-950 truncate">
                      {person.name}
                    </h3>
                    <p className="text-xs text-forest-900 font-medium truncate">{person.role}</p>
                  </div>
                </div>
                <div className="text-xs text-slate-600 space-y-1.5 pt-1">
                  <p>
                    <span className="text-slate-400">Bidang:</span> {person.division}
                  </p>
                  <p>
                    <span className="text-slate-400">Keahlian:</span> {person.expertise}
                  </p>
                  <p>
                    <span className="text-slate-400">Pendidikan:</span> {person.education}
                  </p>
                </div>
              </div>

              <a
                href={`mailto:${person.email}`}
                className="pt-3 border-t border-slate-100 inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 hover:text-forest-900 truncate"
              >
                <Mail className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span className="truncate">{person.email}</span>
              </a>
            </article>
          ))}
        </div>
      </section>

      {/* Fasilitas Perpustakaan */}
      <section aria-labelledby="fasilitas-heading" className="border-t border-slate-200 pt-12 space-y-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-5 space-y-3">
            <p className="text-xs font-medium text-forest-900">Ruang &amp; Sarana</p>
            <h2 id="fasilitas-heading" className="font-serif text-3xl font-medium text-slate-950">
              Fasilitas Perpustakaan
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Setiap lantai dirancang dengan zonasi akustik yang jelas—memisahkan ruang baca
              hening, ruang diskusi kolaboratif, zona komputer riset, serta fasilitas inklusif bagi
              pengunjung disabilitas dan keluarga.
            </p>
          </div>
          <div className="lg:col-span-7">
            <MediaFrame
              src={LIBRARY_IMAGES.readingRoom}
              alt="Ruang Riset dan Zona Digital Pustaka Cendekia menghadap taman hijau"
              fallbackTitle="Ruang Riset & Zona Digital"
              className="w-full aspect-[16/9] rounded-lg border border-slate-200"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {FACILITIES_DATA.map((facility) => (
            <article
              key={facility.id}
              className="border border-slate-200 rounded-lg p-6 bg-white space-y-3"
            >
              <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                <span className="font-medium text-forest-900">{facility.floor}</span>
                <span className="font-mono tabular-nums">{facility.capacity}</span>
              </div>
              <h3 className="font-serif text-lg font-medium text-slate-950">{facility.name}</h3>
              <p className="text-sm text-slate-600 leading-relaxed">{facility.description}</p>
              <p className="pt-2 border-t border-slate-100 text-xs text-slate-500">
                {facility.amenities.join(' · ')}
              </p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
