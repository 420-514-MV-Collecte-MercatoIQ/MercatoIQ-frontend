import type { AdminMetrics, PipelineTrigger } from '../../../shared/types/domain.types';

const LAYERS = ['bronze', 'silver', 'gold'] as const;
const TRIGGERS: PipelineTrigger[] = ['cron', 'manual', 'crud'];
const MAX_RUNS = 20;

export function buildLayerVolumeData(metrics: AdminMetrics) {
  return LAYERS.map((layer) => ({ layer, count: metrics.counts[layer] }));
}

// Oldest run first so the chart reads left to right in time
export function buildDurationSeries(metrics: AdminMetrics) {
  return metrics.recentRuns
    .slice(0, MAX_RUNS)
    .reverse()
    .map((run) => ({
      runId: run.run_id,
      startedAt: run.started_at,
      seconds: Math.round(run.duration_ms / 100) / 10,
      status: run.status,
    }));
}

export function buildTriggerBreakdownData(metrics: AdminMetrics) {
  return TRIGGERS.map((trigger) => ({
    trigger,
    success: metrics.triggerBreakdown[trigger]?.success ?? 0,
    failed: metrics.triggerBreakdown[trigger]?.failed ?? 0,
  }));
}
