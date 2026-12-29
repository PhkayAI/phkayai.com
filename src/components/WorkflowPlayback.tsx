import { useEffect, useRef, useState } from 'react';
import { usePrefersReducedMotion } from '../lib/use-prefers-reduced-motion';

export function useWorkflowCycle(count: number, duration: number, initial = 0) {
  const board = useRef<HTMLElement>(null);
  const reduced = usePrefersReducedMotion();
  const [visible, setVisible] = useState(false);
  const [frame, setFrame] = useState(initial);
  const [manual, setManual] = useState(false);
  const moving = visible && !reduced;

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(board.current!);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!moving || manual) return;
    const timer = window.setTimeout(() => setFrame(i => (i + 1) % count), duration);
    return () => window.clearTimeout(timer);
  }, [moving, manual, frame, count, duration]);

  return { board, moving, frame, setFrame, manual, setManual };
}

export function TrafficLine({ path, active, moving }: {
  path: string;
  active: boolean;
  moving: boolean;
}) {
  return (
    <g data-active={active}>
      <path d={path} vectorEffect="non-scaling-stroke" />
      {active && moving && (
        <circle r="2" fill="white" stroke="white" strokeWidth="2" vectorEffect="non-scaling-stroke">
          <animateMotion path={path} dur="1.1s" repeatCount="indefinite" />
        </circle>
      )}
    </g>
  );
}
