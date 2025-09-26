import { Task, Bucket } from '../types';

export const defaultBuckets: Bucket[] = [
  {
    id: 'bucket-1',
    name: 'Advert & Kick-Off Meeting',
    color: '#3b82f6',
    isDefault: true,
    createdAt: new Date().toISOString()
  },
  {
    id: 'bucket-2', 
    name: 'Tender Submit',
    color: '#059669',
    isDefault: true,
    createdAt: new Date().toISOString()
  },
  {
    id: 'bucket-3',
    name: 'Review & Analysis',
    color: '#dc2626',
    isDefault: true,
    createdAt: new Date().toISOString()
  },
  {
    id: 'bucket-4',
    name: 'Final Decision',
    color: '#7c3aed',
    isDefault: true,
    createdAt: new Date().toISOString()
  }
];

export const mockTasks: Task[] = [
  {
    id: 'task-1',
    name: 'Client Requirements Analysis',
    assignedTo: 'Sarah Johnson',
    startDate: '2024-01-15',
    endDate: '2024-01-25',
    priority: 'High',
    fee: '15%',
    outcome: 'Pending',
    percentComplete: 75,
    bucketId: 'bucket-1',
    checklist: [
      {
        id: 'check-1',
        text: 'Gather initial requirements',
        completed: true,
        createdAt: '2024-01-15T10:00:00Z'
      },
      {
        id: 'check-2', 
        text: 'Stakeholder interviews',
        completed: true,
        createdAt: '2024-01-16T14:00:00Z'
      },
      {
        id: 'check-3',
        text: 'Documentation review',
        completed: true,
        createdAt: '2024-01-17T09:00:00Z'
      },
      {
        id: 'check-4',
        text: 'Final requirements document',
        completed: false,
        createdAt: '2024-01-18T11:00:00Z'
      }
    ],
    comments: [
      {
        id: 'comment-1',
        text: 'Initial meeting went well. Stakeholders are aligned.',
        username: 'Sarah Johnson',
        timestamp: '2024-01-15T15:30:00Z'
      },
      {
        id: 'comment-2',
        text: 'Need to schedule follow-up with technical team.',
        username: 'Mike Davis',
        timestamp: '2024-01-16T10:15:00Z'
      }
    ],
    createdAt: '2024-01-15T08:00:00Z',
    updatedAt: '2024-01-20T16:45:00Z'
  },
  {
    id: 'task-2',
    name: 'Technical Documentation',
    assignedTo: 'Mike Davis',
    startDate: '2024-01-20',
    endDate: '2024-02-05',
    priority: 'Medium',
    fee: 'R25,000',
    outcome: 'Panel',
    percentComplete: 50,
    bucketId: 'bucket-2',
    checklist: [
      {
        id: 'check-5',
        text: 'Technical specifications',
        completed: true,
        createdAt: '2024-01-20T09:00:00Z'
      },
      {
        id: 'check-6',
        text: 'Architecture diagrams',
        completed: false,
        createdAt: '2024-01-21T13:00:00Z'
      }
    ],
    comments: [],
    createdAt: '2024-01-20T09:00:00Z',
    updatedAt: '2024-01-22T14:30:00Z'
  },
  {
    id: 'task-3',
    name: 'Quality Assurance Testing',
    assignedTo: 'Emma Wilson',
    startDate: '2024-01-10',
    endDate: '2024-01-20',
    priority: 'Critical',
    fee: '12%',
    outcome: 'Awarded',
    percentComplete: 100,
    bucketId: 'bucket-4',
    checklist: [
      {
        id: 'check-7',
        text: 'Test plan creation',
        completed: true,
        createdAt: '2024-01-10T10:00:00Z'
      },
      {
        id: 'check-8',
        text: 'Automated tests setup',
        completed: true,
        createdAt: '2024-01-12T14:00:00Z'
      },
      {
        id: 'check-9',
        text: 'Manual testing completion',
        completed: true,
        createdAt: '2024-01-15T16:00:00Z'
      }
    ],
    comments: [
      {
        id: 'comment-3',
        text: 'All tests passing successfully!',
        username: 'Emma Wilson',
        timestamp: '2024-01-20T17:00:00Z'
      }
    ],
    createdAt: '2024-01-10T08:00:00Z',
    updatedAt: '2024-01-20T17:00:00Z'
  }
];