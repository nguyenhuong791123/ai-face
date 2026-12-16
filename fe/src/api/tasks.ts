import client from './client';

export const tasksApi = {
  getAll: () => client.get('/tasks').then(r => r.data),
  getAlerts: () => client.get('/tasks/alerts').then(r => r.data),
  create: (data: any) => client.post('/tasks', data).then(r => r.data),
  updateStatus: (id: string, status: string) => client.patch(`/tasks/${id}/status`, { status }).then(r => r.data),
};