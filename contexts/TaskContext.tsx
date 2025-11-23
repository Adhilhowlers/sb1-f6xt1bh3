import React, { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from './AuthContext';
import { Database } from '@/types/supabase';

type Task = Database['public']['Tables']['tasks']['Row'];
type Category = Database['public']['Tables']['categories']['Row'];
type TaskInsert = Database['public']['Tables']['tasks']['Insert'];
type TaskUpdate = Database['public']['Tables']['tasks']['Update'];
type CategoryInsert = Database['public']['Tables']['categories']['Insert'];

interface TaskContextType {
  tasks: Task[];
  categories: Category[];
  loading: boolean;
  refreshTasks: () => Promise<void>;
  refreshCategories: () => Promise<void>;
  createTask: (task: Omit<TaskInsert, 'user_id'>) => Promise<void>;
  updateTask: (id: string, task: TaskUpdate) => Promise<void>;
  deleteTask: (id: string) => Promise<void>;
  toggleTaskComplete: (id: string) => Promise<void>;
  createCategory: (category: Omit<CategoryInsert, 'user_id'>) => Promise<void>;
  deleteCategory: (id: string) => Promise<void>;
}

const TaskContext = createContext<TaskContextType | undefined>(undefined);

export function TaskProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(false);

  const refreshTasks = async () => {
    if (!user) {
      setTasks([]);
      return;
    }

    setLoading(true);
    const { data, error } = await supabase
      .from('tasks')
      .select('*')
      .order('due_date', { ascending: true, nullsFirst: false });

    if (!error && data) {
      setTasks(data);
    }
    setLoading(false);
  };

  const refreshCategories = async () => {
    if (!user) {
      setCategories([]);
      return;
    }

    const { data, error } = await supabase
      .from('categories')
      .select('*')
      .order('name', { ascending: true });

    if (!error && data) {
      setCategories(data);
    }
  };

  useEffect(() => {
    if (user) {
      refreshTasks();
      refreshCategories();
    } else {
      setTasks([]);
      setCategories([]);
    }
  }, [user]);

  const createTask = async (task: Omit<TaskInsert, 'user_id'>) => {
    if (!user) return;

    const { error } = await (supabase
      .from('tasks')
      .insert([{ ...task, user_id: user.id }] as any) as any);

    if (!error) {
      await refreshTasks();
    }
  };

  const updateTask = async (id: string, task: TaskUpdate) => {
    const { error } = await (supabase as any)
      .from('tasks')
      .update(task)
      .eq('id', id);

    if (!error) {
      await refreshTasks();
    }
  };

  const deleteTask = async (id: string) => {
    const { error } = await (supabase
      .from('tasks')
      .delete()
      .eq('id', id) as any);

    if (!error) {
      await refreshTasks();
    }
  };

  const toggleTaskComplete = async (id: string) => {
    const task = tasks.find(t => t.id === id);
    if (!task) return;

    const { error } = await (supabase as any)
      .from('tasks')
      .update({
        completed: !task.completed,
        completed_at: !task.completed ? new Date().toISOString() : null,
      })
      .eq('id', id);

    if (!error) {
      await refreshTasks();
    }
  };

  const createCategory = async (category: Omit<CategoryInsert, 'user_id'>) => {
    if (!user) return;

    const { error } = await (supabase
      .from('categories')
      .insert([{ ...category, user_id: user.id }] as any) as any);

    if (!error) {
      await refreshCategories();
    }
  };

  const deleteCategory = async (id: string) => {
    const { error } = await supabase
      .from('categories')
      .delete()
      .eq('id', id);

    if (!error) {
      await refreshCategories();
    }
  };

  return (
    <TaskContext.Provider
      value={{
        tasks,
        categories,
        loading,
        refreshTasks,
        refreshCategories,
        createTask,
        updateTask,
        deleteTask,
        toggleTaskComplete,
        createCategory,
        deleteCategory,
      }}
    >
      {children}
    </TaskContext.Provider>
  );
}

export function useTasks() {
  const context = useContext(TaskContext);
  if (context === undefined) {
    throw new Error('useTasks must be used within a TaskProvider');
  }
  return context;
}
