import api from './api.js';

export const movieService = {
  getAll: async (params = {}) => {
    const { data } = await api.get('/movies', { params });
    return data;
  },
  getById: async (id) => {
    const { data } = await api.get(`/movies/${id}`);
    return data;
  },
  create: async (payload) => {
    const { data } = await api.post('/movies', payload);
    return data;
  },
  update: async (id, payload) => {
    const { data } = await api.put(`/movies/${id}`, payload);
    return data;
  },
  remove: async (id) => {
    const { data } = await api.delete(`/movies/${id}`);
    return data;
  },
};
