import axiosClient from './axiosClient';

export const materialApi = {
  list: (params = {}) => axiosClient.get('/materials', { params }),
  create: (payload) => axiosClient.post('/materials', payload),
  update: (id, payload) => axiosClient.put(`/materials/${id}`, payload),
  softDelete: (id) => axiosClient.delete(`/materials/${id}`),
  stockIn: (id, payload) => axiosClient.post(`/materials/${id}/stock-in`, payload),

  listServices: () => axiosClient.get('/services'),
  createService: (payload) => axiosClient.post('/services', payload),
  updateService: (id, payload) => axiosClient.put(`/services/${id}`, payload),
  softDeleteService: (id) => axiosClient.delete(`/services/${id}`),
};
