export type ColumnId = 'backlog' | 'inprogress' | 'done';

export type Priority = 'low' | 'medium' | 'high';

export interface Assignee {
  id: string;
  name: string;
  color: string;
}

export interface Tag {
  id: string;
  name: string;
  color: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  priority: Priority;
  dueDate: string | null; // ISO date string
  assigneeId: string | null;
  tagId: string | null;
  columnId: ColumnId;
  createdAt: string;
}

export type SortMode = 'default' | 'priority' | 'duedate';

export interface ColumnSort {
  backlog: SortMode;
  inprogress: SortMode;
  done: SortMode;
}

export interface ColumnOrder {
  backlog: string[];
  inprogress: string[];
  done: string[];
}

export interface UndoSnapshot {
  type: 'delete' | 'move';
  task: Task;
  previousColumnId: ColumnId;
  previousOrder: ColumnOrder;
  message: string;
}

export interface Filters {
  search: string;
  priorities: Priority[];
  assigneeId: string | null;
  tagId: string | null;
}

export const COLUMN_LABELS: Record<ColumnId, string> = {
  backlog: 'Backlog',
  inprogress: 'In Progress',
  done: 'Done',
};

export const COLUMN_IDS: ColumnId[] = ['backlog', 'inprogress', 'done'];

export const PRIORITY_ORDER: Record<Priority, number> = {
  high: 0,
  medium: 1,
  low: 2,
};
