# SIPRIO Phase 4.1 — Readable modular architecture

This is a behavior-preserving refactor of Phase 4.0 plus the recovery pages on main (`acadd01`). It does not introduce a new DSS model, surveyed data, a new database, or a new UI. The version in LocalStorage (`siprio-v31-local-v1`) and serialized workspace schema remain unchanged.

## Folder map

```text
07-webapp/
├── app/                      # Next.js App Router, public and workspace routes, APIs
├── features/                 # One feature per workspace page
│   ├── dashboard/            # Decision overview
│   ├── locations/            # Master locations
│   ├── criteria/             # Master criteria
│   ├── scenarios/            # Snapshot configuration
│   ├── ahp/                  # AHP input, consistency and traces
│   ├── matrix/               # Decision matrix input
│   ├── topsis/               # Ranking and Calculation View
│   ├── sensitivity/          # OAT results and heatmap
│   ├── budget/               # Technical eligibility and phase allocation
│   ├── gis/                  # Map and candidate comparison
│   └── reports/              # CSV/HTML/JSON export and backup
├── components/workspace/     # Provider, shell, shared UI and dialogs
│   ├── pages.tsx             # Thin route dispatcher (compatibility)
│   ├── shared.tsx            # Reusable primitives, rank table and trace controls
│   └── store.tsx             # React Context, persistence, invalidation
├── lib/
│   ├── dss/                  # Domain: no React, DOM or network
│   │   ├── types.ts          # Candidate, Criterion, Scenario, Workspace
│   │   ├── pairwise.ts       # Saaty scale, comparison keys and pairs
│   │   ├── ahp.ts            # Principal eigenvector and CR
│   │   ├── topsis.ts         # Seven mathematical stages
│   │   ├── validation.ts     # Score and readiness guards
│   │   ├── weights.ts        # Perturb and renormalize
│   │   ├── sensitivity.ts    # One-at-a-time ranking robustness
│   │   ├── eligibility.ts    # C9 and cost constraints
│   │   ├── allocation.ts     # Knapsack, greedy and sequential phases
│   │   ├── scenario.ts       # Snapshot creation
│   │   ├── presets.ts        # Illustrative data and migration
│   │   ├── workspace-validation.ts # Backup schema checks
│   │   └── csv.ts            # Safe CSV serialization
│   ├── spatial/              # Haversine, GeoJSON and evidence measures
│   ├── analysis.ts           # Backwards-compatible exports, not a second engine
│   ├── decision.ts           # Backwards-compatible exports
│   ├── explain.ts            # Trace, audit and combinations
│   └── datasets/             # Unchanged JSON reference data
├── design-system/            # Unchanged Primero CSS tokens
├── public/                   # Unchanged 3D and other assets
├── tests/                    # Existing and Phase 4.1 regression tests
└── docs/                     # Architecture and learning guide
```

## Data flow

`app/(workspace)/matriks/page.tsx` → `WorkspacePage` → `features/matrix/MatrixPage.tsx` → input `onChange` → `WorkspaceProvider.update()` → active scenario snapshot → `readiness()` → `ahp()` → `topsis()` → rank table, map, report and budget. The same provider writes LocalStorage. Parameter changes invalidate the selected installation list. Browser API calls are not needed to run the DSS engine.

## Mathematical contracts

- Flat AHP: 28 independent judgments for 8 criteria; reciprocal matrix; power iteration with 1e-12 convergence and 1000-iteration limit; RI table and CR ≤ 0.10 unchanged.
- TOPSIS: vector normalization, weighted matrix, benefit/cost ideal direction, Euclidean distances, CC, descending rank and 1e-10 tie tolerance unchanged. `null` still indicates invalid readiness. Both zero distances produce 0.5. Intermediate matrices retain original field names for Calculation Explorer.
- Sensitivity: relative one-at-a-time weight changes, other weights proportionally renormalized. No statistical probability inferred.
- C9 stays outside TOPSIS. Allocation uses positive integer costs and technically eligible candidates; exact sparse Pareto-frontier 0/1 knapsack per phase or priority-first greedy. It is not a global multi-phase optimizer or measured social benefit.
- Haversine uses geographic distance; not Euclidean TOPSIS. Evidence points remain contextual, not automatic C7/C8 updates.
- Data and AHP judgments remain simulation/reference, not validated field measurements.

## Development and review

Use Node.js 22. Run `npm install`, `npm run format`, inspect the resulting diff, `npm run format:check`, `npm run lint`, `npm test`, `npm run typecheck`, `npm run build`, then `npm run dev`. Prettier and ESLint configuration are provided; a network-enabled installation is needed to execute them. No lockfile was supplied in the base archive; generate/review the lockfile on installation. Do not merge before lint/build and browser smoke checks are reviewed. The formatting applied here used TypeScript AST/formatter without changing JSX emitted by the wrapping step; it is not claimed to be Prettier output.

For UI smoke testing, open all 13 routes, compare the 5/13 presets, edit a pair and matrix cell, open location/trace dialogs, select an allocation, export/import backup, test map fallback and 404/500/offline. Verify desktop/mobile and production build. The regression suite is a numerical and code-contract check, not a browser test.
