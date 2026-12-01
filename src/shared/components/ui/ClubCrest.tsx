import { useState } from 'react';
import { cn } from '../../utils/formatters';

interface ClubCrestProps {
  clubId: number;
  clubName: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<ClubCrestProps['size']>, string> = {
  sm: 'h-8 w-8 rounded-xl p-1',
  md: 'h-12 w-12 rounded-2xl p-1.5',
  lg: 'h-14 w-14 rounded-2xl p-2',
};

const TEXT_CLASSES: Record<NonNullable<ClubCrestProps['size']>, string> = {
  sm: 'text-[10px]',
  md: 'text-xs',
  lg: 'text-sm',
};

function getClubMonogram(name: string): string {
  const words = name
    .replace(/\b(FC|CF|AC|AS|BC|SC|SSC|VfB)\b/gi, '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (words.length >= 2) {
    return `${words[0][0]}${words[1][0]}`.toUpperCase();
  }
  return (words[0] || name).slice(0, 3).toUpperCase();
}

export function ClubCrest({ clubId, clubName, size = 'md', className }: ClubCrestProps) {
  const [hasError, setHasError] = useState(false);

  return (
    <div
      className={cn(
        'inline-flex items-center justify-center shrink-0 bg-[var(--bg-surface-elevated)] border border-[var(--border-subtle)] overflow-hidden',
        SIZE_CLASSES[size],
        className,
      )}
    >
      {!hasError ? (
        <img
          src={`https://tmssl.akamaized.net/images/wappen/head/${clubId}.png`}
          alt={`${clubName} crest`}
          loading="lazy"
          decoding="async"
          onError={() => setHasError(true)}
          className="h-full w-full object-contain select-none"
        />
      ) : (
        <span
          className={cn(
            'font-display font-bold tracking-wider text-[var(--text-secondary)]',
            TEXT_CLASSES[size],
          )}
        >
          {getClubMonogram(clubName)}
        </span>
      )}
    </div>
  );
}
