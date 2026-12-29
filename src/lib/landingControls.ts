export type LandingStatus = 'coming_soon' | 'register';

export interface UIControls {
  github_visible: boolean;
  google_visible: boolean;
  landing_status: LandingStatus;
}

export const DEFAULT_LANDING_STATUS: LandingStatus = 'coming_soon';
export const DEFAULT_CONSOLE_ORIGIN = 'http://localhost:3010';

function isLoopbackHost(hostname: string): boolean {
  return hostname === 'localhost' || hostname === '127.0.0.1' || hostname === '[::1]';
}

export function validateConsoleOrigin(
  raw: string | undefined,
  isProd: boolean,
): string | null {
  const trimmed = raw?.trim();
  if (!trimmed) {
    return isProd ? null : DEFAULT_CONSOLE_ORIGIN;
  }
  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return null;
  }
  if (
    parsed.username ||
    parsed.password ||
    parsed.pathname !== '/' ||
    parsed.search ||
    parsed.hash
  ) {
    return null;
  }
  if (parsed.protocol === 'https:') {
    return parsed.origin;
  }
  if (!isProd && parsed.protocol === 'http:' && isLoopbackHost(parsed.hostname)) {
    return parsed.origin;
  }
  return null;
}

export function buildConsoleAuthUrl(
  action: 'signin' | 'signup',
  rawOrigin?: string,
  isProd = false,
): string | null {
  const origin = validateConsoleOrigin(rawOrigin, isProd);
  if (!origin) return null;
  return `${origin}${action === 'signin' ? '/sign-in' : '/sign-up'}`;
}

export function parseUiControls(value: unknown): UIControls | null {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return null;
  }
  const record = value as Record<string, unknown>;
  if (
    typeof record.github_visible !== 'boolean' ||
    typeof record.google_visible !== 'boolean'
  ) {
    return null;
  }
  if (
    record.landing_status !== 'coming_soon' &&
    record.landing_status !== 'register'
  ) {
    return null;
  }
  return {
    github_visible: record.github_visible,
    google_visible: record.google_visible,
    landing_status: record.landing_status,
  };
}

export async function fetchLandingControls(
  signal?: AbortSignal,
): Promise<UIControls> {
  const response = await fetch('/api/v1/ui-controls', {
    method: 'GET',
    credentials: 'omit',
    cache: 'no-store',
    signal,
  });
  if (!response.ok) {
    throw new Error(`UI controls request failed with status ${response.status}`);
  }
  const payload: unknown = await response.json();
  const parsed = parseUiControls(payload);
  if (!parsed) {
    throw new Error('Malformed UI controls payload');
  }
  return parsed;
}
