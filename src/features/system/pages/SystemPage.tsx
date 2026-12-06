import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Activity, Play, RefreshCw, ShieldCheck, Sparkles } from 'lucide-react';
import { Card, CardHeader } from '../../../shared/components/ui/Card';
import { Button } from '../../../shared/components/ui/Button';
import { Badge } from '../../../shared/components/ui/Badge';
import { Select } from '../../../shared/components/ui/Input';
import { API_BASE_URL, AppApiError, getApiErrorMessage } from '../../../shared/api/httpClient';
import { getHealthStatus } from '../../../shared/api/healthApi';
import { useDemoMode } from '../../../shared/context/DemoModeContext';
import { useAuth } from '../../auth/context/AuthContext';
import { useToast } from '../../../shared/context/ToastContext';
import { useDocumentTitle } from '../../../shared/hooks/useDocumentTitle';
import { formatDate } from '../../../shared/utils/formatters';
import type { PipelineLayer } from '../../../shared/types/domain.types';
import { getAdminMetrics, triggerPipeline } from '../api/adminApi';
import { AdminKpiCards } from '../components/AdminKpiCards';
import { AdminMonitoringCharts } from '../components/AdminMonitoringCharts';
import { PipelineRunsTable } from '../components/PipelineRunsTable';

const LAYERS: PipelineLayer[] = ['all', 'bronze', 'silver', 'gold'];

export function SystemPage() {
  const { t, i18n } = useTranslation();
  useDocumentTitle(t('system.title'));
  const lang = i18n.language;
  const { isDemoMode, toggleDemoMode } = useDemoMode();
  const { user, isAuthenticated, isAdmin } = useAuth();
  const { showToast } = useToast();

  const queryClient = useQueryClient();
  const [pipelineLoading, setPipelineLoading] = useState(false);
  const [layer, setLayer] = useState<PipelineLayer>('all');
  const canManagePipeline = isAuthenticated && isAdmin;

  const metricsQuery = useQuery({
    queryKey: ['admin', 'metrics', isDemoMode],
    queryFn: getAdminMetrics,
    enabled: canManagePipeline,
    retry: false,
    // Poll while a run is in progress, then stop
    refetchInterval: (query) => (query.state.data?.isRunning ? 5000 : false),
  });
  const isRunning = metricsQuery.data?.isRunning ?? false;

  const healthQuery = useQuery({
    queryKey: ['health', 'manual'],
    queryFn: getHealthStatus,
    retry: false,
  });

  const handleTriggerPipeline = async () => {
    if (pipelineLoading) return;
    if (isDemoMode) {
      showToast(t('errors.demoPipelineNotice'), 'info');
      return;
    }
    setPipelineLoading(true);
    try {
      await triggerPipeline(layer);
      showToast(t('system.pipelineTriggered'), 'success');
    } catch (err) {
      if (err instanceof AppApiError && err.status === 409) {
        showToast(t('system.pipelineAlreadyRunning'), 'info');
      } else if (err instanceof AppApiError && !err.isNetworkError) {
        showToast(t('system.pipelineUnavailable', { status: err.status || 'ERR' }), 'error');
      } else {
        showToast(getApiErrorMessage(err, t('common.apiOfflineTitle')), 'error');
      }
    } finally {
      setPipelineLoading(false);
      void queryClient.invalidateQueries({ queryKey: ['admin', 'metrics'] });
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">{t('system.title')}</h1>
        <p className="text-sm text-[var(--text-secondary)] mt-0.5">{t('system.subtitle')}</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-5">
        {/* Live API Health Check (full technical diagnostics for admins only) */}
        <Card className="space-y-5">
          <CardHeader
            kicker={canManagePipeline ? 'GET /HEALTH' : 'STATUS'}
            title={canManagePipeline ? t('system.healthCardTitle') : t('system.publicStatusTitle')}
            action={
              <Badge tone={healthQuery.isSuccess ? 'positive' : 'negative'}>
                {healthQuery.isSuccess ? t('system.healthy') : t('system.unreachable')}
              </Badge>
            }
          />

          {canManagePipeline ? (
            <div className="space-y-3 text-sm">
              {[
                [t('system.endpoint'), API_BASE_URL],
                [t('system.service'), healthQuery.data?.service ?? 'MercatoIQ API'],
                [t('system.version'), healthQuery.data?.version ?? 'v1'],
                [
                  t('system.latency'),
                  healthQuery.data ? `${healthQuery.data.latencyMs} ms` : '—',
                ],
                [
                  t('system.timestamp'),
                  healthQuery.data?.timestamp ? formatDate(healthQuery.data.timestamp, lang) : '—',
                ],
              ].map(([label, val]) => (
                <div
                  key={label}
                  className="flex items-center justify-between gap-4 py-2 border-b border-[var(--border-subtle)]"
                >
                  <span className="text-[var(--text-secondary)]">{label}</span>
                  <span className="font-mono-num text-xs font-semibold text-[var(--text-primary)] truncate max-w-[60%]">
                    {val}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              {healthQuery.isSuccess
                ? t('system.publicHealthyDesc')
                : t('system.publicUnreachableDesc')}
            </p>
          )}

          <Button
            variant="secondary"
            leftIcon={<RefreshCw className="h-4 w-4" />}
            onClick={() => void healthQuery.refetch()}
            disabled={healthQuery.isFetching}
          >
            {t('system.checkNow')}
          </Button>

          {canManagePipeline && healthQuery.isError && (
            <div
              role="alert"
              className="rounded-2xl px-3.5 py-2.5 text-xs font-medium bg-[var(--accent-negative-soft)] text-[var(--accent-negative)] border border-[var(--accent-negative)]/30"
            >
              {getApiErrorMessage(healthQuery.error, t('common.apiOfflineTitle'))}
            </div>
          )}
        </Card>

        {/* Data Source Mode + RBAC Admin Panel */}
        <div className="space-y-5">
          <Card className="space-y-4">
            <CardHeader
              kicker="DATA SOURCE"
              title={t('system.dataSourceTitle')}
              action={
                <Badge tone={isDemoMode ? 'secondary' : 'positive'}>
                  {isDemoMode ? t('common.demoMode') : t('common.liveApi')}
                </Badge>
              }
            />
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              {t('system.dataSourceDesc')}
            </p>
            <Button
              variant={isDemoMode ? 'secondary' : 'primary'}
              leftIcon={isDemoMode ? <Activity className="h-4 w-4" /> : <Sparkles className="h-4 w-4" />}
              onClick={toggleDemoMode}
            >
              {isDemoMode ? t('common.disableDemo') : t('common.enableDemo')}
            </Button>
          </Card>

          <Card className="space-y-4">
            <CardHeader
              kicker="RBAC · PYTHON MEDALLION"
              title={t('system.adminTitle')}
              action={
                <Badge tone={isAdmin ? 'positive' : 'neutral'}>
                  <ShieldCheck className="h-3.5 w-3.5" />
                  <span>{user?.role || t('common.guest')}</span>
                </Badge>
              }
            />
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              {t('system.adminDesc')}
            </p>
            {canManagePipeline ? (
              <div className="space-y-3">
                <Select
                  label={t('system.layerLabel')}
                  value={layer}
                  onChange={(e) => setLayer(e.target.value as PipelineLayer)}
                >
                  {LAYERS.map((l) => (
                    <option key={l} value={l}>
                      {t(`system.layers.${l}`)}
                    </option>
                  ))}
                </Select>
                <div className="flex flex-wrap items-center gap-3">
                  <Button
                    leftIcon={<Play className="h-4 w-4" />}
                    onClick={() => void handleTriggerPipeline()}
                    disabled={pipelineLoading || isRunning}
                  >
                    {pipelineLoading ? t('common.loading') : t('system.triggerPipeline')}
                  </Button>
                  {isRunning && <Badge tone="secondary">{t('system.pipelineRunning')}</Badge>}
                </div>
              </div>
            ) : (
              <p className="text-xs font-medium text-[var(--accent-secondary)]">
                {t('system.signInRequired')}
              </p>
            )}
          </Card>
        </div>
      </div>

      {canManagePipeline && (
        <div className="space-y-5">
          {metricsQuery.isError && (
            <div
              role="alert"
              className="rounded-2xl px-3.5 py-2.5 text-xs font-medium bg-[var(--accent-negative-soft)] text-[var(--accent-negative)] border border-[var(--accent-negative)]/30"
            >
              {t('system.metricsUnavailable')}
            </div>
          )}
          {metricsQuery.data && (
            <>
              <AdminKpiCards metrics={metricsQuery.data} />
              <AdminMonitoringCharts metrics={metricsQuery.data} />
              <Card className="space-y-4">
                <CardHeader kicker="PIPELINE_LOGS" title={t('system.runsTitle')} />
                <PipelineRunsTable runs={metricsQuery.data.recentRuns} />
              </Card>
            </>
          )}
        </div>
      )}
    </div>
  );
}
