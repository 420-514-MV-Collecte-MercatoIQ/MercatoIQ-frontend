import { useId } from 'react';

/**
 * Full-viewport layered wave & terrain silhouette backdrop for the Admin Portal.
 * Uses CSS theme tokens with balanced contrast so it stays crisp in both Light and Dark mode.
 */
export function AdminPortalBackdrop() {
  const gradBack = useId();
  const gradMid = useId();
  const gradFront = useId();

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none select-none absolute inset-0 overflow-hidden"
    >
      {/* Soft tonal backdrop wash so the center card stands out cleanly in Light & Dark mode */}
      <div
        className="absolute inset-0 opacity-90"
        style={{
          background:
            'radial-gradient(ellipse 90% 70% at 50% 0%, var(--bg-surface-elevated) 0%, var(--bg-canvas) 65%)',
        }}
      />

      {/* Subtle architectural grid */}
      <div
        className="absolute inset-0 opacity-[0.55]"
        style={{
          backgroundImage:
            'linear-gradient(to right, var(--border-subtle) 1px, transparent 1px), linear-gradient(to bottom, var(--border-subtle) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
          maskImage: 'radial-gradient(ellipse 85% 75% at 50% 42%, black 30%, transparent 100%)',
          WebkitMaskImage:
            'radial-gradient(ellipse 85% 75% at 50% 42%, black 30%, transparent 100%)',
        }}
      />

      {/* Ambient top corner glows */}
      <div
        className="absolute -top-28 -left-24 h-[420px] w-[420px] rounded-full blur-3xl opacity-[0.18]"
        style={{ background: 'var(--accent-primary)' }}
      />
      <div
        className="absolute -top-24 -right-24 h-[380px] w-[380px] rounded-full blur-3xl opacity-[0.15]"
        style={{ background: 'var(--accent-secondary)' }}
      />

      {/* Layered sculpted waves across bottom of viewport */}
      <svg
        className="absolute bottom-0 left-0 w-full h-[52vh] min-h-[320px]"
        viewBox="0 0 1440 420"
        fill="none"
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id={gradBack} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="var(--accent-secondary)" stopOpacity="0.20" />
            <stop offset="100%" stopColor="var(--accent-primary)" stopOpacity="0.14" />
          </linearGradient>
          <linearGradient id={gradMid} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="var(--accent-primary)" stopOpacity="0.24" />
            <stop offset="100%" stopColor="var(--accent-secondary)" stopOpacity="0.22" />
          </linearGradient>
          <linearGradient id={gradFront} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="var(--accent-primary)" stopOpacity="0.34" />
            <stop offset="100%" stopColor="var(--accent-secondary)" stopOpacity="0.30" />
          </linearGradient>
        </defs>

        <path
          d="M0 190 C 210 110, 390 250, 660 170 C 910 95, 1140 215, 1440 130 L 1440 420 L 0 420 Z"
          fill={`url(#${gradBack})`}
        />
        <path
          d="M0 250 C 260 185, 480 310, 780 235 C 1040 170, 1230 275, 1440 210 L 1440 420 L 0 420 Z"
          fill={`url(#${gradMid})`}
        />
        <path
          d="M0 320 C 290 255, 560 365, 880 295 C 1120 242, 1290 320, 1440 280 L 1440 420 L 0 420 Z"
          fill={`url(#${gradFront})`}
        />
      </svg>
    </div>
  );
}

/**
 * Multi-layer smooth wave ribbons embedded at the bottom of the Admin Login card,
 * providing strong visual depth on both light and dark card surfaces.
 */
export function AdminCardWaveDecor() {
  const cardBack = useId();
  const cardMid = useId();
  const cardFront = useId();

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none select-none absolute inset-x-0 bottom-0 h-44 overflow-hidden"
    >
      <svg
        className="absolute inset-0 h-full w-full"
        viewBox="0 0 440 180"
        fill="none"
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id={cardBack} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="var(--accent-secondary)" stopOpacity="0.22" />
            <stop offset="100%" stopColor="var(--accent-primary)" stopOpacity="0.16" />
          </linearGradient>
          <linearGradient id={cardMid} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="var(--accent-primary)" stopOpacity="0.34" />
            <stop offset="100%" stopColor="var(--accent-secondary)" stopOpacity="0.28" />
          </linearGradient>
          <linearGradient id={cardFront} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="var(--accent-primary)" stopOpacity="0.56" />
            <stop offset="100%" stopColor="var(--accent-secondary)" stopOpacity="0.48" />
          </linearGradient>
        </defs>

        <path
          d="M0 78 C 68 38, 128 96, 208 58 C 282 22, 354 88, 440 46 L 440 180 L 0 180 Z"
          fill={`url(#${cardBack})`}
        />
        <path
          d="M0 112 C 82 72, 166 128, 254 90 C 330 58, 388 106, 440 82 L 440 180 L 0 180 Z"
          fill={`url(#${cardMid})`}
        />
        <path
          d="M0 142 C 94 98, 192 152, 292 118 C 362 94, 408 128, 440 116 L 440 180 L 0 180 Z"
          fill={`url(#${cardFront})`}
        />
      </svg>
    </div>
  );
}
