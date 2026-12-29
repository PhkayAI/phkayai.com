# Phkay Landing Page

Marketing site and public entry point for Phkay.

## Local development and preview

1. Configure `.env` (see `.env.example`):
   - `VITE_CONSOLE_ORIGIN=http://localhost:3010` (public Console origin used for `/sign-in` and `/sign-up` links and the local `/api/v1/ui-controls` proxy target; never place secrets in `VITE_` variables).
2. Run checks and build:
   ```sh
   bun run lint
   bun run build
   ```
3. Start the dev server (port `3000`) or built preview:
   ```sh
   bun run dev
   bun run preview
   ```
4. Both `vite` dev and `vite preview` proxy only `GET /api/v1/ui-controls` (no query string) to `${VITE_CONSOLE_ORIGIN}/api/v1/ui-controls`, stripping `Cookie` and `Authorization` headers and forcing `Cache-Control: no-store`.

## Production proxy requirements

The static build in `dist/` relies on the production reverse proxy (exact hosting/proxy product is unconfirmed in this repository) to route `GET /api/v1/ui-controls` before the SPA fallback:

- Match only the exact path `/api/v1/ui-controls` with `GET` and no query parameters; reject other methods and query strings.
- Forward upstream to the configured Console origin (`https://...`), verifying the upstream TLS certificate.
- Strip incoming `Cookie` and `Authorization` headers; strip any upstream `Set-Cookie` header.
- Preserve the upstream status code and disable shared response caching (`Cache-Control: no-store`).
- Never proxy `/platform/*`, `/api/v1/auth/*`, workspace, key, or other Console routes from the Landing origin.
