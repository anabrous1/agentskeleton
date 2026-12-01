import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { run } from '../src/index.mjs';
import { createHash } from 'node:crypto';

test('fixture run is deterministic and exact', async () => {
  const d1 = mkdtempSync(join(tmpdir(), 'll1-'));
  const d2 = mkdtempSync(join(tmpdir(), 'll2-'));
  const m1 = await run({ source: 'fixture', outDir: d1, fixture: true });
  const m2 = await run({ source: 'fixture', outDir: d2, fixture: true });
  assert.equal(m1.rows, 3);
  assert.equal(readFileSync(join(d1, 'data.csv'), 'utf8'), readFileSync(join(d2, 'data.csv'), 'utf8'));
  const csvLines = readFileSync(join(d1, 'data.csv'), 'utf8').trim().split('\n');
  assert.equal(csvLines.length, 1 + m1.rows); // header + one row per payload item
  const manifest = JSON.parse(readFileSync(join(d1, 'manifest.json'), 'utf8'));
  assert.equal(manifest.sha256, m1.sha256);
  assert.equal(manifest.rows, 3);
});
