# Recovery screens — implementation and verification

Design reference: SIPRIO CCTV — Interactions & States, Figma boards 50–52.
- `app/not-found.tsx`: custom 404 for unmatched routes, with safe full-navigation links.
- `app/error.tsx`: Next.js segment boundary; reset retries rendering. `app/global-error.tsx` handles root layout errors with its own document and font imports.
- `/offline`: explicit informational recovery route, not an automatic redirect or offline cache. `OfflineNotice` detects browser online/offline events and does not interrupt already-loaded DSS computations. Browser `onLine` is not a guarantee of API connectivity. No service worker, PWA, network probe, or workspace migration is introduced.
- Shared recovery UI uses existing Primero variables, with fallbacks for root layout failure. No DSS algorithms, dataset, storage key or dependencies are changed.

## Checks to run on a development checkout

From `07-webapp`: `npm install`, `npm test`, `npm run typecheck`, `npm run build`, `npm start`.

| Case | Expected result | Status |
|---|---|---|
| Unknown URL (e.g. `/does-not-exist`) | Branded 404, both recovery links usable; inspect HTTP status (streamed responses may differ) | Not run in browser |
| Deliberately throw from a temporary development-only page, then remove it | Segment error screen; retry invokes reset; dashboard navigation works | Not run in browser |
| Deliberately throw from root layout on temporary local branch, then revert | Global boundary supplies HTML/body and usable recovery | Not run in browser |
| Toggle DevTools network offline/online after loading dashboard | Notice appears and clears; local data entry is not blocked | Not run in browser |
| Visit `/offline` while online | Explains current browser connection hint and provides navigation | Not run in browser |
| At 390 px, keyboard navigation, print | Buttons fit, visible focus, no offline banner in print | Not run in browser |

Do not ship test-only error routes. No claims of full offline access without cached pages or service worker. The 500 text is a recovery UI code, not a guarantee of an HTTP 500 after streaming starts.
