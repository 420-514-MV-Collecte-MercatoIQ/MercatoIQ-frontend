import { useTranslation } from 'react-i18next';
import { ClubCrest } from '../../../shared/components/ui/ClubCrest';
import { cn } from '../../../shared/utils/formatters';
import type { EuropeanClubGeoProfile } from '../data/europeanClubsGeo';

interface EuropeMapSvgProps {
  clubs: EuropeanClubGeoProfile[];
  selectedClubId: number | null;
  activeLeague: string;
  onSelectClub: (club: EuropeanClubGeoProfile) => void;
}

const COUNTRY_SHAPES: Array<{
  id: string;
  leagueId: string;
  label: string;
  labelX: number;
  labelY: number;
  path: string;
}> = [
  {
    id: 'uk',
    leagueId: 'GB1',
    label: 'ENGLAND',
    labelX: 215,
    labelY: 225,
    path: 'M 152 108 L 195 92 L 222 118 L 240 165 L 266 202 L 274 236 L 236 254 L 182 262 L 154 248 L 172 212 L 150 184 L 164 146 Z',
  },
  {
    id: 'france',
    leagueId: 'FR1',
    label: 'FRANCE',
    labelX: 318,
    labelY: 368,
    path: 'M 218 296 L 296 276 L 352 272 L 408 308 L 414 366 L 398 424 L 336 446 L 262 436 L 234 396 L 210 342 Z',
  },
  {
    id: 'spain',
    leagueId: 'ES1',
    label: 'SPAIN',
    labelX: 218,
    labelY: 486,
    path: 'M 122 438 L 238 432 L 328 450 L 312 508 L 262 558 L 170 572 L 122 544 L 136 492 Z',
  },
  {
    id: 'germany',
    leagueId: 'L1',
    label: 'GERMANY',
    labelX: 516,
    labelY: 256,
    path: 'M 434 156 L 516 144 L 584 166 L 598 242 L 568 320 L 494 334 L 440 314 L 414 258 L 424 198 Z',
  },
  {
    id: 'italy',
    leagueId: 'IT1',
    label: 'ITALY',
    labelX: 525,
    labelY: 446,
    path: 'M 432 392 L 502 372 L 568 386 L 578 424 L 542 468 L 594 522 L 568 552 L 520 502 L 478 462 L 434 428 Z',
  },
];

export function EuropeMapSvg({
  clubs,
  selectedClubId,
  activeLeague,
  onSelectClub,
}: EuropeMapSvgProps) {
  const { t } = useTranslation();

  return (
    <div
      className="relative w-full aspect-[860/620] rounded-[24px] overflow-hidden border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/55 select-none"
      role="region"
      aria-label={t('europeMap.mapAriaLabel')}
    >
      <svg
        viewBox="0 0 860 620"
        className="absolute inset-0 h-full w-full"
        fill="none"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id="europeOceanGlow" cx="46%" cy="46%" r="60%">
            <stop offset="0%" stopColor="var(--accent-primary)" stopOpacity="0.09" />
            <stop offset="100%" stopColor="var(--bg-surface-elevated)" stopOpacity="0" />
          </radialGradient>
        </defs>

        <rect width="860" height="620" fill="url(#europeOceanGlow)" />

        {[120, 240, 360, 480, 600, 720].map((x) => (
          <line
            key={`gx-${x}`}
            x1={x}
            y1={0}
            x2={x}
            y2={620}
            stroke="var(--grid-line)"
            strokeDasharray="4 6"
          />
        ))}
        {[110, 220, 330, 440, 550].map((y) => (
          <line
            key={`gy-${y}`}
            x1={0}
            y1={y}
            x2={860}
            y2={y}
            stroke="var(--grid-line)"
            strokeDasharray="4 6"
          />
        ))}

        <path
          d="M 352 272 L 414 258 L 434 314 L 408 308 Z"
          fill="var(--bg-surface)"
          fillOpacity="0.45"
          stroke="var(--border-subtle)"
          strokeWidth="1.2"
        />
        <path
          d="M 414 314 L 494 334 L 568 320 L 584 366 L 502 372 L 432 392 L 414 366 Z"
          fill="var(--bg-surface)"
          fillOpacity="0.45"
          stroke="var(--border-subtle)"
          strokeWidth="1.2"
        />
        <path
          d="M 92 464 L 136 458 L 136 544 L 98 548 Z"
          fill="var(--bg-surface)"
          fillOpacity="0.4"
          stroke="var(--border-subtle)"
          strokeWidth="1.2"
        />

        {COUNTRY_SHAPES.map((country) => {
          const isHighlighted = activeLeague === 'ALL' || activeLeague === country.leagueId;
          return (
            <g key={country.id}>
              <path
                d={country.path}
                fill="var(--bg-surface)"
                fillOpacity={isHighlighted ? 0.94 : 0.35}
                stroke={isHighlighted ? 'var(--accent-primary)' : 'var(--border-subtle)'}
                strokeOpacity={isHighlighted ? 0.38 : 0.6}
                strokeWidth={isHighlighted ? 1.8 : 1.1}
                className="transition-all duration-300"
              />
              <text
                x={country.labelX}
                y={country.labelY}
                textAnchor="middle"
                fill="var(--text-muted)"
                fillOpacity={isHighlighted ? 0.52 : 0.22}
                fontSize="11"
                fontWeight="700"
                letterSpacing="2.4"
              >
                {country.label}
              </text>
            </g>
          );
        })}

        {selectedClubId &&
          (() => {
            const active = clubs.find((c) => c.club_id === selectedClubId);
            if (!active) return null;
            const ax = (active.mapX / 100) * 860;
            const ay = (active.mapY / 100) * 620;
            return (
              <g>
                <circle
                  cx={ax}
                  cy={ay}
                  r="34"
                  stroke="var(--accent-primary)"
                  strokeOpacity="0.24"
                  strokeWidth="1.5"
                  strokeDasharray="4 4"
                />
                <circle
                  cx={ax}
                  cy={ay}
                  r="20"
                  fill="var(--accent-primary)"
                  fillOpacity="0.10"
                />
              </g>
            );
          })()}
      </svg>

      {clubs.map((club) => {
        const isSelected = club.club_id === selectedClubId;
        return (
          <button
            key={club.club_id}
            type="button"
            aria-label={`${club.name} (${club.city})`}
            aria-pressed={isSelected}
            onClick={() => onSelectClub(club)}
            style={{ left: `${club.mapX}%`, top: `${club.mapY}%` }}
            className={cn(
              'group absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center cursor-pointer focus:outline-none transition-all duration-200',
              isSelected ? 'z-30 scale-115' : 'z-10 hover:z-20 hover:scale-110',
            )}
          >
            <span
              className={cn(
                'relative flex items-center justify-center h-10 w-10 sm:h-11 sm:w-11 rounded-full bg-[var(--bg-surface)] shadow-md border-2 transition-all',
                isSelected
                  ? 'border-[var(--accent-primary)] ring-4 ring-[var(--accent-primary-soft)] shadow-[var(--shadow-float)]'
                  : 'border-[var(--border-strong)] group-hover:border-[var(--accent-primary)]',
              )}
            >
              <ClubCrest clubId={club.club_id} clubName={club.name} size="sm" className="!h-7 !w-7" />
            </span>
            <span
              className={cn(
                'mt-1 px-2 py-0.5 rounded-full text-[10px] font-semibold whitespace-nowrap shadow-xs transition-all',
                isSelected
                  ? 'bg-[var(--bg-pill-active)] text-[var(--text-pill-active)] opacity-100'
                  : 'bg-[var(--bg-surface)]/95 text-[var(--text-primary)] opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 border border-[var(--border-subtle)]',
              )}
            >
              {club.shortName}
            </span>
          </button>
        );
      })}

      <div className="absolute bottom-3 left-3 flex items-center gap-2 rounded-full bg-[var(--bg-surface)]/85 backdrop-blur-md border border-[var(--border-subtle)] px-3 py-1 text-[11px] font-medium text-[var(--text-secondary)]">
        <span className="font-mono-num font-bold text-[var(--text-primary)]">{clubs.length}</span>
        <span>{t('europeMap.clubsPlotted')}</span>
      </div>
    </div>
  );
}
