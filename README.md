# AgentSkeleton

A lean, spec-driven AI-agent skeleton built with [Kiro](https://kiro.dev) —
steering docs, specs, agent hooks, MCP wiring and invariant tests
(determinism, row exactness, manifest integrity) — proven by **two
different apps built from the same foundation**.

- **apps/ledgerline** — research dataset builder: timed pulls from public APIs
  into exact-row CSVs with a sha256 manifest and a citation report.
- **apps/watchtower** — scheduled data watcher: polls public sources, detects
  change, and writes a living status report.

Built for **Kiroween 2026 — Skeleton Crew** (AWS Kiro × Devpost).
Repo layout required by the category: two separate app folders, and a
`/.kiro` folder at the repo root (never git-ignored) holding the real specs,
hooks and steering used to build everything here.

## Quick start

```bash
node --version   # 20+ (tested on 24)
cd apps/ledgerline && npm start        # builds out/data.csv + manifest + report
cd apps/watchtower && npm start        # polls once, writes state/ + report
```

Both apps run with **zero dependencies** (Node standard library only) and
work offline with `--fixture` for deterministic runs.

## How Kiro was used

- `/.kiro/steering/` — product, tech and structure rules every build follows.
- `/.kiro/specs/<name>/` — requirements, design and task lists (Kiro spec
  workflow) for the skeleton and for each app.
- `/.kiro/hooks/` — agent hooks, e.g. re-running the test suite after a save.
- `/.kiro/agents/` — a custom research agent definition.
- `/.kiro/settings/mcp.json` — MCP server wiring that travels with the
  skeleton, so every workspace started from it inherits the same tool
  configuration.

## License

MIT — see `LICENSE`.
