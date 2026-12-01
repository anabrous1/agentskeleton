# Ledgerline

Research dataset builder on the AgentSkeleton.

Pulls a public JSON array, writes an exact-row CSV, a `manifest.json`
(source URL, retrieval time, sha256 of the raw payload) and a citation
`report.md`. Every number it reports cites its source.

```bash
npm start                 # live pull (default source: JSONPlaceholder posts)
npm start -- --fixture    # offline, deterministic
npm start -- --source https://example.org/api/items --out ./out
npm test
```

## Multi-source datasets (G2)

`sources.json` describes several public APIs with a per-source field map
(and an optional dotted `path` to the array inside the payload). One run
merges them all into a single dataset:

```bash
npm start -- --config sources.json            # live merge (ships with two GBIF queries)
npm start -- --config sources.json --fixture  # offline merge from built-in fixtures
npm start -- --config sources.json --stamp    # timed pull: one timestamped folder per run (cron-friendly)
```

The merged `out/` folder is publishable as-is on any static host:
`index.html` is the dataset's front door, linking `data.csv`,
`manifest.json` (per-source sha256 + sha256 of the merged CSV) and
`report.md`.
