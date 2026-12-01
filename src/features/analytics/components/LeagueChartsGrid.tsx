import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { AlertTriangle, Lock, RefreshCw } from 'lucide-react';
import { getApiErrorMessage } from '../../../shared/api/httpClient';
import { Card, CardHeader } from '../../../shared/components/ui/Card';
import { Badge } from '../../../shared/components/ui/Badge';
import { Button } from '../../../shared/components/ui/Button';
import { ErrorBoundary } from '../../../shared/components/ui/ErrorBoundary';
import { ChartCardSkeleton } from '../../../shared/components/ui/Loaders';
import type { LeagueSeriesResult } from '../hooks/useAnalyticsQueries';

interface LeagueChartSlotProps<T> {
  items: T[];
  leagueId: string;
  renderChart: (items: T[], leagueId: string) => ReactNode;
}

function LeagueChartSlot<T>({ items, leagueId, renderChart }: LeagueChartSlotProps<T>) {
  return <>{renderChart(items, leagueId)}</>;
}

interface LeagueChartsGridProps<T> {
  kicker: string;
  title: string;
  subtitle?: string;
  series: LeagueSeriesResult<T>[];
  chartHeight?: number;
  renderChart: (items: T[], leagueId: string) => ReactNode;
}

export function LeagueChartsGrid<T>({
  kicker,
  title,
  subtitle,
  series,
  chartHeight = 220,
  renderChart,
}: LeagueChartsGridProps<T>) {
  const { t } = useTranslation();

  return (
    <section className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-widest text-[var(--accent-primary)]">
            {kicker}
          </span>
          <h2 className="text-xl font-bold tracking-tight text-[var(--text-primary)] mt-0.5">
            {title}
          </h2>
          {subtitle && (
            <p className="text-xs text-[var(--text-secondary)] mt-0.5">{subtitle}</p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="neutral" className="gap-1.5">
            <Lock className="h-3 w-3 text-[var(--accent-primary)]" />
            <span>{t('analytics.staticBadge')}</span>
          </Badge>
          <Badge tone="neutral" className="font-mono-num">
            {series.length} {t('analytics.leaguesShown')}
          </Badge>
        </div>
      </div>

      <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-5">
        {series.map(({ league, data, isLoading, isError, error, refetch }) => (
          <Card key={league.id} className="flex flex-col">
            <CardHeader
              kicker={`${league.id} · ${t(`countries.${league.country}`, { defaultValue: league.country }).toUpperCase()}`}
              title={league.label}
              action={
                <Badge tone="primary" className="font-mono-num">
                  {league.id}
                </Badge>
              }
            />

            {isLoading ? (
              <ChartCardSkeleton height={chartHeight} />
            ) : isError ? (
              <div
                role="alert"
                style={{ minHeight: chartHeight }}
                className="flex flex-col items-center justify-center text-center px-4 py-6 rounded-2xl border border-[var(--accent-negative)]/30 bg-[var(--accent-negative-soft)]/20 space-y-2.5"
              >
                <AlertTriangle className="h-5 w-5 text-[var(--accent-negative)]" />
                <p className="text-xs font-semibold text-[var(--text-primary)]">
                  {t('errors.chartLoadFailed')}
                </p>
                {Boolean(error) && (
                  <p className="text-[11px] text-[var(--text-secondary)] max-w-xs line-clamp-2">
                    {getApiErrorMessage(error, '')}
                  </p>
                )}
                {refetch && (
                  <Button
                    variant="secondary"
                    size="sm"
                    leftIcon={<RefreshCw className="h-3.5 w-3.5" />}
                    onClick={refetch}
                  >
                    {t('common.retry')}
                  </Button>
                )}
              </div>
            ) : data.length > 0 ? (
              <ErrorBoundary variant="section" resetKeys={[league.id, data.length]}>
                <LeagueChartSlot items={data} leagueId={league.id} renderChart={renderChart} />
              </ErrorBoundary>
            ) : (
              <div
                style={{ height: chartHeight }}
                className="flex items-center justify-center text-xs text-[var(--text-muted)] text-center px-4"
              >
                {t('common.noData')}
              </div>
            )}
          </Card>
        ))}
      </div>
    </section>
  );
}
