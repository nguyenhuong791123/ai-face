import client from './client';

export const leadsApi = {
  create: (data: any) => client.post('/leads', data).then(r => r.data),
};