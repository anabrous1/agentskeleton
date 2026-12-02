# Design — Watchtower (G2)

Single-file ESM app (`src/index.mjs`, zero dependencies): fetch →
fingerprint → compare → record → report.

**Decisions**
- *Fingerprint = sha256 of the raw payload.* Change detection never
  depends on parsing; any byte change is a change, and the hash is the
  evidence.
- *State is per-source and append-only.* `state/<name>/history.jsonl`
  records every run's status (FIRST_RUN / UNCHANGED / CHANGED) with
  its hash; `last.json` holds the current fingerprint. History is
  never rewritten, so drift can be audited after the fact.
- *UNCHANGED is a recorded result.* A run that finds no change writes
  its history entry and regenerates the report exactly like a changed
  run — silence is never mistaken for a healthy run, and a missing
  entry means the watcher itself stopped.
- *The alert is a contract, not a log line.* On CHANGED, one JSON
  event is appended to `alerts.jsonl` and printed on stdout, so cron,
  CI or a downstream agent can react without scraping text.
- *Reports regenerate on every run.* Combined `report.md` +
  `status.html` at the state root are rebuilt from state each run, so
  the published status page can never be staler than the last run.
