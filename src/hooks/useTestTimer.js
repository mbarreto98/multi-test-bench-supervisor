import { useState, useRef, useCallback, useEffect } from 'react';

export function useTestTimer(onTimeout) {
  const [elapsed, setElapsed] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isActive, setIsActive] = useState(false);
  const intervalRef = useRef(null);
  const onTimeoutRef = useRef(onTimeout);
  onTimeoutRef.current = onTimeout;

  const start = useCallback((durationSeconds) => {
    setDuration(durationSeconds);
    setElapsed(0);
    setIsActive(true);
  }, []);

  const stop = useCallback(() => {
    setIsActive(false);
    clearInterval(intervalRef.current);
    intervalRef.current = null;
  }, []);

  const reset = useCallback(() => {
    stop();
    setElapsed(0);
  }, [stop]);

  useEffect(() => {
    if (!isActive) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
      return;
    }

    intervalRef.current = setInterval(() => {
      setElapsed((prev) => {
        const next = prev + 1;
        if (next >= duration) {
          clearInterval(intervalRef.current);
          intervalRef.current = null;
          setIsActive(false);
          onTimeoutRef.current?.();
          return duration;
        }
        return next;
      });
    }, 1000);

    return () => clearInterval(intervalRef.current);
  }, [isActive, duration]);

  return {
    elapsed,
    remaining: Math.max(0, duration - elapsed),
    duration,
    isActive,
    start,
    stop,
    reset,
  };
}
