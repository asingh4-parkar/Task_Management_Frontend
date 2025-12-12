import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { taskAPI } from '../../api/apiService';
import type { Task, TaskStatus, CreateTaskDTO } from '../../types/TaskTypes';
import SearchBar from '../TaskBoard/SearchBar';
import KanbanColumn from '../TaskBoard/KanbanColumn';
import TaskModal from '../TaskBoard/TaskModal';
import TaskDetailsModal from '../TaskBoard/TaskDetailsModal';
import TaskDeletionModal from '../TaskBoard/TaskDeletionModal';

const TaskBoard = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [filteredTasks, setFilteredTasks] = useState<Task[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [userFilter, setUserFilter] = useState('');
  const [draggedTask, setDraggedTask] = useState<Task | null>(null);
  const [loading, setLoading] = useState(true);

  // Modal states
  const [isCreateEditModalOpen, setIsCreateEditModalOpen] = useState(false);
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  // Deletion states
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [taskToDelete, setTaskToDelete] = useState<Task | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const columns: { id: TaskStatus; title: string; color: string }[] = [
    { id: 'TODO', title: 'To Do', color: 'bg-gray-100' },
    { id: 'IN_PROGRESS', title: 'In Progress', color: 'bg-blue-100' },
    { id: 'REVIEW', title: 'Review', color: 'bg-yellow-100' },
    { id: 'DONE', title: 'Done', color: 'bg-green-100' },
  ];

  useEffect(() => {
    fetchTasks();
  }, []);

  useEffect(() => {
    let filtered = tasks;

    if (searchQuery) {
      filtered = filtered.filter(
        (task) =>
          task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          task.description.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    if (userFilter) {
      filtered = filtered.filter((task) =>
        task.assignedTo.toLowerCase().includes(userFilter.toLowerCase())
      );
    }

    setFilteredTasks(filtered);
  }, [searchQuery, userFilter, tasks]);

  const fetchTasks = async () => {
    try {
      setLoading(true);
      const data = await taskAPI.getTasks();
      setTasks(data);
    } catch (error: any) {
      console.error('Error fetching tasks:', error);
      toast.error(error.response?.data?.message || 'Failed to fetch tasks');
      setTasks([]);
    } finally {
      setLoading(false);
    }
  };

  const uniqueUsers = Array.from(new Set(tasks.map((t) => t.assignedTo)));

  const handleDragStart = (task: Task) => {
    setDraggedTask(task);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = async (status: TaskStatus) => {
    if (!draggedTask) return;

    const originalStatus = draggedTask.status;

    // Optimistic update
    setTasks((prev) =>
      prev.map((task) =>
        task._id === draggedTask._id ? { ...task, status } : task
      )
    );

    try {
      await taskAPI.updateTask(draggedTask._id, { status });
      toast.success(`Task moved to ${status.replace('_', ' ')}`);
    } catch (error: any) {
      console.error('Error updating task:', error);
      toast.error(error.response?.data?.message || 'Failed to update task status');
      
      // Revert on error
      setTasks((prev) =>
        prev.map((task) =>
          task._id === draggedTask._id ? { ...task, status: originalStatus } : task
        )
      );
    }

    setDraggedTask(null);
  };

  const handleNewTask = () => {
    setEditingTask(null);
    setIsCreateEditModalOpen(true);
  };

  const handleEditTask = (task: Task) => {
    setEditingTask(task);
    setIsDetailsModalOpen(false);
    setIsCreateEditModalOpen(true);
  };

  const handleViewTask = (task: Task) => {
    setSelectedTask(task);
    setIsDetailsModalOpen(true);
  };

  const handleToggleSubtask = async (taskId: string, subtaskId: string) => {
    const task = tasks.find((t) => t._id === taskId);
    if (!task) return;

    const updatedSubtasks = task.subtasks.map((st) =>
      st.id === subtaskId ? { ...st, completed: !st.completed } : st
    );

    const originalSubtasks = [...task.subtasks];

    // Optimistic update
    setTasks((prev) =>
      prev.map((t) =>
        t._id === taskId ? { ...t, subtasks: updatedSubtasks } : t
      )
    );

    // Update selected task in details modal
    if (selectedTask && selectedTask._id === taskId) {
      setSelectedTask({ ...selectedTask, subtasks: updatedSubtasks });
    }

    try {
      await taskAPI.updateTask(taskId, { subtasks: updatedSubtasks });
      const subtask = updatedSubtasks.find((st) => st.id === subtaskId);
      toast.success(
        subtask?.completed
          ? `✓ Subtask "${subtask.title}" completed`
          : `Subtask "${subtask?.title}" reopened`
      );
    } catch (error: any) {
      console.error('Error toggling subtask:', error);
      toast.error(error.response?.data?.message || 'Failed to update subtask');
      
      // Revert on error
      setTasks((prev) =>
        prev.map((t) =>
          t._id === taskId ? { ...t, subtasks: originalSubtasks } : t
        )
      );
      if (selectedTask && selectedTask._id === taskId) {
        setSelectedTask({ ...selectedTask, subtasks: originalSubtasks });
      }
    }
  };

  const handleSaveTask = async (taskData: any) => {
    const loadingToast = toast.loading(editingTask ? 'Updating task...' : 'Creating task...');

    try {
      const payload: CreateTaskDTO = {
        ...taskData,
        createdBy: 'Current User',
        status: editingTask?.status || 'TODO',
      };

      if (editingTask) {
        const updatedTask = await taskAPI.updateTask(editingTask._id, payload);
        setTasks((prev) =>
          prev.map((t) => (t._id === editingTask._id ? updatedTask : t))
        );
        toast.success('Task updated successfully', { id: loadingToast });
      } else {
        const newTask = await taskAPI.createTask(payload);
        setTasks((prev) => [...prev, newTask]);
        toast.success('Task created successfully', { id: loadingToast });
      }

      setIsCreateEditModalOpen(false);
      setEditingTask(null);
    } catch (error: any) {
      console.error('Error saving task:', error);
      toast.error(
        error.response?.data?.message || 'Failed to save task. Please try again.',
        { id: loadingToast }
      );
    }
  };
  

  const handleDeleteTask = (taskId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    
    const task = tasks.find((t) => t._id === taskId);
    if (!task) return;

    // Open delete modal instead of toast
    setTaskToDelete(task);
    setIsDeleteModalOpen(true);
  };


  //Confirm Delete Function
  const handleConfirmDelete = async () => {
    if (!taskToDelete) return;

    setIsDeleting(true);

    try {
      await taskAPI.deleteTask(taskToDelete._id);
      setTasks((prev) => prev.filter((t) => t._id !== taskToDelete._id));
      toast.success('Task deleted successfully');
      setIsDeleteModalOpen(false);
      setTaskToDelete(null);
    } catch (error: any) {
      console.error('Error deleting task:', error);
      toast.error(error.response?.data?.message || 'Failed to delete task');
    } finally {
      setIsDeleting(false);
    }
  };

  //Cancel Delete Function

  const handleCancelDelete = () => {
    setIsDeleteModalOpen(false);
    setTaskToDelete(null);
  };

  const handleClearFilters = () => {
    setSearchQuery('');
    setUserFilter('');
    toast.success('Filters cleared');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading tasks...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-800 mb-6">
          Task Management Board
        </h1>

        <SearchBar
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          userFilter={userFilter}
          setUserFilter={setUserFilter}
          uniqueUsers={uniqueUsers}
          filteredCount={filteredTasks.length}
          totalCount={tasks.length}
          onClearFilters={handleClearFilters}
          onNewTask={handleNewTask}
        />

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {columns.map((column) => {
            const columnTasks = filteredTasks.filter(
              (t) => t.status === column.id
            );

            return (
              <KanbanColumn
                key={column.id}
                id={column.id}
                title={column.title}
                color={column.color}
                tasks={columnTasks}
                onDragOver={handleDragOver}
                onDrop={() => handleDrop(column.id)}
                onTaskEdit={handleEditTask}
                onTaskDelete={handleDeleteTask}
                onTaskView={handleViewTask}
                onDragStart={handleDragStart}
              />
            );
          })}
        </div>
      </div>

      {/* Create/Edit Modal */}
      {isCreateEditModalOpen && (
        <TaskModal
          task={editingTask}
          onClose={() => {
            setIsCreateEditModalOpen(false);
            setEditingTask(null);
          }}
          onSave={handleSaveTask}
        />
      )}

      {/* Details Modal - View Only with Subtask Toggle */}
      {isDetailsModalOpen && selectedTask && (
        <TaskDetailsModal
          task={selectedTask}
          onClose={() => {
            setIsDetailsModalOpen(false);
            setSelectedTask(null);
          }}
          onToggleSubtask={handleToggleSubtask}
        />
      )}
      <TaskDeletionModal
        isOpen={isDeleteModalOpen}
        onClose={handleCancelDelete}
        onConfirm={handleConfirmDelete}
        title="Delete Task?"
        message={`Are you sure you want to delete "${taskToDelete?.title}"? This will also delete all subtasks associated with this task.`}
        isDeleting={isDeleting}
      />
    </div>
  );
};

export default TaskBoard;