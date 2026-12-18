import api from './api.js';

export const reviewService = {
  getByMovie: async (movieId) => {
    const { data } = await api.get(`/reviews/${movieId}`);
    return data;
  },
  submit: async (payload) => {
    const { data } = await api.post('/reviews', payload);
    return data;
  },
  remove: async (id) => {
    const { data } = await api.delete(`/reviews/${id}`);
    return data;
  },
};
