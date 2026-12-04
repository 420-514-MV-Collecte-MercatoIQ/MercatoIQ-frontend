import type { AdminMetrics, PipelineLog } from '../types/domain.types';

const DEMO_PIPELINE_LOGS: PipelineLog[] = [
  { run_id: 'a3f1c2d4-1b2e-4c5d-9e8f-000000000012', trigger_type: 'cron', layer: 'all', status: 'success', started_at: '2026-11-30T03:00:00.000Z', completed_at: '2026-11-30T03:01:24.000Z', duration_ms: 84210, records_processed: 105420, error_message: null },
  { run_id: 'b7e2d3c4-2c3f-4d5e-8f90-000000000011', trigger_type: 'manual', layer: 'gold', status: 'success', started_at: '2026-11-29T18:15:00.000Z', completed_at: '2026-11-29T18:15:12.450Z', duration_ms: 12450, records_processed: 1260, error_message: null },
  { run_id: 'c1d2e3f4-3d4a-4e5f-9a01-000000000010', trigger_type: 'crud', layer: 'gold', status: 'success', started_at: '2026-11-29T16:42:10.000Z', completed_at: '2026-11-29T16:42:19.800Z', duration_ms: 9800, records_processed: 1258, error_message: null },
  { run_id: 'd4e5f6a7-4e5b-4f60-8b12-000000000009', trigger_type: 'cron', layer: 'all', status: 'failed', started_at: '2026-11-29T03:00:00.000Z', completed_at: '2026-11-29T03:00:41.300Z', duration_ms: 41300, records_processed: 0, error_message: 'Source CSV unavailable (HTTP 503)' },
  { run_id: 'e5f6a7b8-5f6c-4071-9c23-000000000008', trigger_type: 'cron', layer: 'all', status: 'success', started_at: '2026-11-28T03:00:00.000Z', completed_at: '2026-11-28T03:01:31.000Z', duration_ms: 91050, records_processed: 104980, error_message: null },
  { run_id: 'f6a7b8c9-6a7d-4182-8d34-000000000007', trigger_type: 'manual', layer: 'silver', status: 'success', started_at: '2026-11-27T20:05:00.000Z', completed_at: '2026-11-27T20:05:38.200Z', duration_ms: 38200, records_processed: 98500, error_message: null },
  { run_id: 'a7b8c9d0-7b8e-4293-9e45-000000000006', trigger_type: 'cron', layer: 'all', status: 'success', started_at: '2026-11-27T03:00:00.000Z', completed_at: '2026-11-27T03:01:20.500Z', duration_ms: 80500, records_processed: 104210, error_message: null },
  { run_id: 'b8c9d0e1-8c9f-43a4-8f56-000000000005', trigger_type: 'crud', layer: 'gold', status: 'failed', started_at: '2026-11-26T14:20:00.000Z', completed_at: '2026-11-26T14:20:03.100Z', duration_ms: 3100, records_processed: 0, error_message: 'Gold recomputation timeout' },
];

export const DEMO_ADMIN_METRICS: AdminMetrics = {
  counts: { bronze: 105420, silver: 98500, gold: 1260 },
  totalUniqueBronzeObservations: 105420,
  lastRunDurationMs: 84210,
  successRatePct: 75,
  isRunning: false,
  recentRuns: DEMO_PIPELINE_LOGS,
  triggerBreakdown: {
    cron: { success: 3, failed: 1 },
    manual: { success: 2, failed: 0 },
    crud: { success: 1, failed: 1 },
  },
  redis: { connected: true },
};
