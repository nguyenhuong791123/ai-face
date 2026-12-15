import client from './client';

export const dashboardApi = {
  getKpi: () => client.get('/dashboard/kpi').then(r => r.data),
  getBenchmark: () => client.get('/dashboard/benchmark').then(r => r.data),
};