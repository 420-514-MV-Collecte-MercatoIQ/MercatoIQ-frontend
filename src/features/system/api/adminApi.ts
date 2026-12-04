import { assertObjectPayload, httpClient } from '../../../shared/api/httpClient';
import { isDemoModeActive } from '../../../shared/context/DemoModeContext';
import { demoDataService } from '../../../shared/mocks/demoData';
import type { AdminMetrics, PipelineLayer } from '../../../shared/types/domain.types';

export async function getAdminMetrics(): Promise<AdminMetrics> {
  if (isDemoModeActive()) {
    return demoDataService.getAdminMetrics();
  }
  const { data } = await httpClient.get<AdminMetrics>('/admin/metrics');
  return assertObjectPayload<AdminMetrics>(data, '/admin/metrics');
}

export async function triggerPipeline(layer: PipelineLayer): Promise<void> {
  await httpClient.post('/admin/pipeline/trigger', { layer });
}
