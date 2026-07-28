import axiosInstance from './axiosInstance';

export const getAssets = async () => {
  const response = await axiosInstance.get('/Assets'); // /Asset -> /Assets yapıldı
  return response.data;
};

export const getAssetById = async (id) => {
  const response = await axiosInstance.get(`/Assets/${id}`);
  return response.data;
};

export const createAsset = async (assetData) => {
  const response = await axiosInstance.post('/Assets', assetData);
  return response.data;
};

export const updateAsset = async (id, assetData) => {
  const response = await axiosInstance.put(`/Assets/${id}`, assetData);
  return response.data;
};

export const deleteAsset = async (id) => {
  const response = await axiosInstance.delete(`/Assets/${id}`);
  return response.data;
};