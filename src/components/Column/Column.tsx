import React, { useState, useRef } from 'react';
import { useBoardStore } from '../../store/boardStore';
import { TaskCard } from '../Card/TaskCard';
import type { ColumnId, SortMode } from '../../types';
import { COLUMN_LABELS } from '../../types';
import styles from './Column.module.css';

interface ColumnProps {
  columnId: ColumnId;
  dragState: DragState | null;
  onDragStart: (taskId: string, sourceColumnId: string, sourceIndex: number) => void;
  onDragEnd: () => void;
  onDrop: (targetColumnId: ColumnId, targetIndex: number) => void;
}

interface DragState {
  taskId: string;
  sourceColumnId: string;
  sourceIndex: number;
}

const SORT_OPTIONS: { value: SortMode; label: string }[] = [
  { value: 'default', label: 'Default' },
  { value: 'priority', label: 'Priority' },
  { value: 'duedate', label: 'Due Date' },
];

const COLUMN_ACCENTS: Record<ColumnId, string> = {
  backlog: 'var(--col-backlog)',
  inprogress: 'var(--col-inprogress)',
  done: 'var(--col-done)',
};

export function Column({ columnId, dragState, onDragStart, onDragEnd, onDrop }: ColumnProps) {
  const taskIds = useBoardStore((s) => s.getFilteredTaskIds(columnId));
  const allTaskIds = useBoardStore((s) => s.columnOrder[columnId]);
  const columnSort = useBoardStore((s) => s.columnSort[columnId]);
  const setColumnSort = useBoardStore((s) => s.setColumnSort);
  const addTask = useBoardStore((s) => s.addTask);
  const openPanel = useBoardStore((s) => s.openPanel);
  const filters = useBoardStore((s) => s.filters);

  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const columnRef = useRef<HTMLDivElement>(null);

  const isFiltered =
    filters.search.trim() ||
    filters.priorities.length < 3 ||
    filters.assigneeId ||
    filters.tagId;

  const handleAddTask = () => {
    const newId = addTask(columnId);
    openPanel(newId);
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setDragOverIndex(index);
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    if (!columnRef.current?.contains(e.relatedTarget as Node)) {
      setIsDragOver(false);
      setDragOverIndex(null);
    }
  };

  const handleDrop = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    setIsDragOver(false);
    setDragOverIndex(null);
    onDrop(columnId, index);
  };

  const handleColumnDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    setDragOverIndex(null);
    if (taskIds.length === 0) {
      onDrop(columnId, 0);
    }
  };

  const accent = COLUMN_ACCENTS[columnId];

  return (
    <div
      className={`${styles.column} ${isDragOver ? styles.dragOver : ''}`}
      ref={columnRef}
      onDragOver={(e) => { if (taskIds.length === 0) { e.preventDefault(); setIsDragOver(true); } }}
      onDragLeave={handleDragLeave}
      onDrop={handleColumnDrop}
    >
      {/* Column header */}
      <div className={styles.header}>
        <div className={styles.titleRow}>
          <span className={styles.dot} style={{ background: accent }} />
          <h2 className={styles.title}>{COLUMN_LABELS[columnId]}</h2>
          <span className={styles.count} style={{ color: accent }}>
            {allTaskIds.length}
          </span>
        </div>
        <div className={styles.controls}>
          <select
            className={styles.sortSelect}
            value={columnSort}
            onChange={(e) => setColumnSort(columnId, e.target.value as SortMode)}
            aria-label={`Sort ${COLUMN_LABELS[columnId]}`}
          >
            {SORT_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
          <button className={styles.addBtn} onClick={handleAddTask} title={`Add task to ${COLUMN_LABELS[columnId]}`}>
            <span>+</span> Add Task
          </button>
        </div>
      </div>

      {/* Card list */}
      <div className={styles.cardList}>
        {taskIds.length === 0 && !isFiltered ? (
          <div
            className={`${styles.emptyState} ${isDragOver ? styles.emptyDragOver : ''}`}
            onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
            onDrop={(e) => { e.preventDefault(); onDrop(columnId, 0); setIsDragOver(false); }}
          >
            <div className={styles.emptyIcon}>📋</div>
            <p>No tasks here.</p>
            <p className={styles.emptyHint}>Click 'Add Task' to get started.</p>
          </div>
        ) : taskIds.length === 0 && isFiltered ? (
          <div className={styles.emptyState}>
            <p className={styles.emptyHint}>No tasks match your filters.</p>
          </div>
        ) : (
          taskIds.map((taskId, index) => (
            <React.Fragment key={taskId}>
              {/* Drop zone before each card */}
              <div
                className={`${styles.dropZone} ${dragOverIndex === index && dragState ? styles.dropZoneActive : ''}`}
                onDragOver={(e) => handleDragOver(e, index)}
                onDragLeave={(e) => { e.stopPropagation(); }}
                onDrop={(e) => handleDrop(e, index)}
              />
              <TaskCard
                taskId={taskId}
                columnIndex={index}
                onDragStart={onDragStart}
                onDragEnd={onDragEnd}
                isDragging={dragState?.taskId === taskId}
              />
            </React.Fragment>
          ))
        )}
        {/* Drop zone at end */}
        {taskIds.length > 0 && (
          <div
            className={`${styles.dropZone} ${dragOverIndex === taskIds.length && dragState ? styles.dropZoneActive : ''}`}
            onDragOver={(e) => handleDragOver(e, taskIds.length)}
            onDragLeave={(e) => { e.stopPropagation(); }}
            onDrop={(e) => handleDrop(e, taskIds.length)}
          />
        )}
      </div>
    </div>
  );
}
