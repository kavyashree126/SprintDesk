import React, { useState, useEffect, useCallback } from 'react';
import { useBoardStore } from '../../store/boardStore';
import { Combobox } from '../Combobox/Combobox';
import type { ColumnId, Priority, Task } from '../../types';
import { COLUMN_IDS, COLUMN_LABELS } from '../../types';
import { getInitials } from '../../utils';
import styles from './TaskPanel.module.css';

const PRIORITY_OPTIONS: { value: Priority; label: string }[] = [
  { value: 'high', label: 'High' },
  { value: 'medium', label: 'Medium' },
  { value: 'low', label: 'Low' },
];

export function TaskPanel() {
  const activePanelTaskId = useBoardStore((s) => s.activePanelTaskId);
  const task = useBoardStore((s) =>
    s.activePanelTaskId ? (s.tasks[s.activePanelTaskId] as Task | undefined) : undefined
  );
  const assignees = useBoardStore((s) => s.assignees);
  const tags = useBoardStore((s) => s.tags);
  const updateTask = useBoardStore((s) => s.updateTask);
  const moveTask = useBoardStore((s) => s.moveTask);
  const closePanel = useBoardStore((s) => s.closePanel);
  const addAssignee = useBoardStore((s) => s.addAssignee);
  const addTag = useBoardStore((s) => s.addTag);

  const [draft, setDraft] = useState<Partial<Task>>({});
  const [hasUnsaved, setHasUnsaved] = useState(false);
  const [focusedField, setFocusedField] = useState<string | null>(null);

  // Sync draft when task changes
  useEffect(() => {
    if (task) {
      setDraft({});
      setHasUnsaved(false);
    }
  }, [task?.id]);

  const current = task ? { ...task, ...draft } : null;

  const patchDraft = (patch: Partial<Task>) => {
    setDraft((d) => ({ ...d, ...patch }));
    setHasUnsaved(true);
  };

  const saveAll = useCallback(() => {
    if (!task || !hasUnsaved) return;
    updateTask(task.id, draft);
    setDraft({});
    setHasUnsaved(false);
  }, [task, draft, hasUnsaved, updateTask]);

  const handleClose = () => {
    if (hasUnsaved) {
      if (window.confirm('You have unsaved changes. Discard them?')) {
        closePanel();
        setDraft({});
        setHasUnsaved(false);
      }
    } else {
      closePanel();
    }
  };

  const handleEscape = useCallback(
    (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (focusedField) {
        (document.activeElement as HTMLElement)?.blur();
        setFocusedField(null);
        return;
      }
      handleClose();
    },
    [focusedField, handleClose]
  );

  useEffect(() => {
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [handleEscape]);

  const handleMove = (toColumn: ColumnId) => {
    if (!task) return;
    if (hasUnsaved) updateTask(task.id, draft);
    moveTask(task.id, toColumn);
    setDraft({});
    setHasUnsaved(false);
    closePanel();
  };

  const otherColumns = task ? COLUMN_IDS.filter((c) => c !== task.columnId) : [];

  const assigneeOptions = assignees.map((a) => ({ id: a.id, label: a.name, color: a.color }));
  const tagOptions = tags.map((t) => ({ id: t.id, label: t.name, color: t.color }));

  if (!activePanelTaskId || !current) return null;

  return (
    <div className={styles.overlay}>
      <div className={styles.panel}>
        {/* Header */}
        <div className={styles.panelHeader}>
          <span className={styles.panelLabel}>Task Detail</span>
          <div className={styles.headerActions}>
            {hasUnsaved && (
              <button className={styles.saveBtn} onClick={saveAll}>Save</button>
            )}
            <button className={styles.closeBtn} onClick={handleClose} aria-label="Close panel">×</button>
          </div>
        </div>

        <div className={styles.body}>
          {/* Title */}
          <div className={styles.field}>
            <label className={styles.label}>Title</label>
            <input
              className={styles.titleInput}
              value={current.title}
              onChange={(e) => patchDraft({ title: e.target.value })}
              onFocus={() => setFocusedField('title')}
              onBlur={() => setFocusedField(null)}
              placeholder="Task title"
            />
          </div>

          {/* Description */}
          <div className={styles.field}>
            <label className={styles.label}>Description</label>
            <textarea
              className={styles.textarea}
              value={current.description}
              onChange={(e) => patchDraft({ description: e.target.value })}
              onFocus={() => setFocusedField('description')}
              onBlur={() => setFocusedField(null)}
              placeholder="Add a description…"
              rows={4}
            />
          </div>

          {/* Priority */}
          <div className={styles.field}>
            <label className={styles.label}>Priority</label>
            <div className={styles.priorityRow}>
              {PRIORITY_OPTIONS.map((p) => (
                <button
                  key={p.value}
                  className={`${styles.priorityBtn} ${styles[`pri_${p.value}`]} ${current.priority === p.value ? styles.priorityActive : ''}`}
                  onClick={() => patchDraft({ priority: p.value })}
                  type="button"
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          {/* Due Date */}
          <div className={styles.field}>
            <label className={styles.label}>Due Date</label>
            <input
              type="date"
              className={styles.dateInput}
              value={current.dueDate ?? ''}
              onChange={(e) => patchDraft({ dueDate: e.target.value || null })}
              onFocus={() => setFocusedField('duedate')}
              onBlur={() => setFocusedField(null)}
            />
          </div>

          {/* Assignee */}
          <div className={styles.field}>
            <label className={styles.label}>Assignee</label>
            <Combobox
              options={assigneeOptions}
              value={current.assigneeId}
              onChange={(id) => patchDraft({ assigneeId: id })}
              onCreateOption={(name) => {
                const a = addAssignee(name);
                patchDraft({ assigneeId: a.id });
              }}
              placeholder="Assign to…"
              renderOption={(opt) => (
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div style={{
                    width: 22, height: 22, borderRadius: '50%',
                    background: opt.color, display: 'flex', alignItems: 'center',
                    justifyContent: 'center', fontSize: 9, fontWeight: 700, color: '#fff',
                    flexShrink: 0,
                  }}>
                    {getInitials(opt.label)}
                  </div>
                  <span>{opt.label}</span>
                </div>
              )}
              renderSelected={(opt) => (
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div style={{
                    width: 20, height: 20, borderRadius: '50%',
                    background: opt.color, display: 'flex', alignItems: 'center',
                    justifyContent: 'center', fontSize: 8, fontWeight: 700, color: '#fff',
                    flexShrink: 0,
                  }}>
                    {getInitials(opt.label)}
                  </div>
                  <span style={{ fontSize: 13, color: 'var(--text-primary)' }}>{opt.label}</span>
                </div>
              )}
            />
          </div>

          {/* Tag */}
          <div className={styles.field}>
            <label className={styles.label}>Tag</label>
            <Combobox
              options={tagOptions}
              value={current.tagId}
              onChange={(id) => patchDraft({ tagId: id })}
              onCreateOption={(name) => {
                const t = addTag(name);
                patchDraft({ tagId: t.id });
              }}
              placeholder="Add a tag…"
              renderOption={(opt) => (
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ width: 10, height: 10, borderRadius: '50%', background: opt.color, display: 'inline-block', flexShrink: 0 }} />
                  <span>{opt.label}</span>
                </div>
              )}
              renderSelected={(opt) => (
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ width: 10, height: 10, borderRadius: '50%', background: opt.color, display: 'inline-block', flexShrink: 0 }} />
                  <span style={{ fontSize: 13, color: 'var(--text-primary)' }}>{opt.label}</span>
                </div>
              )}
            />
          </div>

          {/* Column info + move */}
          <div className={styles.field}>
            <label className={styles.label}>Column</label>
            <div className={styles.columnInfo}>
              <span className={styles.currentColumn}>{COLUMN_LABELS[task!.columnId]}</span>
              <div className={styles.moveBtns}>
                <span className={styles.moveTo}>Move to:</span>
                {otherColumns.map((col) => (
                  <button
                    key={col}
                    className={styles.moveBtn}
                    onClick={() => handleMove(col)}
                    type="button"
                  >
                    {COLUMN_LABELS[col]}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Meta */}
          <div className={styles.meta}>
            <span>Created {new Date(task!.createdAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
