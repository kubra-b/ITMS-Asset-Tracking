import axiosInstance from './axiosInstance';

export const getEmployees = async () => {
  const response = await axiosInstance.get('/Employees');
  return response.data;
};

export const createEmployee = async (employeeData) => {
  const response = await axiosInstance.post('/Employees', employeeData);
  return response.data;
};

export const deleteEmployee = async (id) => {
  const response = await axiosInstance.delete(`/Employees/${id}`);
  return response.data;
};