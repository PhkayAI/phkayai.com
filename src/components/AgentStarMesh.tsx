import { HugeiconsIcon } from '@hugeicons/react';
import { FolderSearchIcon, RefreshCwIcon, Route01Icon, Wrench01Icon } from '@hugeicons/core-free-icons';
import { demoModels } from '../lib/demoModels';
import { PhkayMark, ProviderIcon } from './ProviderIcons';
import { TrafficLine, useWorkflowCycle } from './WorkflowPlayback';
import { useLocale } from '../lib/locale';

const routes = [
  {
    id: 'planner', icon: Route01Icon,
    model: demoModels.opus.name, provider: 'anthropic', company: 'Anthropic',
  },
  {
    id: 'router', icon: Wrench01Icon,
    model: demoModels.gpt.name, provider: 'openai', company: 'OpenAI',
  },
  {
    id: 'context', icon: FolderSearchIcon,
    model: demoModels.gemini.name, provider: 'gemini', company: 'Google',
  },
  {
    id: 'failover', icon: RefreshCwIcon,
    model: demoModels.sonnet.name, provider: 'anthropic', company: 'Anthropic',
  },
] as const;

export function AgentStarMesh() {
  const { copy } = useLocale();
  const { board, moving, frame, setFrame } = useWorkflowCycle(routes.length, 3600);
  const route = routes[frame];
  const routeCopy = copy.modelMap.routes[route.id];

  return (
    <figure className="workflow model-map" ref={board} data-mesh-board aria-label={copy.modelMap.boardAria}>
      <div className="model-roles">
        {routes.map(({ id, icon }, i) => (
          <button key={id} type="button" className="workflow-node" data-mesh-card={id}
            aria-pressed={frame === i} onClick={() => setFrame(i)}>
            <HugeiconsIcon icon={icon} size={18} strokeWidth={1.7} aria-hidden="true" />
            <strong>{copy.modelMap.routes[id].name}</strong>
          </button>
        ))}
      </div>
      <div className="model-links" aria-hidden="true">
        <svg className="workflow-lines" viewBox="0 0 480 112" preserveAspectRatio="none">
          {routes.map(({ id }, i) => {
            const x = 60 + i * 120;
            const path = `M${x} 0C${x} 55 240 10 240 65V112`;
            return <TrafficLine key={id} path={path} active={frame === i} moving={moving} />;
          })}
        </svg>
        <PhkayMark className="model-junction" />
      </div>
      <figcaption className="model-target">
        <div className="model-identity">
          <ProviderIcon provider={route.provider} className="size-6" />
          <div><strong>{route.model}</strong><small>{route.company}</small></div>
          <div className="model-signal" aria-hidden="true" data-moving={moving}>
            {[4, 10, 16, 8, 20, 12, 6].map((height, i) => (
              <span key={height} style={{ height, animationDelay: `-${i * .17}s` }} />
            ))}
          </div>
        </div>
        <p>{routeCopy.task}</p>
      </figcaption>
    </figure>
  );
}
