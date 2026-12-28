import axiosClient from './axiosClient';

export const appointmentApi = {
  list: (params = {}) => axiosClient.get('/appointments', { params }),
  create: (payload) => axiosClient.post('/appointments', payload),
  updateStatus: (id, payload) => axiosClient.put(`/appointments/${id}/status`, payload),
};
