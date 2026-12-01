import { useTranslation } from 'react-i18next';
import {
  Activity,
  ArrowLeftRight,
  Clock,
  Trophy,
  Users,
} from 'lucide-react';
import { StatCard } from '../../../shared/components/ui/StatCard';
import { Badge } from '../../../shared/components/ui/Badge';
import { PageHeader } from '../../../shared/components/ui/PageHeader';
import { ApiErrorBanner } from '../../../shared/components/ui/StateFeedback';
import { KpiGridSkeleton } from '../../../shared/components/ui/Loaders';
import { StripedBarChart } from '../../../shared/components/charts/StripedBarChart';
import { useDocumentTitle } from '../../../shared/hooks/useDocumentTitle';
import {
  deduplicateByKey,
  disambiguateChartLabels,
  formatCompactEur,
  formatCompactNumber,
  formatCompactRoiTick,
  formatDate,
  formatRoiPercent,
  formatShortClubName,
  formatSignedDelta,
  normalizeRoiPercent,
} from '../../../shared/utils/formatters';
import {
  useClubRoiByLeagueQueries,
  useKpisQuery,
  useScoutingU23Query,
  useSuperSubsQuery,
} from '../../analytics/hooks/useAnalyticsQueries';
import { LeagueChartsGrid } from '../../analytics/components/LeagueChartsGrid';
import { ClubExplorerSection } from '../components/ClubExplorerSection';
import { DashboardPreviewCards } from '../components/DashboardPreviewCards';

export function DashboardPage() {
  const { t, i18n } = useTranslation();
  useDocumentTitle(t('dashboard.title'));
  const lang = i18n.language;

  const kpisQuery = useKpisQuery({});
  const clubRoiByLeague = useClubRoiByLeagueQueries({}, 5);
  const scoutingQuery = useScoutingU23Query({ page: 1, limit: 4 });
  const superSubsQuery = useSuperSubsQuery({ page: 1, limit: 4 });

  const kpis = kpisQuery.data;
  const scoutingRows = scoutingQuery.data?.data ?? [];
  const subRows = superSubsQuery.data?.data ?? [];

  return (
    <div className="space-y-8">
      <PageHeader
        title={t('dashboard.title')}
        subtitle={t('dashboard.subtitle')}
        actions={
          <Badge tone="neutral" className="py-1.5 px-3">
            <Clock className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
            <span>{t('dashboard.lastUpdated')}:</span>
            <span className="font-mono-num text-[var(--text-primary)]">
              {kpis?.last_updated ? formatDate(kpis.last_updated, lang) : t('dashboard.notComputedYet')}
            </span>
          </Badge>
        }
      />

      <ClubExplorerSection />

      {kpisQuery.isError && (
        <ApiErrorBanner error={kpisQuery.error} onRetry={() => void kpisQuery.refetch()} />
      )}

      {kpisQuery.isLoading ? (
        <KpiGridSkeleton count={5} />
      ) : (
        <div className="grid sm:grid-cols-2 xl:grid-cols-5 gap-4">
          <StatCard
            label={t('dashboard.appearancesAnalyzed')}
            value={kpis ? formatCompactNumber(kpis.total_appearances_analysed, lang) : '—'}
            icon={<Activity className="h-4 w-4" />}
          />
          <StatCard
            label={t('dashboard.trackedPlayers')}
            value={kpis ? formatCompactNumber(kpis.total_players, lang) : '—'}
            icon={<Users className="h-4 w-4" />}
          />
          <StatCard
            label={t('dashboard.recordedTransfers')}
            value={kpis ? formatCompactNumber(kpis.total_transfers, lang) : '—'}
            icon={<ArrowLeftRight className="h-4 w-4" />}
          />
          <StatCard
            label={t('dashboard.topRoiClub')}
            value={kpis?.top_roi_club ? formatRoiPercent(kpis.top_roi_club.roi, lang) : '—'}
            sublabel={kpis?.top_roi_club?.club_name || t('dashboard.notComputedYet')}
            badge={kpis?.top_roi_club?.competition_id}
            badgeTone="positive"
          />
          <StatCard
            label={t('dashboard.topUclPlayer')}
            value={
              kpis?.top_ucl_step_up_player
                ? formatSignedDelta(kpis.top_ucl_step_up_player.goals_per_90_delta, lang)
                : '—'
            }
            sublabel={kpis?.top_ucl_step_up_player?.player_name || t('dashboard.notComputedYet')}
            badge="G/90 Δ"
            badgeTone="secondary"
            icon={<Trophy className="h-4 w-4" />}
          />
        </div>
      )}

      <LeagueChartsGrid
        kicker={t('analytics.kickers.top5')}
        title={t('analytics.fixedLeagueRoiTitle')}
        subtitle={t('analytics.fixedLeagueRoiSubtitle')}
        series={clubRoiByLeague}
        chartHeight={235}
        renderChart={(items) => {
          const chartItems = deduplicateByKey(items, (c) => c.club_id);
          return (
            <StripedBarChart
              data={disambiguateChartLabels(
                chartItems.map((c) => ({
                  label: c.club_name,
                  shortLabel: formatShortClubName(c.club_name),
                  season: c.season,
                  value: normalizeRoiPercent(c.roi) ?? 0,
                  displayValue: formatRoiPercent(c.roi, lang),
                  subLabel: `${c.season}`,
                  extraRows: [
                    { label: t('dashboard.feesPaid'), value: formatCompactEur(c.total_fees_paid_eur, lang) },
                    {
                      label: t('dashboard.valueGain'),
                      value: formatCompactEur(c.total_value_gain_eur, lang),
                      tone: (c.total_value_gain_eur >= 0 ? 'positive' : 'negative') as
                        | 'positive'
                        | 'negative',
                    },
                  ],
                })),
              )}
              height={235}
              valueLabel="ROI"
              tickFormatter={formatCompactRoiTick}
            />
          );
        }}
      />

      <DashboardPreviewCards
        scoutingRows={scoutingRows}
        scoutingLoading={scoutingQuery.isLoading}
        scoutingError={scoutingQuery.isError ? scoutingQuery.error : null}
        onRetryScouting={() => void scoutingQuery.refetch()}
        superSubRows={subRows}
        superSubLoading={superSubsQuery.isLoading}
        superSubError={superSubsQuery.isError ? superSubsQuery.error : null}
        onRetrySuperSubs={() => void superSubsQuery.refetch()}
      />
    </div>
  );
}
