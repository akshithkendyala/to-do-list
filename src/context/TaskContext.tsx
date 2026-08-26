import React, { createContext, useContext, useEffect, useState } from 'react';
import { Task, FilterOptions } from '../types';
import { getStorageData, setStorageData, STORAGE_KEYS } from '../utils/storage';
import { INITIAL_TASKS } from '../utils/sampleData';
import { triggerTaskConfetti } from '../utils/confetti';
import { soundManager } from '../utils/sound';
import { processDailyTaskRollover } from '../utils/taskCleanup';

interface TaskContextType {
  tasks: Task[];
  addTask: (task: Omit<Task, 'id' | 'order' | 'completed'>) => void;
  updateTask: (id: string, updates: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  toggleTaskComplete: (id: string) => void;
  duplicateTask: (id: string) => void;
  reorderTasks: (startIndex: number, endIndex: number) => void;
  toggleSubtask: (taskId: string, subtaskId: string) => void;
  undoLastDelete: () => void;
  deletedTask: Task | null;
  filters: FilterOptions;
  setFilters: React.Dispatch<React.SetStateAction<FilterOptions>>;
  filteredTasks: Task[];
  clearAllData: () => void;
}

const TaskContext = createContext<TaskContextType | undefined>(undefined);

export const TaskProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [tasks, setTasks] = useState<Task[]>(() => {
    const raw = getStorageData<Task[]>(STORAGE_KEYS.TASKS, []);
    const { updatedTasks } = processDailyTaskRollover(raw);
    return updatedTasks;
  });

  const [deletedTask, setDeletedTask] = useState<Task | null>(null);

  const [filters, setFilters] = useState<FilterOptions>({
    priority: 'all',
    category: 'all',
    status: 'all',
    timeframe: 'today',
    searchQuery: ''
  });

  useEffect(() => {
    setStorageData(STORAGE_KEYS.TASKS, tasks);
  }, [tasks]);

  useEffect(() => {
    const handleRollover = () => {
      setTasks(prev => {
        const { updatedTasks, hasChanges, autoDeletedIds } = processDailyTaskRollover(prev);
        if (hasChanges) {
          if (autoDeletedIds.length > 0) {
            const deletedIds = getStorageData<string[]>(STORAGE_KEYS.DELETED_IDS, []);
            setStorageData(STORAGE_KEYS.DELETED_IDS, Array.from(new Set([...deletedIds, ...autoDeletedIds])));
          }
          return updatedTasks;
        }
        return prev;
      });
    };

    handleRollover();
    window.addEventListener('focus', handleRollover);
    document.addEventListener('visibilitychange', handleRollover);
    const interval = setInterval(handleRollover, 30000);

    return () => {
      window.removeEventListener('focus', handleRollover);
      document.removeEventListener('visibilitychange', handleRollover);
      clearInterval(interval);
    };
  }, []);

  const addTask = (newTaskData: Omit<Task, 'id' | 'order' | 'completed'>) => {
    const newTask: Task = {
      ...newTaskData,
      id: `task-${Date.now()}`,
      completed: false,
      order: tasks.length + 1
    };
    setTasks(prev => [newTask, ...prev]);
  };

  const updateTask = (id: string, updates: Partial<Task>) => {
    setTasks(prev => prev.map(t => (t.id === id ? { ...t, ...updates } : t)));
  };

  const deleteTask = (id: string) => {
    const taskToDelete = tasks.find(t => t.id === id);
    if (taskToDelete) {
      setDeletedTask(taskToDelete);
      setTasks(prev => prev.filter(t => t.id !== id));
      const deletedIds = getStorageData<string[]>(STORAGE_KEYS.DELETED_IDS, []);
      setStorageData(STORAGE_KEYS.DELETED_IDS, Array.from(new Set([...deletedIds, id])));
    }
  };

  const undoLastDelete = () => {
    if (deletedTask) {
      setTasks(prev => [deletedTask, ...prev]);
      const deletedIds = getStorageData<string[]>(STORAGE_KEYS.DELETED_IDS, []);
      setStorageData(STORAGE_KEYS.DELETED_IDS, deletedIds.filter(id => id !== deletedTask.id));
      setDeletedTask(null);
    }
  };

  const toggleTaskComplete = (id: string) => {
    setTasks(prev =>
      prev.map(t => {
        if (t.id === id) {
          const isCompleting = !t.completed;
          if (isCompleting) {
            triggerTaskConfetti();
            soundManager.playTaskCompleteSound();
          } else {
            soundManager.playUncheckSound();
          }
          return {
            ...t,
            completed: isCompleting,
            completedAt: isCompleting ? new Date().toISOString() : undefined
          };
        }
        return t;
      })
    );
  };

  const duplicateTask = (id: string) => {
    const existing = tasks.find(t => t.id === id);
    if (existing) {
      const copy: Task = {
        ...existing,
        id: `task-${Date.now()}`,
        title: `${existing.title} (Copy)`,
        completed: false,
        order: tasks.length + 1
      };
      setTasks(prev => [copy, ...prev]);
    }
  };

  const toggleSubtask = (taskId: string, subtaskId: string) => {
    setTasks(prev =>
      prev.map(t => {
        if (t.id === taskId && t.subtasks) {
          const updatedSubtasks = t.subtasks.map(st =>
            st.id === subtaskId ? { ...st, completed: !st.completed } : st
          );
          return { ...t, subtasks: updatedSubtasks };
        }
        return t;
      })
    );
  };

  const reorderTasks = (startIndex: number, endIndex: number) => {
    const result = Array.from(tasks);
    const [removed] = result.splice(startIndex, 1);
    result.splice(endIndex, 0, removed);
    setTasks(result);
  };

  const clearAllData = () => {
    localStorage.clear();
    setTasks([]);
    setDeletedTask(null);
  };

  // Filter computation
  const filteredTasks = tasks.filter(task => {
    if (filters.priority !== 'all' && task.priority !== filters.priority) return false;
    if (filters.category !== 'all' && task.category !== filters.category) return false;
    if (filters.status === 'pending' && task.completed) return false;
    if (filters.status === 'completed' && !task.completed) return false;
    if (filters.searchQuery.trim()) {
      const q = filters.searchQuery.toLowerCase();
      const titleMatch = task.title.toLowerCase().includes(q);
      const descMatch = task.description?.toLowerCase().includes(q);
      const categoryMatch = task.category.toLowerCase().includes(q);
      if (!titleMatch && !descMatch && !categoryMatch) return false;
    }
    return true;
  });

  return (
    <TaskContext.Provider
      value={{
        tasks,
        addTask,
        updateTask,
        deleteTask,
        toggleTaskComplete,
        duplicateTask,
        reorderTasks,
        toggleSubtask,
        undoLastDelete,
        deletedTask,
        filters,
        setFilters,
        filteredTasks,
        clearAllData
      }}
    >
      {children}
    </TaskContext.Provider>
  );
};

export const useTasks = (): TaskContextType => {
  const context = useContext(TaskContext);
  if (!context) {
    throw new Error('useTasks must be used within a TaskProvider');
  }
  return context;
};
