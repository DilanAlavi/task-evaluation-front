export enum TaskStatus {
    PENDING = "pending",
    IN_PROGRESS = "in_progress", 
    COMPLETED = "completed",
    CANCELLED = "cancelled"
  }
export interface LoadingState {
    isLoading: boolean;
    error: string | null;
  }
export interface Task {
    id: number;
    name: string;
    due_date: string; 
    status: TaskStatus;
  }
  
