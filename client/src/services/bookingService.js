import api from './api.js';

export const bookingService = {
  create: async (payload) => {
    const { data } = await api.post('/bookings', payload);
    return data;
  },
  getMyBookings: async () => {
    const { data } = await api.get('/bookings/my-bookings');
    return data;
  },
  getById: async (id) => {
    const { data } = await api.get(`/bookings/${id}`);
    return data;
  },
  cancel: async (id, reason = '') => {
    const { data } = await api.put(`/bookings/${id}/cancel`, { reason });
    return data;
  },
};
