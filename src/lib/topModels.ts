import type { ProviderKey } from '../components/ProviderIcons';

export type TopModelFilter = 'model' | 'health' | 'costSaved';

export const TOP_MODEL_FILTERS: readonly TopModelFilter[] = ['model', 'health', 'costSaved'];

export interface TopModel {
  id: string;
  name: string;
  /** Two deliberate chart-label lines so every model name stays at two lines. */
  labelLines: readonly [string, string];
  provider: ProviderKey;
  providerName: string;
  requests: number;
  /** Solid bar colour; every ranked model gets its own colour. */
  color: string;
  /** Share of routed requests, rounded to one decimal place. */
  share: number;
  /** Healthy request rate, as an illustrative percentage. */
  health: number;
  /** Estimated cost saved vs. direct provider pricing, in USD. */
  costSaved: number;
}

interface TopModelSeed {
  id: string;
  name: string;
  labelLines: readonly [string, string];
  provider: ProviderKey;
  providerName: string;
  requests: number;
  color: string;
  health: number;
  costSaved: number;
}

// Illustrative 30-day routing data. Replace with the analytics feed when ready.
const TOP_MODEL_SEEDS: readonly TopModelSeed[] = [
  {
    id: 'claude-opus-5-6', name: 'Claude Opus 5.6', labelLines: ['Claude', 'Opus 5.6'],
    provider: 'claude', providerName: 'Anthropic', requests: 268_000, color: '#e58b63',
    health: 99.9, costSaved: 426_000,
  },
  {
    id: 'gpt-6-3-astra', name: 'GPT-6.3 Astra', labelLines: ['GPT-6.3', 'Astra'],
    provider: 'openai', providerName: 'OpenAI', requests: 242_000, color: '#7b8496',
    health: 99.8, costSaved: 389_000,
  },
  {
    id: 'claude-sonnet-5-6', name: 'Claude Sonnet 5.6', labelLines: ['Claude', 'Sonnet 5.6'],
    provider: 'claude', providerName: 'Anthropic', requests: 219_000, color: '#d9a47a',
    health: 99.6, costSaved: 352_000,
  },
  {
    id: 'gemini-4-carbon', name: 'Gemini 4 Carbon', labelLines: ['Gemini 4', 'Carbon'],
    provider: 'gemini', providerName: 'Google', requests: 198_000, color: '#2fb878',
    health: 99.5, costSaved: 318_000,
  },
  {
    id: 'gemini-4-helium', name: 'Gemini 4 Helium', labelLines: ['Gemini 4', 'Helium'],
    provider: 'gemini', providerName: 'Google', requests: 180_000, color: '#3ec6a0',
    health: 99.3, costSaved: 287_000,
  },
  {
    id: 'gpt-5-3-sol', name: 'GPT-5.3 Sol', labelLines: ['GPT-5.3', 'Sol'],
    provider: 'openai', providerName: 'OpenAI', requests: 164_000, color: '#4c8df6',
    health: 99.2, costSaved: 259_000,
  },
  {
    id: 'claude-haiku-5-5', name: 'Claude Haiku 5.5', labelLines: ['Claude', 'Haiku 5.5'],
    provider: 'claude', providerName: 'Anthropic', requests: 150_000, color: '#ee6c7a',
    health: 99.0, costSaved: 234_000,
  },
  {
    id: 'claude-fable-5-3', name: 'Claude Fable 5.3', labelLines: ['Claude', 'Fable 5.3'],
    provider: 'claude', providerName: 'Anthropic', requests: 137_000, color: '#b07cf5',
    health: 98.9, costSaved: 211_000,
  },
  {
    id: 'gemini-4-neon', name: 'Gemini 4 Neon', labelLines: ['Gemini 4', 'Neon'],
    provider: 'gemini', providerName: 'Google', requests: 125_000, color: '#f29e4c',
    health: 98.7, costSaved: 190_000,
  },
  {
    id: 'deepseek-v4-max', name: 'DeepSeek V4 Max', labelLines: ['DeepSeek', 'V4 Max'],
    provider: 'deepseek', providerName: 'DeepSeek', requests: 115_000, color: '#4d6bfe',
    health: 98.6, costSaved: 171_000,
  },
  {
    id: 'qwen3-max', name: 'Qwen3 Max', labelLines: ['Qwen3', 'Max'],
    provider: 'qwen', providerName: 'Qwen', requests: 105_000, color: '#8a7dff',
    health: 98.4, costSaved: 154_000,
  },
  {
    id: 'gpt-5-3-instant', name: 'GPT-5.3 Instant', labelLines: ['GPT-5.3', 'Instant'],
    provider: 'openai', providerName: 'OpenAI', requests: 96_000, color: '#e4574f',
    health: 98.2, costSaved: 138_000,
  },
  {
    id: 'mistral-large-3', name: 'Mistral Large 3', labelLines: ['Mistral', 'Large 3'],
    provider: 'mistral', providerName: 'Mistral AI', requests: 88_000, color: '#f08a3e',
    health: 98.1, costSaved: 124_000,
  },
  {
    id: 'claude-opus-5-2', name: 'Claude Opus 5.2', labelLines: ['Claude', 'Opus 5.2'],
    provider: 'claude', providerName: 'Anthropic', requests: 81_000, color: '#c9a27e',
    health: 97.9, costSaved: 111_000,
  },
  {
    id: 'deepseek-v4-flash', name: 'DeepSeek V4 Flash', labelLines: ['DeepSeek', 'V4 Flash'],
    provider: 'deepseek', providerName: 'DeepSeek', requests: 75_000, color: '#37b7e8',
    health: 97.7, costSaved: 99_000,
  },
  {
    id: 'gemini-4-flash', name: 'Gemini 4 Flash', labelLines: ['Gemini 4', 'Flash'],
    provider: 'gemini', providerName: 'Google', requests: 69_000, color: '#6ed16f',
    health: 97.5, costSaved: 88_000,
  },
  {
    id: 'qwen3-coder', name: 'Qwen3 Coder', labelLines: ['Qwen3', 'Coder'],
    provider: 'qwen', providerName: 'Qwen', requests: 64_000, color: '#9c7aff',
    health: 97.3, costSaved: 78_000,
  },
  {
    id: 'mistral-medium-3-1', name: 'Mistral Medium 3.1', labelLines: ['Mistral', 'Medium 3.1'],
    provider: 'mistral', providerName: 'Mistral AI', requests: 59_000, color: '#e8c15a',
    health: 97.0, costSaved: 70_000,
  },
  {
    id: 'gpt-6-3-mini', name: 'GPT-6.3 Mini', labelLines: ['GPT-6.3', 'Mini'],
    provider: 'openai', providerName: 'OpenAI', requests: 55_000, color: '#5e8fbf',
    health: 96.6, costSaved: 65_000,
  },
  {
    id: 'qwen3-32b', name: 'Qwen3 32B', labelLines: ['Qwen3', '32B'],
    provider: 'qwen', providerName: 'Qwen', requests: 51_000, color: '#59c98b',
    health: 96.1, costSaved: 61_000,
  },
];

export const TOP_MODELS_TOTAL_REQUESTS = TOP_MODEL_SEEDS.reduce((sum, model) => sum + model.requests, 0);

export const TOP_MODELS: readonly TopModel[] = TOP_MODEL_SEEDS.map((model) => ({
  ...model,
  share: Number(((model.requests / TOP_MODELS_TOTAL_REQUESTS) * 100).toFixed(1)),
}));

export const TOP_MODELS_PROVIDER_COUNT = new Set(TOP_MODELS.map((model) => model.providerName)).size;

export const TOP_MODELS_SCALE_STEP = 2;

/** Rounded up to the next scale step so the tallest bar stays below the top grid line. */
export const TOP_MODELS_SCALE_MAX =
  Math.ceil(Math.max(...TOP_MODELS.map((model) => model.share)) / TOP_MODELS_SCALE_STEP) *
  TOP_MODELS_SCALE_STEP;

export const TOP_MODELS_TICKS = Array.from(
  { length: TOP_MODELS_SCALE_MAX / TOP_MODELS_SCALE_STEP + 1 },
  (_, index) => index * TOP_MODELS_SCALE_STEP
);

export const TOP_MODELS_HEALTH_SCALE_MIN = 90;
export const TOP_MODELS_HEALTH_SCALE_MAX = 100;
export const TOP_MODELS_HEALTH_TICKS = [90, 92, 94, 96, 98, 100];

export const TOP_MODELS_COST_SCALE_MAX = 500_000;
export const TOP_MODELS_COST_TICKS = [0, 100_000, 200_000, 300_000, 400_000, 500_000];

export interface TopModelChartSpec {
  min: number;
  max: number;
  ticks: readonly number[];
}

export const TOP_MODEL_CHART_SPECS: Record<TopModelFilter, TopModelChartSpec> = {
  model: { min: 0, max: TOP_MODELS_SCALE_MAX, ticks: TOP_MODELS_TICKS },
  health: { min: TOP_MODELS_HEALTH_SCALE_MIN, max: TOP_MODELS_HEALTH_SCALE_MAX, ticks: TOP_MODELS_HEALTH_TICKS },
  costSaved: { min: 0, max: TOP_MODELS_COST_SCALE_MAX, ticks: TOP_MODELS_COST_TICKS },
};

export function getTopModelValue(model: TopModel, filter: TopModelFilter): number {
  if (filter === 'health') return model.health;
  if (filter === 'costSaved') return model.costSaved;
  return model.share;
}

export function valueToBarPercent(value: number, filter: TopModelFilter): number {
  const spec = TOP_MODEL_CHART_SPECS[filter];
  const percent = ((value - spec.min) / (spec.max - spec.min)) * 100;
  return Math.min(100, Math.max(0, percent));
}

export function topModelBarPercent(model: TopModel, filter: TopModelFilter): number {
  return valueToBarPercent(getTopModelValue(model, filter), filter);
}

export function formatCompactNumber(value: number): string {
  if (value >= 1_000_000) return `${Number((value / 1_000_000).toFixed(2))}M`;
  if (value >= 1_000) return `${Math.round(value / 1_000)}K`;
  return String(value);
}

export function formatCompactDollar(value: number): string {
  if (value === 0) return '$0';
  return `$${formatCompactNumber(value)}`;
}

export function formatTopModelValue(model: TopModel, filter: TopModelFilter): string {
  const value = getTopModelValue(model, filter);
  return filter === 'costSaved' ? formatCompactDollar(value) : `${value.toFixed(1)}%`;
}

export function formatTopModelTick(filter: TopModelFilter, value: number): string {
  return filter === 'costSaved' ? formatCompactDollar(value) : `${value}%`;
}
