import type {
  AdminMetrics,
  PipelineRunStatus,
  PipelineTrigger,
} from '../../../shared/types/domain.types';

const MEDALLION_LAYERS = ['bronze', 'silver', 'gold'] as const;
const PIPELINE_TRIGGERS: PipelineTrigger[] = ['cron', 'manual', 'crud'];
const MAX_DURATION_RUNS = 20;

export interface LayerVolumeDatum {
  layer: (typeof MEDALLION_LAYERS)[number];
  count: number;
}

export interface DurationRunDatum {
  runId: string;
  startedAt: string;
  seconds: number;
  status: PipelineRunStatus;
}

export interface TriggerBreakdownDatum {
  trigger: PipelineTrigger;
  success: number;
  failed: number;
}

function toSafeSeconds(durationMs: unknown): number {
  const safeMs = Math.max(0, Number(durationMs) || 0);
  return Math.round(safeMs / 100) / 10;
}

/**
 * Extracts document counts for each Medallion layer in display order.
 */
export function buildLayerVolumeData(metrics: AdminMetrics): LayerVolumeDatum[] {
  return MEDALLION_LAYERS.map((layer) => ({
    layer,
    count: metrics.counts?.[layer] ?? 0,
  }));
}

/**
 * Prepares up to 20 recent pipeline runs ordered oldest-first so the chart
 * reads chronologically from left to right.
 */
export function buildDurationSeries(metrics: AdminMetrics): DurationRunDatum[] {
  const runs = Array.isArray(metrics.recentRuns) ? metrics.recentRuns : [];
  return runs
    .slice(0, MAX_DURATION_RUNS)
    .reverse()
    .map((run) => ({
      runId: run.run_id,
      startedAt: run.started_at,
      seconds: toSafeSeconds(run.duration_ms),
      status: run.status,
    }));
}

/**
 * Aggregates pipeline success/failure counts across cron, manual, and CRUD triggers.
 */
export function buildTriggerBreakdownData(metrics: AdminMetrics): TriggerBreakdownDatum[] {
  return PIPELINE_TRIGGERS.map((trigger) => ({
    trigger,
    success: metrics.triggerBreakdown?.[trigger]?.success ?? 0,
    failed: metrics.triggerBreakdown?.[trigger]?.failed ?? 0,
  }));
}
