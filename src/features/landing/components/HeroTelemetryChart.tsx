import { useId, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Area,
  AreaChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
} from 'recharts';
import { ClubCrest } from '../../../shared/components/ui/ClubCrest';
import { cn } from '../../../shared/utils/formatters';

type TelemetryMetricKey = 'roi' | 'valuation';

interface TelemetryPoint {
  period: string;
  leader: number;
  median: number;
  leaderLabel: string;
  medianLabel: string;
}

const TELEMETRY_SERIES: Record<
  TelemetryMetricKey,
  {
    headline: string;
    delta: string;
    leaderName: string;
    stats: Array<{ label: string; value: string }>;
    data: TelemetryPoint[];
    clubs: Array<{ id: number; name: string; stat: string }>;
  }
> = {
  roi: {
    headline: '+182.4%',
    delta: '+18.2% YoY',
    leaderName: 'Transfer ROI Curve',
    stats: [
      { label: 'Value Gain', value: '€142.8M' },
      { label: 'U23 Fair Ratio', value: '1.71x' },
      { label: 'UCL Step-Up', value: '+0.41 G/90' },
    ],
    data: [
      { period: '2019', leader: 44, median: 22, leaderLabel: '+44.0%', medianLabel: '+22.0%' },
      { period: '2020', leader: 86, median: 34, leaderLabel: '+86.4%', medianLabel: '+34.2%' },
      { period: '2021', leader: 62, median: 39, leaderLabel: '+62.1%', medianLabel: '+39.0%' },
      { period: '2022', leader: 142, median: 54, leaderLabel: '+142.6%', medianLabel: '+54.1%' },
      { period: '2023', leader: 128, median: 61, leaderLabel: '+128.2%', medianLabel: '+61.3%' },
      { period: '2024', leader: 182, median: 74, leaderLabel: '+182.4%', medianLabel: '+74.0%' },
    ],
    clubs: [
      { id: 15, name: 'Leverkusen', stat: '+182.4%' },
      { id: 11, name: 'Arsenal', stat: '+114.8%' },
      { id: 418, name: 'Real Madrid', stat: '+96.2%' },
    ],
  },
  valuation: {
    headline: '€1.24B',
    delta: '+€215M',
    leaderName: 'Squad Valuation Curve',
    stats: [
      { label: 'Peak Squad', value: '€1.24B' },
      { label: 'Top-5 Median', value: '€685M' },
      { label: 'U23 Upside', value: '+34.6%' },
    ],
    data: [
      { period: '2019', leader: 640, median: 410, leaderLabel: '€640M', medianLabel: '€410M' },
      { period: '2020', leader: 720, median: 445, leaderLabel: '€720M', medianLabel: '€445M' },
      { period: '2021', leader: 890, median: 505, leaderLabel: '€890M', medianLabel: '€505M' },
      { period: '2022', leader: 980, median: 560, leaderLabel: '€980M', medianLabel: '€560M' },
      { period: '2023', leader: 1110, median: 625, leaderLabel: '€1.11B', medianLabel: '€625M' },
      { period: '2024', leader: 1240, median: 685, leaderLabel: '€1.24B', medianLabel: '€685M' },
    ],
    clubs: [
      { id: 418, name: 'Real Madrid', stat: '€1.24B' },
      { id: 281, name: 'Man City', stat: '€1.18B' },
      { id: 583, name: 'PSG', stat: '€940M' },
    ],
  },
};

export function HeroTelemetryChart() {
  const { t } = useTranslation();
  const [metric, setMetric] = useState<TelemetryMetricKey>('roi');
  const uid = useId().replace(/:/g, '');
  const strokeGradId = `wave-stroke-${uid}`;
  const fillGradId = `wave-fill-${uid}`;
  const medianFillId = `wave-median-${uid}`;
  const active = TELEMETRY_SERIES[metric];

  return (
    <div className="relative py-2">
      {/* Subtle tactical pitch arcs behind the graph */}
      <svg
        viewBox="0 0 420 260"
        className="pointer-events-none absolute inset-0 h-full w-full text-[var(--text-primary)] opacity-[0.055]"
        fill="none"
        aria-hidden="true"
      >
        <circle cx="210" cy="128" r="78" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="210" cy="128" r="4" fill="currentColor" />
        <line x1="210" y1="8" x2="210" y2="248" stroke="currentColor" strokeWidth="1.2" />
        <path d="M 16 42 A 145 145 0 0 1 16 214" stroke="currentColor" strokeWidth="1.2" />
        <path d="M 404 42 A 145 145 0 0 0 404 214" stroke="currentColor" strokeWidth="1.2" />
      </svg>

      <div className="relative z-10 space-y-5">
        {/* Clean Pill Toggle + Metric Readout */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex items-center gap-1 rounded-full bg-[var(--bg-surface)]/80 backdrop-blur-md p-1 shadow-xs border border-[var(--border-subtle)]">
            <button
              type="button"
              onClick={() => setMetric('roi')}
              className={cn(
                'px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer',
                metric === 'roi'
                  ? 'bg-[var(--bg-pill-active)] text-[var(--text-pill-active)] shadow-xs'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]',
              )}
            >
              {t('nav.clubRoi')}
            </button>
            <button
              type="button"
              onClick={() => setMetric('valuation')}
              className={cn(
                'px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer',
                metric === 'valuation'
                  ? 'bg-[var(--bg-pill-active)] text-[var(--text-pill-active)] shadow-xs'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]',
              )}
            >
              {t('players.columns.currentValue')}
            </button>
          </div>

          <div className="text-right">
            <div className="text-3xl sm:text-4xl font-bold tracking-tight text-[var(--text-primary)] tabular-nums leading-none">
              {active.headline}
            </div>
            <div className="text-xs font-semibold text-[var(--accent-positive)] font-mono-num mt-1">
              {active.delta} · {active.leaderName}
            </div>
          </div>
        </div>

        {/* Unobstructed Dual-Wave Interactive Chart */}
        <div style={{ width: '100%', height: 220 }}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={active.data} margin={{ top: 14, right: 10, bottom: 0, left: 10 }}>
              <defs>
                <linearGradient id={strokeGradId} x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#0d9488" />
                  <stop offset="52%" stopColor="#6366f1" />
                  <stop offset="100%" stopColor="#ea580c" />
                </linearGradient>
                <linearGradient id={fillGradId} x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#0d9488" stopOpacity={0.22} />
                  <stop offset="55%" stopColor="#6366f1" stopOpacity={0.14} />
                  <stop offset="100%" stopColor="#ea580c" stopOpacity={0.04} />
                </linearGradient>
                <linearGradient id={medianFillId} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#6366f1" stopOpacity={0.10} />
                  <stop offset="100%" stopColor="#6366f1" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis
                dataKey="period"
                axisLine={false}
                tickLine={false}
                tick={{ fill: 'var(--text-muted)', fontSize: 11, fontWeight: 600 }}
                dy={6}
              />
              <Tooltip
                cursor={{ stroke: 'var(--border-strong)', strokeDasharray: '4 4' }}
                content={({ active: isActive, payload }) => {
                  if (!isActive || !payload?.length) return null;
                  const pt = payload[0].payload as TelemetryPoint;
                  return (
                    <div className="rounded-xl bg-[#14161a]/95 text-white px-3 py-2 text-xs shadow-xl space-y-1 backdrop-blur-md">
                      <div className="text-[10px] uppercase tracking-wider text-white/60 font-mono-num">
                        {pt.period}
                      </div>
                      <div className="flex items-center justify-between gap-4 font-mono-num">
                        <span className="text-white/80">Leader</span>
                        <span className="font-bold text-white">{pt.leaderLabel}</span>
                      </div>
                      <div className="flex items-center justify-between gap-4 font-mono-num">
                        <span className="text-white/60">Top-5 Median</span>
                        <span className="font-semibold text-white/80">{pt.medianLabel}</span>
                      </div>
                    </div>
                  );
                }}
              />
              <Area
                type="monotone"
                dataKey="median"
                stroke="#6366f1"
                strokeOpacity={0.55}
                strokeWidth={1.8}
                strokeDasharray="5 5"
                fill={`url(#${medianFillId})`}
                isAnimationActive={false}
              />
              <Area
                type="monotone"
                dataKey="leader"
                stroke={`url(#${strokeGradId})`}
                strokeWidth={3.2}
                strokeLinecap="round"
                fill={`url(#${fillGradId})`}
                activeDot={{
                  r: 5.5,
                  fill: 'var(--bg-surface)',
                  stroke: '#ea580c',
                  strokeWidth: 2.5,
                }}
                isAnimationActive={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Clean Borderless Metrics & Floating Club Pills Below Graph */}
        <div className="pt-4 border-t border-[var(--border-subtle)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="grid grid-cols-3 gap-5">
            {active.stats.map((st) => (
              <div key={st.label}>
                <div className="text-[11px] font-medium text-[var(--text-muted)]">{st.label}</div>
                <div className="text-base font-bold tracking-tight text-[var(--text-primary)] font-mono-num mt-0.5">
                  {st.value}
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {active.clubs.map((club) => (
              <Link
                key={club.id}
                to="/dashboard"
                className="inline-flex items-center gap-2 rounded-full bg-[var(--bg-surface)]/80 hover:bg-[var(--bg-surface)] px-3 py-1.5 shadow-xs border border-[var(--border-subtle)] transition-all hover:-translate-y-0.5"
              >
                <ClubCrest clubId={club.id} clubName={club.name} size="sm" className="!h-5 !w-5" />
                <span className="text-xs font-semibold text-[var(--text-primary)]">{club.name}</span>
                <span className="text-[11px] font-mono-num font-semibold text-[var(--accent-positive)]">
                  {club.stat}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
