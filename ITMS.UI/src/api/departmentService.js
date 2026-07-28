import axiosInstance from './axiosInstance';

export const getDepartments = async () => {
  const response = await axiosInstance.get('/Departments');
  return response.data;
};

export const createDepartment = async (departmentData) => {
  const response = await axiosInstance.post('/Departments', departmentData);
  return response.data;
};

export const deleteDepartment = async (id) => {
  const response = await axiosInstance.delete(`/Departments/${id}`);
  return response.data;
};