# MapMyVision: agent brief

Source: the "Project brief" sheet in the MapMyVision Phase 1 tracker. Cloudflare and server work (Worker, D1, R2, Kapso WhatsApp, opt-in, save-online, delete-my-data) is **deferred**, so this repo is client-only for now. Everything deferred or changed from the brief is listed in `docs/deferred-scope.md`: read it before building.

## Product
Web tool. A visitor adds photos, picks a template, picks a size and downloads a vision board image. Optionally they write up to 3 goals. No login. India-first and mobile-first: design and test at 375 px wide.

## Stack
One repo, one package.json. `src/` = React 18 + Vite + TypeScript + Tailwind. `tests/` = vitest. `e2e/` = Playwright (Chromium + WebKit, 390x844). `docs/` = written docs.

## Commands
`npm run dev`, `build`, `build:artifact` (sandbox preview only, relative asset paths), `preview`, `typecheck`, `test`, `e2e`. Cloudflare integration steps: `docs/cloudflare-integration.md`.
In sandboxes without the matching Playwright browsers set `PW_CHROMIUM_PATH` to a Chromium binary.

## Rules for agents
Work only on the task you were given. Before you finish, `typecheck`, `test` and `build` must pass. Add no dependency without saying why. Commit no secrets. Update this file or the README if you add a command or env var. If the brief is unclear or two rows conflict, stop and ask.

## Export sizes
`BOARD_SIZES` in `src/lib/sizes.ts`: story 1080x1920 (9:16), square 1080x1080 (1:1), a4 2480x3508. Export at exactly that size with pixel ratio 1. Never use devicePixelRatio (a 3x A4 export is far over iOS Safari's canvas limit and comes out blank). Output `mapmyvision-<size>.png`.

## Photo rules
1 to 15 photos. On add: apply EXIF orientation, downscale so the long side is at most 2000 px, re-encode JPEG 0.85, store Blob plus original size in IndexedDB (database `mmv`, store `photos`). Flag photos whose original long side is under 1200 px as too small for print. Process one at a time. Originals never leave the phone.

## UI
App chrome lives in `src/ui` (Shell, Button, icons) and `src/wizard`. Design tokens are in `tailwind.config.js` and `src/index.css` (lightbox/ink/cobalt palette, Bricolage Grotesque + Instrument Sans). Phone: segmented progress header, thumb-reach bottom dock, one task per screen. Desktop (>=1024px): two panes with a live board on the right. Board themes are styled separately in `src/themes`.

## Themes
Interface: `Theme({photos, goals, size, showText})`, rendered at the exact export pixel size. The preview scales it with a CSS transform and export uses a hidden full-size copy of the same component. Must handle 1 to 15 photos, 0 to 3 goals, goal text of 140 characters (clamp, never overflow) and `showText=false`. Fonts are self-hosted (`@fontsource`), never a CDN. **Every theme must draw photos with `PhotoTile` (`src/themes/common.tsx`)**: it applies each photo's crop (the drag and zoom from the Adjust step) and is what makes photos draggable in the Adjust preview. A theme that draws its own `<img>` will ignore the person's adjustments. Themes live in `src/themes/<name>/` and are registered in `src/themes/index.ts`. Layout helpers: `src/themes/layout.ts` (`gridLayout`, `uniformGrid`, `tiltFor`), paper frames in `src/themes/frames.tsx`. Tilted tiles pass `rotate` to `PhotoTile`. Style research and the list of families: `docs/pinterest-style-research.md`. In Adjust, `AdjustContext.mode` is `reframe` (drag pans) or `swap` (drag one photo onto another).

## Wizard paths
Path A, with goals: Welcome, Areas, Goals (1 to 3), Photos, Template, Size, Adjust, Download, Opt-in (optional). Path B, photos only: Welcome, Photos, Template, Size, Adjust, Download. State is saved to localStorage key `mmv:state:v1`; photos live in IndexedDB. Steps are state-driven and synced to browser history (Back works); no URL per step.

## Out of scope for Phase 1
Payments, roadmap PDF, scheduled check-ins, recap card, accounts, AI images, native widgets, and all Cloudflare/server features above.

## Definition of done
typecheck, test and build pass; new behaviour is covered by a test; Playwright runs show no console errors; docs updated.
