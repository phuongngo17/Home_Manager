import axiosClient from './axiosClient';

export const invoiceApi = {
  list: (params = {}) => axiosClient.get('/invoices', { params }),
  getById: (id) => axiosClient.get(`/invoices/${id}`),
  create: (payload) => axiosClient.post('/invoices', payload),
  recordPayment: (id, payload) => axiosClient.post(`/invoices/${id}/payments`, payload),
};
