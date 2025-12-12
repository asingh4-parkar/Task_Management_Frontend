// frontend/src/api/taskApi.ts
import type { TaskDashboardData, TaskStatus, Task } from '../types/TaskTypes';

// NOTE: Add headers here if you need to pass an Auth token or the simulation X-User-ID
const HEADERS = {
    'Content-Type': 'application/json',
    // 'Authorization': `Bearer ${localStorage.getItem('token')}`,
    // 'X-User-ID': 'user_id_1', // <-- USE THIS TO SIMULATE DIFFERENT USERS LOCALLY
};

export const fetchDashboardData = async (): Promise<TaskDashboardData> => {
  const response = await fetch('/api/tasks', { headers: HEADERS });
  if (!response.ok) throw new Error('Failed to fetch dashboard data');
  return response.json();
};

export const updateTaskStatusApi = async (taskId: string, status: TaskStatus): Promise<Task> => {
  const response = await fetch(`/api/tasks/${taskId}/status`, {
    method: 'PUT',
    headers: HEADERS,
    body: JSON.stringify({ status }),
  });
  if (!response.ok) throw new Error('Failed to update task status');
  return response.json();
};
