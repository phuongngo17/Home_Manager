import axiosClient from './axiosClient';

export const publicWarrantyApi = {
  lookupByUuid: (uuid) => axiosClient.get(`/public/warranty/${encodeURIComponent(uuid)}`),
};
