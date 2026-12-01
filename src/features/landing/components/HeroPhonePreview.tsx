import { useId, useState } from 'react';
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

type PhoneMetricKey = 'roi' | 'valuation';

interface PhoneChartPoint {
  period: string;
  value: number;
  label: string;
}

const PHONE_METRICS: Record<
  PhoneMetricKey,
  {
    headline: string;
    delta: string;
    floatRightLabel: string;
    floatRightValue: string;
    floatRightSub: string;
    splitPct: number;
    splitLabel: string;
    splitValue: string;
    stroke: string;
    data: PhoneChartPoint[];
    clubs: Array<{ id: number; name: string; meta: string; stat: string }>;
  }
> = {
  roi: {
    headline: '+182.4%',
    delta: '+18.2% YoY',
    floatRightLabel: 'Value Gain',
    floatRightValue: '€142.8M',
    floatRightSub: '+€24.1M vs prior window',
    splitPct: 64,
    splitLabel: 'U23 Fair Ratio',
    splitValue: '1.71x',
    stroke: '#ea580c',
    data: [
      { period: '2019', value: 42, label: '+42.0% ROI' },
      { period: '2020', value: 78, label: '+78.4% ROI' },
      { period: '2021', value: 64, label: '+64.1% ROI' },
      { period: '2022', value: 138, label: '+138.6% ROI' },
      { period: '2023', value: 126, label: '+126.2% ROI' },
      { period: '2024', value: 182, label: '+182.4% ROI' },
    ],
    clubs: [
      { id: 15, name: 'Bayer 04 Leverkusen', meta: 'L1 · 2024/25', stat: '+182.4%' },
      { id: 11, name: 'Arsenal FC', meta: 'GB1 · 2024/25', stat: '+114.8%' },
      { id: 418, name: 'Real Madrid', meta: 'ES1 · 2024/25', stat: '+96.2%' },
    ],
  },
  valuation: {
    headline: '€1.24B',
    delta: '+€215M',
    floatRightLabel: 'Peak Squad Value',
    floatRightValue: '€1.24B',
    floatRightSub: 'Top-5 UCL Cohort',
    splitPct: 78,
    splitLabel: 'UCL Step-Up',
    splitValue: '+0.41',
    stroke: '#0d9488',
    data: [
      { period: '2019', value: 640, label: '€640M' },
      { period: '2020', value: 720, label: '€720M' },
      { period: '2021', value: 890, label: '€890M' },
      { period: '2022', value: 980, label: '€980M' },
      { period: '2023', value: 1110, label: '€1.11B' },
      { period: '2024', value: 1240, label: '€1.24B' },
    ],
    clubs: [
      { id: 418, name: 'Real Madrid', meta: 'ES1 · UCL Champion', stat: '€1.24B' },
      { id: 281, name: 'Manchester City', meta: 'GB1 · Valuation', stat: '€1.18B' },
      { id: 583, name: 'Paris Saint-Germain', meta: 'FR1 · U23 Core', stat: '€940M' },
    ],
  },
};

export function HeroPhonePreview() {
  const { t } = useTranslation();
  const [metric, setMetric] = useState<PhoneMetricKey>('roi');
  const gradientId = useId().replace(/:/g, '');
  const active = PHONE_METRICS[metric];

  return (
    <div className="relative mx-auto max-w-[390px] sm:max-w-[420px]">
      {/* Smartphone Hardware Bezel */}
      <div className="rounded-[2.85rem] border-[7px] border-[#111317] dark:border-[#262b34] bg-[var(--bg-surface)] shadow-[var(--shadow-float)] overflow-hidden">
        {/* Top Dynamic Island Speaker Notch */}
        <div className="pt-3 pb-1 flex justify-center">
          <div className="h-5 w-24 rounded-full bg-[#111317] dark:bg-[#262b34]" />
        </div>

        <div className="px-5 pb-6 pt-3 space-y-5">
          {/* Interactive Metric Switcher Inside Phone */}
          <div className="flex items-center justify-between gap-2">
            <div className="inline-flex rounded-full bg-[var(--bg-surface-elevated)] p-0.5 text-[11px] font-semibold">
              <button
                type="button"
                onClick={() => setMetric('roi')}
                className={cn(
                  'px-2.5 py-1 rounded-full transition-colors cursor-pointer',
                  metric === 'roi'
                    ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]',
                )}
              >
                {t('nav.clubRoi')}
              </button>
              <button
                type="button"
                onClick={() => setMetric('valuation')}
                className={cn(
                  'px-2.5 py-1 rounded-full transition-colors cursor-pointer',
                  metric === 'valuation'
                    ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]',
                )}
              >
                {t('players.columns.currentValue')}
              </button>
            </div>

            <div className="text-right">
              <div className="text-lg sm:text-xl font-bold tracking-tight text-[var(--text-primary)] tabular-nums leading-none">
                {active.headline}
              </div>
              <div className="text-[10px] font-semibold text-[var(--accent-positive)] font-mono-num mt-0.5">
                {active.delta}
              </div>
            </div>
          </div>

          {/* Working Interactive Recharts AreaChart Inside Phone */}
          <div style={{ width: '100%', height: 128 }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={active.data} margin={{ top: 8, right: 6, bottom: 0, left: 6 }}>
                <defs>
                  <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={active.stroke} stopOpacity={0.24} />
                    <stop offset="100%" stopColor={active.stroke} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis
                  dataKey="period"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: 'var(--text-muted)', fontSize: 10 }}
                  dy={4}
                />
                <Tooltip
                  cursor={{ stroke: 'var(--border-strong)', strokeDasharray: '3 3' }}
                  content={({ active: isActive, payload }) => {
                    if (!isActive || !payload?.length) return null;
                    const pt = payload[0].payload as PhoneChartPoint;
                    return (
                      <div className="rounded-lg bg-[#14161a] text-white px-2.5 py-1 text-[11px] font-semibold shadow-lg font-mono-num">
                        {pt.period}: {pt.label}
                      </div>
                    );
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="value"
                  stroke={active.stroke}
                  strokeWidth={2.4}
                  fill={`url(#${gradientId})`}
                  activeDot={{ r: 4.5, fill: 'var(--bg-surface)', stroke: '#e11d48', strokeWidth: 2.5 }}
                  isAnimationActive={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Club Rows Inside Phone */}
          <div className="pt-3 border-t border-[var(--border-subtle)] space-y-2.5">
            <div className="flex items-center justify-between text-xs font-semibold text-[var(--text-primary)]">
              <span>{t('clubExplorer.title')}</span>
              <span className="text-[10px] font-medium text-[var(--text-muted)]">2024/25</span>
            </div>
            {active.clubs.map((row) => (
              <div key={row.id} className="flex items-center justify-between gap-3 py-1">
                <div className="flex items-center gap-2.5 min-w-0">
                  <ClubCrest clubId={row.id} clubName={row.name} size="sm" />
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-[var(--text-primary)] truncate">
                      {row.name}
                    </div>
                    <div className="text-[11px] text-[var(--text-muted)]">{row.meta}</div>
                  </div>
                </div>
                <span className="text-xs font-semibold font-mono-num text-[var(--accent-positive)]">
                  {row.stat}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Floating Glass Stat Card (Right) */}
      <div className="hidden sm:block absolute -right-7 top-24 rounded-2xl bg-[var(--bg-surface)]/95 backdrop-blur-md border border-[var(--border-subtle)] px-4 py-3 shadow-[var(--shadow-float)]">
        <div className="text-[10px] font-medium text-[var(--text-muted)]">
          {active.floatRightLabel}
        </div>
        <div className="text-lg font-bold tracking-tight text-[var(--text-primary)] tabular-nums mt-0.5">
          {active.floatRightValue}
        </div>
        <div className="text-[10px] text-[var(--accent-positive)] font-medium mt-0.5">
          {active.floatRightSub}
        </div>
      </div>

      {/* Floating Split Card (Left) */}
      <div className="hidden sm:block absolute -left-7 bottom-28 rounded-2xl bg-[var(--bg-surface)]/95 backdrop-blur-md border border-[var(--border-subtle)] px-4 py-3 shadow-[var(--shadow-float)] w-44">
        <div className="text-[10px] font-medium text-[var(--text-muted)] mb-1.5">
          {active.splitLabel}
        </div>
        <div className="h-2 rounded-full bg-[var(--bg-surface-muted)] overflow-hidden flex">
          <div className="h-full bg-[#6366f1]" style={{ width: `${active.splitPct}%` }} />
          <div className="h-full bg-[var(--accent-positive)]" style={{ width: `${100 - active.splitPct}%` }} />
        </div>
        <div className="flex items-center justify-between mt-2 text-xs font-bold font-mono-num text-[var(--text-primary)]">
          <span>{t('scouting.columns.ratio')}</span>
          <span>{active.splitValue}</span>
        </div>
      </div>
    </div>
  );
}
