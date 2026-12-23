import {useEffect, useState} from 'react';
import {UserRound} from 'lucide-react';
import {sanitizeUrl} from '../lib/validation';

interface SafeImageProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
  variant?: 'portrait' | 'landscape';
}

function getInitials(label: string): string {
  const parts = label
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2);
  if (parts.length === 0) return 'HR';
  return parts.map((p) => p[0]?.toUpperCase() ?? '').join('');
}

export function SafeImage({
  src,
  alt,
  className = '',
  fallbackLabel = 'Happy Royal',
  variant = 'portrait',
}: SafeImageProps) {
  const cleanSrc = sanitizeUrl(src ?? '');
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [cleanSrc]);

  if (!cleanSrc || failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#19191E] via-[#111114] to-[#0A0A0D] text-[#C8A24A] ${className}`}
      >
        {variant === 'portrait' ? (
          <div className="flex flex-col items-center gap-3 px-6 text-center">
            <div className="flex h-16 w-16 items-center justify-center border border-[#C8A24A]/35 text-2xl font-medium tracking-wider font-display">
              {getInitials(fallbackLabel)}
            </div>
            <span className="text-xs tracking-wide text-[#A8A49C]">{fallbackLabel}</span>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-2 text-[#C8A24A]/70">
            <UserRound className="h-8 w-8 stroke-[1.25]" />
            <span className="text-xs tracking-wide text-[#A8A49C]">{fallbackLabel}</span>
          </div>
        )}
      </div>
    );
  }

  return (
    <img
      src={cleanSrc}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
      loading="lazy"
    />
  );
}
