import api from './api.js';

export const theaterService = {
  getAll: async (params = {}) => {
    const { data } = await api.get('/theaters', { params });
    return data;
  },
  getById: async (id) => {
    const { data } = await api.get(`/theaters/${id}`);
    return data;
  },
  create: async (payload) => {
    const { data } = await api.post('/theaters', payload);
    return data;
  },
  update: async (id, payload) => {
    const { data } = await api.put(`/theaters/${id}`, payload);
    return data;
  },
  remove: async (id) => {
    const { data } = await api.delete(`/theaters/${id}`);
    return data;
  },
};
