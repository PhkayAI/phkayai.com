import { useEffect, useRef, useState } from 'react';
import {
  DEFAULT_LANDING_STATUS,
  fetchLandingControls,
  type LandingStatus,
} from '../lib/landingControls';

const REFRESH_INTERVAL_MS = 30_000;

export function useLandingControls(): LandingStatus {
  const [status, setStatus] = useState<LandingStatus>(DEFAULT_LANDING_STATUS);
  const activeControllerRef = useRef<AbortController | null>(null);
  const sequenceRef = useRef(0);

  useEffect(() => {
    let disposed = false;

    const refresh = async () => {
      if (disposed || activeControllerRef.current) {
        return;
      }
      const controller = new AbortController();
      activeControllerRef.current = controller;
      sequenceRef.current += 1;
      const requestSeq = sequenceRef.current;

      try {
        const controls = await fetchLandingControls(controller.signal);
        if (!disposed && requestSeq === sequenceRef.current) {
          setStatus(controls.landing_status);
        }
      } catch {
        if (!disposed && !controller.signal.aborted && requestSeq === sequenceRef.current) {
          setStatus(DEFAULT_LANDING_STATUS);
        }
      } finally {
        if (activeControllerRef.current === controller) {
          activeControllerRef.current = null;
        }
      }
    };

    void refresh();

    const intervalId = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        void refresh();
      }
    }, REFRESH_INTERVAL_MS);

    const handleFocus = () => {
      void refresh();
    };
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        void refresh();
      }
    };
    const handleOnline = () => {
      void refresh();
    };

    window.addEventListener('focus', handleFocus);
    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('online', handleOnline);

    return () => {
      disposed = true;
      window.clearInterval(intervalId);
      window.removeEventListener('focus', handleFocus);
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('online', handleOnline);
      activeControllerRef.current?.abort();
      activeControllerRef.current = null;
    };
  }, []);

  return status;
}
