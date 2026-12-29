import { useLayoutEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { HugeiconsIcon } from '@hugeicons/react';
import {
  ArrowRight01Icon,
  GitBranchIcon,
  SendIcon,
  ShieldCheckIcon,
  SquareTerminalIcon,
  Tick02Icon,
} from '@hugeicons/core-free-icons';
import { AGENT_TRACE_STEPS, type AgentTraceStep } from '../lib/phkayLogic';
import { usePrefersReducedMotion } from '../lib/use-prefers-reduced-motion';
import { ProviderIcon } from './ProviderIcons';
import { useLocale } from '../lib/locale';

type PreviewProps = { step: AgentTraceStep };

function AccessChecks({ step }: PreviewProps) {
  const { copy } = useLocale();
  const checks = [
    [copy.agentTrace.checks.apiKey, step.target],
    [copy.agentTrace.checks.budget, copy.agentTrace.stepValues[step.id]?.budgetHold ?? step.details.budgetHold],
    [copy.agentTrace.checks.accessScope, 'workspace:prod'],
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

function TaskPlan({ step }: PreviewProps) {
  const { copy } = useLocale();
  return (
    <div className="audit-plan">
      <div className="audit-model"><ProviderIcon provider="anthropic" />{step.target}</div>
      <ol>
        <li data-action>{copy.agentTrace.planActions.analyze}</li>
        <li data-action>{copy.agentTrace.planActions.selectRepo}</li>
        <li data-action>{copy.agentTrace.planActions.prepare} <code>search_symbols()</code></li>
      </ol>
    </div>
  );
}

function SearchTerminal({ step }: PreviewProps) {
  const { copy } = useLocale();
  return (
    <div className="audit-terminal">
      <div>{step.target}</div>
      <div><HugeiconsIcon icon={ArrowRight01Icon} size={15} strokeWidth={2} aria-hidden="true" /><span>search_symbols()</span></div>
      <div data-action>{copy.agentTrace.readOnlySandbox}</div>
      <div data-action>{copy.agentTrace.stepValues[step.id]?.matchedFiles ?? step.details.breakdown[1].value}</div>
    </div>
  );
}

function Delivery({ step }: PreviewProps) {
  const { copy } = useLocale();
  const input = parseInt(step.details.breakdown[0].value, 10);
  return (
    <div className="audit-delivery">
      <div className="audit-model"><ProviderIcon provider="openai" />{step.target}</div>
      <div className="audit-meter" aria-hidden="true">
        <span style={{ width: `${input / step.tokens * 100}%` }} />
      </div>
      <div className="audit-usage" data-action>
        <span>{copy.agentTrace.input(input)}</span>
        <span>{copy.agentTrace.output(step.tokens - input)}</span>
      </div>
      <div className="audit-delivered" data-action>
        <HugeiconsIcon icon={Tick02Icon} size={15} strokeWidth={2} aria-hidden="true" />{copy.agentTrace.delivered}
      </div>
    </div>
  );
}

const stages = [
  { icon: ShieldCheckIcon, Preview: AccessChecks },
  { icon: GitBranchIcon, Preview: TaskPlan },
  { icon: SquareTerminalIcon, Preview: SearchTerminal },
  { icon: SendIcon, Preview: Delivery },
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

export function AgentTrace() {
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
      <ol className="audit-grid" ref={grid} aria-label={copy.agentTrace.figureAria}>
        {stages.map(({ icon, Preview }, i) => {
          const step = AGENT_TRACE_STEPS[i];
          const title = copy.agentTrace.stages[i];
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
                <span>{step.tokens} {copy.agentTrace.tokensLabel}</span>
                <span>{step.details.settledCost}</span>
              </div>
              {i < stages.length - 1 && <Handoff turn={i === 1} />}
            </li>
          );
        })}
      </ol>
    </figure>
  );
}
