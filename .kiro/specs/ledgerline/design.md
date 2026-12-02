# Design — Ledgerline (G2)

Single-file ESM app (`src/index.mjs`, zero dependencies): fetch →
parse → hash → write CSV + manifest + report.

**Decisions**
- *Hash the raw payload, not the parsed rows.* The manifest records the
  sha256 of the exact bytes received per source, so verification never
  depends on our parser: re-fetch the URL, hash it, compare.
- *The merged file is hashed separately.* `manifest.sha256` covers
  `data.csv` itself; `manifest.sources[].sha256` covers each raw
  payload. A consumer can verify either layer independently.
- *CSV escaping follows RFC 4180* (quotes doubled, newlines flattened)
  so row count is always payload count + 1 header — the exactness the
  tests assert.
- *Field maps live in config, not code.* `sources.json` gives each
  source a field map and an optional dotted `path` to the array inside
  its payload, so adding a source is a config edit.
- *`--stamp` isolates timed pulls.* Each scheduled run writes its own
  timestamped folder; runs never overwrite each other's evidence.
- *Every run writes `index.html`.* The output folder is publishable
  as-is on any static host — the dataset's front door travels with the
  dataset.
