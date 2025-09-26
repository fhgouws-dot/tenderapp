import React from 'react';
import { Plus, Settings } from 'lucide-react';
import { Task, Bucket } from '../types';
import TaskCard from './TaskCard';

interface BoardViewProps {
  tasks: Task[];
  buckets: Bucket[];
  onUpdateTask: (taskId: string, updates: Partial<Task>) => void;
  onAddBucket: (name: string, color: string) => void;
  onUpdateBucket: (bucketId: string, updates: Partial<Bucket>) => void;
  onDeleteBucket: (bucketId: string) => void;
  onOpenTaskDetail: (task: Task) => void;
  onOpenBucketEdit: (bucket: Bucket) => void;
  onCopyTask: (task: Task) => void;
  onCreateTask: (taskData: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => void;
  isDark?: boolean;
}

const BoardView: React.FC<BoardViewProps> = ({ 
  tasks, 
  buckets, 
  onUpdateTask, 
  onAddBucket, 
  onUpdateBucket,
  onDeleteBucket,
  onOpenTaskDetail, 
  onOpenBucketEdit,
  onCopyTask,
  onCreateTask,
  isDark = false 
}) => {
  const [showAddBucket, setShowAddBucket] = React.useState(false);
  const [newBucketName, setNewBucketName] = React.useState('');
  const [newBucketColor, setNewBucketColor] = React.useState('#3b82f6');
  const [showAddTask, setShowAddTask] = React.useState<string | null>(null);
  const [newTaskName, setNewTaskName] = React.useState('');

  const getTasksForBucket = (bucketId: string) => {
    return tasks.filter(task => task.bucketId === bucketId);
  };

  const handleAddBucket = () => {
    if (newBucketName.trim()) {
      onAddBucket(newBucketName.trim(), newBucketColor);
      setNewBucketName('');
      setNewBucketColor('#3b82f6');
      setShowAddBucket(false);
    }
  };

  const handleAddTask = (bucketId: string) => {
    if (newTaskName.trim()) {
      const today = new Date();
      const nextWeek = new Date(today);
      nextWeek.setDate(today.getDate() + 7);

      const newTask: Omit<Task, 'id' | 'createdAt' | 'updatedAt'> = {
        name: newTaskName.trim(),
        assignedTo: 'Unassigned',
        startDate: today.toISOString().split('T')[0],
        endDate: nextWeek.toISOString().split('T')[0],
        priority: 'Medium',
        fee: '',
        outcome: 'Pending',
        percentComplete: 0,
        bucketId: bucketId,
        checklist: [],
        comments: []
      };

      onCreateTask(newTask);
      setNewTaskName('');
      setShowAddTask(null);
    }
  };
  const predefinedColors = [
    '#3b82f6', '#059669', '#dc2626', '#7c3aed', '#ea580c', '#0891b2', '#be123c', '#4338ca'
  ];

  return (
    <div className="flex gap-6 p-6 overflow-x-auto min-h-screen">
      {buckets.map((bucket) => {
        const bucketTasks = getTasksForBucket(bucket.id);
        
        return (
          <div 
            key={bucket.id} 
            className="min-w-80 bg-gray-50 dark:bg-gray-900 rounded-lg p-4"
          >
            {/* Bucket Header */}
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center">
                <div 
                  className="w-4 h-4 rounded-full mr-3"
                  style={{ backgroundColor: bucket.color }}
                ></div>
                <h2 className="font-semibold text-gray-900 dark:text-white text-lg">
                  {bucket.name}
                </h2>
              </div>
              <div className="flex items-center space-x-2">
                <span className="bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 px-2 py-1 rounded-full text-sm font-medium">
                  {bucketTasks.length}
                </span>
                <button
                  onClick={() => onOpenBucketEdit(bucket)}
                  className="p-1 text-gray-500 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors duration-200"
                  title="Edit Bucket"
                >
                  <Settings className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Tasks */}
            <div className="space-y-4">
              {bucketTasks.length === 0 ? (
                <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                  <p className="text-sm">No tasks in this bucket</p>
                </div>
              ) : (
                bucketTasks.map((task) => (
                  <TaskCard 
                    key={task.id} 
                    task={task} 
                    onUpdateTask={onUpdateTask}
                    onOpenDetail={onOpenTaskDetail}
                    onCopyTask={onCopyTask}
                    isDark={isDark}
                  />
                ))
              )}
            </div>

            {/* Add Task Button */}
            {showAddTask === bucket.id ? (
              <div className="mt-4 bg-white dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-700">
                <input
                  type="text"
                  value={newTaskName}
                  onChange={(e) => setNewTaskName(e.target.value)}
                  placeholder="Enter task name..."
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white mb-3"
                  onKeyPress={(e) => e.key === 'Enter' && handleAddTask(bucket.id)}
                  autoFocus
                />
                <div className="flex gap-2">
                  <button
                    onClick={() => handleAddTask(bucket.id)}
                    className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 transition-colors duration-200 text-sm font-medium"
                  >
                    Add Task
                  </button>
                  <button
                    onClick={() => {
                      setShowAddTask(null);
                      setNewTaskName('');
                    }}
                    className="flex-1 bg-gray-300 dark:bg-gray-600 text-gray-700 dark:text-gray-300 py-2 px-4 rounded-md hover:bg-gray-400 dark:hover:bg-gray-500 transition-colors duration-200 text-sm font-medium"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <button 
                onClick={() => setShowAddTask(bucket.id)}
                className="w-full mt-4 py-3 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg text-gray-500 dark:text-gray-400 hover:border-blue-500 hover:text-blue-500 dark:hover:border-blue-400 dark:hover:text-blue-400 transition-all duration-200 text-sm font-medium"
              >
                + Add Task
              </button>
            )}
          </div>
        );
      })}

      {/* Add New Bucket */}
      <div className="min-w-80">
        {!showAddBucket ? (
          <button
            onClick={() => setShowAddBucket(true)}
            className="w-full h-32 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg text-gray-500 dark:text-gray-400 hover:border-blue-500 hover:text-blue-500 dark:hover:border-blue-400 dark:hover:text-blue-400 transition-all duration-200 flex flex-col items-center justify-center space-y-2"
          >
            <Plus className="w-8 h-8" />
            <span className="font-medium">Add New Bucket</span>
          </button>
        ) : (
          <div className="bg-white dark:bg-gray-800 rounded-lg p-4 shadow-md border border-gray-200 dark:border-gray-700">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Create New Bucket</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Bucket Name
                </label>
                <input
                  type="text"
                  value={newBucketName}
                  onChange={(e) => setNewBucketName(e.target.value)}
                  placeholder="Enter bucket name..."
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                  onKeyPress={(e) => e.key === 'Enter' && handleAddBucket()}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Color
                </label>
                <div className="flex flex-wrap gap-2 mb-2">
                  {predefinedColors.map((color) => (
                    <button
                      key={color}
                      onClick={() => setNewBucketColor(color)}
                      className={`w-8 h-8 rounded-full border-2 transition-all duration-200 ${
                        newBucketColor === color 
                          ? 'border-gray-900 dark:border-white scale-110' 
                          : 'border-gray-300 dark:border-gray-600 hover:scale-105'
                      }`}
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
                <input
                  type="color"
                  value={newBucketColor}
                  onChange={(e) => setNewBucketColor(e.target.value)}
                  className="w-full h-10 border border-gray-300 dark:border-gray-600 rounded-md"
                />
              </div>

              <div className="flex gap-2">
                <button
                  onClick={handleAddBucket}
                  className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 transition-colors duration-200 font-medium"
                >
                  Create Bucket
                </button>
                <button
                  onClick={() => {
                    setShowAddBucket(false);
                    setNewBucketName('');
                    setNewBucketColor('#3b82f6');
                  }}
                  className="flex-1 bg-gray-300 dark:bg-gray-600 text-gray-700 dark:text-gray-300 py-2 px-4 rounded-md hover:bg-gray-400 dark:hover:bg-gray-500 transition-colors duration-200 font-medium"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default BoardView;