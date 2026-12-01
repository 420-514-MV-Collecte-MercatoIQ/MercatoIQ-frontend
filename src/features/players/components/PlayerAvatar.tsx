import { useEffect, useState } from 'react';
import { cn } from '../../../shared/utils/formatters';
import { usePlayerImageQuery } from '../hooks/usePlayersQueries';

interface PlayerAvatarProps {
  playerId: number;
  playerName: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<PlayerAvatarProps['size']>, string> = {
  sm: 'h-9 w-9 text-xs',
  md: 'h-12 w-12 text-sm',
  lg: 'h-16 w-16 text-lg',
};

function getPlayerInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  }
  return (parts[0] || '?').slice(0, 2).toUpperCase();
}

export function PlayerAvatar({
  playerId,
  playerName,
  size = 'sm',
  className,
}: PlayerAvatarProps) {
  const { data } = usePlayerImageQuery(playerId, playerName);
  const src = data?.thumbnail_url ?? data?.image_url ?? null;
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [src]);

  const showImage = Boolean(src) && !imgFailed;

  return (
    <div
      className={cn(
        'relative inline-flex items-center justify-center shrink-0 rounded-full overflow-hidden bg-[var(--bg-surface-elevated)] border border-[var(--border-subtle)] font-semibold text-[var(--text-secondary)] select-none',
        SIZE_CLASSES[size],
        className,
      )}
    >
      {showImage && src ? (
        <img
          src={src}
          alt={playerName}
          loading="lazy"
          decoding="async"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover object-top"
        />
      ) : (
        <span aria-label={playerName}>{getPlayerInitials(playerName)}</span>
      )}
    </div>
  );
}
