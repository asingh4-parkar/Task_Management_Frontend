export type TaskStatus = 'TODO' | 'IN_PROGRESS' | 'REVIEW' | 'DONE';
export type TaskPriority = 'LOW' | 'MEDIUM' | 'HIGH';

export interface SubTask {
  id: string;
  title: string;
  completed: boolean;
}

export interface User {
  _id: string;
  name: string;
  email: string;
  role: string;
}

export interface Task {
  _id: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  assignedTo: string;
  createdBy: string;
  dueDate?: string;
  tags: string[];
  subtasks: SubTask[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateTaskDTO {
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  assignedTo: string;
  createdBy: string;
  dueDate: string;
  tags?: string[];
  subtasks?: SubTask[];
}

export interface UpdateTaskDTO extends Partial<CreateTaskDTO> {
  _id: string;
}

export interface TaskFilters {
  search?: string;
  assignedTo?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
}