import { useTranslation } from 'react-i18next';
import { Badge, type BadgeTone } from '../../../shared/components/ui/Badge';
import { DataTable, type DataColumn } from '../../../shared/components/ui/DataTable';
import type { PipelineLog, PipelineRunStatus } from '../../../shared/types/domain.types';
import { formatDateTime, formatDuration, formatInteger } from '../../../shared/utils/formatters';

const STATUS_TONES: Record<PipelineRunStatus, BadgeTone> = {
  running: 'secondary',
  success: 'positive',
  failed: 'negative',
};

export function PipelineRunsTable({ runs }: { runs: PipelineLog[] }) {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;

  const columns: DataColumn<PipelineLog>[] = [
    {
      key: 'run_id',
      header: t('system.columns.runId'),
      render: (r) => (
        <span className="font-mono-num text-xs" title={r.run_id}>
          {r.run_id.slice(0, 8)}
        </span>
      ),
    },
    { key: 'trigger', header: t('system.columns.trigger'), render: (r) => t(`system.triggers.${r.trigger_type}`) },
    { key: 'layer', header: t('system.columns.layer'), render: (r) => t(`system.layers.${r.layer}`) },
    {
      key: 'status',
      header: t('system.columns.status'),
      render: (r) => (
        <span title={r.error_message ?? undefined}>
          <Badge tone={STATUS_TONES[r.status]}>{t(`system.statuses.${r.status}`)}</Badge>
        </span>
      ),
    },
    { key: 'started', header: t('system.columns.startedAt'), render: (r) => formatDateTime(r.started_at, lang) },
    { key: 'duration', header: t('system.columns.duration'), align: 'right', render: (r) => formatDuration(r.duration_ms) },
    {
      key: 'records',
      header: t('system.columns.records'),
      align: 'right',
      render: (r) => formatInteger(r.records_processed, lang),
    },
  ];

  return (
    <DataTable
      columns={columns}
      data={runs}
      rowKey={(r) => r.run_id}
      emptyTitle={t('system.runsEmpty')}
    />
  );
}
