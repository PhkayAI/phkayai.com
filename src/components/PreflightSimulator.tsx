import { useState } from 'react';
import { HugeiconsIcon } from '@hugeicons/react';
import { ShieldAlertIcon, ShieldCheckIcon } from '@hugeicons/core-free-icons';
import { Switch } from '@/components/ui/switch';
import { RUN_SCENARIOS, evaluateGuardrails, type GuardKey, type GuardState } from '../lib/phkayLogic';
import { useWorkflowCycle } from './WorkflowPlayback';
import { useLocale } from '../lib/locale';

const initialGuards: GuardState = { allow: true, cap: true, sandbox: true, logs: true };
const guardKeys: GuardKey[] = ['allow', 'cap', 'sandbox', 'logs'];
const initialRun = RUN_SCENARIOS.findIndex(run => run.id === 'runaway');

export function PreflightSimulator() {
  const { copy, locale } = useLocale();
  const [guards, setGuards] = useState(initialGuards);
  const { board, frame, manual, setManual } = useWorkflowCycle(RUN_SCENARIOS.length, 5500, initialRun);
  const run = RUN_SCENARIOS[frame];
  const verdict = evaluateGuardrails(run.id, guards, locale);
  const verdictIcon = verdict.pass ? ShieldCheckIcon : ShieldAlertIcon;
  const hold = Number(run.estimatedHold.slice(1));

  return (
    <figure className="workflow guard-demo" data-guard-panel ref={board} aria-label={copy.preflight.panelAria}>
      <div className="guard-policy">
        <div className="guard-controls">
          {guardKeys.map((key) => {
            const label = copy.preflight.guards[key];
            return (
              <label key={key} data-active={key === verdict.blockedBy}>
                {label}
                <Switch id={`guard-${key}`} checked={guards[key]} aria-label={label}
                  onCheckedChange={value => {
                    const next = { ...guards, [key]: value };
                    setGuards(next);
                    setManual(Object.values(next).includes(false));
                  }} />
              </label>
            );
          })}
        </div>
        <div className="guard-budget" data-over={guards.cap && hold > 1}>
          <small>{copy.preflight.estimatedHold}</small>
          <strong>{run.estimatedHold}</strong>
          <div className="guard-meter" aria-hidden="true">
            <span style={{ width: guards.cap ? `${Math.min(hold, 1) * 100}%` : '0%' }} />
          </div>
          <span>{!guards.cap ? copy.preflight.noRunCap : hold > 1
            ? copy.preflight.overCap((hold - 1).toFixed(2))
            : copy.preflight.remaining((1 - hold).toFixed(2))}</span>
        </div>
      </div>
      <figcaption className="guard-result" data-pass={verdict.pass} aria-live={manual ? 'polite' : 'off'}>
        <HugeiconsIcon icon={verdictIcon} size={19} strokeWidth={1.7} aria-hidden="true" />
        <div>
          <strong>{verdict.title}</strong>
          <p>{verdict.body}</p>
          <small>{verdict.note}</small>
        </div>
      </figcaption>
    </figure>
  );
}
