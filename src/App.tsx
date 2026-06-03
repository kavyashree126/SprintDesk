import React from 'react';
import { Board } from './components/Board/Board';
import { FilterBar } from './components/Filters/FilterBar';
import { TaskPanel } from './components/Panel/TaskPanel';
import { Toast } from './components/Toast/Toast';
import { useBoardStore } from './store/boardStore';
import styles from './App.module.css';

export function App() {
  const activePanelTaskId = useBoardStore((s) => s.activePanelTaskId);
  const filters = useBoardStore((s) => s.filters);
  const clearFilters = useBoardStore((s) => s.clearFilters);

  const isFiltered =
    filters.search.trim() ||
    filters.priorities.length < 3 ||
    filters.assigneeId ||
    filters.tagId;

  return (
    <div className={`${styles.app} ${activePanelTaskId ? styles.panelOpen : ''}`}>
      {/* Header */}
      <header className={styles.header}>
        <div className={styles.logo}>
          <span className={styles.logoMark}>▣</span>
          <span className={styles.logoText}>SprintDesk</span>
        </div>
        <div className={styles.headerRight}>
          <span className={styles.hint}>Ctrl+Shift+G → generate 200 tasks</span>
        </div>
      </header>

      {/* Filter bar */}
      <FilterBar />

      {/* Board area */}
      <div className={styles.boardArea}>
        <Board />
      </div>

      {/* Side panel */}
      {activePanelTaskId && <TaskPanel />}

      {/* Toast */}
      <Toast />
    </div>
  );
}
