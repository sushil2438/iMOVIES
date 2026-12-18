import api from './api.js';

export const adminService = {
  getDashboard: async () => {
    const { data } = await api.get('/admin/dashboard');
    return data;
  },
  getBookings: async (params = {}) => {
    const { data } = await api.get('/admin/bookings', { params });
    return data;
  },
  getUsers: async () => {
    const { data } = await api.get('/admin/users');
    return data;
  },
  toggleUserStatus: async (id) => {
    const { data } = await api.put(`/admin/users/${id}/toggle-status`);
    return data;
  },
  getUserBookings: async (id) => {
    const { data } = await api.get(`/admin/users/${id}/bookings`);
    return data;
  },
  getReviews: async () => {
    const { data } = await api.get('/admin/reviews');
    return data;
  },
  moderateReview: async (id) => {
    const { data } = await api.put(`/admin/reviews/${id}/moderate`);
    return data;
  },
};
