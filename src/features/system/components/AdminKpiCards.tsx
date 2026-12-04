import { useTranslation } from 'react-i18next';
import { StatCard } from '../../../shared/components/ui/StatCard';
import type { AdminMetrics } from '../../../shared/types/domain.types';
import { formatDuration, formatInteger } from '../../../shared/utils/formatters';

const BRONZE_THRESHOLD = 100_000;

export function AdminKpiCards({ metrics }: { metrics: AdminMetrics }) {
  const { t, i18n } = useTranslation();
  const bronzeOk = metrics.totalUniqueBronzeObservations > BRONZE_THRESHOLD;

  return (
    <div className="grid gap-4 sm:grid-cols-3">
      <StatCard
        label={t('system.kpiBronze')}
        value={formatInteger(metrics.totalUniqueBronzeObservations, i18n.language)}
        badge={bronzeOk ? t('system.kpiBronzeOk') : t('system.kpiBronzeLow')}
        badgeTone={bronzeOk ? 'positive' : 'negative'}
      />
      <StatCard
        label={t('system.kpiLastDuration')}
        value={formatDuration(metrics.lastRunDurationMs)}
      />
      <StatCard
        label={t('system.kpiSuccessRate')}
        value={`${Math.round(metrics.successRatePct)} %`}
        badge={metrics.redis.connected ? t('system.redisUp') : t('system.redisDown')}
        badgeTone={metrics.redis.connected ? 'positive' : 'negative'}
      />
    </div>
  );
}
