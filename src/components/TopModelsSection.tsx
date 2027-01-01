import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react';
import {
  TOP_MODELS,
  TOP_MODEL_CHART_SPECS,
  TOP_MODEL_FILTERS,
  formatTopModelTick,
  formatTopModelValue,
  topModelBarPercent,
  valueToBarPercent,
} from '../lib/topModels';
import { useLocale } from '../lib/locale';
import { usePrefersReducedMotion } from '../lib/use-prefers-reduced-motion';
import { LocalizedText } from './LocalizedText';
import { ProviderIcon } from './ProviderIcons';

type FilterRowStyle = CSSProperties & {
  '--tm-d': number;
};

type BarColumnStyle = CSSProperties & {
  '--tm-intro-delay': string;
};

const FILTER_COUNT = TOP_MODEL_FILTERS.length;
const FILTER_MOVE_MS = 380;
const FILTER_OFFSETS = [-2, -1, 0, 1, 2] as const;

function wrapIndex(value: number, count: number): number {
  return ((value % count) + count) % count;
}

function filterRowOpacity(visualOffset: number): number {
  if (visualOffset === 0) return 1;
  return Math.abs(visualOffset) === 1 ? 0.46 : 0;
}

export function TopModelsSection() {
  const { copy } = useLocale();
  const text = copy.topModels;
  const prefersReducedMotion = usePrefersReducedMotion();
  const filterRef = useRef<HTMLDivElement | null>(null);
  const figureRef = useRef<HTMLElement | null>(null);
  const timerRef = useRef<number | null>(null);
  const [position, setPosition] = useState(0);
  const [slide, setSlide] = useState(0);
  const [barsEntered, setBarsEntered] = useState(false);

  useEffect(() => () => {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
  }, []);

  // Play the staggered bar-growing intro once, when the plot first scrolls into view.
  useEffect(() => {
    if (barsEntered) return;
    if (prefersReducedMotion) {
      setBarsEntered(true);
      return;
    }

    const figure = figureRef.current;
    if (!figure) return;
    if (!('IntersectionObserver' in window)) {
      setBarsEntered(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        setBarsEntered(true);
        observer.disconnect();
      },
      { threshold: 0.55 }
    );
    observer.observe(figure);
    return () => observer.disconnect();
  }, [barsEntered, prefersReducedMotion]);

  // During a turn, the option one row below the center becomes active for a
  // +1 step; slide is the temporary row offset that drives the wheel motion.
  const activeIndex = wrapIndex(position - slide, FILTER_COUNT);
  const activeFilter = TOP_MODEL_FILTERS[activeIndex] ?? 'model';
  const chartSpec = TOP_MODEL_CHART_SPECS[activeFilter];
  const ticksTopDown = [...chartSpec.ticks].reverse();

  const focusOption = (index: number) => {
    window.requestAnimationFrame(() => {
      filterRef.current
        ?.querySelector<HTMLButtonElement>(`[data-filter-option="${index}"][aria-checked="true"]`)
        ?.focus({ preventScroll: true });
    });
  };

  const changeFilter = (index: number, moveFocus = false) => {
    if (timerRef.current !== null) return;

    const current = wrapIndex(position, FILTER_COUNT);
    if (index === current) return;

    const below = wrapIndex(position + 1, FILTER_COUNT);
    const delta = index === below ? 1 : -1;

    if (prefersReducedMotion) {
      setPosition(position + delta);
      if (moveFocus) focusOption(index);
      return;
    }

    setSlide(-delta);
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      setPosition((value) => value + delta);
      setSlide(0);
      if (moveFocus) focusOption(index);
    }, FILTER_MOVE_MS);
  };

  const handleFilterKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    let target: number | null = null;

    if (event.key === 'ArrowDown') target = wrapIndex(position + 1, FILTER_COUNT);
    else if (event.key === 'ArrowUp') target = wrapIndex(position - 1, FILTER_COUNT);
    else if (event.key === 'Home') target = 0;
    else if (event.key === 'End') target = FILTER_COUNT - 1;

    if (target === null) return;
    event.preventDefault();
    changeFilter(target, true);
  };

  const filterRows = FILTER_OFFSETS.map((offset) => {
    const key = position + offset;
    const optionIndex = wrapIndex(key, FILTER_COUNT);
    const visualOffset = offset + slide;

    return {
      key,
      optionIndex,
      visualOffset,
      isActive: visualOffset === 0,
      isVisible: Math.abs(visualOffset) <= 1,
    };
  });

  return (
    <div className="about-shell">
      <div className="page-shell">
        <section
          className={`about top-models-section${barsEntered ? ' has-entered' : ''}`}
          id="top-models"
          aria-labelledby="top-models-title"
        >
          <header className="tm-head">
            <div className="tm-heading">
              <h2 id="top-models-title"><LocalizedText>{c => c.topModels.title}</LocalizedText></h2>
            </div>

            <div
              ref={filterRef}
              className="tm-filter"
              role="radiogroup"
              aria-label={text.filterAria}
              onKeyDown={handleFilterKeyDown}
            >
              <div className="tm-filter-window">
                {filterRows.map(({ key, optionIndex, visualOffset, isActive, isVisible }) => {
                  const filter = TOP_MODEL_FILTERS[optionIndex] ?? 'model';
                  const style: FilterRowStyle = {
                    '--tm-d': visualOffset,
                    opacity: filterRowOpacity(visualOffset),
                  };

                  return (
                    <button
                      key={key}
                      type="button"
                      role="radio"
                      aria-checked={isActive}
                      aria-hidden={!isVisible || undefined}
                      tabIndex={isActive ? 0 : -1}
                      data-filter-option={optionIndex}
                      className={`tm-filter-option${isActive ? ' is-active' : ''}`}
                      style={style}
                      onClick={() => changeFilter(optionIndex)}
                    >
                      <LocalizedText>{c => c.topModels.filters[filter]}</LocalizedText>
                    </button>
                  );
                })}
              </div>
            </div>

            <p className="tm-subtitle">
              <LocalizedText>{c => c.topModels.subtitles[activeFilter]}</LocalizedText>
            </p>
          </header>

          <figure ref={figureRef} className="tm-figure" aria-label={text.chartAria[activeFilter]}>
            <div className="tm-chart-scroll">
              <div className="tm-chart">
                <div className="tm-yaxis" aria-hidden="true">
                  {ticksTopDown.map((tick) => (
                    <span
                      key={tick}
                      style={{ bottom: `${valueToBarPercent(tick, activeFilter)}%` }}
                    >
                      {formatTopModelTick(activeFilter, tick)}
                    </span>
                  ))}
                </div>
                <div className="tm-plot">
                  <div className="tm-gridlines" aria-hidden="true">
                    {chartSpec.ticks.map((tick) => (
                      <span
                        key={tick}
                        style={{ bottom: `${valueToBarPercent(tick, activeFilter)}%` }}
                      />
                    ))}
                  </div>
                  <ol className="tm-cols">
                    {TOP_MODELS.map((model, index) => (
                      <li
                        key={model.id}
                        className="tm-col"
                        style={{ '--tm-intro-delay': `${index * 42}ms` } as BarColumnStyle}
                        aria-label={`${index + 1}. ${model.name}, ${model.providerName}: ${formatTopModelValue(model, activeFilter)}`}
                      >
                        <span className="tm-bar-area">
                          <span
                            className="tm-bar-track"
                            style={{ height: `${topModelBarPercent(model, activeFilter)}%` }}
                          >
                            <span className="tm-value">
                              {formatTopModelValue(model, activeFilter)}
                            </span>
                            <span
                              className="tm-bar-fill"
                              style={{ backgroundColor: model.color }}
                            />
                          </span>
                        </span>
                        <span className="tm-label">
                          <span className="tm-label-meta">
                            <ProviderIcon provider={model.provider} className="tm-logo" />
                          </span>
                          <strong className="tm-name">
                            <span>{model.labelLines[0]}</span>
                            <span>{model.labelLines[1]}</span>
                          </strong>
                        </span>
                      </li>
                    ))}
                  </ol>
                </div>
              </div>
            </div>
            <p className="tm-swipe-hint"><LocalizedText>{c => c.topModels.swipeHint}</LocalizedText></p>
          </figure>
        </section>
      </div>
    </div>
  );
}
