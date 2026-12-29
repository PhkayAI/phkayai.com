import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import type { IncomingMessage, ServerResponse } from 'http';
import path from 'path';
import { defineConfig, loadEnv, type ProxyOptions } from 'vite';

const UI_CONTROLS_PATH = '/api/v1/ui-controls';
const UI_CONTROLS_PROXY_KEY = '^/api/v1/ui-controls$';
const DEFAULT_CONSOLE_TARGET = 'http://localhost:3010';

function resolveConsoleTarget(raw: string | undefined): string {
  const trimmed = raw?.trim();
  if (!trimmed) return DEFAULT_CONSOLE_TARGET;
  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    throw new Error(`Invalid VITE_CONSOLE_ORIGIN: ${trimmed}`);
  }
  const loopback =
    parsed.hostname === 'localhost' ||
    parsed.hostname === '127.0.0.1' ||
    parsed.hostname === '[::1]';
  if (
    parsed.username ||
    parsed.password ||
    parsed.pathname !== '/' ||
    parsed.search ||
    parsed.hash ||
    !(parsed.protocol === 'https:' || (parsed.protocol === 'http:' && loopback))
  ) {
    throw new Error(`Unsupported VITE_CONSOLE_ORIGIN: ${trimmed}`);
  }
  return parsed.origin;
}

function uiControlsGuardMiddleware(
  req: IncomingMessage,
  res: ServerResponse,
  next: (err?: unknown) => void,
) {
  const rawUrl = req.url ?? '';
  const [pathname, query] = rawUrl.split('?');
  if (pathname !== UI_CONTROLS_PATH) {
    next();
    return;
  }
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.statusCode = 405;
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ error: { code: 'METHOD_NOT_ALLOWED' } }));
    return;
  }
  if (query !== undefined) {
    res.statusCode = 400;
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ error: { code: 'SCHEMA_INVALID' } }));
    return;
  }
  next();
}

function createUiControlsProxy(target: string): Record<string, ProxyOptions> {
  return {
    [UI_CONTROLS_PROXY_KEY]: {
      target,
      changeOrigin: true,
      configure(proxy) {
        proxy.on('proxyReq', (proxyReq) => {
          proxyReq.removeHeader('cookie');
          proxyReq.removeHeader('authorization');
        });
        proxy.on('proxyRes', (proxyRes) => {
          delete proxyRes.headers['set-cookie'];
          proxyRes.headers['cache-control'] = 'no-store';
        });
      },
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, __dirname, 'VITE_');
  const consoleTarget = resolveConsoleTarget(
    env.VITE_CONSOLE_ORIGIN ?? process.env.VITE_CONSOLE_ORIGIN,
  );
  const proxy = createUiControlsProxy(consoleTarget);

  return {
    plugins: [
      react(),
      tailwindcss(),
      {
        name: 'ui-controls-proxy-guard',
        configureServer(server) {
          server.middlewares.use(uiControlsGuardMiddleware);
        },
        configurePreviewServer(server) {
          server.middlewares.use(uiControlsGuardMiddleware);
        },
      },
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
    ],
    // Pre-bundle pre-installed React hook libraries at boot so lazy discovery
    // with HMR disabled cannot split React across mismatched .vite/deps hashes.
    optimizeDeps: {
      include: [
        'react',
        'react-dom',
        'react-dom/client',
        '@hugeicons/react',
        '@hugeicons/core-free-icons',
      ],
    },
    resolve: {
      dedupe: ['react', 'react-dom'],
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      proxy,
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
    preview: {
      proxy,
    },
  };
});
