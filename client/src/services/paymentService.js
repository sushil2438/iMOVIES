import api from './api.js';

export const paymentService = {
  createOrder: async (bookingId) => {
    const { data } = await api.post('/payments/create-order', { bookingId });
    return data;
  },
  verifyPayment: async (payload) => {
    const { data } = await api.post('/payments/verify', payload);
    return data;
  },
};
