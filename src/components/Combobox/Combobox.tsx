import React, { useState, useRef, useEffect, useCallback } from 'react';
import styles from './Combobox.module.css';

export interface ComboboxOption {
  id: string;
  label: string;
  color?: string;
}

interface ComboboxProps {
  options: ComboboxOption[];
  value: string | null;
  onChange: (id: string | null) => void;
  onCreateOption?: (label: string) => void;
  placeholder?: string;
  renderOption?: (opt: ComboboxOption) => React.ReactNode;
  renderSelected?: (opt: ComboboxOption) => React.ReactNode;
}

export function Combobox({
  options,
  value,
  onChange,
  onCreateOption,
  placeholder = 'Search…',
  renderOption,
  renderSelected,
}: ComboboxProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(-1);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const selectedOption = options.find((o) => o.id === value) ?? null;

  const filtered = options.filter((o) =>
    o.label.toLowerCase().includes(query.toLowerCase())
  );

  const showCreate =
    onCreateOption &&
    query.trim().length > 0 &&
    !options.some((o) => o.label.toLowerCase() === query.trim().toLowerCase());

  const totalItems = filtered.length + (showCreate ? 1 : 0);

  const handleOpen = () => {
    setOpen(true);
    setQuery('');
    setActiveIndex(-1);
  };

  const handleSelect = useCallback(
    (id: string) => {
      onChange(id);
      setOpen(false);
      setQuery('');
    },
    [onChange]
  );

  const handleCreate = useCallback(() => {
    if (onCreateOption && query.trim()) {
      onCreateOption(query.trim());
      setOpen(false);
      setQuery('');
    }
  }, [onCreateOption, query]);

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange(null);
  };

  // Close on outside click
  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
        setQuery('');
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!open) {
      if (e.key === 'Enter' || e.key === 'ArrowDown') {
        handleOpen();
        return;
      }
    }
    if (e.key === 'Escape') {
      setOpen(false);
      setQuery('');
      return;
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((i) => Math.min(i + 1, totalItems - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (activeIndex >= 0 && activeIndex < filtered.length) {
        handleSelect(filtered[activeIndex].id);
      } else if (showCreate && activeIndex === filtered.length) {
        handleCreate();
      }
    }
  };

  return (
    <div className={styles.root} ref={containerRef}>
      <div
        className={`${styles.trigger} ${open ? styles.triggerOpen : ''}`}
        onClick={() => {
          if (!open) {
            handleOpen();
            setTimeout(() => inputRef.current?.focus(), 0);
          }
        }}
      >
        {open ? (
          <input
            ref={inputRef}
            className={styles.input}
            value={query}
            onChange={(e) => { setQuery(e.target.value); setActiveIndex(-1); }}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            autoFocus
          />
        ) : selectedOption ? (
          <div className={styles.selectedRow}>
            {renderSelected ? renderSelected(selectedOption) : (
              <span className={styles.selectedLabel}>{selectedOption.label}</span>
            )}
            <button className={styles.clearBtn} onClick={handleClear} type="button" aria-label="Clear">×</button>
          </div>
        ) : (
          <span className={styles.placeholder}>{placeholder}</span>
        )}
      </div>

      {open && (
        <div className={styles.dropdown}>
          {filtered.length === 0 && !showCreate && (
            <div className={styles.empty}>No results</div>
          )}
          {filtered.map((opt, i) => (
            <div
              key={opt.id}
              className={`${styles.option} ${i === activeIndex ? styles.optionActive : ''}`}
              onMouseDown={(e) => { e.preventDefault(); handleSelect(opt.id); }}
              onMouseEnter={() => setActiveIndex(i)}
            >
              {renderOption ? renderOption(opt) : (
                <span>{opt.label}</span>
              )}
            </div>
          ))}
          {showCreate && (
            <div
              className={`${styles.option} ${styles.createOption} ${activeIndex === filtered.length ? styles.optionActive : ''}`}
              onMouseDown={(e) => { e.preventDefault(); handleCreate(); }}
              onMouseEnter={() => setActiveIndex(filtered.length)}
            >
              <span className={styles.createIcon}>+</span>
              Create "<strong>{query.trim()}</strong>"
            </div>
          )}
        </div>
      )}
    </div>
  );
}
