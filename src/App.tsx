import React, { useState } from 'react';
import Header from './components/Header';
import Dashboard from './components/Dashboard';
import BoardView from './components/BoardView';
import ListView from './components/ListView';
import FollowUpDashboard from './components/FollowUpDashboard';
import TaskDetailModal from './components/TaskDetailModal';
import BucketEditModal from './components/BucketEditModal';
import { useTheme } from './hooks/useTheme';
import { useDatabase } from './hooks/useDatabase';
import { Task, Bucket } from './types';

function App() {
  const [currentView, setCurrentView] = useState<'dashboard' | 'board' | 'list' | 'followup'>('dashboard');
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [selectedBucket, setSelectedBucket] = useState<Bucket | null>(null);
  const [isTaskDetailOpen, setIsTaskDetailOpen] = useState(false);
  const [isBucketEditOpen, setIsBucketEditOpen] = useState(false);
  const { isDark, toggleTheme } = useTheme();
  const { 
    tasks, 
    buckets, 
    loading, 
    error,
    createBucket,
    updateBucket,
    deleteBucket,
    createTask,
    updateTask,
    deleteTask
  } = useDatabase();

  const handleUpdateTask = async (taskId: string, updates: Partial<Task>) => {
    try {
      await updateTask(taskId, updates);
      
      // Update selectedTask if it's the one being updated
      if (selectedTask && selectedTask.id === taskId) {
        setSelectedTask(prev => prev ? { ...prev, ...updates, updatedAt: new Date().toISOString() } : null);
      }
    } catch (err) {
      console.error('Failed to update task:', err);
    }
  };

  const handleDeleteTask = async (taskId: string) => {
    try {
      await deleteTask(taskId);
    } catch (err) {
      console.error('Failed to delete task:', err);
    }
  };

  const handleUpdateBucket = async (bucketId: string, updates: Partial<Bucket>) => {
    try {
      await updateBucket(bucketId, updates);
      
      // Update selectedBucket if it's the one being updated
      if (selectedBucket && selectedBucket.id === bucketId) {
        setSelectedBucket(prev => prev ? { ...prev, ...updates } : null);
      }
    } catch (err) {
      console.error('Failed to update bucket:', err);
    }
  };

  const handleDeleteBucket = async (bucketId: string) => {
    try {
      await deleteBucket(bucketId);
    } catch (err) {
      console.error('Failed to delete bucket:', err);
    }
  };

  const handleCopyTask = async (task: Task) => {
    try {
      const copiedTaskData = {
        ...task,
        name: `${task.name} (Copy)`,
        percentComplete: 0,
        checklist: task.checklist.map(item => ({
          ...item,
          id: `check-${Date.now()}-${Math.random()}`,
          completed: false
        })),
        comments: []
      };
      
      await createTask(copiedTaskData);
    } catch (err) {
      console.error('Failed to copy task:', err);
    }
  };

  const handleOpenTaskDetail = (task: Task) => {
    setSelectedTask(task);
    setIsTaskDetailOpen(true);
  };

  const handleCloseTaskDetail = () => {
    setIsTaskDetailOpen(false);
    setSelectedTask(null);
  };

  const handleOpenBucketEdit = (bucket: Bucket) => {
    setSelectedBucket(bucket);
    setIsBucketEditOpen(true);
  };

  const handleCloseBucketEdit = () => {
    setIsBucketEditOpen(false);
    setSelectedBucket(null);
  };

  const handleAddBucket = async (name: string, color: string) => {
    try {
      await createBucket(name, color);
    } catch (err) {
      console.error('Failed to create bucket:', err);
    }
  };

  const handleViewChange = (view: 'dashboard' | 'board' | 'list' | 'followup') => {
    setCurrentView(view);
  };

  // Calculate follow-up count for header badge
  const getFollowUpCount = () => {
    const now = new Date();
    return tasks.filter(task => {
      if (task.outcome !== 'Pending') return false;
      
      let lastCommentDate: Date;
      if (task.comments.length > 0) {
        const sortedComments = [...task.comments].sort(
          (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
        );
        lastCommentDate = new Date(sortedComments[0].timestamp);
      } else {
        lastCommentDate = new Date(task.createdAt);
      }
      
      const daysSinceLastComment = Math.floor(
        (now.getTime() - lastCommentDate.getTime()) / (1000 * 60 * 60 * 24)
      );
      
      return daysSinceLastComment > 7;
    }).length;
  };

  const renderCurrentView = () => {
    switch (currentView) {
      case 'dashboard':
        return <Dashboard tasks={tasks} buckets={buckets} onOpenTaskDetail={handleOpenTaskDetail} isDark={isDark} />;
      case 'board':
        return (
          <BoardView 
            tasks={tasks} 
            buckets={buckets} 
            onUpdateTask={handleUpdateTask}
            onAddBucket={handleAddBucket}
            onUpdateBucket={handleUpdateBucket}
            onDeleteBucket={handleDeleteBucket}
            onOpenTaskDetail={handleOpenTaskDetail}
            onOpenBucketEdit={handleOpenBucketEdit}
            onCopyTask={handleCopyTask}
            onCreateTask={createTask}
            isDark={isDark}
          />
        );
      case 'list':
        return (
          <ListView 
            tasks={tasks} 
            buckets={buckets} 
            onUpdateTask={handleUpdateTask}
            onOpenTaskDetail={handleOpenTaskDetail}
            onCopyTask={handleCopyTask}
            isDark={isDark}
          />
        );
      case 'followup':
        return (
          <FollowUpDashboard
            tasks={tasks}
            buckets={buckets}
            onOpenTaskDetail={handleOpenTaskDetail}
            isDark={isDark}
          />
        );
      default:
        return <Dashboard tasks={tasks} isDark={isDark} />;
    }
  };

  if (loading) {
    return (
      <div className={`min-h-screen flex items-center justify-center transition-colors duration-200 ${
        isDark 
          ? 'dark bg-gray-900 text-white' 
          : 'bg-gray-50 text-gray-900'
      }`}>
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={`min-h-screen flex items-center justify-center transition-colors duration-200 ${
        isDark 
          ? 'dark bg-gray-900 text-white' 
          : 'bg-gray-50 text-gray-900'
      }`}>
        <div className="text-center">
          <div className="bg-red-100 dark:bg-red-900/20 border border-red-300 dark:border-red-800 rounded-lg p-6 max-w-md">
            <h2 className="text-lg font-semibold text-red-800 dark:text-red-300 mb-2">Database Connection Error</h2>
            <p className="text-red-600 dark:text-red-400 mb-4">{error}</p>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Please make sure Supabase is connected. Click the "Connect to Supabase" button in the top right.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen transition-colors duration-200 ${
      isDark 
        ? 'dark bg-gray-900 text-white' 
        : 'bg-gray-50 text-gray-900'
    }`}>
      <Header
        currentView={currentView}
        onViewChange={handleViewChange}
        isDark={isDark}
        onToggleTheme={toggleTheme}
        followUpCount={getFollowUpCount()}
      />
      
      <main className="transition-colors duration-200">
        {renderCurrentView()}
      </main>

      {/* Task Detail Modal */}
      {selectedTask && (
        <TaskDetailModal
          task={selectedTask}
          buckets={buckets}
          isOpen={isTaskDetailOpen}
          onClose={handleCloseTaskDetail}
          onUpdateTask={handleUpdateTask}
          onDeleteTask={handleDeleteTask}
          isDark={isDark}
        />
      )}

      {/* Bucket Edit Modal */}
      {selectedBucket && (
        <BucketEditModal
          bucket={selectedBucket}
          isOpen={isBucketEditOpen}
          onClose={handleCloseBucketEdit}
          onUpdateBucket={handleUpdateBucket}
          onDeleteBucket={handleDeleteBucket}
          isDark={isDark}
        />
      )}
    </div>
  );
}

export default App;