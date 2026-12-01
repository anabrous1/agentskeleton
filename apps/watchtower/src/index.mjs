#!/usr/bin/env node
// Watchtower — poll a public URL, hash the body, compare with the last
// snapshot, append to history, write a living status report. Zero deps.
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync, readFileSync, existsSync, appendFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const DEFAULT_SOURCE = 'https://jsonplaceholder.typicode.com/posts/1';
const FIXTURE_BODY = JSON.stringify({ userId: 1, id: 1, title: 'sunt aut facere repellat provident occaecati excepturi optio reprehenderit', body: 'quia et suscipit' });

function parseArgs(argv) {
  const a = { source: DEFAULT_SOURCE, state: null, config: null, fixture: false, help: false };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--source') a.source = argv[++i];
    else if (argv[i] === '--config') a.config = argv[++i];
    else if (argv[i] === '--state') a.state = argv[++i];
    else if (argv[i] === '--fixture') a.fixture = true;
    else if (argv[i] === '--help' || argv[i] === '-h') a.help = true;
  }
  return a;
}

export async function run({ source, stateDir, fixture }) {
  const checkedAt = new Date().toISOString();
  let raw;
  if (fixture) raw = FIXTURE_BODY;
  else {
    const res = await fetch(source, { headers: { 'User-Agent': 'watchtower/0.1.0' } });
    if (!res.ok) throw new Error(`fetch failed: HTTP ${res.status} from ${source}`);
    raw = await res.text();
  }
  const sha256 = createHash('sha256').update(raw).digest('hex');
  mkdirSync(stateDir, { recursive: true });
  const lastPath = join(stateDir, 'last.json');
  let prev = null;
  if (existsSync(lastPath)) prev = JSON.parse(readFileSync(lastPath, 'utf8'));
  const status = !prev ? 'FIRST_RUN' : (prev.sha256 === sha256 ? 'UNCHANGED' : 'CHANGED');
  const entry = { checkedAt, source: fixture ? 'fixture:built-in' : source, sha256, status };
  writeFileSync(lastPath, JSON.stringify(entry, null, 2) + '\n');
  appendFileSync(join(stateDir, 'history.jsonl'), JSON.stringify(entry) + '\n');
  if (status === 'CHANGED') {
    // Alert hook: a machine-readable event the operator (or any downstream
    // tool) can consume — appended to alerts.jsonl and echoed on stdout
    // by the CLI entry point below.
    const alert = { event: 'CHANGED', source: entry.source, checkedAt, sha256, previousSha256: prev.sha256, previousCheckedAt: prev.checkedAt };
    appendFileSync(join(stateDir, 'alerts.jsonl'), JSON.stringify(alert) + '\n');
    entry.alert = alert;
  }
  const report = `# Watchtower status\n\n- **Source:** ${entry.source}\n- **Checked:** ${checkedAt}\n- **Status:** ${status}\n- **sha256:** \`${sha256}\`\n${prev ? `- **Previous sha256:** \`${prev.sha256}\` (checked ${prev.checkedAt})\n` : '- **Previous:** none — first run, baseline recorded.\n'}\nSilence is recorded too: UNCHANGED is a result, not a missing run.\n`;
  writeFileSync(join(stateDir, 'report.md'), report);

  function he(s) {
    return String(s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }
  const statusColor = status === 'CHANGED' ? '#c0392b' : status === 'UNCHANGED' ? '#27ae60' : '#2980b9';
  const prevRow = prev
    ? `<tr><td>Previous sha256</td><td class="mono">${he(prev.sha256)}</td></tr>
      <tr><td>Previous checked</td><td>${he(prev.checkedAt)}</td></tr>`
    : `<tr><td>Previous</td><td><em>none — first run, baseline recorded.</em></td></tr>`;
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Watchtower status</title>
<style>
  body{font-family:system-ui,sans-serif;max-width:640px;margin:2rem auto;padding:0 1rem;color:#222}
  h1{font-size:1.4rem;margin-bottom:1.5rem}
  .badge{display:inline-block;padding:.25rem .75rem;border-radius:4px;color:#fff;font-weight:700;font-size:1rem;background:${statusColor}}
  table{border-collapse:collapse;width:100%}
  td{padding:.5rem .75rem;border-bottom:1px solid #e0e0e0;vertical-align:top}
  td:first-child{font-weight:600;white-space:nowrap;width:11rem}
  .mono{font-family:monospace;word-break:break-all;font-size:.85rem}
  footer{margin-top:2rem;font-size:.8rem;color:#888}
</style>
</head>
<body>
<h1>Watchtower status</h1>
<p><span class="badge">${he(status)}</span></p>
<table>
  <tr><td>Source</td><td>${he(entry.source)}</td></tr>
  <tr><td>Checked at</td><td>${he(checkedAt)}</td></tr>
  <tr><td>sha256</td><td class="mono">${he(sha256)}</td></tr>
  ${prevRow}
</table>
<footer>Silence is recorded too: UNCHANGED is a result, not a missing run.</footer>
</body>
</html>
`;
  writeFileSync(join(stateDir, 'status.html'), html);

  return entry;
}

// Multi-source mode: poll every source in the config, keep per-source
// state in stateDir/<name>/, and write a combined living report + status
// page at the state root. Each source is checked independently — one
// failing source is recorded as ERROR and does not stop the others.
export async function runAll({ sources, stateDir, fixture }) {
  if (!Array.isArray(sources) || sources.length === 0) throw new Error('config has no sources');
  mkdirSync(stateDir, { recursive: true });
  const results = [];
  for (const s of sources) {
    if (!s.name || !s.url) throw new Error('each source needs {name, url}');
    try {
      const e = await run({ source: s.url, stateDir: join(stateDir, s.name), fixture });
      results.push({ name: s.name, ...e });
    } catch (err) {
      results.push({ name: s.name, source: s.url, status: 'ERROR', error: err.message, checkedAt: new Date().toISOString() });
    }
  }
  const lines = results.map((r) => `- **${r.name}** — ${r.status}${r.sha256 ? ` · sha256 \`${r.sha256.slice(0, 16)}…\`` : ''}${r.error ? ` · ${r.error}` : ''} · ${r.source}`);
  writeFileSync(join(stateDir, 'report.md'), `# Watchtower status — all sources\n\nChecked: ${new Date().toISOString()}\n\n${lines.join('\n')}\n`);
  const rows = results.map((r) => {
    const c = r.status === 'CHANGED' ? '#c0392b' : r.status === 'UNCHANGED' ? '#27ae60' : r.status === 'ERROR' ? '#c0392b' : '#2980b9';
    return `<tr><td>${r.name}</td><td><span class="badge" style="background:${c}">${r.status}</span></td><td class="mono">${r.sha256 ?? ''}</td><td>${r.source}</td></tr>`;
  }).join('\n');
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Watchtower status — all sources</title>
<style>
  body{font-family:system-ui,sans-serif;max-width:860px;margin:2rem auto;padding:0 1rem;color:#222}
  table{border-collapse:collapse;width:100%}
  td,th{padding:.5rem .75rem;border-bottom:1px solid #e0e0e0;text-align:left;vertical-align:top}
  .badge{display:inline-block;padding:.15rem .6rem;border-radius:4px;color:#fff;font-weight:700;font-size:.85rem}
  .mono{font-family:monospace;word-break:break-all;font-size:.8rem}
</style>
</head>
<body>
<h1>Watchtower status — all sources</h1>
<table>
<tr><th>Source name</th><th>Status</th><th>sha256</th><th>URL</th></tr>
${rows}
</table>
</body>
</html>
`;
  writeFileSync(join(stateDir, 'status.html'), html);
  return results;
}

const args = parseArgs(process.argv.slice(2));
if (args.help) {
  console.log('Usage: node src/index.mjs [--source URL] [--state DIR] [--fixture]\n       node src/index.mjs --config sources.json [--state DIR] [--fixture]\nDefault source: ' + DEFAULT_SOURCE);
  process.exit(0);
}
const stateDir = args.state ?? join(dirname(fileURLToPath(import.meta.url)), '..', 'state');
if (import.meta.url === `file://${process.argv[1]}`) {
  const done = (e) => {
    console.log(`watchtower: ${e.status}, sha256 ${(e.sha256 ?? '').slice(0, 16)}…, state=${stateDir}`);
    if (e.alert) console.log(JSON.stringify(e.alert));
  };
  if (args.config) {
    const cfg = JSON.parse(readFileSync(args.config, 'utf8'));
    runAll({ sources: Array.isArray(cfg) ? cfg : cfg.sources, stateDir, fixture: args.fixture })
      .then((rs) => rs.forEach(done))
      .catch((e) => { console.error('watchtower failed:', e.message); process.exit(1); });
  } else {
    run({ source: args.source, stateDir, fixture: args.fixture })
      .then(done)
      .catch((e) => { console.error('watchtower failed:', e.message); process.exit(1); });
  }
}
