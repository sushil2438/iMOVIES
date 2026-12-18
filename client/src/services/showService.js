import api from './api.js';

export const showService = {
  getAll: async (params = {}) => {
    const { data } = await api.get('/shows', { params });
    return data;
  },
  getById: async (id) => {
    const { data } = await api.get(`/shows/${id}`);
    return data;
  },
  create: async (payload) => {
    const { data } = await api.post('/shows', payload);
    return data;
  },
  update: async (id, payload) => {
    const { data } = await api.put(`/shows/${id}`, payload);
    return data;
  },
  remove: async (id) => {
    const { data } = await api.delete(`/shows/${id}`);
    return data;
  },
};
