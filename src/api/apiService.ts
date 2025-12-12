import axios from 'axios';
import type { Task, CreateTaskDTO, UpdateTaskDTO, TaskFilters, User } from '../types/TaskTypes';

const API_BASE_URL =  'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Error:', error.response?.data || error.message);
    return Promise.reject(error);
  }
);

export const taskAPI = {
  getTasks: async (filters?: TaskFilters) => {
    const params = new URLSearchParams();
    if (filters?.search) params.append('search', filters.search);
    if (filters?.assignedTo) params.append('assignedTo', filters.assignedTo);
    if (filters?.status) params.append('status', filters.status);
    if (filters?.priority) params.append('priority', filters.priority);

    const response = await api.get<{ success: boolean; data: Task[] }>(
      `/tasks?${params.toString()}`
    );
    return response.data.data;
  },

  getTaskById: async (id: string) => {
    const response = await api.get<{ success: boolean; data: Task }>(`/tasks/${id}`);
    return response.data.data;
  },

  createTask: async (task: CreateTaskDTO) => {
    const response = await api.post<{ success: boolean; data: Task }>('/tasks', task);
    return response.data.data;
  },

  updateTask: async (id: string, updates: Partial<UpdateTaskDTO>) => {
    const response = await api.put<{ success: boolean; data: Task }>(`/tasks/${id}`, updates);
    return response.data.data;
  },

  deleteTask: async (id: string) => {
    const response = await api.delete<{ success: boolean }>(`/tasks/${id}`);
    return response.data;
  },

  bulkUpdateStatus: async (updates: Array<{ id: string; status: string }>) => {
    const response = await api.post<{ success: boolean; data: Task[] }>(
      '/tasks/bulk-update',
      { updates }
    );
    return response.data.data;
  },
};

// User API
export const userAPI = {
  getAllUsers: async () => {
    try {
      const response = await api.get<{ success: boolean; data: User[] }>('/users');
      return response.data.data;
    } catch (error) {
      // Fallback to mock users if API is not available
      console.warn('User API not available, using mock data');
      return [
        { _id: '1', name: 'Ayush', email: 'a@gmial.com', role: 'Member' },
        { _id: '2', name: 'Surya', email: 's@gmail.com', role: 'Member' },
        { _id: '3', name: 'Tanisq', email: 't@gmail.com', role: 'Member' },
        { _id: '4', name: 'Bhavna', email: 'b@gmail.com', role: 'Member' },
        { _id: '5', name: 'Kamlesh', email: 'k@gmail.com', role: 'Member' },
      ] as User[];
    }
  },
};

export default api;