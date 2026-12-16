import client from './client';

export const studentsApi = {
  getAll: () => client.get('/students').then(r => r.data),
  getTrials: () => client.get('/students/trials').then(r => r.data),
  createTrial: (data: any) => client.post('/students/trials', data).then(r => r.data),
};