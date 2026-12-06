/**
 * Signature MercatoIQ tactical pitch motif rendered behind the main app canvas.
 * Stays subtle and edge-framed so data tables and charts remain 100% legible
 * in both Light ("Editorial Pitch Paper") and Dark ("Floodlight Obsidian") themes.
 */
export function TacticalPitchBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none select-none fixed inset-0 z-0 overflow-hidden"
    >
      {/* Top stadium-floodlight ambient glows */}
      <div
        className="absolute -top-36 left-[8%] h-[420px] w-[520px] rounded-full blur-3xl"
        style={{ background: 'var(--canvas-glow-a)' }}
      />
      <div
        className="absolute -top-28 right-[6%] h-[360px] w-[460px] rounded-full blur-3xl"
        style={{ background: 'var(--canvas-glow-b)' }}
      />

      {/* Fine tactical micro-grid faded radially */}
      <div
        className="absolute inset-0 opacity-75"
        style={{
          backgroundImage:
            'radial-gradient(var(--motif-dot) 1px, transparent 1px)',
          backgroundSize: '28px 28px',
          maskImage:
            'radial-gradient(ellipse 90% 65% at 50% 18%, black 20%, transparent 100%)',
          WebkitMaskImage:
            'radial-gradient(ellipse 90% 65% at 50% 18%, black 20%, transparent 100%)',
        }}
      />

      {/* Football tactical pitch contour geometry (top-right & bottom-left corners) */}
      <svg
        className="absolute inset-0 h-full w-full"
        viewBox="0 0 1440 900"
        fill="none"
        preserveAspectRatio="xMidYMid slice"
      >
        {/* Top-right half-pitch tactical arc & penalty-zone lines */}
        <g stroke="var(--motif-line)" strokeWidth="1.25">
          <circle cx="1320" cy="110" r="190" />
          <circle cx="1320" cy="110" r="96" strokeDasharray="5 7" />
          <circle cx="1320" cy="110" r="4" fill="var(--accent-primary)" fillOpacity="0.35" stroke="none" />
          <path d="M 1030 0 L 1030 220 L 1440 220" strokeDasharray="2 6" />
          <line x1="940" y1="0" x2="1440" y2="340" strokeOpacity="0.55" />
        </g>

        {/* Bottom-left tactical center-circle & diagonal passing lanes */}
        <g stroke="var(--motif-line)" strokeWidth="1.25">
          <circle cx="96" cy="830" r="210" />
          <circle cx="96" cy="830" r="118" strokeDasharray="4 8" />
          <circle cx="96" cy="830" r="4" fill="var(--accent-secondary)" fillOpacity="0.35" stroke="none" />
          <path d="M 0 650 L 320 650 L 320 900" strokeDasharray="2 6" />
        </g>
      </svg>
    </div>
  );
}
