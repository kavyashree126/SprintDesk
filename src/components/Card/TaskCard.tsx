import React, { useState, useRef, useEffect } from 'react';
import { useBoardStore } from '../../store/boardStore';
import { formatDate, getInitials, isOverdue } from '../../utils';
import type { Task } from '../../types';
import styles from './TaskCard.module.css';

interface TaskCardProps {
  taskId: string;
  columnIndex: number;
  onDragStart: (taskId: string, sourceColumnId: string, sourceIndex: number) => void;
  onDragEnd: () => void;
  isDragging: boolean;
}

const PRIORITY_LABELS = { high: 'High', medium: 'Medium', low: 'Low' };

export function TaskCard({ taskId, columnIndex, onDragStart, onDragEnd, isDragging }: TaskCardProps) {
  const task = useBoardStore((s) => s.tasks[taskId] as Task | undefined);
  const assignees = useBoardStore((s) => s.assignees);
  const tags = useBoardStore((s) => s.tags);
  const updateTask = useBoardStore((s) => s.updateTask);
  const deleteTask = useBoardStore((s) => s.deleteTask);
  const openPanel = useBoardStore((s) => s.openPanel);
  const activePanelTaskId = useBoardStore((s) => s.activePanelTaskId);

  const [confirmDelete, setConfirmDelete] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editing && inputRef.current) inputRef.current.focus();
  }, [editing]);

  if (!task) return null;

  const assignee = assignees.find((a) => a.id === task.assigneeId);
  const tag = tags.find((t) => t.id === task.tagId);
  const overdue = isOverdue(task.dueDate);
  const isSelected = activePanelTaskId === taskId;

  const handleDoubleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setEditTitle(task.title);
    setEditing(true);
  };

  const saveTitle = () => {
    if (editTitle.trim()) updateTask(taskId, { title: editTitle.trim() });
    setEditing(false);
  };

  const handleTitleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') saveTitle();
    if (e.key === 'Escape') setEditing(false);
  };

  const handleCardClick = (e: React.MouseEvent) => {
    if (confirmDelete) return;
    const t = e.target as HTMLElement;
    if (t.closest('[data-no-panel]')) return;
    openPanel(taskId);
  };

  return (
    <div
      className={`${styles.card} ${isDragging ? styles.dragging : ''} ${isSelected ? styles.selected : ''}`}
      draggable={!editing}
      onDragStart={(e) => {
        e.dataTransfer.effectAllowed = 'move';
        onDragStart(taskId, task.columnId, columnIndex);
      }}
      onDragEnd={onDragEnd}
      onClick={handleCardClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => { if (e.key === 'Enter') openPanel(taskId); }}
      aria-label={`Task: ${task.title}`}
    >
      {/* Priority + Tag row */}
      <div className={styles.topRow}>
        <span className={`${styles.priorityBadge} ${styles[`priority_${task.priority}`]}`}>
          {PRIORITY_LABELS[task.priority]}
        </span>
        {tag && (
          <span className={styles.tagBadge} style={{ background: `${tag.color}22`, color: tag.color, borderColor: `${tag.color}44` }}>
            {tag.name}
          </span>
        )}
      </div>

      {/* Title */}
      {editing ? (
        <input
          ref={inputRef}
          className={styles.titleInput}
          value={editTitle}
          onChange={(e) => setEditTitle(e.target.value)}
          onBlur={saveTitle}
          onKeyDown={handleTitleKeyDown}
          data-no-panel
          onClick={(e) => e.stopPropagation()}
        />
      ) : (
        <p className={styles.title} onDoubleClick={handleDoubleClick}>{task.title}</p>
      )}

      {/* Footer */}
      <div className={styles.footer}>
        <div className={styles.footerLeft}>
          {task.dueDate && (
            <span className={`${styles.dueDate} ${overdue ? styles.dueDateOverdue : ''}`}>
              {formatDate(task.dueDate)}
            </span>
          )}
        </div>
        <div className={styles.footerRight}>
          {assignee && (
            <div
              className={styles.avatar}
              style={{ background: assignee.color }}
              title={assignee.name}
            >
              {getInitials(assignee.name)}
            </div>
          )}
        </div>
      </div>

      {/* Delete button (hover) */}
      {!confirmDelete ? (
        <button
          className={styles.deleteBtn}
          data-no-panel
          onClick={(e) => { e.stopPropagation(); setConfirmDelete(true); }}
          aria-label="Delete task"
          title="Delete"
        >
          ×
        </button>
      ) : (
        <div className={styles.deleteConfirm} data-no-panel onClick={(e) => e.stopPropagation()}>
          <span>Delete this task?</span>
          <button className={styles.confirmYes} onClick={() => deleteTask(taskId)}>Yes</button>
          <button className={styles.confirmNo} onClick={() => setConfirmDelete(false)}>Cancel</button>
        </div>
      )}
    </div>
  );
}
