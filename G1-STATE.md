# G1 STATE — AgentSkeleton skeleton (built 20 Nov 2026, ~14:55 WIB)

G1 window: 19–24 Nov 2026. Started 20 Nov (day 1 slipped; day 2 used).
Built in NO-CREDIT mode — the 4,000 Kiro credits have not arrived
(identity check passed 20 Nov, code expected ~25 Nov).

## What exists

Repo root: `~/workspace/bounties/kiroween/agentskeleton/`

- `.kiro/` — steering (product/tech/structure), specs for the skeleton +
  both apps (requirements/design/tasks), 2 agent hooks, 1 custom agent
  (`researcher.md`), MCP settings. NOT git-ignored (verified: `.gitignore`
  covers only `node_modules/`, `out/`, `state/`).
- `apps/ledgerline/` — research dataset builder (Node, zero deps).
- `apps/watchtower/` — scheduled data watcher (Node, zero deps).
- `README.md` (English), `LICENSE` (MIT).

## Verified to run (20 Nov 2026, Node v24.22.1)

- `apps/ledgerline`: `npm test` — 1/1 pass (fixture determinism, row
  exactness, manifest integrity). `npm start` live pull: 10 rows,
  `out/data.csv` 11 lines (header + 10), manifest sha256
  `f0e10ac2…` recorded.
- `apps/watchtower`: `npm test` — 1/1 pass (FIRST_RUN → UNCHANGED,
  2 history entries). `npm start` twice live: FIRST_RUN then UNCHANGED,
  same sha256 `965636bd…`.
- Kiro CLI: `kiro-cli --version` → **3.4.0** (binary at `~/.local/bin/kiro-cli`).
- One fix made during verification: `node --test test/` does not resolve a
  directory on Node 24 — test scripts now use `test/*.test.mjs`.

## Blocker — Kiro CLI login (needs Anatha, human step)

- `kiro-cli whoami` → **"Not logged in"**.
- `kiro-cli login` is interactive (browser/OAuth) and cannot be completed
  from this VM session. No Kiro user ID is on file here yet.
- Impact: the skeleton + both apps are built and runnable WITHOUT Kiro,
  but Kiro-driven development (spec workflow inside the CLI, steering
  enforcement, hooks firing) and the "use of Kiro" evidence the judges
  require ("Insufficient use of Kiro" = disqualification) cannot be
  demonstrated until Anatha signs in to Kiro on this machine / in the
  browser and the CLI session is live.
- Ask Anatha for: a Kiro sign-in (kiro.dev, AWS Builder ID / GitHub /
  Google) so `kiro-cli login` can complete. No cost, no credit needed.

## Next steps (G2, 25 Nov – 1 Dec)

1. Get the Kiro login done; re-run the spec workflow from inside Kiro CLI.
2. Ledgerline: pick a real public source (stable schema), timed pulls,
   multi-source merge; publish `out/` for the demo.
3. Watchtower: real sources + CHANGED alert event + public status page.
4. Init git + push to a public GitHub repo (needs Anatha's GitHub) —
   NOT done in G1.
5. G3 (2–3 Dec): demo video <3 min, Kiro write-up, Devpost form.
   Internal submission target: 3 Dec. Hard close: 5 Dec 05:00 WIB.

## Update 20 Nov ±15:29 WIB — Kiro CLI LOGIN PROVEN
- Anatha signed in to Kiro web (Google, adjiginting1@gmail.com, free plan 0/50 credits) ±15:25.
- CLI device flow confirmed by Anatha on his phone; `kiro-cli whoami` verified by parent: Logged in with Builder ID, Email adjiginting1@gmail.com.
- Blocker cleared. Next (G2): re-run spec workflow inside Kiro CLI in this repo.

## Update 1 Dec ±22:0x–22:1x WIB — G2 BUILT (Anatha: "Luncurkan G2 sekarang")

Session re-verified live in the build minute: `kiro-cli whoami` → Logged in
with Builder ID, adjiginting1@gmail.com; two full `kiro-cli chat
--no-interactive` dev sessions ran inside this repo against the `.kiro`
specs (credits consumed from the 4,000 grant; exact balance not readable
from the CLI — no `profile`/usage command for this plan).

**Kiro-CLI-driven work (spec workflow evidence):**
1. Session 1 implemented the Watchtower public status page from
   `.kiro/specs/watchtower/tasks.md` (status.html on every run, escaped,
   inline CSS) — parent verified: tests green + fixture smoke run.
2. Session 2 updated all four spec files from the verified code state:
   every G2 task checked off in both `tasks.md`, `## G2 additions`
   (requirements 6–9) appended to both `requirements.md`.

**Ledgerline v0.2.0 — G2 complete:**
- Real sources + multi-source merge: `runMulti` via `--config sources.json`
  (ships two GBIF species-search APIs, per-source field maps + array
  `path`). Per-source raw sha256 in the manifest; `manifest.sha256` =
  sha256 of the merged CSV. Live run: **20 merged rows** (10+10) in
  `apps/ledgerline/out/`.
- Timed pulls: `--stamp` writes one timestamped folder per run
  (cron-friendly), verified with fixture mode.
- Public page: every run writes `index.html` into `out/` — the folder is
  publishable as-is on any static host. **Actual hosting still needs a
  host account (GitHub Pages = Anatha's GitHub) → G3.**
- Tests: 2/2 pass (determinism + merge exactness/verifiability).

**Watchtower v0.2.0 — G2 complete:**
- Real sources + multi-source config: `runAll` via `--config sources.json`
  (kiro.dev, GBIF, Hacker News maxitem); per-source state in
  `state/<name>/`, combined `report.md` + `status.html` at the state root.
  Live run into `apps/watchtower/state/`: 3× FIRST_RUN recorded.
- Alert hook: on CHANGED, a machine-readable event is appended to
  `alerts.jsonl` and printed as a JSON line on stdout (proven by test
  with a seeded baseline).
- Public status page: `status.html` on every run (single + combined).
- Tests: 3/3 pass (change detection + multi-source + alert).

**Git:** repo initialised locally, first commit `ef8c839` (32 files;
`/.kiro` fully tracked, `out/` + `state/` ignored per design). Push to a
public GitHub repo still needs Anatha's GitHub — G3 step, unchanged.

**Remaining to the 3 Dec internal submission target (all G3 packaging):**
1. Push repo to public GitHub (Anatha's account) + host `out/` and the
   Watchtower status page (GitHub Pages from the same repo works).
2. Demo video <3 min on YouTube (Anatha's Google account).
3. Kiro usage write-up (EN) — material is ready: specs/hooks/steering/MCP
   + the two CLI dev sessions above.
4. Devpost form: category Skeleton Crew + bonus (Best Demo; decide on the
   Kiro Crew app bonus component), English description, repo + video URLs.
Hard close unchanged: **5 Dec 05:00 WIB**.
