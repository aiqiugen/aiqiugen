export enum TaskPriority {
  LOW = 'Low',
  MEDIUM = 'Medium',
  HIGH = 'High',
}

export enum TaskStatus {
  TODO = 'Todo',
  IN_PROGRESS = 'In Progress',
  COMPLETED = 'Completed',
}

export interface Task {
  id: string;
  title: string;
  description?: string;
  priority: TaskPriority;
  status: TaskStatus;
  createdAt: number;
  estimatedMinutes?: number;
  category?: string;
}

export interface FocusSession {
  id: string;
  taskId: string | null; // null if free focus
  startTime: number;
  endTime: number;
  durationMinutes: number;
  label?: string;
}

export interface AIPlanResponse {
  tasks: {
    originalId: string;
    suggestedPriority: TaskPriority;
    reasoning: string;
    estimatedMinutes: number;
  }[];
  summary: string;
}

export type ViewState = 'dashboard' | 'tasks' | 'timer' | 'analytics';
