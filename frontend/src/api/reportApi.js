import axiosClient from './axiosClient';

export const reportApi = {
  getFinance: (params = {}) => axiosClient.get('/reports/finance', { params }),
  listExpenses: (params = {}) => axiosClient.get('/expenses', { params }),
  createExpense: (payload) => axiosClient.post('/expenses', payload),
  deleteExpense: (id) => axiosClient.delete(`/expenses/${id}`),
  searchErrorCodes: (params = {}) => axiosClient.get('/error-codes', { params }),
  getMaintenanceReminders: (months = 3) =>
    axiosClient.get('/reminders/maintenance', { params: { months } }),
  getExpiringWarranties: (days = 7) =>
    axiosClient.get('/reminders/expiring-warranty', { params: { days } }),
};
