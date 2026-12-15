# Deferred scope and deviations (Phase 1)

## Update: client side of the backend features is built (mock backend)
The front end for these is done and runs against an in-browser mock (`src/api/mock.ts`) that enforces the same rules as the brief. Switching to the Worker later means building the server routes and setting `VITE_API=http` (client in `src/api/http.ts`). Pure rules in `src/shared/rules.ts` have no browser dependencies, so the Worker can import them.

| Tracker row | Built now (client + mock) | Still needs the real backend |
|---|---|---|
| MMV-21 opt-in | Opt-in step, phone to E.164, unticked consent checkbox, `src/lib/consent.ts` | `POST /api/optin`, rate limit, confirmation message |
| MMV-22 save online | "Save my board online" (unticked), stored copy under ~400 KB, size and type rules | `POST /api/boards`, image route, R2 storage |
| MMV-24 events | `logEvent` at each step, no personal data | `POST /api/events`, `docs/funnel.sql` |
| MMV-25 privacy and delete | `#privacy` page, `#delete` page | `DELETE /api/boards/:key` (cascade, object delete) |

Privacy and delete use hash links (`#privacy`, `#delete`) so they also work in the sandboxed artifact. Privacy contact is a placeholder in `src/lib/consent.ts` (MMV-40).


Decisions agreed with the project owner on 2026-12-15. Nothing here is dropped: each item is parked so it is not forgotten.

## Deviations from the Project brief

| Brief says | What was built | Why |
|---|---|---|
| One route per wizard step (MMV-8) | Steps are state-driven and synced to browser history (`history.pushState`), so the Back button moves to the previous step; the URL itself does not change. Only `/spike` is a separate route | No router dependency. Add real URLs per step later only if deep links are needed. |
| Optional "Save board online" and WhatsApp opt-in steps after Download (path A) | Not built | They need the backend (below). The step list is one array in `src/wizard/state.ts` (`STEP_ORDER`), so adding steps later does not touch navigation. |
| Wizard Welcome, Areas, Goals, Photos, Template, Size, Preview and download | Same order; Preview and download is one step | As in the brief. |

## Deferred: Cloudflare and backend (owner asked to skip for now)

| Tracker row | What is parked |
|---|---|
| MMV-3 (part) | `worker/index.ts` with `GET /api/health`, `wrangler.jsonc`, `.dev.vars.example`, `@cloudflare/vitest-pool-workers`, `dev:worker`, `deploy` and `db:migrate:*` scripts |
| MMV-20 | D1 schema, migrations, `worker/db.ts` |
| MMV-39 | Storage interface with R2, D1 and memory backends |
| MMV-22 | Save board online (checkbox, `POST /api/boards`, image route, size and type validation) |
| MMV-37, 38 | Kapso WhatsApp client with mock; template wording draft |
| MMV-21 | Opt-in screen and `POST /api/optin` with consent |
| MMV-24 | Funnel event logging (`POST /api/events`, `docs/funnel.sql`); the client `logEvent` is also not built, because it only makes sense with the endpoint |
| MMV-25 | Privacy page and delete-my-data |
| MMV-41 (part) | The e2e steps for save, opt-in and delete, and the `/api/_test/state` route |

When the backend is picked up: add the steps to `STEP_ORDER`, build in the order MMV-20, 39, 37, 22, 21, 24, 25, then extend the end-to-end test.

## Not done by the coding agent (owner's tasks)
MMV-31, 5, 6, 36, 18, 19, 40, 27, 28, 30. MMV-29 (production deploy) needs the Cloudflare setup, or another static host.

## Not verified yet
- WebKit: the Playwright WebKit project is configured but was not run (the browser is not installed in the build sandbox). Run `npx playwright install webkit && npm run e2e`.
- Real devices (iPhone Safari, budget Android, WhatsApp and Instagram in-app browsers): MMV-5.
