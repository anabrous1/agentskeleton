import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { runMulti } from '../src/index.mjs';
import { createHash } from 'node:crypto';

const CONFIG = {
  sources: [
    { name: 's1', url: 'https://example.com/one', path: 'results', fields: { id: 'key', name: 'label' }, fixture: [{ key: 1, label: 'one' }, { key: 2, label: 'two' }] },
    { name: 's2', url: 'https://example.com/two', path: 'results', fields: { id: 'key', name: 'label' }, fixture: [{ key: 3, label: 'three' }] },
  ],
};

test('multi-source merge is exact, tagged and verifiable', async () => {
  const d1 = mkdtempSync(join(tmpdir(), 'llm1-'));
  const d2 = mkdtempSync(join(tmpdir(), 'llm2-'));
  const m1 = await runMulti({ config: CONFIG, outDir: d1, fixture: true });
  const m2 = await runMulti({ config: CONFIG, outDir: d2, fixture: true });
  assert.equal(m1.totalRows, 3);
  assert.equal(m1.sources.length, 2);
  assert.equal(m1.sources[0].rows, 2);
  assert.equal(m1.sources[1].rows, 1);
  const csv = readFileSync(join(d1, 'data.csv'), 'utf8');
  assert.equal(csv, readFileSync(join(d2, 'data.csv'), 'utf8')); // deterministic
  const lines = csv.trim().split('\n');
  assert.equal(lines.length, 1 + 3); // header + merged rows
  assert.match(lines[1], /^"s1","1","one"$/);
  assert.match(lines[3], /^"s2","3","three"$/);
  // manifest hash really is the merged CSV's hash
  assert.equal(m1.sha256, createHash('sha256').update(csv).digest('hex'));
  assert.ok(existsSync(join(d1, 'index.html')));
  assert.ok(existsSync(join(d1, 'report.md')));
});
