# Cloudflare integration checklist

The app is client-only today. It is built so the Worker can be added without changing the front end. Do these in order; each item says what already protects it.

## Already compatible
| Concern | State |
|---|---|
| Static assets under a Worker | `npm run build` uses base `/`, so `/spike/` and any nested route load their assets. Covered by the e2e test "assets load on a nested route". `npm run build:artifact` (base `./`) is only for the sandboxed artifact preview. Never deploy that build. |
| SPA routing | Only `/spike` is a path route; the wizard is state-driven. Cloudflare `not_found_handling: "single-page-application"` serves `index.html` for it. |
| Downloads | `downloadBlob` uses a normal browser download on a real site (the host downloads capability is only used inside the artifact sandbox). |
| Photos | Stored in the browser as raw bytes in IndexedDB (not Blobs, which Safari reads back unreliably). Never sent to a server unless the visitor ticks "Save my board online" (not built yet). |
| Extra steps | `STEP_ORDER` in `src/wizard/state.ts` is the one place to add the Save and Opt-in steps. |

## To add (from the brief; see docs/deferred-scope.md for tracker rows)
1. `worker/index.ts`: plain fetch router, `GET /api/health`; everything else falls through to assets.
2. `wrangler.jsonc`: `main worker/index.ts`; assets `./dist` with `not_found_handling: single-page-application` and `run_worker_first: ["/api/*"]`; D1 `DB`; R2 `BOARDS` (bucket `mmv-boards`). Leave `database_id` as a placeholder until the account exists.
3. Scripts: `dev:worker` (build, then `wrangler dev`), `deploy`, `db:migrate:local|remote`. Add `wrangler`, `@cloudflare/workers-types` and `@cloudflare/vitest-pool-workers` as dev dependencies; add the Worker test config separately so the existing jsdom tests keep running.
4. Tests to keep green after the change: `npm run typecheck`, `npm test`, `npm run build`, `npm run e2e` (Chromium and WebKit).
5. Smoke test the deployed build on a real phone: add photos, template, size, download. This also confirms the Safari photo handling outside the artifact sandbox.

## Watch out
- `.dev.vars` is gitignored. Never commit Kapso keys.
- Content-Security-Policy: if one is added, allow `blob:` for `img-src` (photos and previews use object URLs) and self-hosted fonts.
- Do not set `devicePixelRatio` in exports; keep pixel ratio 1.
