export type PageId =
  | 'home'
  | 'catalog'
  | 'book-detail'
  | 'services'
  | 'eresources'
  | 'profile'
  | 'news'
  | 'news-detail'
  | 'contact'
  | 'member'
  | 'admin';

export type UserRoleMode = 'member' | 'admin';

export type ReservationStatus =
  | 'Menunggu'
  | 'Disetujui'
  | 'Diambil'
  | 'Dikembalikan'
  | 'Dibatalkan';

export type ServiceRequestStatus =
  | 'Menunggu'
  | 'Diproses'
  | 'Selesai'
  | 'Ditolak';

export type ContactStatus = 'Baru' | 'Dibaca' | 'Ditanggapi';

export interface MemberProfile {
  uid: string;
  displayName: string;
  email: string;
  memberNumber: string;
  institution: string;
  preferredCategory: string;
  status: 'Aktif' | 'Nonaktif';
  createdAtLabel?: string;
}

export interface AdminRecord {
  uid: string;
  email: string;
  grantedBy: string;
  createdAtLabel?: string;
}

export type BookCategory =
  | 'Ilmu Komputer & Data'
  | 'Sejarah & Kebudayaan'
  | 'Sastra & Bahasa'
  | 'Ekonomi & Kebijakan'
  | 'Arsitektur & Desain'
  | 'Sains & Lingkungan'
  | 'Filsafat & Pendidikan'
  | 'Referensi & Arsip';

export type CollectionType =
  | 'Buku Cetak'
  | 'E-Book'
  | 'Referensi'
  | 'Jurnal & Prosiding';

export type AvailabilityStatus = 'Tersedia' | 'Dipinjam' | 'Baca di Tempat';

export type CoverMotif =
  | 'arch'
  | 'grid'
  | 'compass'
  | 'botanical'
  | 'waves'
  | 'columns'
  | 'prism'
  | 'manuscript';

export interface Book {
  id: string;
  title: string;
  subtitle?: string;
  author: string;
  publisher: string;
  year: number;
  isbn: string;
  callNumber: string;
  category: BookCategory;
  collectionType: CollectionType;
  language: string;
  pages: number;
  edition: string;
  location: string;
  status: AvailabilityStatus;
  availableCopies: number;
  totalCopies: number;
  borrowCount: number;
  featured?: boolean;
  synopsis: string;
  subjects: string[];
  tableOfContents: string[];
  accessibilityFormats?: string[];
  accessibleExcerpt?: string;
  isCloudManaged?: boolean;
  coverTone: {
    bg: string;
    accent: string;
    ink: string;
    motif: CoverMotif;
  };
}

export interface LibraryService {
  id: string;
  index: string;
  name: string;
  shortDesc: string;
  description: string;
  hours: string;
  location: string;
  eligibility: string;
  steps: string[];
  ctaLabel: string;
}

export type EResourceType =
  | 'Jurnal Elektronik'
  | 'E-Book'
  | 'Repositori Institusi'
  | 'Database Ilmiah';

export interface EResource {
  id: string;
  name: string;
  provider: string;
  type: EResourceType;
  accessLevel: 'Akses Terbuka' | 'Akses Anggota';
  subjects: string[];
  coverage: string;
  description: string;
  url: string;
  featuredItems: {
    title: string;
    detail: string;
  }[];
  accessGuide: string;
}

export type NewsCategory =
  | 'Kegiatan'
  | 'Artikel Literasi'
  | 'Pengumuman'
  | 'Dokumentasi';

export interface NewsItem {
  id: string;
  title: string;
  deck: string;
  category: NewsCategory;
  date: string;
  author: string;
  readTime: string;
  image?: string;
  imageCaption?: string;
  isLead?: boolean;
  eventInfo?: {
    dateLabel: string;
    time: string;
    venue: string;
    quota: number;
  };
  body: string[];
  marginNote: {
    heading: string;
    content: string;
  };
}

export interface Librarian {
  id: string;
  name: string;
  role: string;
  division: string;
  expertise: string;
  education: string;
  email: string;
  initials: string;
}

export interface Facility {
  id: string;
  name: string;
  floor: string;
  capacity: string;
  description: string;
  amenities: string[];
  image?: string;
}

export interface ReservationRecord {
  id: string;
  userId?: string;
  bookId: string;
  bookTitle: string;
  callNumber: string;
  memberName: string;
  memberEmail: string;
  pickupDate: string;
  status?: ReservationStatus;
  adminNote?: string;
  createdAt: string;
}

export interface ServiceRequestRecord {
  id: string;
  userId?: string;
  serviceName: string;
  applicantName: string;
  email: string;
  notes: string;
  status?: ServiceRequestStatus;
  adminNote?: string;
  createdAt: string;
}

export interface ContactSubmission {
  id: string;
  userId?: string;
  name: string;
  email: string;
  topic: string;
  subject: string;
  message: string;
  status?: ContactStatus;
  adminReply?: string;
  createdAt: string;
}
