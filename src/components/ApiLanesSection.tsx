import { Fragment, useMemo, useState } from 'react';
import { HugeiconsIcon } from '@hugeicons/react';
import { Copy01Icon, Tick02Icon } from '@hugeicons/core-free-icons';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { CopyStatus, useCopy } from './CopyButton';
import { useLocale } from '../lib/locale';
import { LocalizedText } from './LocalizedText';
import {
  API_LANES,
  tokenizeCurl,
  type ApiLaneId,
  type CurlTokenKind,
} from '@/src/lib/phkayLogic';

const TOKEN_CLASSES: Record<CurlTokenKind, string> = {
  plain: '',
  curl: 'terminal-curl',
  flag: 'terminal-flag',
  gateway: 'terminal-gateway',
  key: 'terminal-key',
  string: 'terminal-string',
  literal: 'terminal-literal',
  punctuation: 'terminal-punctuation',
};

export function ApiLanesSection() {
  const { copy } = useLocale();
  const [laneId, setLaneId] = useState<ApiLaneId>('chat');
  const lane = API_LANES.find(({ id }) => id === laneId) ?? API_LANES[0];
  const tokens = useMemo(() => tokenizeCurl(lane.command), [lane.command]);
  const { status: copyStatus, copy: handleCopy } = useCopy(lane.command);

  return (
    <div className="about-shell">
      <div className="page-shell">
        <section
          className="about content-section api-section"
          id="apis"
          aria-labelledby="apis-title"
        >
          <div className="section-heading">
              <h2 id="apis-title"><LocalizedText>{c => c.apiLanes.title}</LocalizedText></h2>
              <p><LocalizedText>{c => c.apiLanes.description}</LocalizedText></p>
            </div>

            <Tabs
              value={laneId}
              orientation="vertical"
              onValueChange={(next) => setLaneId(next as ApiLaneId)}
              className="api-layout"
            >
              <TabsList
                aria-label={copy.apiLanes.endpointsAria}
                className="lane-list !grid !h-auto !w-full !items-stretch !justify-stretch bg-transparent p-0"
              >
                {API_LANES.map((item) => (
                  <TabsTrigger
                    key={item.id}
                    value={item.id}
                    className="flex !h-auto !w-full flex-col !items-start !justify-start gap-1.5 rounded-[9px] border border-border bg-card px-[17px] py-[15px] text-left whitespace-normal transition-colors hover:border-input hover:bg-hover data-active:border-faint data-active:bg-secondary data-active:text-foreground dark:data-active:border-faint dark:data-active:bg-secondary"
                  >
                    <span className="font-heading text-[15px] font-semibold text-foreground">
                      <LocalizedText>{c => c.apiLanes.lanes[item.id]}</LocalizedText>
                    </span>
                    <code className="font-mono text-[12px] [overflow-wrap:anywhere] text-ember">
                      {item.endpoint.split(':').map((part, i) => (i ? <Fragment key={part}><wbr />:{part}</Fragment> : part))}
                    </code>
                    <span className="text-[13px] font-normal text-muted-foreground">
                      <LocalizedText>{c => c.apiLanes.laneSubtitle}</LocalizedText>
                    </span>
                  </TabsTrigger>
                ))}
              </TabsList>

              <figure className="code-sample">
                <figcaption className="code-window-bar">
                  <span className="window-controls" aria-hidden="true">
                    <span />
                    <span />
                    <span />
                  </span>
                  <span className="code-window-title">
                    <LocalizedText>{c => c.apiLanes.lanes[lane.id]}</LocalizedText>
                  </span>
                  <div className="flex items-center justify-end gap-2">
                    <span className="code-window-language" aria-hidden="true">
                      bash
                    </span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="xs"
                      onClick={handleCopy}
                      aria-label={copy.apiLanes.copyAria}
                      className="h-6 px-1.5 text-[11px] text-[#b8b8b8] hover:bg-white/10 hover:text-white"
                    >
                      {copyStatus === 'copied' ? (
                        <>
                          <HugeiconsIcon
                            icon={Tick02Icon}
                            size={12}
                            strokeWidth={2}
                            className="size-3 text-[#69d69a]"
                            aria-hidden="true"
                          />
                          <span>{copy.apiLanes.copied}</span>
                        </>
                      ) : (
                        <>
                          <HugeiconsIcon
                            icon={Copy01Icon}
                            size={12}
                            strokeWidth={2}
                            className="size-3"
                            aria-hidden="true"
                          />
                          <span>{copy.apiLanes.copy}</span>
                        </>
                      )}
                    </Button>
                    <CopyStatus
                      status={copyStatus}
                      copiedMessage={copy.apiLanes.copied}
                      blockedMessage={copy.apiLanes.copyBlocked}
                      className="max-w-[220px] text-right text-[11px] leading-tight text-[#ffb184]"
                    />
                  </div>
                </figcaption>

                <pre>
                  <code>
                    {tokens.map((token, idx) => (
                      <span key={idx} className={TOKEN_CLASSES[token.kind]}>{token.text}</span>
                    ))}
                  </code>
                </pre>
              </figure>
            </Tabs>

          <p className="section-note"><LocalizedText>{c => c.apiLanes.note}</LocalizedText></p>
        </section>
      </div>
    </div>
  );
}
