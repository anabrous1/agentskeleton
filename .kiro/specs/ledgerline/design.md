# Design — Ledgerline (G2)

Single-file ESM app (`src/index.mjs`, zero deps): fetch → parse → hash →
write CSV + manifest + report. CSV escaping follows RFC 4180 (double quotes,
newlines flattened). The manifest is the audit trail: any consumer can
re-fetch the source and recompute the sha256.
