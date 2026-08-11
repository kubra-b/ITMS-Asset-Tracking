import axiosInstance from './axiosInstance';

export const getAssignments = async () => {
  const response = await axiosInstance.get('/AssetAssignments');
  return response.data;
};

export const createAssignment = async (assignmentData) => {
  const response = await axiosInstance.post('/AssetAssignments', assignmentData);
  return response.data;
};

export const deleteAssignment = async (id) => {
  const response = await axiosInstance.delete(`/AssetAssignments/${id}`);
  return response.data;
};
export const updateAssignment = async (id, data) => {
  const response = await axiosInstance.put(`/AssetAssignments/${id}`, data);
  return response.data;
};