import React from 'react';
import { BarChart3, Calendar, Clock, CheckCircle, AlertTriangle, TrendingUp } from 'lucide-react';
import { Task } from '../types';
import FollowUpDashboard from './FollowUpDashboard';

interface DashboardProps {
  tasks: Task[];
  buckets: any[];
  onOpenTaskDetail: (task: Task) => void;
  isDark?: boolean;
}

const Dashboard: React.FC<DashboardProps> = ({ tasks, buckets, onOpenTaskDetail, isDark = false }) => {
  const calculateStats = () => {
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter(task => task.percentComplete === 100).length;
    const inProgressTasks = tasks.filter(task => task.percentComplete > 0 && task.percentComplete < 100).length;
    
    // Overdue tasks
    const today = new Date();
    const overdueTasks = tasks.filter(task => {
      const endDate = new Date(task.endDate);
      return endDate < today && task.percentComplete < 100;
    }).length;

    // Tasks by outcome
    const tasksByOutcome = tasks.reduce((acc, task) => {
      acc[task.outcome] = (acc[task.outcome] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    // Tasks by priority
    const tasksByPriority = tasks.reduce((acc, task) => {
      acc[task.priority] = (acc[task.priority] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    // Average completion percentage
    const avgCompletion = totalTasks > 0 
      ? Math.round(tasks.reduce((sum, task) => sum + task.percentComplete, 0) / totalTasks)
      : 0;

    return {
      totalTasks,
      completedTasks,
      inProgressTasks,
      overdueTasks,
      tasksByOutcome,
      tasksByPriority,
      avgCompletion
    };
  };

  const stats = calculateStats();

  const outcomes = ['Awarded', 'Panel', 'Pending', 'Re-Advertised', 'Cancelled', 'Unsuccessful'];
  const priorities = ['Critical', 'High', 'Medium', 'Low'];

  const getOutcomeColor = (outcome: string) => {
    switch (outcome) {
      case 'Awarded': return 'text-green-600 bg-green-100 dark:bg-green-900/30 dark:text-green-300';
      case 'Panel': return 'text-blue-600 bg-blue-100 dark:bg-blue-900/30 dark:text-blue-300';
      case 'Pending': return 'text-yellow-600 bg-yellow-100 dark:bg-yellow-900/30 dark:text-yellow-300';
      case 'Re-Advertised': return 'text-purple-600 bg-purple-100 dark:bg-purple-900/30 dark:text-purple-300';
      case 'Cancelled': return 'text-gray-600 bg-gray-100 dark:bg-gray-900/30 dark:text-gray-300';
      case 'Unsuccessful': return 'text-red-600 bg-red-100 dark:bg-red-900/30 dark:text-red-300';
      default: return 'text-gray-600 bg-gray-100 dark:bg-gray-900/30 dark:text-gray-300';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'Critical': return 'text-red-600 bg-red-100 dark:bg-red-900/30 dark:text-red-300';
      case 'High': return 'text-orange-600 bg-orange-100 dark:bg-orange-900/30 dark:text-orange-300';
      case 'Medium': return 'text-yellow-600 bg-yellow-100 dark:bg-yellow-900/30 dark:text-yellow-300';
      case 'Low': return 'text-green-600 bg-green-100 dark:bg-green-900/30 dark:text-green-300';
      default: return 'text-gray-600 bg-gray-100 dark:bg-gray-900/30 dark:text-gray-300';
    }
  };

  return (
    <div className="p-6 space-y-6">
      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Total Tasks */}
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md border-l-4 border-l-blue-500 hover:shadow-lg transition-shadow duration-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Tenders</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.totalTasks}</p>
            </div>
            <div className="bg-blue-100 dark:bg-blue-900/30 p-3 rounded-full">
              <BarChart3 className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            </div>
          </div>
        </div>

        {/* Completed Tasks */}
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md border-l-4 border-l-green-500 hover:shadow-lg transition-shadow duration-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Completed</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.completedTasks}</p>
            </div>
            <div className="bg-green-100 dark:bg-green-900/30 p-3 rounded-full">
              <CheckCircle className="w-6 h-6 text-green-600 dark:text-green-400" />
            </div>
          </div>
        </div>

        {/* In Progress */}
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md border-l-4 border-l-yellow-500 hover:shadow-lg transition-shadow duration-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">In Progress</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.inProgressTasks}</p>
            </div>
            <div className="bg-yellow-100 dark:bg-yellow-900/30 p-3 rounded-full">
              <Clock className="w-6 h-6 text-yellow-600 dark:text-yellow-400" />
            </div>
          </div>
        </div>

        {/* Overdue */}
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md border-l-4 border-l-red-500 hover:shadow-lg transition-shadow duration-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Overdue</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.overdueTasks}</p>
            </div>
            <div className="bg-red-100 dark:bg-red-900/30 p-3 rounded-full">
              <AlertTriangle className="w-6 h-6 text-red-600 dark:text-red-400" />
            </div>
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Tasks by Outcome */}
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
            <TrendingUp className="w-5 h-5 mr-2" />
            Tenders by Outcome
          </h3>
          <div className="space-y-4">
            {outcomes.map((outcome) => {
              const count = stats.tasksByOutcome[outcome] || 0;
              const percentage = stats.totalTasks > 0 ? Math.round((count / stats.totalTasks) * 100) : 0;
              
              return (
                <div key={outcome} className="flex items-center justify-between">
                  <div className="flex items-center flex-1">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium mr-3 ${getOutcomeColor(outcome)}`}>
                      {outcome}
                    </span>
                    <div className="flex-1 bg-gray-200 dark:bg-gray-700 rounded-full h-2 mx-3">
                      <div
                        className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${percentage}%` }}
                      ></div>
                    </div>
                  </div>
                  <span className="text-sm font-medium text-gray-900 dark:text-white min-w-12 text-right">
                    {count} ({percentage}%)
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Tasks by Priority */}
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
            <AlertTriangle className="w-5 h-5 mr-2" />
            Tenders by Priority
          </h3>
          <div className="space-y-4">
            {priorities.map((priority) => {
              const count = stats.tasksByPriority[priority] || 0;
              const percentage = stats.totalTasks > 0 ? Math.round((count / stats.totalTasks) * 100) : 0;
              
              return (
                <div key={priority} className="flex items-center justify-between">
                  <div className="flex items-center flex-1">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium mr-3 ${getPriorityColor(priority)}`}>
                      {priority}
                    </span>
                    <div className="flex-1 bg-gray-200 dark:bg-gray-700 rounded-full h-2 mx-3">
                      <div
                        className="bg-purple-600 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${percentage}%` }}
                      ></div>
                    </div>
                  </div>
                  <span className="text-sm font-medium text-gray-900 dark:text-white min-w-12 text-right">
                    {count} ({percentage}%)
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Progress Overview */}
      <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
          <Calendar className="w-5 h-5 mr-2" />
          Overall Progress
        </h3>
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
            Average Completion
          </span>
          <span className="text-lg font-bold text-blue-600 dark:text-blue-400">
            {stats.avgCompletion}%
          </span>
        </div>
        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3">
          <div
            className="bg-gradient-to-r from-blue-500 to-green-500 h-3 rounded-full transition-all duration-500"
            style={{ width: `${stats.avgCompletion}%` }}
          ></div>
        </div>
        <div className="mt-4 grid grid-cols-3 gap-4 text-center">
          <div className="bg-gray-50 dark:bg-gray-700 p-3 rounded-lg">
            <p className="text-sm text-gray-600 dark:text-gray-400">Not Started</p>
            <p className="text-lg font-bold text-gray-900 dark:text-white">
              {tasks.filter(t => t.percentComplete === 0).length}
            </p>
          </div>
          <div className="bg-gray-50 dark:bg-gray-700 p-3 rounded-lg">
            <p className="text-sm text-gray-600 dark:text-gray-400">In Progress</p>
            <p className="text-lg font-bold text-yellow-600 dark:text-yellow-400">
              {stats.inProgressTasks}
            </p>
          </div>
          <div className="bg-gray-50 dark:bg-gray-700 p-3 rounded-lg">
            <p className="text-sm text-gray-600 dark:text-gray-400">Completed</p>
            <p className="text-lg font-bold text-green-600 dark:text-green-400">
              {stats.completedTasks}
            </p>
          </div>
        </div>
      </div>

      {/* Follow-Up Dashboard */}
      <FollowUpDashboard 
        tasks={tasks} 
        buckets={buckets} 
        onOpenTaskDetail={onOpenTaskDetail} 
        isDark={isDark}
        embedded={false}
      />
    </div>
  );
};

export default Dashboard;