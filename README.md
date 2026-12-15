# MapMyVision

Build a vision board from your photos and download it as a PNG (phone wallpaper, square post or A4 print). Everything runs in the browser.

```
npm install
npm run dev        # http://localhost:5173  (export spike at /spike)
npm run typecheck && npm test && npm run build
npm run e2e        # Playwright; needs `npx playwright install` first
```

Adding Cloudflare later: see `docs/cloudflare-integration.md`. `npm run build:artifact` makes the relative-path build used for the sandboxed preview; never deploy that one.

See AGENTS.md for the project brief and `docs/deferred-scope.md` for what is deferred or changed.

## CI
GitHub Actions runs typecheck, unit tests, build and Playwright (Chromium and WebKit) on every PR into `develop` and `main`. This is also where the WebKit tests first run.

## Branches
`main` (released) <- `develop` (integration) <- `feature/*`. Templates are designed on `feature/templates`, the app is built on `feature/app-build`.

## Before you deploy
- `npm run typecheck`, `npm test`, `npm run build` pass
- `npm run e2e` passes in Chromium and WebKit
- Exports checked on a real iPhone and Android (the WebKit run on Linux is not real iOS Safari)
