import { useState, type ReactNode } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ReferenceLine,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
  ZAxis,
} from 'recharts';
import { BarChart3, Calendar, Radar, Trophy, X, Zap } from 'lucide-react';
import {
  getClubRoi,
  getScoutingU23,
  getSuperSubs,
  getUclVsDomestic,
} from '../../analytics/api/analyticsApi';
import { CapsuleComparisonChart } from '../../../shared/components/charts/CapsuleComparisonChart';
import { ChartTooltipCard } from '../../../shared/components/charts/ChartTooltip';
import { StripedBarChart } from '../../../shared/components/charts/StripedBarChart';
import { Badge } from '../../../shared/components/ui/Badge';
import { Button } from '../../../shared/components/ui/Button';
import { Card } from '../../../shared/components/ui/Card';
import { ClubCrest } from '../../../shared/components/ui/ClubCrest';
import { ErrorBoundary } from '../../../shared/components/ui/ErrorBoundary';
import { Select } from '../../../shared/components/ui/Input';
import { ChartCardSkeleton } from '../../../shared/components/ui/Loaders';
import { ApiErrorBanner, EmptyState } from '../../../shared/components/ui/StateFeedback';
import { useDemoMode } from '../../../shared/context/DemoModeContext';
import { getCompetitionLabel, SEASONS } from '../../../shared/types/constants';
import type {
  GoldClubTransferRoi,
  GoldSuperSubs,
  GoldUclVsDomestic,
  GoldUndervaluedScouting,
  ReferenceClub,
} from '../../../shared/types/domain.types';
import {
  cn,
  disambiguateChartLabels,
  formatCompactEur,
  formatCompactRoiTick,
  formatPer90,
  formatRatio,
  formatRoiPercent,
  formatSignedDelta,
  normalizeRoiPercent,
} from '../../../shared/utils/formatters';

export type ClubGraphType = 'club-roi' | 'scouting-u23' | 'ucl-vs-domestic' | 'super-subs';

interface GraphOptionMeta {
  id: ClubGraphType;
  labelKey: string;
  descKey: string;
  icon: ReactNode;
}

const GRAPH_OPTIONS: GraphOptionMeta[] = [
  {
    id: 'club-roi',
    labelKey: 'clubExplorer.graphs.clubRoi',
    descKey: 'clubExplorer.graphs.clubRoiDesc',
    icon: <BarChart3 className="h-4 w-4" />,
  },
  {
    id: 'scouting-u23',
    labelKey: 'clubExplorer.graphs.scouting',
    descKey: 'clubExplorer.graphs.scoutingDesc',
    icon: <Radar className="h-4 w-4" />,
  },
  {
    id: 'ucl-vs-domestic',
    labelKey: 'clubExplorer.graphs.ucl',
    descKey: 'clubExplorer.graphs.uclDesc',
    icon: <Trophy className="h-4 w-4" />,
  },
  {
    id: 'super-subs',
    labelKey: 'clubExplorer.graphs.superSubs',
    descKey: 'clubExplorer.graphs.superSubsDesc',
    icon: <Zap className="h-4 w-4" />,
  },
];

const QUICK_SEASONS = [2024, 2023, 2022] as const;

type ClubAnalyticsPayload =
  | { kind: 'club-roi'; items: GoldClubTransferRoi[] }
  | { kind: 'scouting-u23'; items: GoldUndervaluedScouting[] }
  | { kind: 'ucl-vs-domestic'; items: GoldUclVsDomestic[] }
  | { kind: 'super-subs'; items: GoldSuperSubs[] };

async function fetchClubAnalytics(
  graphType: ClubGraphType,
  clubId: number,
  season?: number,
): Promise<ClubAnalyticsPayload> {
  const baseQuery = { club_id: clubId, season, page: 1, limit: 12 };
  switch (graphType) {
    case 'club-roi': {
      const res = await getClubRoi(baseQuery);
      return { kind: 'club-roi', items: res.data };
    }
    case 'scouting-u23': {
      const res = await getScoutingU23(baseQuery);
      return { kind: 'scouting-u23', items: res.data };
    }
    case 'ucl-vs-domestic': {
      const res = await getUclVsDomestic(baseQuery);
      return { kind: 'ucl-vs-domestic', items: res.data };
    }
    case 'super-subs': {
      const res = await getSuperSubs(baseQuery);
      return { kind: 'super-subs', items: res.data };
    }
  }
}

interface ClubAnalyticsPanelProps {
  club: ReferenceClub;
  onClose: () => void;
}

export function ClubAnalyticsPanel({ club, onClose }: ClubAnalyticsPanelProps) {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  const { isDemoMode } = useDemoMode();

  const [graphType, setGraphType] = useState<ClubGraphType>('club-roi');
  const [season, setSeason] = useState<number | undefined>(undefined);

  const query = useQuery({
    queryKey: ['club-explorer', 'analytics', isDemoMode, club.club_id, graphType, season ?? 'all'],
    queryFn: () => fetchClubAnalytics(graphType, club.club_id, season),
  });

  const payload = query.data;
  const hasItems = Boolean(payload && payload.items.length > 0);

  return (
    <Card className="animate-fade-slide-up border-[var(--accent-primary)]/25 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[var(--border-subtle)]">
        <div className="flex items-center gap-4 min-w-0">
          <ClubCrest clubId={club.club_id} clubName={club.name} size="lg" />
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-display text-[11px] uppercase tracking-[0.14em] text-[var(--accent-primary)] font-bold">
                {t('clubExplorer.selectedClubBadge')}
              </span>
              {club.domestic_competition_id && (
                <Badge tone="neutral">{getCompetitionLabel(club.domestic_competition_id)}</Badge>
              )}
              <Badge tone="neutral" className="font-mono-num">
                #{club.club_id}
              </Badge>
            </div>
            <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-primary)] truncate mt-0.5">
              {club.name}
            </h3>
          </div>
        </div>

        <Button
          variant="secondary"
          size="sm"
          leftIcon={<X className="h-3.5 w-3.5" />}
          onClick={onClose}
        >
          {t('clubExplorer.changeClub')}
        </Button>
      </div>

      <div className="grid lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-8 space-y-2">
          <span className="block text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
            {t('clubExplorer.stepGraphType')}
          </span>
          <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-2.5" role="radiogroup" aria-label={t('clubExplorer.stepGraphType')}>
            {GRAPH_OPTIONS.map((opt) => {
              const isSelected = graphType === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => setGraphType(opt.id)}
                  className={cn(
                    'flex flex-col items-start gap-1.5 rounded-2xl p-3.5 text-left border transition-all cursor-pointer',
                    isSelected
                      ? 'bg-[var(--bg-pill-active)] text-[var(--text-pill-active)] border-transparent shadow-[var(--shadow-pill)]'
                      : 'bg-[var(--bg-surface-elevated)]/70 text-[var(--text-primary)] border-[var(--border-subtle)] hover:border-[var(--border-strong)]',
                  )}
                >
                  <div className="flex items-center gap-2 text-xs font-bold">
                    {opt.icon}
                    <span>{t(opt.labelKey)}</span>
                  </div>
                  <span
                    className={cn(
                      'text-[11px] leading-snug',
                      isSelected ? 'opacity-80' : 'text-[var(--text-secondary)]',
                    )}
                  >
                    {t(opt.descKey)}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-4 space-y-2">
          <span className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
            <Calendar className="h-3.5 w-3.5" />
            <span>{t('clubExplorer.stepDateRange')}</span>
          </span>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setSeason(undefined)}
              className={cn(
                'px-3 py-1.5 rounded-full text-xs font-semibold border transition-all cursor-pointer',
                season === undefined
                  ? 'bg-[var(--bg-pill-active)] text-[var(--text-pill-active)] border-transparent'
                  : 'bg-[var(--bg-surface-elevated)] text-[var(--text-secondary)] border-[var(--border-subtle)] hover:text-[var(--text-primary)]',
              )}
            >
              {t('filters.allSeasons')}
            </button>
            {QUICK_SEASONS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSeason(s)}
                className={cn(
                  'px-3 py-1.5 rounded-full text-xs font-mono-num font-semibold border transition-all cursor-pointer',
                  season === s
                    ? 'bg-[var(--bg-pill-active)] text-[var(--text-pill-active)] border-transparent'
                    : 'bg-[var(--bg-surface-elevated)] text-[var(--text-secondary)] border-[var(--border-subtle)] hover:text-[var(--text-primary)]',
                )}
              >
                {s}/{String(s + 1).slice(-2)}
              </button>
            ))}
          </div>
          <Select
            aria-label={t('clubExplorer.selectSeasonLabel')}
            value={season ?? ''}
            onChange={(e) => setSeason(e.target.value ? Number(e.target.value) : undefined)}
          >
            <option value="">{t('filters.allSeasons')}</option>
            {SEASONS.map((s) => (
              <option key={s} value={s}>
                {s}/{String(s + 1).slice(-2)}
              </option>
            ))}
          </Select>
        </div>
      </div>

      {query.isLoading ? (
        <ChartCardSkeleton height={280} />
      ) : query.isError ? (
        <ApiErrorBanner error={query.error} onRetry={() => void query.refetch()} />
      ) : !hasItems || !payload ? (
        <div className="space-y-3 py-4">
          <EmptyState
            title={t('clubExplorer.noDataForSelection')}
            hint={t('clubExplorer.noDataForSelectionHint', { club: club.name })}
          />
          {season !== undefined && (
            <div className="flex justify-center">
              <Button variant="secondary" size="sm" onClick={() => setSeason(undefined)}>
                {t('clubExplorer.viewAllSeasons')}
              </Button>
            </div>
          )}
        </div>
      ) : (
        <ErrorBoundary variant="section" resetKeys={[club.club_id, graphType, season ?? 'all']}>
          {payload.kind === 'club-roi' && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <MetricPill
                  label={t('clubRoi.columns.roi')}
                  value={formatRoiPercent(payload.items[0]?.roi, lang)}
                  highlight
                />
                <MetricPill
                  label={t('clubRoi.columns.feesPaid')}
                  value={formatCompactEur(payload.items[0]?.total_fees_paid_eur, lang)}
                />
                <MetricPill
                  label={t('clubRoi.columns.valueGain')}
                  value={formatCompactEur(payload.items[0]?.total_value_gain_eur, lang)}
                />
                <MetricPill
                  label={t('clubRoi.columns.gaPerMillion')}
                  value={formatPer90(payload.items[0]?.ga_per_m_eur, lang)}
                />
              </div>
              <StripedBarChart
                data={disambiguateChartLabels(
                  payload.items.map((item) => ({
                    label: `${item.club_name} (${item.season})`,
                    shortLabel: `${item.season}/${String(item.season + 1).slice(-2)}`,
                    season: item.season,
                    value: normalizeRoiPercent(item.roi) ?? 0,
                    displayValue: formatRoiPercent(item.roi, lang),
                    subLabel: getCompetitionLabel(item.competition_id),
                    extraRows: [
                      {
                        label: t('clubRoi.columns.feesPaid'),
                        value: formatCompactEur(item.total_fees_paid_eur, lang),
                      },
                      {
                        label: t('clubRoi.columns.valueGain'),
                        value: formatCompactEur(item.total_value_gain_eur, lang),
                        tone: item.total_value_gain_eur >= 0 ? 'positive' : 'negative',
                      },
                    ],
                  })),
                )}
                height={260}
                valueLabel="ROI"
                tickFormatter={formatCompactRoiTick}
              />
            </div>
          )}

          {payload.kind === 'scouting-u23' && (
            <div style={{ width: '100%', height: 280 }}>
              <ResponsiveContainer width="100%" height="100%">
                <ScatterChart margin={{ top: 12, right: 16, bottom: 8, left: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--grid-line)" />
                  <XAxis
                    type="number"
                    dataKey="marketM"
                    tickFormatter={(v) => `€${v}M`}
                    tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                  />
                  <YAxis
                    type="number"
                    dataKey="estimatedM"
                    tickFormatter={(v) => `€${v}M`}
                    tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                  />
                  <ZAxis type="number" dataKey="ratio" range={[80, 260]} />
                  <Tooltip
                    cursor={{ strokeDasharray: '3 3' }}
                    content={({ active, payload: tipPayload }) => {
                      if (!active || !tipPayload?.length) return null;
                      const d = tipPayload[0].payload as {
                        name: string;
                        sub: string;
                        marketM: number;
                        estimatedM: number;
                        ratio: number;
                      };
                      return (
                        <ChartTooltipCard
                          title={d.name}
                          subtitle={d.sub}
                          rows={[
                            { label: t('scouting.columns.marketValue'), value: `€${d.marketM}M` },
                            {
                              label: t('scouting.columns.estimatedValue'),
                              value: `€${d.estimatedM}M`,
                              tone: 'positive',
                            },
                            {
                              label: t('scouting.columns.ratio'),
                              value: formatRatio(d.ratio, 'x', lang),
                            },
                          ]}
                        />
                      );
                    }}
                  />
                  <Scatter
                    isAnimationActive={false}
                    data={payload.items.map((p) => ({
                      name: p.player_name,
                      sub: `${p.position ?? 'U23'} · ${p.season}`,
                      marketM: Math.round((p.market_value_eur / 1_000_000) * 10) / 10,
                      estimatedM: Math.round((p.estimated_value_eur / 1_000_000) * 10) / 10,
                      ratio: p.undervalue_ratio,
                    }))}
                    fill="var(--accent-primary)"
                  />
                </ScatterChart>
              </ResponsiveContainer>
            </div>
          )}

          {payload.kind === 'ucl-vs-domestic' && (
            <div style={{ width: '100%', height: 280 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={disambiguateChartLabels(
                    payload.items.map((r) => {
                      const rawLast = r.player_name.split(' ').slice(-1)[0] || r.player_name;
                      return {
                        shortLabel: rawLast.length > 11 ? `${rawLast.slice(0, 10)}…` : rawLast,
                        season: r.season,
                        fullName: r.player_name,
                        delta: r.goals_per_90_delta ?? 0,
                        uclG90: r.ucl_goals_per_90 ?? 0,
                        domG90: r.domestic_goals_per_90 ?? 0,
                      };
                    }),
                  )}
                  margin={{ top: 10, right: 12, left: 0, bottom: 18 }}
                >
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--grid-line)" />
                  <XAxis
                    dataKey="shortLabel"
                    tickLine={false}
                    axisLine={false}
                    angle={-20}
                    textAnchor="end"
                    height={46}
                    tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                    interval={0}
                  />
                  <YAxis tickLine={false} axisLine={false} tick={{ fill: 'var(--text-muted)', fontSize: 11 }} />
                  <ReferenceLine y={0} stroke="var(--border-strong)" />
                  <Tooltip
                    content={({ active, payload: tipPayload }) => {
                      if (!active || !tipPayload?.length) return null;
                      const d = tipPayload[0].payload as {
                        fullName: string;
                        season: number;
                        delta: number;
                        uclG90: number;
                        domG90: number;
                      };
                      return (
                        <ChartTooltipCard
                          title={d.fullName}
                          subtitle={`${club.name} · ${d.season}`}
                          rows={[
                            {
                              label: t('ucl.columns.goalsDelta'),
                              value: formatSignedDelta(d.delta, lang),
                              tone: d.delta >= 0 ? 'positive' : 'negative',
                            },
                            { label: t('ucl.columns.uclG90'), value: formatPer90(d.uclG90, lang) },
                            { label: t('ucl.columns.domesticG90'), value: formatPer90(d.domG90, lang) },
                          ]}
                        />
                      );
                    }}
                  />
                  <Bar
                    dataKey="delta"
                    isAnimationActive={false}
                    maxBarSize={44}
                    minPointSize={3}
                    radius={[6, 6, 6, 6]}
                  >
                    {payload.items.map((entry, idx) => (
                      <Cell
                        key={`${entry.player_id}-${idx}`}
                        fill={
                          (entry.goals_per_90_delta ?? 0) >= 0
                            ? 'var(--accent-positive)'
                            : 'var(--accent-negative)'
                        }
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}

          {payload.kind === 'super-subs' && (
            <CapsuleComparisonChart
              items={payload.items.map((r) => ({
                id: `${r.player_id}-${r.season}-${r.competition_id}`,
                label: r.player_name,
                subLabel: `${r.season} · ${getCompetitionLabel(r.competition_id)}`,
                primaryValue: r.sub_goal_contributions_per_90,
                secondaryValue: r.starter_goal_contributions_per_90,
                primaryDisplay: formatPer90(r.sub_goal_contributions_per_90, lang),
                secondaryDisplay: formatPer90(r.starter_goal_contributions_per_90, lang),
              }))}
              primaryLegend={t('superSubs.columns.subPer90')}
              secondaryLegend={t('superSubs.columns.starterPer90')}
            />
          )}
        </ErrorBoundary>
      )}
    </Card>
  );
}

function MetricPill({
  label,
  value,
  highlight = false,
}: {
  label: string;
  value: string;
  highlight?: boolean;
}) {
  return (
    <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/65 px-3.5 py-2.5">
      <div className="text-[11px] font-medium text-[var(--text-muted)] truncate">{label}</div>
      <div
        className={cn(
          'text-base sm:text-lg font-bold font-mono-num mt-0.5',
          highlight ? 'text-[var(--accent-primary)]' : 'text-[var(--text-primary)]',
        )}
      >
        {value}
      </div>
    </div>
  );
}
