import axiosClient from './axiosClient';

export const notificationApi = {
  getToday: () => axiosClient.get('/notifications/today'),
};
