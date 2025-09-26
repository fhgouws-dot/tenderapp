import React, { useState } from 'react';
import { Calendar, User, Clock, DollarSign, ChevronDown, ChevronUp, Plus, MessageSquare, Edit, Copy, AlertTriangle } from 'lucide-react';
import { Task, ChecklistItem } from '../types';

interface TaskCardProps {
  task: Task;
  onUpdateTask: (taskId: string, updates: Partial<Task>) => void;
  onOpenDetail: (task: Task) => void;
  onCopyTask: (task: Task) => void;
  isDark?: boolean;
}

const TaskCard: React.FC<TaskCardProps> = ({ task, onUpdateTask, onOpenDetail, onCopyTask, isDark = false }) => {
  const [showDetails, setShowDetails] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const [newComment, setNewComment] = useState('');
  const [newChecklistItem, setNewChecklistItem] = useState('');

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'Critical': return 'border-l-red-500 bg-red-50 dark:bg-red-900/20';
      case 'High': return 'border-l-orange-500 bg-orange-50 dark:bg-orange-900/20';
      case 'Medium': return 'border-l-yellow-500 bg-yellow-50 dark:bg-yellow-900/20';
      case 'Low': return 'border-l-green-500 bg-green-50 dark:bg-green-900/20';
      default: return 'border-l-gray-500 bg-gray-50 dark:bg-gray-900/20';
    }
  };

  const getOutcomeColor = (outcome: string) => {
    switch (outcome) {
      case 'Awarded': return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300';
      case 'Panel': return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300';
      case 'Pending': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300';
      case 'Re-Advertised': return 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300';
      case 'Cancelled': return 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-300';
      case 'Unsuccessful': return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-300';
    }
  };

  const calculateDuration = () => {
    const start = new Date(task.startDate);
    const end = new Date(task.endDate);
    const diffTime = Math.abs(end.getTime() - start.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const isOverdue = () => {
    const today = new Date();
    const endDate = new Date(task.endDate);
    return endDate < today && task.percentComplete < 100;
  };

  const needsFollowUp = () => {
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
  const toggleChecklistItem = (checklistId: string) => {
    const updatedChecklist = task.checklist.map(item => 
      item.id === checklistId ? { ...item, completed: !item.completed } : item
    );
    
    const completedItems = updatedChecklist.filter(item => item.completed).length;
    const percentComplete = updatedChecklist.length > 0 
      ? Math.round((completedItems / updatedChecklist.length) * 100) 
      : 0;

    onUpdateTask(task.id, { 
      checklist: updatedChecklist,
      percentComplete
    });
  };

  const addChecklistItem = () => {
    if (!newChecklistItem.trim()) return;
    
    const newItem: ChecklistItem = {
      id: `check-${Date.now()}`,
      text: newChecklistItem.trim(),
      completed: false,
      createdAt: new Date().toISOString()
    };

    onUpdateTask(task.id, {
      checklist: [...task.checklist, newItem]
    });
    setNewChecklistItem('');
  };

  const addComment = () => {
    if (!newComment.trim()) return;

    const comment = {
      id: `comment-${Date.now()}`,
      text: newComment.trim(),
      username: 'Current User', // In a real app, this would come from auth
      timestamp: new Date().toISOString()
    };

    onUpdateTask(task.id, {
      comments: [...task.comments, comment]
    });
    setNewComment('');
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
    <div className={`bg-white dark:bg-gray-800 rounded-lg shadow-md border-l-4 ${getPriorityColor(task.priority)} hover:shadow-lg transition-all duration-200 transform hover:scale-102 cursor-pointer`}>
      {/* Task Header */}
      <div className="p-4 pb-2" onClick={() => onOpenDetail(task)}>
        <div className="flex justify-between items-start mb-3">
          <h3 className="font-semibold text-gray-900 dark:text-white text-lg leading-tight hover:text-blue-600 dark:hover:text-blue-400 transition-colors duration-200">
            {task.name}
          </h3>
          <div className="flex items-center space-x-2">
            {needsFollowUp() && (
              <AlertTriangle className="w-4 h-4 text-red-500" title="Needs follow-up (7+ days since last comment)" />
            )}
            <Edit className="w-4 h-4 text-gray-400 hover:text-blue-600 dark:hover:text-blue-400" />
            <span className={`px-2 py-1 rounded-full text-xs font-medium ${getOutcomeColor(task.outcome)}`}>
              {task.outcome}
            </span>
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
        </div>

        {/* Task Meta Info */}
        <div className="space-y-2 mb-3">
          <div className="flex items-center text-sm text-gray-600 dark:text-gray-300">
            <User className="w-4 h-4 mr-2" />
            <span>{task.assignedTo}</span>
          </div>
          
          <div className="flex items-center justify-between text-sm text-gray-600 dark:text-gray-300">
            <div className="flex items-center">
              <Calendar className="w-4 h-4 mr-2" />
              <span className="font-medium">Due: {formatDate(task.endDate)}</span>
            </div>
            <div className="flex items-center">
              <Clock className="w-4 h-4 mr-1" />
              <span className={isOverdue() ? 'text-red-600 dark:text-red-400 font-medium' : ''}>
                {calculateDuration()} days
              </span>
            </div>
          </div>

          <div className="flex items-center text-xs text-gray-500 dark:text-gray-400">
            <span>Started: {formatDate(task.startDate)}</span>
          </div>

          <div className="flex items-center justify-between text-sm text-gray-600 dark:text-gray-300">
            <div className="flex items-center">
              <DollarSign className="w-4 h-4 mr-2" />
              <span>{task.fee}</span>
            </div>
            <span className="font-medium text-blue-600 dark:text-blue-400">
              {task.percentComplete}% Complete
            </span>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mb-3">
          <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
            <div 
              className="bg-blue-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${task.percentComplete}%` }}
            ></div>
          </div>
        </div>

        {/* Expand/Collapse Button */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            setShowDetails(!showDetails);
          }}
          className="w-full flex items-center justify-center py-2 text-sm text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-md transition-colors duration-200"
        >
          {showDetails ? <ChevronUp className="w-4 h-4 mr-1" /> : <ChevronDown className="w-4 h-4 mr-1" />}
          {showDetails ? 'Hide Details' : 'Show Details'}
        </button>
      </div>

      {/* Expanded Details */}
      {showDetails && (
        <div className="border-t border-gray-200 dark:border-gray-700 p-4 space-y-4" onClick={(e) => e.stopPropagation()}>
          {/* Checklist */}
          <div>
            <h4 className="font-medium text-gray-900 dark:text-white mb-3">
              Checklist ({task.checklist.filter(item => item.completed).length}/{task.checklist.length})
            </h4>
            <div className="space-y-2 mb-3">
              {task.checklist.map((item) => (
                <div key={item.id} className="flex items-center">
                  <input
                    type="checkbox"
                    checked={item.completed}
                    onChange={(e) => {
                      e.stopPropagation();
                      toggleChecklistItem(item.id);
                    }}
                    className="mr-3 w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                  />
                  <span className={`text-sm ${item.completed ? 'text-gray-500 line-through' : 'text-gray-700 dark:text-gray-300'}`}>
                    {item.text}
                  </span>
                </div>
              ))}
            </div>
            
            {/* Add New Checklist Item */}
            <div className="flex gap-2">
              <input
                type="text"
                value={newChecklistItem}
                onChange={(e) => setNewChecklistItem(e.target.value)}
                placeholder="Add new checklist item..."
                onClick={(e) => e.stopPropagation()}
                className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                onKeyPress={(e) => e.key === 'Enter' && addChecklistItem()}
              />
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  addChecklistItem();
                }}
                className="px-3 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors duration-200"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Comments Section */}
          <div>
            <button
              onClick={(e) => {
                e.stopPropagation();
                setShowComments(!showComments);
              }}
              className="flex items-center text-sm text-gray-700 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 mb-2"
            >
              <MessageSquare className="w-4 h-4 mr-2" />
              Comments ({task.comments.length})
            </button>

            {showComments && (
              <div className="space-y-3">
                {/* Existing Comments */}
                <div className="max-h-40 overflow-y-auto space-y-2">
                  {task.comments.map((comment) => (
                    <div key={comment.id} className="bg-gray-50 dark:bg-gray-700 p-3 rounded-md">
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

                {/* Add New Comment */}
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    placeholder="Add a comment..."
                    onClick={(e) => e.stopPropagation()}
                    className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                    onKeyPress={(e) => e.key === 'Enter' && addComment()}
                  />
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      addComment();
                    }}
                    className="px-3 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors duration-200"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default TaskCard;