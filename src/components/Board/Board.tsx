import React, { useState, useCallback } from 'react';
import { Column } from '../Column/Column';
import { useBoardStore } from '../../store/boardStore';
import type { ColumnId } from '../../types';
import { COLUMN_IDS } from '../../types';
import styles from './Board.module.css';

interface DragState {
  taskId: string;
  sourceColumnId: string;
  sourceIndex: number;
}

export function Board() {
  const moveTask = useBoardStore((s) => s.moveTask);
  const reorderTask = useBoardStore((s) => s.reorderTask);
  const getFilteredTaskIds = useBoardStore((s) => s.getFilteredTaskIds);
  const columnSort = useBoardStore((s) => s.columnSort);

  const [dragState, setDragState] = useState<DragState | null>(null);

  const handleDragStart = useCallback(
    (taskId: string, sourceColumnId: string, sourceIndex: number) => {
      setDragState({ taskId, sourceColumnId, sourceIndex });
    },
    []
  );

  const handleDragEnd = useCallback(() => {
    setDragState(null);
  }, []);

  const handleDrop = useCallback(
    (targetColumnId: ColumnId, targetIndex: number) => {
      if (!dragState) return;
      const { taskId, sourceColumnId, sourceIndex } = dragState;

      if (targetColumnId === sourceColumnId) {
        // Reorder within column only if sort is default
        if (columnSort[targetColumnId] === 'default') {
          let adjustedIndex = targetIndex;
          if (targetIndex > sourceIndex) adjustedIndex = targetIndex - 1;
          reorderTask(targetColumnId, sourceIndex, adjustedIndex);
        }
      } else {
        moveTask(taskId, targetColumnId, targetIndex);
      }
      setDragState(null);
    },
    [dragState, moveTask, reorderTask, columnSort]
  );

  return (
    <div className={styles.board}>
      {COLUMN_IDS.map((colId) => (
        <Column
          key={colId}
          columnId={colId}
          dragState={dragState}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
          onDrop={handleDrop}
        />
      ))}
    </div>
  );
}
