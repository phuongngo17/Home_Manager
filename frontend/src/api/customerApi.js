import axiosClient from './axiosClient';

export const customerApi = {
  list: (params = {}) => axiosClient.get('/customers', { params }),
  getById: (id) => axiosClient.get(`/customers/${id}`),
  create: (payload) => axiosClient.post('/customers', payload),
  update: (id, payload) => axiosClient.put(`/customers/${id}`, payload),
  getAppliances: (id) => axiosClient.get(`/customers/${id}/appliances`),
  createAppliance: (payload) => axiosClient.post('/appliances', payload),
  lookupApplianceByQr: (qrCode) => axiosClient.get(`/appliances/by-qr/${encodeURIComponent(qrCode)}`),
  getApplianceRepairHistory: (applianceId) => axiosClient.get(`/appliances/${applianceId}/repair-history`),
};
