import { useState, useEffect, useRef } from 'react';

const WATCHDOG_TIMEOUT = 3000;

export function useWatchdog() {
  const [isOffline, setIsOffline] = useState(true);
  const timerRef = useRef(null);

  const feed = () => {
    setIsOffline(false);
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setIsOffline(true), WATCHDOG_TIMEOUT);
  };

  useEffect(() => {
    return () => clearTimeout(timerRef.current);
  }, []);

  return { isOffline, feed };
}
