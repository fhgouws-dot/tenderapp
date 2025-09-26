import React, { useState } from 'react';
import { ChevronDown, ChevronRight, Calendar, User, DollarSign, Copy, AlertTriangle } from 'lucide-react';
import { Task, Bucket } from '../types';

interface ListViewProps {
  tasks: Task[];
  buckets: Bucket[];
  onUpdateTask: (taskId: string, updates: Partial<Task>) => void;
  onOpenTaskDetail: (task: Task) => void;
  onCopyTask: (task: Task) => void;
  isDark?: boolean;
}

export default function ListView({ tasks, buckets, onUpdateTask, onOpenTaskDetail, onCopyTask, isDark = false }: ListViewProps) {
  const [expandedTasks, setExpandedTasks] = useState<Set<string>>(new Set());
  const [newComment, setNewComment] = useState<Record<string, string>>({});
  const [newChecklistItem, setNewChecklistItem] = useState<Record<string, string>>({});

  const getBucketName = (bucketId: string) => {
    const bucket = buckets.find(b => b.id === bucketId);
    return bucket?.name || 'Unknown';
  };

  const getBucketColor = (bucketId: string) => {
    const bucket = buckets.find(b => b.id === bucketId);
    return bucket?.color || '#gray';
  };

  const toggleTaskExpansion = (taskId: string) => {
    const newExpanded = new Set(expandedTasks);
    if (newExpanded.has(taskId)) {
      newExpanded.delete(taskId);
    } else {
      newExpanded.add(taskId);
    }
    setExpandedTasks(newExpanded);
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

  const getOutcomeColor = (outcome: string) => {
    switch (outcome) {
      case 'Awarded': return 'text-green-800 bg-green-100 dark:bg-green-900/30 dark:text-green-300';
      case 'Panel': return 'text-blue-800 bg-blue-100 dark:bg-blue-900/30 dark:text-blue-300';
      case 'Pending': return 'text-yellow-800 bg-yellow-100 dark:bg-yellow-900/30 dark:text-yellow-300';
      case 'Re-Advertised': return 'text-purple-800 bg-purple-100 dark:bg-purple-900/30 dark:text-purple-300';
      case 'Cancelled': return 'text-gray-800 bg-gray-100 dark:bg-gray-900/30 dark:text-gray-300';
      case 'Unsuccessful': return 'text-red-800 bg-red-100 dark:bg-red-900/30 dark:text-red-300';
      default: return 'text-gray-800 bg-gray-100 dark:bg-gray-900/30 dark:text-gray-300';
    }
  };

  const calculateDuration = (startDate: string, endDate: string) => {
    const start = new Date(startDate);
    const end = new Date(endDate);
    const diffTime = Math.abs(end.getTime() - start.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const isOverdue = (endDate: string, percentComplete: number) => {
    const today = new Date();
    const end = new Date(endDate);
    return end < today && percentComplete < 100;
  };

  const needsFollowUp = (task: Task) => {
    if (task.outcome !== 'Pending') return false;
    
    const now = new Date();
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
  };
  
  const toggleChecklistItem = (taskId: string, checklistId: string) => {
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;

    const updatedChecklist = task.checklist.map(item => 
      item.id === checklistId ? { ...item, completed: !item.completed } : item
    );
    
    const completedItems = updatedChecklist.filter(item => item.completed).length;
    const percentComplete = updatedChecklist.length > 0 
      ? Math.round((completedItems / updatedChecklist.length) * 100) 
      : 0;

    onUpdateTask(taskId, { 
      checklist: updatedChecklist,
      percentComplete
    });
  };

  const addChecklistItem = (taskId: string) => {
    const task = tasks.find(t => t.id === taskId);
    const itemText = newChecklistItem[taskId];
    if (!task || !itemText?.trim()) return;
    
    const newItem = {
      id: `check-${Date.now()}`,
      text: itemText.trim(),
      completed: false,
      createdAt: new Date().toISOString()
    };

    onUpdateTask(taskId, {
      checklist: [...task.checklist, newItem]
    });
    
    setNewChecklistItem(prev => ({ ...prev, [taskId]: '' }));
  };

  const addComment = (taskId: string) => {
    const task = tasks.find(t => t.id === taskId);
    const commentText = newComment[taskId];
    if (!task || !commentText?.trim()) return;

    const comment = {
      id: `comment-${Date.now()}`,
      text: commentText.trim(),
      username: 'Current User',
      timestamp: new Date().toISOString()
    };

    onUpdateTask(taskId, {
      comments: [...task.comments, comment]
    });
    
    setNewComment(prev => ({ ...prev, [taskId]: '' }));
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const formatTimestamp = (timestamp: string) => {
    return new Date(timestamp).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="p-6">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden">
        {/* Header */}
        <div className="bg-gray-50 dark:bg-gray-700 px-6 py-4 border-b border-gray-200 dark:border-gray-600">
          <div className="grid grid-cols-12 gap-4 text-sm font-medium text-gray-700 dark:text-gray-300">
            <div className="col-span-3">Tenders</div>
            <div className="col-span-1">Bucket</div>
            <div className="col-span-2">Assigned To</div>
            <div className="col-span-2">Due Date</div>
            <div className="col-span-1">Priority</div>
            <div className="col-span-1">Fee</div>
            <div className="col-span-1">Outcome</div>
            <div className="col-span-1">Progress</div>
          </div>
        </div>

        {/* Task Rows */}
        <div className="divide-y divide-gray-200 dark:divide-gray-700">
          {tasks.map((task) => {
            const isExpanded = expandedTasks.has(task.id);
            const overdue = isOverdue(task.endDate, task.percentComplete);
            
            return (
              <div key={task.id} className="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors duration-150">
                {/* Main Row */}
                <div 
                  className="px-6 py-4 cursor-pointer"
                  onClick={() => onOpenTaskDetail(task)}
                >
                  <div className="grid grid-cols-12 gap-4 items-center">
                    {/* Task Name */}
                    <div className="col-span-3 flex items-center">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleTaskExpansion(task.id);
                        }}
                        className="mr-2 p-1 hover:bg-gray-100 dark:hover:bg-gray-600 rounded transition-colors duration-200"
                      >
                        {isExpanded ? 
                          <ChevronDown className="w-4 h-4 text-gray-400" /> : 
                          <ChevronRight className="w-4 h-4 text-gray-400" />
                        }
                      </button>
                      <div>
                        <div className="flex items-center space-x-2">
                          <div className="font-medium text-gray-900 dark:text-white hover:text-blue-600 dark:hover:text-blue-400 transition-colors duration-200">
                            {task.name}
                          </div>
                          {needsFollowUp(task) && (
                            <AlertTriangle className="w-4 h-4 text-red-500" title="Needs follow-up (7+ days since last comment)" />
                          )}
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onCopyTask(task);
                            }}
                            className="p-1 text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors duration-200"
                            title="Copy Task"
                          >
                            <Copy className="w-3 h-3" />
                          </button>
                        </div>
                        <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                          Started: {formatDate(task.startDate)}
                        </div>
                      </div>
                    </div>

                    {/* Bucket */}
                    <div className="col-span-1">
                      <div className="flex items-center text-sm">
                        <div 
                          className="w-3 h-3 rounded-full mr-2"
                          style={{ backgroundColor: getBucketColor(task.bucketId) }}
                        ></div>
                        <span className="text-gray-700 dark:text-gray-300 text-xs">
                          {getBucketName(task.bucketId)}
                        </span>
                      </div>
                    </div>

                    {/* Assigned To */}
                    <div className="col-span-2">
                      <div className="flex items-center text-sm text-gray-700 dark:text-gray-300">
                        <User className="w-4 h-4 mr-2" />
                        {task.assignedTo}
                      </div>
                    </div>

                    {/* Due Date */}
                    <div className="col-span-2">
                      <div className="text-sm text-gray-700 dark:text-gray-300">
                        <div className="flex items-center font-medium">
                          <Calendar className="w-4 h-4 mr-1" />
                          {formatDate(task.endDate)}
                        </div>
                        <div className={`text-xs mt-1 ${overdue ? 'text-red-600 dark:text-red-400 font-medium' : 'text-gray-500 dark:text-gray-400'}`}>
                          {overdue ? 'OVERDUE' : `${calculateDuration(task.startDate, task.endDate)} days total`}
                        </div>
                      </div>
                    </div>

                    {/* Priority */}
                    <div className="col-span-1">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(task.priority)}`}>
                        {task.priority}
                      </span>
                    </div>

                    {/* Fee */}
                    <div className="col-span-1">
                      <div className="flex items-center text-sm text-gray-700 dark:text-gray-300">
                        <DollarSign className="w-4 h-4 mr-1" />
                        {task.fee}
                      </div>
                    </div>

                    {/* Outcome */}
                    <div className="col-span-1">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getOutcomeColor(task.outcome)}`}>
                        {task.outcome}
                      </span>
                    </div>

                    {/* Progress */}
                    <div className="col-span-1">
                      <div className="flex flex-col">
                        <span className="text-sm font-medium text-gray-900 dark:text-white">
                          {task.percentComplete}%
                        </span>
                        <div className="w-full bg-gray-200 dark:bg-gray-600 rounded-full h-1.5 mt-1">
                          <div 
                            className="bg-blue-600 h-1.5 rounded-full transition-all duration-300"
                            style={{ width: `${task.percentComplete}%` }}
                          ></div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Expanded Details */}
                {isExpanded && (
                  <div className="px-6 pb-6 bg-gray-50 dark:bg-gray-800/50">
                    <div className="grid md:grid-cols-2 gap-6">
                      {/* Checklist */}
                      <div>
                        <h4 className="font-medium text-gray-900 dark:text-white mb-3">
                          Checklist ({task.checklist.filter(item => item.completed).length}/{task.checklist.length})
                        </h4>
                        <div className="space-y-2 mb-3 max-h-40 overflow-y-auto">
                          {task.checklist.map((item) => (
                            <div key={item.id} className="flex items-center">
                              <input
                                type="checkbox"
                                checked={item.completed}
                                onChange={() => toggleChecklistItem(task.id, item.id)}
                                className="mr-3 w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                                onClick={(e) => e.stopPropagation()}
                              />
                              <span className={`text-sm ${item.completed ? 'text-gray-500 line-through' : 'text-gray-700 dark:text-gray-300'}`}>
                                {item.text}
                              </span>
                            </div>
                          ))}
                        </div>
                        
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={newChecklistItem[task.id] || ''}
                            onChange={(e) => setNewChecklistItem(prev => ({ ...prev, [task.id]: e.target.value }))}
                            placeholder="Add checklist item..."
                            className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                            onKeyPress={(e) => e.key === 'Enter' && addChecklistItem(task.id)}
                            onClick={(e) => e.stopPropagation()}
                          />
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              addChecklistItem(task.id);
                            }}
                            className="px-3 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors duration-200 text-sm"
                          >
                            Add
                          </button>
                        </div>
                      </div>

                      {/* Comments */}
                      <div>
                        <h4 className="font-medium text-gray-900 dark:text-white mb-3">
                          Comments ({task.comments.length})
                        </h4>
                        <div className="space-y-2 mb-3 max-h-40 overflow-y-auto">
                          {task.comments.map((comment) => (
                            <div key={comment.id} className="bg-white dark:bg-gray-700 p-3 rounded-md border border-gray-200 dark:border-gray-600">
                              <div className="flex justify-between items-center mb-1">
                                <span className="text-sm font-medium text-gray-900 dark:text-white">
                                  {comment.username}
                                </span>
                                <span className="text-xs text-gray-500 dark:text-gray-400">
                                  {formatTimestamp(comment.timestamp)}
                                </span>
                              </div>
                              <p className="text-sm text-gray-700 dark:text-gray-300">
                                {comment.text}
                              </p>
                            </div>
                          ))}
                        </div>

                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={newComment[task.id] || ''}
                            onChange={(e) => setNewComment(prev => ({ ...prev, [task.id]: e.target.value }))}
                            placeholder="Add comment..."
                            className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                            onKeyPress={(e) => e.key === 'Enter' && addComment(task.id)}
                            onClick={(e) => e.stopPropagation()}
                          />
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              addComment(task.id);
                            }}
                            className="px-3 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors duration-200 text-sm"
                          >
                            Add
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {tasks.length === 0 && (
          <div className="text-center py-12 text-gray-500 dark:text-gray-400">
            <p>No tasks found</p>
          </div>
        )}
      </div>
    </div>
  );
}