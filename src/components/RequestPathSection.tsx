import { HugeiconsIcon } from '@hugeicons/react';
import {
  CheckListIcon,
  CircleDollarSignIcon,
  GaugeIcon,
  KeyRoundIcon,
  Tick02Icon,
} from '@hugeicons/core-free-icons';
import { CHECK_CARDS, REQUEST_PATH_VIEWS } from '../lib/requestGraph';
import { PhkayMark, ProviderIcon } from './ProviderIcons';
import { TrafficLine, useWorkflowCycle } from './WorkflowPlayback';

const checks = [
  { icon: KeyRoundIcon, short: 'Key access', detail: 'Verify the key’s workspace permissions.' },
  { icon: CheckListIcon, short: 'Models', detail: 'Check the model against the key’s allowlist.' },
  { icon: GaugeIcon, short: 'Rate limits', detail: 'Check the request and token limits.' },
  { icon: CircleDollarSignIcon, short: 'Budget', detail: 'Reserve the estimated cost of the request.' },
];
const runs = REQUEST_PATH_VIEWS.live.cards;
const dispatch = checks.length;
const stages = dispatch + 1;
const stageMs = 1700;

// Each curve meets its card horizontally and enters the hub at a distinct height.
const inputs = [
  'M0 32H8C56 32 31 100 72 114',
  'M0 96H8C32 96 32 123 62 123H72',
  'M0 160H8C32 160 32 133 62 133H72',
  'M0 224H8C56 224 31 156 72 142',
];
const outputs = [
  'M88 114C129 100 104 42.667 152 42.667H160',
  'M88 128H160',
  'M88 142C129 156 104 213.333 152 213.333H160',
];

export function RequestPathSection() {
  const { board, frame, setFrame, moving } = useWorkflowCycle(stages * runs.length, stageMs);
  const stage = frame % stages;
  const route = Math.floor(frame / stages);
  const run = runs[route];

  return (
    <div className="about-shell">
      <div className="page-shell">
        <section className="about agentic-row rp-section" id="request-path" aria-labelledby="request-path-title">
          <div className="agentic-copy">
            <h2 id="request-path-title">Every request follows one clear path.</h2>
            <p>Phkay checks key permissions, model access, rate limits and budget before routing a request to its model.</p>
          </div>
          <figure className="workflow rp-board" ref={board} data-testid="request-path-board">
            <div className="rp-network">
              <div className="rp-rail">
                {CHECK_CARDS.map((card, i) => {
                  const { icon, short } = checks[i];
                  return (
                    <button key={card.id} type="button" className="workflow-node"
                      data-testid={`rp-check-${card.id}`} aria-label={card.name} aria-pressed={stage === i}
                      onClick={() => setFrame(route * stages + i)}>
                      {stage > i
                        ? <HugeiconsIcon icon={Tick02Icon} size={15} strokeWidth={2} className="rp-pass" aria-hidden="true" />
                        : <HugeiconsIcon icon={icon} size={15} strokeWidth={1.7} aria-hidden="true" />}
                      <span>
                        <strong className="rp-long">{card.name}</strong>
                        <strong className="rp-short">{short}</strong>
                        <small>{card.sub}</small>
                      </span>
                    </button>
                  );
                })}
              </div>
              <div className="rp-hub">
                <svg className="workflow-lines" viewBox="0 0 160 256" preserveAspectRatio="none" aria-hidden="true">
                  {inputs.map((path, i) => (
                    <TrafficLine key={path} path={path} active={stage === i} moving={moving} />
                  ))}
                  {outputs.map((path, i) => (
                    <TrafficLine key={path} path={path} active={stage === dispatch && route === i} moving={moving} />
                  ))}
                </svg>
                <PhkayMark className="rp-mark" />
              </div>
              <div className="rp-rail rp-runs">
                {runs.map((card, i) => (
                  <button key={card.id} type="button" className="workflow-node"
                    data-testid={`rp-run-${card.id}`} aria-pressed={route === i && stage === dispatch}
                    onClick={() => setFrame(i * stages + dispatch)}>
                    <ProviderIcon provider={card.provider} />
                    <span><strong>{card.name}</strong><small>{card.model}</small></span>
                  </button>
                ))}
              </div>
            </div>
            <figcaption className="rp-caption">
              <strong>{run.name}</strong>
              <span>{stage === dispatch ? `${run.model} · ${run.status}` : checks[stage].detail}</span>
            </figcaption>
          </figure>
        </section>
      </div>
    </div>
  );
}
