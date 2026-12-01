import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { run, runAll } from '../src/index.mjs';

test('multi-source run keeps per-source state and a combined report', async () => {
  const d = mkdtempSync(join(tmpdir(), 'wt-multi-'));
  const sources = [
    { name: 'alpha', url: 'https://example.com/alpha' },
    { name: 'beta', url: 'https://example.com/beta' },
  ];
  const r1 = await runAll({ sources, stateDir: d, fixture: true });
  assert.equal(r1.length, 2);
  assert.ok(r1.every((r) => r.status === 'FIRST_RUN'));
  assert.ok(existsSync(join(d, 'alpha', 'last.json')));
  assert.ok(existsSync(join(d, 'beta', 'status.html')));
  const combined = readFileSync(join(d, 'report.md'), 'utf8');
  assert.match(combined, /alpha/);
  assert.match(combined, /beta/);
  assert.ok(existsSync(join(d, 'status.html')));
  const r2 = await runAll({ sources, stateDir: d, fixture: true });
  assert.ok(r2.every((r) => r.status === 'UNCHANGED'));
});

test('CHANGED emits a machine-readable alert event', async () => {
  const d = mkdtempSync(join(tmpdir(), 'wt-alert-'));
  // Seed a baseline whose hash cannot match the fixture body.
  writeFileSync(join(d, 'last.json'), JSON.stringify({ checkedAt: '2026-01-01T00:00:00.000Z', source: 'fixture:built-in', sha256: 'deadbeef'.repeat(8), status: 'FIRST_RUN' }) + '\n');
  const e = await run({ source: 'fixture', stateDir: d, fixture: true });
  assert.equal(e.status, 'CHANGED');
  assert.ok(e.alert);
  assert.equal(e.alert.event, 'CHANGED');
  assert.equal(e.alert.previousSha256, 'deadbeef'.repeat(8));
  const alerts = readFileSync(join(d, 'alerts.jsonl'), 'utf8').trim().split('\n');
  assert.equal(alerts.length, 1);
  assert.equal(JSON.parse(alerts[0]).event, 'CHANGED');
});
