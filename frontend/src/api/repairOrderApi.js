import axiosClient from './axiosClient';

export const repairOrderApi = {
  create: (payload) => axiosClient.post('/repair-orders', payload),
  cancel: (id) => axiosClient.post(`/repair-orders/${id}/cancel`),
  recordPayment: (id, payload) => axiosClient.post(`/repair-orders/${id}/payments`, payload),
};
