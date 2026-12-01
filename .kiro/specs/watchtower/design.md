# Design — Watchtower (G2)

Single-file ESM app (`src/index.mjs`, zero deps): fetch → hash → compare →
append history + write report. State is three plain files (`last.json`,
`history.jsonl`, `report.md`) in the state directory, so any operator can
inspect a watcher by reading files — no database, no daemon required.
Change detection is hash-based, so it works for any content type.
