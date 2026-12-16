import client from './client';

export const ragApi = {
  search: (query: string) => client.post('/rag/search', { query }).then(r => r.data),
};