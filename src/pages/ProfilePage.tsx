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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12 space-y-14 lg:space-y-16">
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
            Tentang Kami (Profil Perpustakaan)
          </span>
        </nav>

        <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
          <div className="max-w-3xl space-y-3">
            <p className="text-xs font-semibold text-[#245B91] dark:text-sky-300">
              Profil Institusi · Berdiri 1984
            </p>
            <h1 className="text-3xl sm:text-4xl font-bold text-[#142B4A] dark:text-white">
              Tentang Perpustakaan Pustaka Cendekia
            </h1>
            <p className="text-base text-[#64748B] dark:text-slate-300 leading-relaxed">
              Pusat pengetahuan terbuka yang merawat arsip kolektif bangsa, memperluas akses jurnal
              dan koleksi ilmiah, serta menyediakan ruang belajar inklusif bagi seluruh kalangan.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('news')}
              className="px-4 py-2 border border-[#CBD5E1] dark:border-[#243A59] bg-white dark:bg-[#112036] hover:border-[#245B91] text-xs font-semibold text-[#142B4A] dark:text-white rounded-md cursor-pointer"
            >
              Berita &amp; Kegiatan
            </button>
            <button
              type="button"
              data-hc-primary="true"
              onClick={() => onNavigate('contact')}
              className="px-4 py-2 bg-[#142B4A] hover:bg-[#245B91] dark:bg-[#245B91] text-xs font-semibold text-white rounded-md cursor-pointer"
            >
              Kontak &amp; Lokasi
            </button>
          </div>
        </header>

        <figure>
          <MediaFrame
            src={LIBRARY_IMAGES.exterior}
            alt="Tampak depan Gedung Perpustakaan Pustaka Cendekia dengan fasad batu putih dan halaman hijau"
            fallbackTitle="Gedung Perpustakaan Pustaka Cendekia"
            className="w-full aspect-[16/8] rounded-lg border border-[#E2E8F0] dark:border-[#243A59]"
          />
          <figcaption className="mt-2.5 text-xs text-[#64748B] dark:text-slate-400">
            Gedung utama Perpustakaan Pustaka Cendekia di Jl. Merdeka Selatan No. 42, Jakarta Pusat,
            hasil revitalisasi berkonsep arsitektur hijau dan aksesibel.
          </figcaption>
        </figure>
      </div>

      {/* Sejarah Perpustakaan */}
      <section
        aria-labelledby="sejarah-heading"
        className="grid grid-cols-1 lg:grid-cols-12 gap-10 border-t border-[#E2E8F0] dark:border-[#243A59] pt-12"
      >
        <div className="lg:col-span-4 space-y-3">
          <p className="text-xs font-semibold text-[#245B91] dark:text-sky-300">Jejak Institusi</p>
          <h2
            id="sejarah-heading"
            className="text-2xl sm:text-3xl font-bold text-[#142B4A] dark:text-white"
          >
            Sejarah Perpustakaan
          </h2>
          <p className="text-sm text-[#64748B] dark:text-slate-300 leading-relaxed">
            Berawal dari balai baca rujukan pada tahun 1984 hingga berkembang menjadi perpustakaan
            digital modern dan inklusif.
          </p>
        </div>

        <ol className="lg:col-span-8 divide-y divide-[#E2E8F0] dark:divide-[#243A59] border-t border-b border-[#E2E8F0] dark:border-[#243A59]">
          {HISTORY_TIMELINE.map((milestone) => (
            <li
              key={milestone.year}
              className="py-5 grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-6 items-baseline"
            >
              <span className="sm:col-span-3 font-mono text-sm font-semibold text-[#245B91] dark:text-sky-300 tabular-nums">
                {milestone.year}
              </span>
              <div className="sm:col-span-9 space-y-1.5">
                <h3 className="text-base font-bold text-[#142B4A] dark:text-white">
                  {milestone.title}
                </h3>
                <p className="text-sm text-[#64748B] dark:text-slate-300 leading-relaxed">
                  {milestone.detail}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* Visi & Misi */}
      <section
        aria-labelledby="visimisi-heading"
        className="grid grid-cols-1 lg:grid-cols-12 gap-8 border-t border-[#E2E8F0] dark:border-[#243A59] pt-12"
      >
        <div className="lg:col-span-5 bg-[#142B4A] dark:bg-[#112036] text-white border border-[#243A59] rounded-lg p-8 flex flex-col justify-between space-y-6">
          <div className="space-y-3">
            <p className="text-xs font-semibold text-sky-300">Visi Institusi</p>
            <h2
              id="visimisi-heading"
              className="text-2xl font-bold leading-snug text-white"
            >
              Menjadi pusat informasi dan ruang literasi publik yang terpercaya, inklusif, dan
              adaptif bagi kemajuan ilmu pengetahuan.
            </h2>
          </div>
          <p className="text-xs text-slate-300 border-t border-white/15 pt-4">
            Rencana Strategis Perpustakaan Pustaka Cendekia 2024 – 2029
          </p>
        </div>

        <div className="lg:col-span-7 space-y-4">
          <p className="text-xs font-semibold text-[#245B91] dark:text-sky-300">Misi Perpustakaan</p>
          <h3 className="text-2xl font-bold text-[#142B4A] dark:text-white">
            Lima Pilar Pengabdian Informasi
          </h3>
          <ol className="divide-y divide-[#E2E8F0] dark:divide-[#243A59] border-t border-b border-[#E2E8F0] dark:border-[#243A59] text-sm text-[#172B45] dark:text-slate-200">
            {[
              'Menghimpun, mengolah, dan melestarikan koleksi cetak, digital, serta arsip Nusantara secara terstandar dan berkelanjutan.',
              'Menyelenggarakan layanan penelusuran informasi, sirkulasi, dan referensi yang cepat, ramah, serta setara bagi seluruh lapisan masyarakat.',
              'Memperluas akses terhadap jurnal ilmiah dan sumber belajar digital terverifikasi untuk mendukung riset dan pendidikan.',
              'Menyelenggarakan program literasi informasi secara berkala guna membangun budaya baca kritis dan etika akademik.',
              'Mengembangkan fasilitas ruang baca dan platform digital yang nyaman serta ramah penyandang disabilitas.',
            ].map((mission, idx) => (
              <li key={mission} className="py-3.5 flex items-baseline gap-4">
                <span className="font-mono text-xs font-semibold text-[#245B91] dark:text-sky-300 tabular-nums">
                  0{idx + 1}.
                </span>
                <span className="leading-relaxed">{mission}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Struktur Organisasi */}
      <section
        aria-labelledby="struktur-heading"
        className="border-t border-[#E2E8F0] dark:border-[#243A59] pt-12 space-y-6"
      >
        <div className="max-w-2xl space-y-2">
          <p className="text-xs font-semibold text-[#245B91] dark:text-sky-300">Tata Kelola</p>
          <h2
            id="struktur-heading"
            className="text-2xl sm:text-3xl font-bold text-[#142B4A] dark:text-white"
          >
            Struktur Organisasi
          </h2>
          <p className="text-sm text-[#64748B] dark:text-slate-300">
            Pengelolaan perpustakaan dipimpin oleh Kepala Perpustakaan dan didukung oleh tiga
            bidang fungsional utama.
          </p>
        </div>

        <div className="space-y-5">
          <div className="border border-[#CBD5E1] dark:border-[#243A59] bg-white dark:bg-[#112036] rounded-lg p-6 max-w-2xl">
            <p className="text-xs font-mono font-semibold text-[#245B91] dark:text-sky-300">
              {ORG_STRUCTURE[0].level}
            </p>
            <h3 className="mt-1 text-xl font-bold text-[#142B4A] dark:text-white">
              {ORG_STRUCTURE[0].title}
            </h3>
            <p className="text-sm font-semibold text-[#172B45] dark:text-slate-200 mt-1">
              {ORG_STRUCTURE[0].holder}
            </p>
            <p className="text-sm text-[#64748B] dark:text-slate-300 mt-2 leading-relaxed">
              {ORG_STRUCTURE[0].mandate}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {ORG_STRUCTURE.slice(1).map((unit) => (
              <div
                key={unit.title}
                className="border border-[#E2E8F0] dark:border-[#243A59] bg-white dark:bg-[#112036] rounded-lg p-6 space-y-2"
              >
                <p className="text-xs font-mono font-semibold text-[#245B91] dark:text-sky-300">
                  {unit.level}
                </p>
                <h3 className="text-base font-bold text-[#142B4A] dark:text-white leading-snug">
                  {unit.title}
                </h3>
                <p className="text-sm font-semibold text-[#172B45] dark:text-slate-200">
                  {unit.holder}
                </p>
                <p className="text-sm text-[#64748B] dark:text-slate-300 leading-relaxed pt-1">
                  {unit.mandate}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Direktori Pustakawan */}
      <section
        aria-labelledby="pustakawan-heading"
        className="border-t border-[#E2E8F0] dark:border-[#243A59] pt-12 space-y-6"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-semibold text-[#245B91] dark:text-sky-300">
              Tim Profesional
            </p>
            <h2
              id="pustakawan-heading"
              className="text-2xl sm:text-3xl font-bold text-[#142B4A] dark:text-white"
            >
              Direktori Pustakawan
            </h2>
            <p className="text-sm text-[#64748B] dark:text-slate-300">
              Tim pustakawan subjek, sistem digital, dan spesialis aksesibilitas siap mendampingi
              kebutuhan riset Anda.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('services')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#245B91] dark:text-sky-300 hover:underline whitespace-nowrap cursor-pointer"
          >
            <span>Jadwalkan konsultasi referensi</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {LIBRARIANS_DATA.map((person) => (
            <article
              key={person.id}
              className="border border-[#E2E8F0] dark:border-[#243A59] rounded-lg p-6 bg-white dark:bg-[#112036] flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                <div className="flex items-center gap-3.5">
                  <div
                    aria-hidden="true"
                    className="w-11 h-11 rounded-md bg-[#142B4A] dark:bg-[#245B91] text-white text-sm font-bold flex items-center justify-center shrink-0"
                  >
                    {person.initials}
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-base font-bold text-[#142B4A] dark:text-white truncate">
                      {person.name}
                    </h3>
                    <p className="text-xs text-[#245B91] dark:text-sky-300 font-semibold truncate">
                      {person.role}
                    </p>
                  </div>
                </div>
                <div className="text-xs text-[#64748B] dark:text-slate-300 space-y-1.5 pt-1">
                  <p>
                    <span className="font-semibold text-[#172B45] dark:text-slate-200">
                      Bidang:
                    </span>{' '}
                    {person.division}
                  </p>
                  <p>
                    <span className="font-semibold text-[#172B45] dark:text-slate-200">
                      Keahlian:
                    </span>{' '}
                    {person.expertise}
                  </p>
                  <p>
                    <span className="font-semibold text-[#172B45] dark:text-slate-200">
                      Pendidikan:
                    </span>{' '}
                    {person.education}
                  </p>
                </div>
              </div>

              <a
                href={`mailto:${person.email}`}
                className="pt-3 border-t border-[#E2E8F0] dark:border-[#243A59] inline-flex items-center gap-1.5 text-xs font-semibold text-[#245B91] dark:text-sky-300 hover:underline truncate"
              >
                <Mail className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span className="truncate">{person.email}</span>
              </a>
            </article>
          ))}
        </div>
      </section>

      {/* Fasilitas Perpustakaan */}
      <section
        aria-labelledby="fasilitas-heading"
        className="border-t border-[#E2E8F0] dark:border-[#243A59] pt-12 space-y-8"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-5 space-y-3">
            <p className="text-xs font-semibold text-[#245B91] dark:text-sky-300">
              Ruang &amp; Sarana
            </p>
            <h2
              id="fasilitas-heading"
              className="text-2xl sm:text-3xl font-bold text-[#142B4A] dark:text-white"
            >
              Fasilitas Perpustakaan
            </h2>
            <p className="text-sm text-[#64748B] dark:text-slate-300 leading-relaxed">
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
              className="w-full aspect-[16/9] rounded-lg border border-[#E2E8F0] dark:border-[#243A59]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {FACILITIES_DATA.map((facility) => (
            <article
              key={facility.id}
              className="border border-[#E2E8F0] dark:border-[#243A59] rounded-lg p-6 bg-white dark:bg-[#112036] space-y-3"
            >
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-[#245B91] dark:text-sky-300">
                  {facility.floor}
                </span>
                <span className="font-mono text-[#64748B] dark:text-slate-400 tabular-nums">
                  {facility.capacity}
                </span>
              </div>
              <h3 className="text-base font-bold text-[#142B4A] dark:text-white">
                {facility.name}
              </h3>
              <p className="text-sm text-[#64748B] dark:text-slate-300 leading-relaxed">
                {facility.description}
              </p>
              <p className="pt-2 border-t border-[#E2E8F0] dark:border-[#243A59] text-xs text-[#64748B] dark:text-slate-400">
                {facility.amenities.join(' · ')}
              </p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
