import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { run } from '../src/index.mjs';

test('first run records baseline, second run reports UNCHANGED', async () => {
  const d = mkdtempSync(join(tmpdir(), 'wt-'));
  const e1 = await run({ source: 'fixture', stateDir: d, fixture: true });
  assert.equal(e1.status, 'FIRST_RUN');
  const e2 = await run({ source: 'fixture', stateDir: d, fixture: true });
  assert.equal(e2.status, 'UNCHANGED');
  assert.equal(e2.sha256, e1.sha256);
  const history = readFileSync(join(d, 'history.jsonl'), 'utf8').trim().split('\n');
  assert.equal(history.length, 2);
  const report = readFileSync(join(d, 'report.md'), 'utf8');
  assert.match(report, /UNCHANGED/);
});
