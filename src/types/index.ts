export interface Task {
  id: string;
  name: string;
  assignedTo: string;
  startDate: string;
  endDate: string;
  priority: 'Low' | 'Medium' | 'High' | 'Critical';
  fee: string;
  outcome: 'Awarded' | 'Panel' | 'Pending' | 'Re-Advertised' | 'Cancelled' | 'Unsuccessful';
  percentComplete: number;
  bucketId: string;
  checklist: ChecklistItem[];
  comments: Comment[];
  createdAt: string;
  updatedAt: string;
}

export interface ChecklistItem {
  id: string;
  text: string;
  completed: boolean;
  createdAt: string;
}

export interface Comment {
  id: string;
  text: string;
  username: string;
  timestamp: string;
}

export interface Bucket {
  id: string;
  name: string;
  color: string;
  isDefault: boolean;
  createdAt: string;
}

export interface DashboardStats {
  tasksByOutcome: Record<string, number>;
  tasksByStatus: {
    overdue: number;
    completed: number;
    inProgress: number;
  };
  totalTasks: number;
}