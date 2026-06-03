import React, { useEffect, useRef, useState } from 'react';
import { useBoardStore } from '../../store/boardStore';
import styles from './Toast.module.css';

const DURATION = 5000;

export function Toast() {
  const undoSnapshot = useBoardStore((s) => s.undoSnapshot);
  const undo = useBoardStore((s) => s.undo);
  const clearUndo = useBoardStore((s) => s.clearUndo);
  const [progress, setProgress] = useState(100);
  const startRef = useRef<number>(0);
  const rafRef = useRef<number>(0);
  const timerRef = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => {
    if (!undoSnapshot) {
      setProgress(100);
      return;
    }

    setProgress(100);
    startRef.current = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startRef.current;
      const remaining = Math.max(0, 100 - (elapsed / DURATION) * 100);
      setProgress(remaining);
      if (remaining > 0) {
        rafRef.current = requestAnimationFrame(tick);
      }
    };

    rafRef.current = requestAnimationFrame(tick);

    timerRef.current = setTimeout(() => {
      clearUndo();
    }, DURATION);

    return () => {
      cancelAnimationFrame(rafRef.current);
      clearTimeout(timerRef.current);
    };
  }, [undoSnapshot, clearUndo]);

  if (!undoSnapshot) return null;

  return (
    <div className={styles.toast}>
      <div className={styles.progressBar} style={{ width: `${progress}%` }} />
      <div className={styles.content}>
        <span className={styles.message}>{undoSnapshot.message}</span>
        <button className={styles.undoBtn} onClick={undo}>Undo</button>
        <button className={styles.closeBtn} onClick={clearUndo} aria-label="Dismiss">×</button>
      </div>
    </div>
  );
}
