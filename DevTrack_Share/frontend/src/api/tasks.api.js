import { apiClient } from './client.js';

export const fetchTasks = async (statusFilter = 'All') => {
  const params = statusFilter && statusFilter !== 'All' ? { status: statusFilter } : {};
  const { data } = await apiClient.get('/tasks', { params });
  return data;
};

export const createTask = async (payload) => {
  const { data } = await apiClient.post('/tasks', payload);
  return data;
};

export const updateTask = async (id, payload) => {
  const { data } = await apiClient.patch(`/tasks/${id}`, payload);
  return data;
};

export const deleteTask = async (id) => {
  const { data } = await apiClient.delete(`/tasks/${id}`);
  return data;
};
