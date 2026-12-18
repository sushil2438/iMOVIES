import api from './api.js';

export const userService = {
  getProfile: async () => {
    const { data } = await api.get('/users/profile');
    return data;
  },
  updateProfile: async (payload) => {
    const { data } = await api.put('/users/profile', payload);
    return data;
  },
  changePassword: async (payload) => {
    const { data } = await api.put('/users/change-password', payload);
    return data;
  },
  getFavorites: async () => {
    const { data } = await api.get('/users/favorites');
    return data;
  },
  toggleFavorite: async (movieId) => {
    const { data } = await api.post(`/users/favorites/${movieId}`);
    return data;
  },
};
