import { useState } from 'react';
import { BookOpen } from 'lucide-react';

interface MediaFrameProps {
  src?: string;
  alt: string;
  fallbackTitle: string;
  className?: string;
  imgClassName?: string;
}

export function MediaFrame({
  src,
  alt,
  fallbackTitle,
  className = '',
  imgClassName = '',
}: MediaFrameProps) {
  const [hasError, setHasError] = useState(false);

  if (!src || hasError) {
    return (
      <div
        className={`relative flex flex-col items-center justify-center bg-[#E8F1FA] dark:bg-[#182B47] text-[#142B4A] dark:text-slate-200 p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <BookOpen
          className="w-8 h-8 text-[#245B91] dark:text-sky-300 mb-3 opacity-80"
          aria-hidden="true"
        />
        <p className="text-sm font-semibold max-w-xs">{fallbackTitle}</p>
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-slate-100 dark:bg-[#182B47] ${className}`}>
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        loading="lazy"
        onError={() => setHasError(true)}
        className={`w-full h-full object-cover ${imgClassName}`}
      />
    </div>
  );
}
