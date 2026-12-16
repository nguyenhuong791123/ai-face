import client from './client';

export const householdsApi = {
  getAll: () => client.get('/households').then(r => r.data),
  getOne: (id: string) => client.get(`/households/${id}`).then(r => r.data),
  create: (data: any) => client.post('/households', data).then(r => r.data),
  update: (id: string, data: any) => client.put(`/households/${id}`, data).then(r => r.data),
};