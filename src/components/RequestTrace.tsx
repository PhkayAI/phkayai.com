import { useLayoutEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { HugeiconsIcon } from '@hugeicons/react';
import {
  ArrowRight01Icon,
  GitBranchIcon,
  SendIcon,
  ShieldCheckIcon,
  Tick02Icon,
} from '@hugeicons/core-free-icons';
import { TRACE_STEPS, type TraceStep } from '../lib/phkayLogic';
import { usePrefersReducedMotion } from '../lib/use-prefers-reduced-motion';
import { ProviderIcon } from './ProviderIcons';
import { useLocale } from '../lib/locale';

type PreviewProps = { step: TraceStep };

function Checks({ step }: PreviewProps) {
  const { requestTrace: text } = useLocale().copy;
  const checks = [
    [text.checks.apiKey, step.target],
    [text.checks.budget, text.held('$0.12')],
    [text.checks.scope, 'production'],
  ];
  return (
    <ul className="audit-checks">
      {checks.map(([label, value]) => (
        <li key={label}>
          <HugeiconsIcon icon={Tick02Icon} size={15} strokeWidth={2} aria-hidden="true" />
          {label}
          <code>{value}</code>
        </li>
      ))}
    </ul>
  );
}

function FirstTry({ step }: PreviewProps) {
  const { firstTry } = useLocale().copy.requestTrace;
  return (
    <div className="audit-plan">
      <div className="audit-model"><ProviderIcon provider="anthropic" />{step.target}</div>
      <ol>
        <li data-action>{firstTry.held}</li>
        <li data-action>{firstTry.sent}</li>
        <li data-action>{firstTry.busy} <code>429</code></li>
      </ol>
    </div>
  );
}

function Fallback({ step }: PreviewProps) {
  const { fallback } = useLocale().copy.requestTrace;
  return (
    <div className="audit-terminal">
      <div>{step.target}</div>
      <div><HugeiconsIcon icon={ArrowRight01Icon} size={15} strokeWidth={2} aria-hidden="true" /><span>{fallback.retry}</span></div>
      <div data-action>{fallback.newHold}</div>
      <div data-action>{fallback.connected}</div>
    </div>
  );
}

function Delivery({ step }: PreviewProps) {
  const { requestTrace: text } = useLocale().copy;
  const input = step.inputTokens ?? 0;
  return (
    <div className="audit-delivery">
      <div className="audit-model"><ProviderIcon provider="anthropic" />{step.target}</div>
      <div className="audit-meter" aria-hidden="true">
        <span style={{ width: `${input / step.tokens * 100}%` }} />
      </div>
      <div className="audit-usage" data-action>
        <span>{text.input(input)}</span>
        <span>{text.output(step.tokens - input)}</span>
      </div>
      <div className="audit-delivered" data-action>
        <HugeiconsIcon icon={Tick02Icon} size={15} strokeWidth={2} aria-hidden="true" />{text.delivered}
      </div>
    </div>
  );
}

const stages = [
  { icon: ShieldCheckIcon, Preview: Checks },
  { icon: SendIcon, Preview: FirstTry },
  { icon: GitBranchIcon, Preview: Fallback },
  { icon: Tick02Icon, Preview: Delivery },
];

function Handoff({ turn }: { turn: boolean }) {
  const straight = 'M0 16H32';
  const routes = turn ? ['M320 0V8Q320 16 312 16H8Q0 16 0 24V32', straight] : [straight];
  return (
    <div className={turn ? 'audit-link audit-turn' : 'audit-link'} aria-hidden="true">
      {routes.map(d => (
        <svg key={d} viewBox={d === straight ? '0 0 32 32' : '0 0 320 32'} preserveAspectRatio="none" fill="none">
          <path d={d} vectorEffect="non-scaling-stroke" />
          <circle r="2" strokeWidth="3" vectorEffect="non-scaling-stroke" opacity="0" />
        </svg>
      ))}
    </div>
  );
}

// Both responsive routes share the same transfer clock, including during resize.
function animateHandoff(sequence: gsap.core.Timeline, link: Element) {
  const routes = Array.from(link.querySelectorAll('svg'), svg => {
    const path = svg.querySelector('path')!;
    return { path, length: path.getTotalLength(), dot: svg.querySelector('circle')! };
  });
  const dots = routes.map(route => route.dot);
  const progress = { value: 0 };
  sequence.set(dots, { opacity: 1 })
    .to(progress, {
      value: 1,
      duration: routes.length > 1 ? 1.2 : .6,
      ease: 'none',
      onUpdate() {
        for (const { path, length, dot } of routes) {
          const { x, y } = path.getPointAtLength(length * progress.value);
          dot.setAttribute('cx', String(x));
          dot.setAttribute('cy', String(y));
        }
      },
    })
    .set(dots, { opacity: 0 });
}

export function RequestTrace() {
  const { copy } = useLocale();
  const grid = useRef<HTMLOListElement>(null);
  const reduced = usePrefersReducedMotion();
  const [active, setActive] = useState(0);

  useLayoutEffect(() => {
    if (reduced) return;
    const board = grid.current!;
    const sequence = gsap.timeline({
      paused: true, repeat: -1,
      defaults: { immediateRender: false },
      onRepeat: () => setActive(0),
    });
    setActive(0);
    board.querySelectorAll<HTMLElement>('.audit-panel').forEach((panel, i) => {
      const start = sequence.duration();
      if (i) sequence.call(() => setActive(i), [], start);
      const checks = panel.querySelectorAll('.audit-checks svg');
      const command = panel.querySelector('.audit-terminal span');
      if (checks.length) {
        sequence.from(checks, {
          opacity: 0, duration: .3, stagger: .55,
        }, start);
      } else {
        if (command) sequence.from(command, { clipPath: 'inset(0 100% 0 0)', ease: 'steps(16)', duration: .7 }, start);
        const delay = command ? .8 : 0;
        sequence.from(panel.querySelectorAll('[data-action]'), {
          opacity: .35, duration: .4, stagger: { amount: 1.2 - delay },
        }, start + delay);
      }
      const link = panel.querySelector('.audit-link');
      if (link) animateHandoff(sequence, link);
    });

    const observer = new IntersectionObserver(([entry]) => sequence.paused(!entry.isIntersecting));
    observer.observe(board);
    return () => {
      observer.disconnect();
      sequence.revert();
    };
  }, [reduced]);

  return (
    <figure className="audit-trace" data-trace>
      <ol className="audit-grid" ref={grid} aria-label={copy.requestTrace.figureAria}>
        {stages.map(({ icon, Preview }, i) => {
          const step = TRACE_STEPS[i];
          const title = copy.requestTrace.stages[i];
          return (
            <li key={step.id} className="audit-panel" data-active={!reduced && active === i}>
              <div className="audit-heading">
                <HugeiconsIcon icon={icon} size={16} strokeWidth={1.7} aria-hidden="true" />
                <h4>{title}</h4>
                <span className="audit-number">{step.step}</span>
              </div>
              <div className="audit-preview"><Preview step={step} /></div>
              <div className="audit-footer">
                <span>{step.latencyMs} ms</span>
                <span>{step.tokens} {copy.requestTrace.tokensLabel}</span>
                <span>{step.settledCost}</span>
              </div>
              {i < stages.length - 1 && <Handoff turn={i === 1} />}
            </li>
          );
        })}
      </ol>
    </figure>
  );
}
