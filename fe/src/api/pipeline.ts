import client from './client';

export const pipelineApi = {
  getDeals: () => client.get('/pipeline/deals').then(r => r.data),
  getKanban: () => client.get('/pipeline/kanban').then(r => r.data),
  createDeal: (data: any) => client.post('/pipeline/deals', data).then(r => r.data),
  updateDeal: (id: string, data: any) => client.put(`/pipeline/deals/${id}`, data).then(r => r.data),
  updateStatus: (id: string, status: string) => client.patch(`/pipeline/deals/${id}/status`, { status }).then(r => r.data),
};