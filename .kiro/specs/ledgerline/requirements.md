# Requirements — Ledgerline (G2)

1. The app SHALL fetch a public JSON array and write one CSV row per item.
2. It SHALL write `manifest.json` with source, `retrievedAt` and sha256.
3. It SHALL write a `report.md` citing source, row count and sha256.
4. `--fixture` mode SHALL run offline and produce byte-identical output.
5. Tests SHALL prove determinism, row exactness and manifest integrity.

## G2 additions

6. When `--config` is supplied, the app SHALL read a JSON config listing multiple sources and call `runMulti()`, pulling each source independently and merging all rows into a single `data.csv`.
7. Each source's raw payload SHA SHALL be recorded as `manifest.sources[].sha256`; the merged `data.csv` SHALL be hashed separately and recorded as `manifest.sha256`.
8. When `--stamp` is supplied, the app SHALL append a timestamp subfolder (`new Date().toISOString()` with `:` and `.` replaced by `-`) to the output directory, so each timed pull lands in its own folder.
9. Every run (single-source and multi-source) SHALL write `index.html` into the output folder, rendering a table of sources, row counts and per-source sha256 values alongside links to `data.csv`, `manifest.json` and `report.md`.