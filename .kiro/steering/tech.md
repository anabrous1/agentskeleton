# Tech — AgentSkeleton

- **Runtime:** Node.js 20+ (tested on 24). No build step, no transpiler.
- **Dependencies:** zero. Node standard library only (`fetch`, `fs`,
  `crypto`). An app that cannot run offline with `--fixture` is unfinished.
- **Language:** modern ESM JavaScript (`.mjs`), strict mode, no globals.
- **Output contract:** every run writes (a) a machine file (CSV/JSON),
  (b) a `manifest.json` with source URL, `retrievedAt` and `sha256` of the
  raw payload, (c) a short human `report.md`.
- **Tests:** `npm test` runs the invariant checks in `test/` — determinism
  (same input → identical bytes), CSV exactness (row count = payload count),
  manifest integrity (sha256 recomputes).
- **Style:** small modules, explicit arguments, `--help` on every CLI,
  exit code 0 only on a fully written run.
