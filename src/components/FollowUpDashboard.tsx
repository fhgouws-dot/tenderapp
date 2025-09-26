import React, { useState } from 'react';
import { AlertTriangle, MessageSquare, Calendar, User, Clock, Filter, Search } from 'lucide-react';
import { Task, Bucket } from '../types';

interface FollowUpDashboardProps {
  tasks: Task[];
  buckets: Bucket[];
  onOpenTaskDetail: (task: Task) => void;
  embedded?: boolean;
  isDark?: boolean;
}

interface FollowUpTask extends Task {
  daysSinceLastComment: number;
  lastCommentDate: Date | null;
  lastCommentUser: string;
}

const FollowUpDashboard: React.FC<FollowUpDashboardProps> = ({
  tasks,
  buckets,
  onOpenTaskDetail,
  embedded = false,
  isDark = false
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'days' | 'priority' | 'name'>('days');

  const getFollowUpTasks = (): FollowUpTask[] => {
    const now = new Date();
    const followUpTasks: FollowUpTask[] = [];

    tasks.forEach(task => {
      // Only check pending tasks
      if (task.outcome !== 'Pending') return;

      let lastCommentDate: Date | null = null;
      let lastCommentUser = '';

      // Find the most recent comment
      if (task.comments.length > 0) {
        const sortedComments = [...task.comments].sort(
          (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
        );
        lastCommentDate = new Date(sortedComments[0].timestamp);
        lastCommentUser = sortedComments[0].username;
      } else {
        // If no comments, use task creation date
        lastCommentDate = new Date(task.createdAt);
        lastCommentUser = 'System';
      }

      const daysSinceLastComment = Math.floor(
        (now.getTime() - lastCommentDate.getTime()) / (1000 * 60 * 60 * 24)
      );

      // Flag if more than 7 days
      if (daysSinceLastComment > 7) {
        followUpTasks.push({
          ...task,
          daysSinceLastComment,
          lastCommentDate,
          lastCommentUser
        });
      }
    });

    return followUpTasks;
  };

  const getBucketName = (bucketId: string) => {
    const bucket = buckets.find(b => b.id === bucketId);
    return bucket?.name || 'Unknown';
  };

  const getBucketColor = (bucketId: string) => {
    const bucket = buckets.find(b => b.id === bucketId);
    return bucket?.color || '#gray';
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

  const getUrgencyColor = (days: number) => {
    if (days > 30) return 'text-red-600 bg-red-100 dark:bg-red-900/30 dark:text-red-300';
    if (days > 20) return 'text-orange-600 bg-orange-100 dark:bg-orange-900/30 dark:text-orange-300';
    return 'text-yellow-600 bg-yellow-100 dark:bg-yellow-900/30 dark:text-yellow-300';
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  let followUpTasks = getFollowUpTasks();

  // Apply filters
  if (searchTerm) {
    followUpTasks = followUpTasks.filter(task =>
      task.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      task.assignedTo.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }

  if (priorityFilter !== 'all') {
    followUpTasks = followUpTasks.filter(task => task.priority === priorityFilter);
  }

  // Apply sorting
  followUpTasks.sort((a, b) => {
    switch (sortBy) {
      case 'days':
        return b.daysSinceLastComment - a.daysSinceLastComment;
      case 'priority':
        const priorityOrder = { 'Critical': 4, 'High': 3, 'Medium': 2, 'Low': 1 };
        return (priorityOrder[b.priority as keyof typeof priorityOrder] || 0) - 
               (priorityOrder[a.priority as keyof typeof priorityOrder] || 0);
      case 'name':
        return a.name.localeCompare(b.name);
      default:
        return 0;
    }
  });

  const stats = {
    total: followUpTasks.length,
    critical: followUpTasks.filter(t => t.daysSinceLastComment > 30).length,
    high: followUpTasks.filter(t => t.daysSinceLastComment > 20 && t.daysSinceLastComment <= 30).length,
    medium: followUpTasks.filter(t => t.daysSinceLastComment > 7 && t.daysSinceLastComment <= 20).length
  };

  return (
    <div className={embedded ? "space-y-4" : "p-6 space-y-6"}>
      {/* Header */}
      {!embedded && (
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center">
            <AlertTriangle className="w-6 h-6 mr-2 text-red-500" />
            Follow-Up Dashboard
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Pending tasks requiring follow-up (no comments in 7+ days)
          </p>
        </div>
      </div>
      )}

      {/* Stats Cards */}
      {!embedded && (
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-md border-l-4 border-l-blue-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Follow-ups</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.total}</p>
            </div>
            <MessageSquare className="w-8 h-8 text-blue-500" />
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-md border-l-4 border-l-red-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Critical (30+ days)</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.critical}</p>
            </div>
            <AlertTriangle className="w-8 h-8 text-red-500" />
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-md border-l-4 border-l-orange-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">High (20-30 days)</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.high}</p>
            </div>
            <Clock className="w-8 h-8 text-orange-500" />
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-md border-l-4 border-l-yellow-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Medium (7-20 days)</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.medium}</p>
            </div>
            <Calendar className="w-8 h-8 text-yellow-500" />
          </div>
        </div>
      </div>
      )}

      {/* Filters */}
      {!embedded && (
      <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-md">
        <div className="flex flex-wrap gap-4 items-center">
          <div className="flex items-center space-x-2">
            <Search className="w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search tasks or assignees..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
            />
          </div>

          <div className="flex items-center space-x-2">
            <Filter className="w-4 h-4 text-gray-400" />
            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
            >
              <option value="all">All Priorities</option>
              <option value="Critical">Critical</option>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
          </div>

          <div className="flex items-center space-x-2">
            <span className="text-sm text-gray-600 dark:text-gray-400">Sort by:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'days' | 'priority' | 'name')}
              className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
            >
              <option value="days">Days Since Comment</option>
              <option value="priority">Priority</option>
              <option value="name">Task Name</option>
            </select>
          </div>
        </div>
      </div>
      )}

      {/* Follow-up Tasks List */}
      <div className={embedded ? "" : "bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden"}>
        {followUpTasks.length === 0 ? (
          <div className="text-center py-12">
            <MessageSquare className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
              {stats.total === 0 ? 'No Follow-ups Required' : 'No Tasks Match Filters'}
            </h3>
            <p className="text-gray-600 dark:text-gray-400">
              {stats.total === 0 
                ? 'All pending tasks have recent activity!' 
                : 'Try adjusting your search or filter criteria.'
              }
            </p>
          </div>
        ) : (
          <div className={embedded ? "space-y-2" : "divide-y divide-gray-200 dark:divide-gray-700"}>
            {followUpTasks.map((task) => (
              <div
                key={task.id}
                className={`${embedded ? "p-4 bg-gray-50 dark:bg-gray-700 rounded-lg" : "p-6"} hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer transition-colors duration-150`}
                onClick={() => onOpenTaskDetail(task)}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <div
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: getBucketColor(task.bucketId) }}
                      ></div>
                      <h3 className={`${embedded ? "text-base" : "text-lg"} font-semibold text-gray-900 dark:text-white hover:text-blue-600 dark:hover:text-blue-400 transition-colors duration-200`}>
                        {task.name}
                      </h3>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(task.priority)}`}>
                        {task.priority}
                      </span>
                    </div>

                    <div className="flex items-center space-x-6 text-sm text-gray-600 dark:text-gray-300 mb-3">
                      <div className="flex items-center">
                        <User className="w-4 h-4 mr-1" />
                        <span>{task.assignedTo}</span>
                      </div>
                      <div className="flex items-center">
                        <Calendar className="w-4 h-4 mr-1" />
                        <span>{getBucketName(task.bucketId)}</span>
                      </div>
                      <div className="flex items-center">
                        <span className="font-medium">{task.percentComplete}% Complete</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4 text-sm">
                        <div className="flex items-center text-gray-600 dark:text-gray-300">
                          <MessageSquare className="w-4 h-4 mr-1" />
                          <span>{task.comments.length} comments</span>
                        </div>
                        {task.lastCommentDate && (
                          <div className="text-gray-500 dark:text-gray-400">
                            Last: {formatDate(task.lastCommentDate)} by {task.lastCommentUser}
                          </div>
                        )}
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        <span className={`px-3 py-1 rounded-full text-sm font-medium ${getUrgencyColor(task.daysSinceLastComment)}`}>
                          {task.daysSinceLastComment} days ago
                        </span>
                        <AlertTriangle className={`w-5 h-5 ${
                          task.daysSinceLastComment > 30 ? 'text-red-500' :
                          task.daysSinceLastComment > 20 ? 'text-orange-500' :
                          'text-yellow-500'
                        }`} />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default FollowUpDashboard;