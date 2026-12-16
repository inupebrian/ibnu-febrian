import { Book, CoverMotif } from '../types/library';

interface BookCoverProps {
  book: Book;
  size?: 'sm' | 'md' | 'lg';
}

function CoverGraphic({ motif, color }: { motif: CoverMotif; color: string }) {
  const commonProps = {
    stroke: color,
    strokeWidth: 1.15,
    fill: 'none',
    opacity: 0.42,
  };

  switch (motif) {
    case 'arch':
      return (
        <svg viewBox="0 0 120 84" className="w-full h-full" aria-hidden="true">
          <path d="M18 82 V38 A42 36 0 0 1 102 38 V82" {...commonProps} />
          <path d="M34 82 V42 A26 24 0 0 1 86 42 V82" {...commonProps} />
          <line x1="10" y1="82" x2="110" y2="82" {...commonProps} />
          <line x1="60" y1="12" x2="60" y2="82" {...commonProps} strokeDasharray="2 3" />
        </svg>
      );
    case 'compass':
      return (
        <svg viewBox="0 0 120 84" className="w-full h-full" aria-hidden="true">
          <circle cx="60" cy="42" r="30" {...commonProps} />
          <circle cx="60" cy="42" r="18" {...commonProps} />
          <line x1="16" y1="42" x2="104" y2="42" {...commonProps} />
          <line x1="60" y1="6" x2="60" y2="78" {...commonProps} />
          <polygon points="60,18 65,42 60,66 55,42" stroke={color} strokeWidth="1" fill={color} fillOpacity="0.18" />
        </svg>
      );
    case 'grid':
      return (
        <svg viewBox="0 0 120 84" className="w-full h-full" aria-hidden="true">
          <rect x="16" y="12" width="88" height="60" {...commonProps} />
          <line x1="45" y1="12" x2="45" y2="72" {...commonProps} />
          <line x1="75" y1="12" x2="75" y2="72" {...commonProps} />
          <line x1="16" y1="32" x2="104" y2="32" {...commonProps} />
          <line x1="16" y1="52" x2="104" y2="52" {...commonProps} />
          <rect x="45" y="32" width="30" height="20" fill={color} fillOpacity="0.2" />
        </svg>
      );
    case 'botanical':
      return (
        <svg viewBox="0 0 120 84" className="w-full h-full" aria-hidden="true">
          <path d="M60 76 C60 52, 60 30, 60 10" {...commonProps} />
          <path d="M60 58 C40 54, 30 42, 28 28 C44 30, 54 42, 60 58 Z" {...commonProps} />
          <path d="M60 48 C80 44, 90 32, 92 18 C76 20, 66 32, 60 48 Z" {...commonProps} />
          <path d="M60 32 C48 26, 42 18, 42 10 C52 12, 57 20, 60 32 Z" {...commonProps} />
        </svg>
      );
    case 'waves':
      return (
        <svg viewBox="0 0 120 84" className="w-full h-full" aria-hidden="true">
          <path d="M12 24 Q36 10, 60 24 T108 24" {...commonProps} />
          <path d="M12 42 Q36 28, 60 42 T108 42" {...commonProps} />
          <path d="M12 60 Q36 46, 60 60 T108 60" {...commonProps} />
        </svg>
      );
    case 'columns':
      return (
        <svg viewBox="0 0 120 84" className="w-full h-full" aria-hidden="true">
          <line x1="16" y1="14" x2="104" y2="14" {...commonProps} />
          <line x1="16" y1="70" x2="104" y2="70" {...commonProps} />
          <rect x="26" y="14" width="12" height="56" {...commonProps} />
          <rect x="54" y="14" width="12" height="56" {...commonProps} />
          <rect x="82" y="14" width="12" height="56" {...commonProps} />
        </svg>
      );
    case 'prism':
      return (
        <svg viewBox="0 0 120 84" className="w-full h-full" aria-hidden="true">
          <polygon points="60,10 100,72 20,72" {...commonProps} />
          <polygon points="60,24 84,64 36,64" {...commonProps} />
          <line x1="60" y1="10" x2="60" y2="72" {...commonProps} />
        </svg>
      );
    case 'manuscript':
      return (
        <svg viewBox="0 0 120 84" className="w-full h-full" aria-hidden="true">
          <rect x="20" y="12" width="80" height="60" {...commonProps} />
          <line x1="32" y1="26" x2="88" y2="26" {...commonProps} />
          <line x1="32" y1="38" x2="88" y2="38" {...commonProps} />
          <line x1="32" y1="50" x2="72" y2="50" {...commonProps} />
          <circle cx="84" cy="56" r="6" {...commonProps} />
        </svg>
      );
  }
}

export function BookCover({ book, size = 'md' }: BookCoverProps) {
  const { bg, accent, ink, motif } = book.coverTone;

  const paddingClass =
    size === 'lg' ? 'p-7' : size === 'sm' ? 'p-4' : 'p-5';
  const titleClass =
    size === 'lg'
      ? 'text-2xl leading-snug'
      : size === 'sm'
      ? 'text-sm leading-snug line-clamp-3'
      : 'text-base leading-snug line-clamp-3';

  return (
    <div
      className={`relative aspect-[3/4] w-full overflow-hidden select-none flex flex-col justify-between ${paddingClass}`}
      style={{ backgroundColor: bg, color: ink }}
    >
      {/* Subtle book spine crease */}
      <div
        className="pointer-events-none absolute inset-y-0 left-0 w-3.5"
        style={{
          background:
            'linear-gradient(90deg, rgba(0,0,0,0.28) 0%, rgba(255,255,255,0.08) 48%, rgba(0,0,0,0.12) 70%, transparent 100%)',
        }}
        aria-hidden="true"
      />

      {/* Top hairline & publisher / call number */}
      <div className="relative pl-2 flex items-center justify-between gap-2 text-[11px] font-mono opacity-85 border-b pb-2" style={{ borderColor: `${accent}44` }}>
        <span className="truncate">{book.callNumber}</span>
        <span className="tabular-nums shrink-0">{book.year}</span>
      </div>

      {/* Discipline geometric motif */}
      <div className="relative pl-2 my-auto py-3 h-24 sm:h-28 flex items-center justify-center">
        <CoverGraphic motif={motif} color={accent} />
      </div>

      {/* Bottom title & author block */}
      <div className="relative pl-2 pt-3 border-t" style={{ borderColor: `${accent}44` }}>
        <p className={`font-serif font-medium tracking-tight ${titleClass}`}>
          {book.title}
        </p>
        <p
          className={`mt-1.5 truncate ${
            size === 'lg' ? 'text-sm' : 'text-xs'
          } opacity-80`}
        >
          {book.author}
        </p>
      </div>
    </div>
  );
}
