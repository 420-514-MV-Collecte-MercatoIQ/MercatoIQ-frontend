/**
 * Subtle architectural geometric backdrop for the MercatoIQ Admin Portal.
 * Uses CSS theme tokens so it adapts cleanly to both Light and Dark themes.
 */
export function AdminPortalBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none select-none absolute inset-0 overflow-hidden"
    >
      {/* Subtle architectural grid with radial edge fade */}
      <div
        className="absolute inset-0 opacity-[0.32]"
        style={{
          backgroundImage:
            'linear-gradient(to right, var(--border-subtle) 1px, transparent 1px), linear-gradient(to bottom, var(--border-subtle) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
          maskImage: 'radial-gradient(ellipse 72% 68% at 50% 48%, black 35%, transparent 100%)',
          WebkitMaskImage:
            'radial-gradient(ellipse 72% 68% at 50% 48%, black 35%, transparent 100%)',
        }}
      />

      {/* Soft ambient accent glows */}
      <div
        className="absolute -top-32 -left-24 h-[420px] w-[420px] rounded-full blur-3xl opacity-[0.14]"
        style={{ background: 'var(--accent-primary)' }}
      />
      <div
        className="absolute -bottom-40 -right-24 h-[460px] w-[460px] rounded-full blur-3xl opacity-[0.12]"
        style={{ background: 'var(--accent-secondary)' }}
      />

      {/* Fine geometric vector rings & tactical pitch-inspired hairlines */}
      <svg
        className="absolute inset-0 h-full w-full opacity-[0.22]"
        viewBox="0 0 1440 900"
        fill="none"
        preserveAspectRatio="xMidYMid slice"
      >
        {/* Concentric orbital rings framing the center portal */}
        <circle cx="720" cy="450" r="290" stroke="var(--border-strong)" strokeWidth="1" strokeDasharray="4 6" />
        <circle cx="720" cy="450" r="420" stroke="var(--border-subtle)" strokeWidth="1" />
        <circle cx="720" cy="450" r="560" stroke="var(--border-subtle)" strokeWidth="0.75" strokeDasharray="2 8" />

        {/* Subtle geometric polygons in upper-right and lower-left */}
        <rect
          x="1120"
          y="96"
          width="180"
          height="180"
          rx="28"
          transform="rotate(14 1120 96)"
          stroke="var(--accent-primary)"
          strokeOpacity="0.45"
          strokeWidth="1.2"
        />
        <rect
          x="1156"
          y="132"
          width="108"
          height="108"
          rx="20"
          transform="rotate(14 1156 132)"
          stroke="var(--border-strong)"
          strokeWidth="1"
        />

        <rect
          x="124"
          y="610"
          width="196"
          height="196"
          rx="32"
          transform="rotate(-12 124 610)"
          stroke="var(--accent-secondary)"
          strokeOpacity="0.45"
          strokeWidth="1.2"
        />

        {/* Minimal diagonal structural hairlines */}
        <line x1="0" y1="740" x2="460" y2="280" stroke="var(--border-subtle)" strokeWidth="1" />
        <line x1="980" y1="620" x2="1440" y2="160" stroke="var(--border-subtle)" strokeWidth="1" />

        {/* Precision anchor nodes */}
        <circle cx="460" cy="280" r="3.5" fill="var(--accent-primary)" fillOpacity="0.65" />
        <circle cx="980" cy="620" r="3.5" fill="var(--accent-secondary)" fillOpacity="0.65" />
      </svg>
    </div>
  );
}
