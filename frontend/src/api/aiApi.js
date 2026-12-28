import axiosClient from './axiosClient';

export const aiApi = {
  ocrNameplate: (payload) => axiosClient.post('/ai/ocr-nameplate', payload),
  zaloDraft: (payload) => axiosClient.post('/ai/zalo-draft', payload),
  getUsageToday: () => axiosClient.get('/ai/usage/today'),
};
