# Requirements — Watchtower (G2)

1. The app SHALL poll a public URL and sha256-hash the response body.
2. It SHALL compare against the previous snapshot and report FIRST_RUN,
   UNCHANGED or CHANGED.
3. It SHALL append every check to `history.jsonl` and rewrite `report.md`.
4. `--fixture` mode SHALL run offline and be deterministic.
5. Tests SHALL prove FIRST_RUN → UNCHANGED on identical input.

## G2 additions

6. When `--config` is supplied, the app SHALL read a JSON config listing multiple sources and call `runAll()`, polling each source independently and storing per-source state under `stateDir/<name>/`.
7. `runAll()` SHALL write a combined `report.md` and `status.html` at the state root after every run, summarising the status of all sources.
8. When a poll result is CHANGED, the app SHALL append a machine-readable alert object to `alerts.jsonl` in the source's state directory; the CLI entry point SHALL also emit the alert as a JSON line on stdout.
9. `status.html` SHALL be written on every run (both single-source `run()` and multi-source `runAll()`), reflecting the current status so the file is always ready to serve as a public status page.