import React, { useState, useEffect } from 'react';
import { X, Save, Trash2 } from 'lucide-react';
import { Bucket } from '../types';

interface BucketEditModalProps {
  bucket: Bucket | null;
  isOpen: boolean;
  onClose: () => void;
  onUpdateBucket: (bucketId: string, updates: Partial<Bucket>) => void;
  onDeleteBucket?: (bucketId: string) => void;
  isDark?: boolean;
}

const BucketEditModal: React.FC<BucketEditModalProps> = ({
  bucket,
  isOpen,
  onClose,
  onUpdateBucket,
  onDeleteBucket,
  isDark = false
}) => {
  const [editedBucket, setEditedBucket] = useState<Bucket | null>(null);
  const [hasChanges, setHasChanges] = useState(false);

  useEffect(() => {
    if (bucket) {
      setEditedBucket(bucket);
      setHasChanges(false);
    }
  }, [bucket]);

  useEffect(() => {
    if (bucket && editedBucket) {
      const hasChanges = JSON.stringify(editedBucket) !== JSON.stringify(bucket);
      setHasChanges(hasChanges);
    }
  }, [editedBucket, bucket]);

  if (!isOpen || !bucket || !editedBucket) return null;

  const handleInputChange = (field: keyof Bucket, value: any) => {
    setEditedBucket(prev => prev ? {
      ...prev,
      [field]: value
    } : null);
  };

  const handleSave = () => {
    if (editedBucket) {
      onUpdateBucket(bucket.id, {
        name: editedBucket.name,
        color: editedBucket.color
      });
      setHasChanges(false);
    }
  };

  const handleClose = () => {
    if (hasChanges) {
      if (window.confirm('You have unsaved changes. Are you sure you want to close?')) {
        setEditedBucket(bucket);
        setHasChanges(false);
        onClose();
      }
    } else {
      onClose();
    }
  };

  const predefinedColors = [
    '#3b82f6', '#059669', '#dc2626', '#7c3aed', '#ea580c', '#0891b2', '#be123c', '#4338ca'
  ];

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-md w-full">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center space-x-3">
            <div 
              className="w-4 h-4 rounded-full"
              style={{ backgroundColor: editedBucket.color }}
            ></div>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
              Edit Bucket
            </h2>
            {hasChanges && (
              <span className="px-2 py-1 bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-300 text-xs rounded-full">
                Unsaved Changes
              </span>
            )}
          </div>
          <div className="flex items-center space-x-2">
            {hasChanges && (
              <button
                onClick={handleSave}
                className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors duration-200"
              >
                <Save className="w-4 h-4" />
                <span>Save</span>
              </button>
            )}
            {onDeleteBucket && !bucket.isDefault && (
              <button
                onClick={() => {
                  if (window.confirm('Are you sure you want to delete this bucket? All tasks in this bucket will need to be moved to another bucket.')) {
                    onDeleteBucket(bucket.id);
                    onClose();
                  }
                }}
                className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-md transition-colors duration-200"
                title="Delete Bucket"
              >
                <Trash2 className="w-5 h-5" />
              </button>
            )}
            <button
              onClick={handleClose}
              className="p-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md transition-colors duration-200"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Bucket Name
            </label>
            <input
              type="text"
              value={editedBucket.name}
              onChange={(e) => handleInputChange('name', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
              placeholder="Enter bucket name..."
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Color
            </label>
            <div className="flex flex-wrap gap-2 mb-3">
              {predefinedColors.map((color) => (
                <button
                  key={color}
                  onClick={() => handleInputChange('color', color)}
                  className={`w-8 h-8 rounded-full border-2 transition-all duration-200 ${
                    editedBucket.color === color 
                      ? 'border-gray-900 dark:border-white scale-110' 
                      : 'border-gray-300 dark:border-gray-600 hover:scale-105'
                  }`}
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>
            <input
              type="color"
              value={editedBucket.color}
              onChange={(e) => handleInputChange('color', e.target.value)}
              className="w-full h-10 border border-gray-300 dark:border-gray-600 rounded-md"
            />
          </div>

          {bucket.isDefault && (
            <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-md p-3">
              <p className="text-sm text-blue-800 dark:text-blue-300">
                This is a default bucket. You can edit its name and color, but it cannot be deleted.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default BucketEditModal;