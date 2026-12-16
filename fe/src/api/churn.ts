import client from './client';

export const churnApi = {
  getList: () => client.get('/churn').then(r => r.data),
  predict: (studentId: string) => client.post('/churn/predict', { studentId }).then(r => r.data),
};