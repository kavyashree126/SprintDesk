import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useBoardStore } from '../../store/boardStore';
import { debounce } from '../../utils';
import type { Priority } from '../../types';
import styles from './FilterBar.module.css';

const PRIORITIES: { value: Priority; label: string }[] = [
  { value: 'high', label: 'High' },
  { value: 'medium', label: 'Medium' },
  { value: 'low', label: 'Low' },
];

export function FilterBar() {
  const filters = useBoardStore((s) => s.filters);
  const assignees = useBoardStore((s) => s.assignees);
  const tags = useBoardStore((s) => s.tags);
  const setSearch = useBoardStore((s) => s.setSearch);
  const setFilterPriorities = useBoardStore((s) => s.setFilterPriorities);
  const setFilterAssignee = useBoardStore((s) => s.setFilterAssignee);
  const setFilterTag = useBoardStore((s) => s.setFilterTag);
  const clearFilters = useBoardStore((s) => s.clearFilters);
  const generateBulkTasks = useBoardStore((s) => s.generateBulkTasks);

  const [localSearch, setLocalSearch] = useState(filters.search);

  const debouncedSearch = useRef(
    debounce((v: unknown) => setSearch(v as string), 300)
  ).current;

  useEffect(() => {
    if (filters.search === '') setLocalSearch('');
  }, [filters.search]);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setLocalSearch(e.target.value);
    debouncedSearch(e.target.value);
  };

  const togglePriority = (p: Priority) => {
    const cur = filters.priorities;
    if (cur.includes(p)) {
      if (cur.length === 1) return; // keep at least one
      setFilterPriorities(cur.filter((x) => x !== p));
    } else {
      setFilterPriorities([...cur, p]);
    }
  };

  const activeFilterCount = [
    localSearch.trim() ? 1 : 0,
    filters.priorities.length < 3 ? 1 : 0,
    filters.assigneeId ? 1 : 0,
    filters.tagId ? 1 : 0,
  ].reduce((a, b) => a + b, 0);

  // Ctrl+Shift+G to generate 200 tasks
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.shiftKey && e.key === 'G') {
        e.preventDefault();
        generateBulkTasks(200);
      }
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [generateBulkTasks]);

  return (
    <div className={styles.bar}>
      {/* Search */}
      <div className={styles.searchWrapper}>
        <span className={styles.searchIcon}>⌕</span>
        <input
          className={styles.search}
          type="text"
          placeholder="Search tasks…"
          value={localSearch}
          onChange={handleSearchChange}
          aria-label="Search tasks"
        />
        {localSearch && (
          <button
            className={styles.clearSearch}
            onClick={() => { setLocalSearch(''); setSearch(''); }}
            aria-label="Clear search"
          >×</button>
        )}
      </div>

      {/* Priority filters */}
      <div className={styles.priorityGroup}>
        {PRIORITIES.map((p) => (
          <button
            key={p.value}
            className={`${styles.priBtn} ${styles[`pri_${p.value}`]} ${filters.priorities.includes(p.value) ? styles.priBtnActive : ''}`}
            onClick={() => togglePriority(p.value)}
            aria-pressed={filters.priorities.includes(p.value)}
          >
            {p.label}
          </button>
        ))}
      </div>

      {/* Assignee filter */}
      <select
        className={styles.select}
        value={filters.assigneeId ?? ''}
        onChange={(e) => setFilterAssignee(e.target.value || null)}
        aria-label="Filter by assignee"
      >
        <option value="">All Assignees</option>
        {assignees.map((a) => (
          <option key={a.id} value={a.id}>{a.name}</option>
        ))}
      </select>

      {/* Tag filter */}
      <select
        className={styles.select}
        value={filters.tagId ?? ''}
        onChange={(e) => setFilterTag(e.target.value || null)}
        aria-label="Filter by tag"
      >
        <option value="">All Tags</option>
        {tags.map((t) => (
          <option key={t.id} value={t.id}>{t.name}</option>
        ))}
      </select>

      {/* Clear filters */}
      {activeFilterCount > 0 && (
        <button className={styles.clearBtn} onClick={clearFilters}>
          Clear {activeFilterCount > 0 ? `(${activeFilterCount})` : ''}
        </button>
      )}
    </div>
  );
}
