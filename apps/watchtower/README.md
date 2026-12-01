# Watchtower

Scheduled data watcher on the AgentSkeleton.

Polls a public source, hashes the response, compares it with the last
snapshot, appends to `history.jsonl`, and writes a living `report.md`.
`UNCHANGED` is recorded as a result — silence is never mistaken for a
healthy run.

```bash
npm start                 # one poll (default source: JSONPlaceholder post 1)
npm start -- --fixture    # offline, deterministic
npm test
```

Run it on a schedule (cron/systemd) with `--state` pointing at a persistent
directory.

## Multi-source watching (G2)

`sources.json` lists several sources; one run polls them all, keeps
per-source state in `state/<name>/`, and writes a combined `report.md` +
`status.html` at the state root (host the state folder statically and
`status.html` is a public status page):

```bash
npm start -- --config sources.json   # ships with kiro.dev, GBIF and Hacker News
```

Every run also renders a standalone `status.html` next to `report.md`.
On **CHANGED**, Watchtower emits a machine-readable alert event: appended
to `alerts.jsonl` in the state directory and printed as a JSON line on
stdout, ready to pipe into any operator tooling.
