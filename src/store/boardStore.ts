import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  Task, ColumnId, Assignee, Tag,
  SortMode, ColumnOrder, ColumnSort,
  UndoSnapshot, Filters, Priority,
} from '../types';
import { PRIORITY_ORDER } from '../types';
import {
  generateId, DEFAULT_ASSIGNEES, DEFAULT_TAGS,
  generateSeedTasks, nextColor, nextTagColor, generateRandomTasks,
} from '../utils';

interface BoardState {
  tasks: Record<string, Task>;
  columnOrder: ColumnOrder;
  columnSort: ColumnSort;
  assignees: Assignee[];
  tags: Tag[];
  filters: Filters;
  undoSnapshot: UndoSnapshot | null;
  activePanelTaskId: string | null;

  // Task actions
  addTask: (columnId: ColumnId) => string;
  updateTask: (id: string, patch: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  moveTask: (taskId: string, toColumn: ColumnId, toIndex?: number) => void;
  reorderTask: (columnId: ColumnId, fromIndex: number, toIndex: number) => void;
  generateBulkTasks: (count: number) => void;

  // Assignee actions
  addAssignee: (name: string) => Assignee;

  // Tag actions
  addTag: (name: string) => Tag;

  // Sort
  setColumnSort: (columnId: ColumnId, mode: SortMode) => void;

  // Filters
  setSearch: (search: string) => void;
  setFilterPriorities: (priorities: Priority[]) => void;
  setFilterAssignee: (id: string | null) => void;
  setFilterTag: (id: string | null) => void;
  clearFilters: () => void;

  // Panel
  openPanel: (taskId: string) => void;
  closePanel: () => void;

  // Undo
  undo: () => void;
  clearUndo: () => void;

  // Selectors (computed)
  getFilteredTaskIds: (columnId: ColumnId) => string[];
  getSortedTaskIds: (columnId: ColumnId) => string[];
}

const DEFAULT_FILTERS: Filters = {
  search: '',
  priorities: ['low', 'medium', 'high'],
  assigneeId: null,
  tagId: null,
};

const DEFAULT_SORT: ColumnSort = {
  backlog: 'default',
  inprogress: 'default',
  done: 'default',
};

export const useBoardStore = create<BoardState>()(
  persist(
    (set, get) => ({
      tasks: {},
      columnOrder: { backlog: [], inprogress: [], done: [] },
      columnSort: DEFAULT_SORT,
      assignees: DEFAULT_ASSIGNEES,
      tags: DEFAULT_TAGS,
      filters: DEFAULT_FILTERS,
      undoSnapshot: null,
      activePanelTaskId: null,

      addTask: (columnId) => {
        const id = generateId();
        const task: Task = {
          id,
          title: 'New task',
          description: '',
          priority: 'medium',
          dueDate: null,
          assigneeId: null,
          tagId: null,
          columnId,
          createdAt: new Date().toISOString(),
        };
        set((s) => ({
          tasks: { ...s.tasks, [id]: task },
          columnOrder: {
            ...s.columnOrder,
            [columnId]: [id, ...s.columnOrder[columnId]],
          },
        }));
        return id;
      },

      updateTask: (id, patch) => {
        set((s) => ({
          tasks: {
            ...s.tasks,
            [id]: { ...s.tasks[id], ...patch },
          },
        }));
      },

      deleteTask: (id) => {
        const state = get();
        const task = state.tasks[id];
        if (!task) return;
        const snap: UndoSnapshot = {
          type: 'delete',
          task,
          previousColumnId: task.columnId,
          previousOrder: { ...state.columnOrder },
          message: 'Task deleted. Undo?',
        };
        set((s) => {
          const { [id]: _removed, ...rest } = s.tasks;
          return {
            tasks: rest,
            columnOrder: {
              ...s.columnOrder,
              [task.columnId]: s.columnOrder[task.columnId].filter((tid) => tid !== id),
            },
            undoSnapshot: snap,
            activePanelTaskId: s.activePanelTaskId === id ? null : s.activePanelTaskId,
          };
        });
      },

      moveTask: (taskId, toColumn, toIndex) => {
        const state = get();
        const task = state.tasks[taskId];
        if (!task) return;
        const fromColumn = task.columnId;
        if (fromColumn === toColumn && toIndex === undefined) return;

        const snap: UndoSnapshot = {
          type: 'move',
          task,
          previousColumnId: fromColumn,
          previousOrder: {
            backlog: [...state.columnOrder.backlog],
            inprogress: [...state.columnOrder.inprogress],
            done: [...state.columnOrder.done],
          },
          message: `Moved to ${toColumn === 'backlog' ? 'Backlog' : toColumn === 'inprogress' ? 'In Progress' : 'Done'}. Undo?`,
        };

        set((s) => {
          const fromOrder = s.columnOrder[fromColumn].filter((id) => id !== taskId);
          let toOrder = s.columnOrder[toColumn].filter((id) => id !== taskId);
          if (toIndex !== undefined) {
            toOrder.splice(toIndex, 0, taskId);
          } else {
            toOrder = [...toOrder, taskId];
          }
          return {
            tasks: { ...s.tasks, [taskId]: { ...s.tasks[taskId], columnId: toColumn } },
            columnOrder: {
              ...s.columnOrder,
              [fromColumn]: fromOrder,
              [toColumn]: toOrder,
            },
            undoSnapshot: snap,
          };
        });
      },

      reorderTask: (columnId, fromIndex, toIndex) => {
        if (fromIndex === toIndex) return;
        set((s) => {
          const order = [...s.columnOrder[columnId]];
          const [moved] = order.splice(fromIndex, 1);
          order.splice(toIndex, 0, moved);
          return {
            columnOrder: { ...s.columnOrder, [columnId]: order },
          };
        });
      },

      generateBulkTasks: (count) => {
        const state = get();
        const newTasks = generateRandomTasks(count, state.assignees, state.tags);
        set((s) => {
          const tasksMap: Record<string, Task> = { ...s.tasks };
          const newOrder: ColumnOrder = {
            backlog: [...s.columnOrder.backlog],
            inprogress: [...s.columnOrder.inprogress],
            done: [...s.columnOrder.done],
          };
          for (const t of newTasks) {
            tasksMap[t.id] = t;
            newOrder[t.columnId].push(t.id);
          }
          return { tasks: tasksMap, columnOrder: newOrder };
        });
      },

      addAssignee: (name) => {
        const existing = get().assignees.find(
          (a) => a.name.toLowerCase() === name.toLowerCase()
        );
        if (existing) return existing;
        const a: Assignee = { id: generateId(), name, color: nextColor() };
        set((s) => ({ assignees: [...s.assignees, a] }));
        return a;
      },

      addTag: (name) => {
        const existing = get().tags.find(
          (t) => t.name.toLowerCase() === name.toLowerCase()
        );
        if (existing) return existing;
        const t: Tag = { id: generateId(), name, color: nextTagColor() };
        set((s) => ({ tags: [...s.tags, t] }));
        return t;
      },

      setColumnSort: (columnId, mode) => {
        set((s) => ({
          columnSort: { ...s.columnSort, [columnId]: mode },
        }));
      },

      setSearch: (search) => set((s) => ({ filters: { ...s.filters, search } })),
      setFilterPriorities: (priorities) => set((s) => ({ filters: { ...s.filters, priorities } })),
      setFilterAssignee: (assigneeId) => set((s) => ({ filters: { ...s.filters, assigneeId } })),
      setFilterTag: (tagId) => set((s) => ({ filters: { ...s.filters, tagId } })),
      clearFilters: () => set({ filters: DEFAULT_FILTERS }),

      openPanel: (taskId) => set({ activePanelTaskId: taskId }),
      closePanel: () => set({ activePanelTaskId: null }),

      undo: () => {
        const snap = get().undoSnapshot;
        if (!snap) return;
        set((s) => ({
          tasks: { ...s.tasks, [snap.task.id]: snap.task },
          columnOrder: snap.previousOrder,
          undoSnapshot: null,
        }));
      },

      clearUndo: () => set({ undoSnapshot: null }),

      getFilteredTaskIds: (columnId) => {
        const state = get();
        const { tasks, columnOrder, columnSort, filters } = state;
        let ids = getSortedIds(columnId, columnOrder, columnSort, tasks);

        if (filters.search.trim()) {
          const q = filters.search.toLowerCase();
          ids = ids.filter((id) => tasks[id]?.title.toLowerCase().includes(q));
        }
        if (filters.priorities.length < 3) {
          ids = ids.filter((id) => tasks[id] && filters.priorities.includes(tasks[id].priority));
        }
        if (filters.assigneeId) {
          ids = ids.filter((id) => tasks[id]?.assigneeId === filters.assigneeId);
        }
        if (filters.tagId) {
          ids = ids.filter((id) => tasks[id]?.tagId === filters.tagId);
        }
        return ids;
      },

      getSortedTaskIds: (columnId) => {
        const { tasks, columnOrder, columnSort } = get();
        return getSortedIds(columnId, columnOrder, columnSort, tasks);
      },
    }),
    {
      name: 'sprintdesk-v1',
      partialize: (state) => ({
        tasks: state.tasks,
        columnOrder: state.columnOrder,
        columnSort: state.columnSort,
        assignees: state.assignees,
        tags: state.tags,
      }),
      onRehydrateStorage: () => (state) => {
        if (!state) return;
        const taskCount = Object.keys(state.tasks).length;
        if (taskCount === 0) {
          const seeds = generateSeedTasks(state.assignees, state.tags);
          const tasksMap: Record<string, Task> = {};
          const order: ColumnOrder = { backlog: [], inprogress: [], done: [] };
          for (const t of seeds) {
            tasksMap[t.id] = t;
            order[t.columnId].push(t.id);
          }
          state.tasks = tasksMap;
          state.columnOrder = order;
        }
      },
    }
  )
);

function getSortedIds(
  columnId: ColumnId,
  columnOrder: ColumnOrder,
  columnSort: ColumnSort,
  tasks: Record<string, Task>
): string[] {
  const ids = columnOrder[columnId].filter((id) => tasks[id]);
  const mode = columnSort[columnId];

  if (mode === 'default') return ids;

  const sorted = [...ids];
  if (mode === 'priority') {
    sorted.sort((a, b) => {
      const pa = PRIORITY_ORDER[tasks[a]?.priority ?? 'low'];
      const pb = PRIORITY_ORDER[tasks[b]?.priority ?? 'low'];
      return pa - pb;
    });
  } else if (mode === 'duedate') {
    sorted.sort((a, b) => {
      const da = tasks[a]?.dueDate;
      const db = tasks[b]?.dueDate;
      if (!da && !db) return 0;
      if (!da) return 1;
      if (!db) return -1;
      return new Date(da).getTime() - new Date(db).getTime();
    });
  }
  return sorted;
}
