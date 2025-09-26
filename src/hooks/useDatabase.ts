import { useState, useEffect } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { Task, Bucket, ChecklistItem, Comment } from '../types';
import { mockTasks, defaultBuckets } from '../data/mockData';

// LocalStorage keys
const TASKS_STORAGE_KEY = 'tender-tracker-tasks';
const BUCKETS_STORAGE_KEY = 'tender-tracker-buckets';

// Helper functions for localStorage
const saveToLocalStorage = (key: string, data: any) => {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (error) {
    console.error('Failed to save to localStorage:', error);
  }
};

const loadFromLocalStorage = (key: string, fallback: any) => {
  try {
    const stored = localStorage.getItem(key);
    return stored ? JSON.parse(stored) : fallback;
  } catch (error) {
    console.error('Failed to load from localStorage:', error);
    return fallback;
  }
};

export const useDatabase = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [buckets, setBuckets] = useState<Bucket[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Load initial data
  useEffect(() => {
    loadData();
  }, []);

  // Save to localStorage whenever tasks change
  useEffect(() => {
    if (!loading && !isSupabaseConfigured) {
      saveToLocalStorage(TASKS_STORAGE_KEY, tasks);
    }
  }, [tasks, loading]);

  // Save to localStorage whenever buckets change
  useEffect(() => {
    if (!loading && !isSupabaseConfigured) {
      saveToLocalStorage(BUCKETS_STORAGE_KEY, buckets);
    }
  }, [buckets, loading]);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Check if Supabase is configured and test connection
      if (!isSupabaseConfigured) {
        // Load from localStorage or use mock data as fallback
        const storedBuckets = loadFromLocalStorage(BUCKETS_STORAGE_KEY, defaultBuckets);
        const storedTasks = loadFromLocalStorage(TASKS_STORAGE_KEY, mockTasks);
        
        setBuckets(storedBuckets);
        setTasks(storedTasks);
        setLoading(false);
        return;
      }

      // Test Supabase connection first
      try {
        const { error: testError } = await supabase.from('buckets').select('count', { count: 'exact', head: true });
        if (testError) {
          console.warn('Supabase tables not found, using localStorage:', testError.message);
          const storedBuckets = loadFromLocalStorage(BUCKETS_STORAGE_KEY, defaultBuckets);
          const storedTasks = loadFromLocalStorage(TASKS_STORAGE_KEY, mockTasks);
          setBuckets(storedBuckets);
          setTasks(storedTasks);
          setLoading(false);
          return;
        }
      } catch (connectionError) {
        console.warn('Supabase connection failed, using localStorage:', connectionError);
        const storedBuckets = loadFromLocalStorage(BUCKETS_STORAGE_KEY, defaultBuckets);
        const storedTasks = loadFromLocalStorage(TASKS_STORAGE_KEY, mockTasks);
        setBuckets(storedBuckets);
        setTasks(storedTasks);
        setLoading(false);
        return;
      }

      // Load buckets
      const { data: bucketsData, error: bucketsError } = await supabase
        .from('buckets')
        .select('*')
        .order('position', { ascending: true });

      if (bucketsError) throw bucketsError;

      // Load tasks with related data
      const { data: tasksData, error: tasksError } = await supabase
        .from('tasks')
        .select(`
          *,
          checklist_items(
            id,
            title,
            completed,
            position,
            created_at
          ),
          comments(
            id,
            content,
            username,
            created_at
          )
        `)
        .order('created_at', { ascending: false });

      if (tasksError) throw tasksError;

      // Transform data to match frontend types
      const transformedBuckets: Bucket[] = bucketsData?.map(bucket => ({
        id: bucket.id,
        name: bucket.name,
        color: bucket.color,
        isDefault: bucket.is_default || false,
        createdAt: bucket.created_at
      })) || [];

      const transformedTasks: Task[] = tasksData?.map(task => ({
        id: task.id,
        name: task.title,
        assignedTo: task.assigned_to,
        startDate: task.start_date,
        endDate: task.end_date,
        priority: task.priority,
        fee: task.fee,
        outcome: task.outcome,
        percentComplete: task.percent_complete,
        bucketId: task.bucket_id,
        checklist: task.checklist_items?.map((item: any) => ({
          id: item.id,
          text: item.title,
          completed: item.completed,
          createdAt: item.created_at
        })) || [],
        comments: task.comments?.map((comment: any) => ({
          id: comment.id,
          text: comment.content,
          username: comment.username,
          timestamp: comment.created_at
        })) || [],
        createdAt: task.created_at,
        updatedAt: task.updated_at
      })) || [];

      setBuckets(transformedBuckets);
      setTasks(transformedTasks);
    } catch (err) {
      console.error('Error loading data:', err);
      // Fall back to localStorage on any error
      console.warn('Falling back to localStorage due to database error');
      const storedBuckets = loadFromLocalStorage(BUCKETS_STORAGE_KEY, defaultBuckets);
      const storedTasks = loadFromLocalStorage(TASKS_STORAGE_KEY, mockTasks);
      setBuckets(storedBuckets);
      setTasks(storedTasks);
    } finally {
      setLoading(false);
    }
  };

  // Create bucket
  const createBucket = async (name: string, color: string) => {
    try {
      // If Supabase is not configured, add to mock data
      if (!isSupabaseConfigured) {
        const newBucket: Bucket = {
          id: `bucket-${Date.now()}`,
          name,
          color,
          isDefault: false,
          createdAt: new Date().toISOString()
        };
        setBuckets(prev => [...prev, newBucket]);
        return newBucket;
      }

      // Get the next position
      const { data: maxPositionData } = await supabase
        .from('buckets')
        .select('position')
        .order('position', { ascending: false })
        .limit(1);
      
      const nextPosition = (maxPositionData?.[0]?.position || 0) + 1;

      const { data, error } = await supabase
        .from('buckets')
        .insert({
          name,
          color,
          position: nextPosition
        })
        .select()
        .single();

      if (error) throw error;

      const newBucket: Bucket = {
        id: data.id,
        name: data.name,
        color: data.color || color,
        isDefault: false,
        createdAt: data.created_at
      };

      setBuckets(prev => [...prev, newBucket]);
      return newBucket;
    } catch (err) {
      console.error('Error creating bucket:', err);
      // Fall back to localStorage
      const newBucket: Bucket = {
        id: `bucket-${Date.now()}`,
        name,
        color,
        isDefault: false,
        createdAt: new Date().toISOString()
      };
      setBuckets(prev => [...prev, newBucket]);
      return newBucket;
    }
  };

  // Update bucket
  const updateBucket = async (bucketId: string, updates: Partial<Bucket>) => {
    try {
      // If Supabase is not configured, update mock data
      if (!isSupabaseConfigured) {
        setBuckets(prev => prev.map(bucket => 
          bucket.id === bucketId 
            ? { ...bucket, ...updates }
            : bucket
        ));
        return;
      }

      const { data, error } = await supabase
        .from('buckets')
        .update({
          name: updates.name,
          color: updates.color
        })
        .eq('id', bucketId)
        .select()
        .single();

      if (error) throw error;

      setBuckets(prev => prev.map(bucket => 
        bucket.id === bucketId 
          ? { ...bucket, ...updates }
          : bucket
      ));
    } catch (err) {
      console.error('Error updating bucket:', err);
      // Fall back to localStorage update
      setBuckets(prev => prev.map(bucket => 
        bucket.id === bucketId 
          ? { ...bucket, ...updates }
          : bucket
      ));
    }
  };

  // Delete bucket
  const deleteBucket = async (bucketId: string) => {
    try {
      // If Supabase is not configured, delete from mock data
      if (!isSupabaseConfigured) {
        // First, move all tasks to the first default bucket
        const defaultBucket = buckets.find(b => b.isDefault);
        if (!defaultBucket) throw new Error('No default bucket found');

        setBuckets(prev => prev.filter(bucket => bucket.id !== bucketId));
        setTasks(prev => prev.map(task => 
          task.bucketId === bucketId 
            ? { ...task, bucketId: defaultBucket.id }
            : task
        ));
        return;
      }

      // First, move all tasks to the first default bucket
      const defaultBucket = buckets.find(b => b.isDefault);
      if (!defaultBucket) throw new Error('No default bucket found');

      await supabase
        .from('tasks')
        .update({ bucket_id: defaultBucket.id })
        .eq('bucket_id', bucketId);

      // Then delete the bucket
      const { error } = await supabase
        .from('buckets')
        .delete()
        .eq('id', bucketId);

      if (error) throw error;

      setBuckets(prev => prev.filter(bucket => bucket.id !== bucketId));
      setTasks(prev => prev.map(task => 
        task.bucketId === bucketId 
          ? { ...task, bucketId: defaultBucket.id }
          : task
      ));
    } catch (err) {
      console.error('Error deleting bucket:', err);
      // Fall back to localStorage delete
      const defaultBucket = buckets.find(b => b.isDefault);
      if (defaultBucket) {
        setBuckets(prev => prev.filter(bucket => bucket.id !== bucketId));
        setTasks(prev => prev.map(task => 
          task.bucketId === bucketId 
            ? { ...task, bucketId: defaultBucket.id }
            : task
        ));
      }
    }
  };

  // Create task
  const createTask = async (taskData: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => {
    try {
      // If Supabase is not configured, add to mock data
      if (!isSupabaseConfigured) {
        const newTask: Task = {
          ...taskData,
          id: `task-${Date.now()}`,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };
        setTasks(prev => [newTask, ...prev]);
        return newTask;
      }

      const { data: taskResult, error: taskError } = await supabase
        .from('tasks')
        .insert({
          title: taskData.name,
          assigned_to: taskData.assignedTo,
          start_date: taskData.startDate,
          due_date: taskData.endDate,
          priority: taskData.priority,
          fee: taskData.fee,
          outcome: taskData.outcome,
          percent_complete: taskData.percentComplete,
          bucket_id: taskData.bucketId
        })
        .select()
        .single();

      if (taskError) throw taskError;

      // Insert checklist items
      if (taskData.checklist.length > 0) {
        const { error: checklistError } = await supabase
          .from('checklist_items')
          .insert(
            taskData.checklist.map(item => ({
              task_id: taskResult.id,
              title: item.text,
              completed: item.completed,
              position: index
            }))
          );

        if (checklistError) throw checklistError;
      }

      // Insert comments
      if (taskData.comments.length > 0) {
        const { error: commentsError } = await supabase
          .from('comments')
          .insert(
            taskData.comments.map(comment => ({
              task_id: taskResult.id,
              content: comment.text,
              username: comment.username
            }))
          );

        if (commentsError) throw commentsError;
      }

      // Reload data to get the complete task with relations
      await loadData();
    } catch (err) {
      console.error('Error creating task:', err);
      // Fall back to localStorage
      const newTask: Task = {
        ...taskData,
        id: `task-${Date.now()}`,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      setTasks(prev => [newTask, ...prev]);
    }
  };

  // Update task
  const updateTask = async (taskId: string, updates: Partial<Task>) => {
    try {
      // If Supabase is not configured, update mock data
      if (!isSupabaseConfigured) {
        setTasks(prev => prev.map(task => 
          task.id === taskId 
            ? { ...task, ...updates, updatedAt: new Date().toISOString() }
            : task
        ));
        return;
      }

      // Update main task data
      const taskUpdates: any = {};
      if (updates.name !== undefined) taskUpdates.title = updates.name;
      if (updates.assignedTo !== undefined) taskUpdates.assigned_to = updates.assignedTo;
      if (updates.startDate !== undefined) taskUpdates.start_date = updates.startDate;
      if (updates.endDate !== undefined) taskUpdates.due_date = updates.endDate;
      if (updates.priority !== undefined) taskUpdates.priority = updates.priority;
      if (updates.fee !== undefined) taskUpdates.fee = updates.fee;
      if (updates.outcome !== undefined) taskUpdates.outcome = updates.outcome;
      if (updates.percentComplete !== undefined) taskUpdates.percent_complete = updates.percentComplete;
      if (updates.bucketId !== undefined) taskUpdates.bucket_id = updates.bucketId;

      if (Object.keys(taskUpdates).length > 0) {
        const { error: taskError } = await supabase
          .from('tasks')
          .update(taskUpdates)
          .eq('id', taskId);

        if (taskError) throw taskError;
      }

      // Update checklist if provided
      if (updates.checklist) {
        // Delete existing checklist items
        await supabase
          .from('checklist_items')
          .delete()
          .eq('task_id', taskId);

        // Insert new checklist items
        if (updates.checklist.length > 0) {
          const { error: checklistError } = await supabase
            .from('checklist_items')
            .insert(
              updates.checklist.map((item, index) => ({
                task_id: taskId,
                title: item.text,
                completed: item.completed,
                position: index
              }))
            );

          if (checklistError) throw checklistError;
        }
      }

      // Update comments if provided
      if (updates.comments) {
        // Delete existing comments
        await supabase
          .from('comments')
          .delete()
          .eq('task_id', taskId);

        // Insert new comments
        if (updates.comments.length > 0) {
          const { error: commentsError } = await supabase
            .from('comments')
            .insert(
              updates.comments.map(comment => ({
                task_id: taskId,
                content: comment.text,
                username: comment.username
              }))
            );

          if (commentsError) throw commentsError;
        }
      }

      // Update local state
      setTasks(prev => prev.map(task => 
        task.id === taskId 
          ? { ...task, ...updates, updatedAt: new Date().toISOString() }
          : task
      ));
    } catch (err) {
      console.error('Error updating task:', err);
      // Fall back to localStorage update
      setTasks(prev => prev.map(task => 
        task.id === taskId 
          ? { ...task, ...updates, updatedAt: new Date().toISOString() }
          : task
      ));
    }
  };

  // Delete task
  const deleteTask = async (taskId: string) => {
    try {
      // If Supabase is not configured, delete from mock data
      if (!isSupabaseConfigured) {
        setTasks(prev => prev.filter(task => task.id !== taskId));
        return;
      }

      const { error } = await supabase
        .from('tasks')
        .delete()
        .eq('id', taskId);

      if (error) throw error;

      setTasks(prev => prev.filter(task => task.id !== taskId));
    } catch (err) {
      console.error('Error deleting task:', err);
      // Fall back to localStorage delete
      setTasks(prev => prev.filter(task => task.id !== taskId));
    }
  };

  return {
    tasks,
    buckets,
    loading,
    error,
    createBucket,
    updateBucket,
    deleteBucket,
    createTask,
    updateTask,
    deleteTask,
    refreshData: loadData
  };
};