#!/usr/bin/env node
// Ledgerline — pull a public JSON array, write exact-row CSV + sha256
// manifest + citation report. Zero dependencies; --fixture runs offline.
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync, readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const DEFAULT_SOURCE = 'https://jsonplaceholder.typicode.com/posts?_limit=10';
const FIXTURE = [
  { userId: 1, id: 1, title: 'sunt aut facere repellat provident occaecati excepturi optio reprehenderit', body: 'quia et suscipit\nsuscipit recusandae consequuntur expedita et cum' },
  { userId: 1, id: 2, title: 'qui est esse', body: 'est rerum tempore vitae\nsequi sint nihil reprehenderit dolor beatae ea dolores' },
  { userId: 1, id: 3, title: 'ea molestias quasi exercitationem repellat qui ipsa sit aut', body: 'et iusto sed quo iure\nvoluptatem occaecati omnis eligendi aut ad' },
];

function parseArgs(argv) {
  const a = { source: DEFAULT_SOURCE, out: null, config: null, stamp: false, fixture: false, help: false };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--source') a.source = argv[++i];
    else if (argv[i] === '--out') a.out = argv[++i];
    else if (argv[i] === '--config') a.config = argv[++i];
    else if (argv[i] === '--stamp') a.stamp = true;
    else if (argv[i] === '--fixture') a.fixture = true;
    else if (argv[i] === '--help' || argv[i] === '-h') a.help = true;
  }
  return a;
}

const he = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');

// A publishable landing page for the output folder: host the whole
// directory on any static host and this page is the dataset's front door.
function indexHtml({ title, retrievedAt, totalRows, sources }) {
  const rows = sources.map((s) => `<tr><td>${he(s.name ?? s.source)}</td><td>${he(s.url ?? s.source)}</td><td>${s.rows}</td><td class="mono">${he(s.sha256)}</td></tr>`).join('\n');
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${he(title)}</title>
<style>
  body{font-family:system-ui,sans-serif;max-width:860px;margin:2rem auto;padding:0 1rem;color:#222}
  table{border-collapse:collapse;width:100%}
  td,th{padding:.5rem .75rem;border-bottom:1px solid #e0e0e0;text-align:left;vertical-align:top}
  .mono{font-family:monospace;word-break:break-all;font-size:.8rem}
</style>
</head>
<body>
<h1>${he(title)}</h1>
<p>Retrieved: ${he(retrievedAt)} · Total rows: ${totalRows}</p>
<table>
<tr><th>Source</th><th>URL</th><th>Rows</th><th>sha256 of raw payload</th></tr>
${rows}
</table>
<p>Files: <a href="data.csv">data.csv</a> · <a href="manifest.json">manifest.json</a> · <a href="report.md">report.md</a></p>
</body>
</html>
`;
}

const csvCell = (v) => `"${String(v ?? '').replace(/"/g, '""').replace(/\n/g, ' ')}"`;

export async function run({ source, outDir, fixture }) {
  const retrievedAt = new Date().toISOString();
  let raw;
  if (fixture) {
    raw = JSON.stringify(FIXTURE);
  } else {
    const res = await fetch(source, { headers: { 'User-Agent': 'ledgerline/0.1.0' } });
    if (!res.ok) throw new Error(`fetch failed: HTTP ${res.status} from ${source}`);
    raw = await res.text();
  }
  const rows = JSON.parse(raw);
  if (!Array.isArray(rows)) throw new Error('source did not return a JSON array');
  const sha256 = createHash('sha256').update(raw).digest('hex');

  mkdirSync(outDir, { recursive: true });
  const header = ['id', 'userId', 'title', 'body'].map(csvCell).join(',');
  const lines = rows.map((r) => [r.id, r.userId, r.title, r.body].map(csvCell).join(','));
  writeFileSync(join(outDir, 'data.csv'), [header, ...lines].join('\n') + '\n');
  const manifest = { source: fixture ? 'fixture:built-in' : source, retrievedAt, rows: rows.length, sha256, columns: ['id', 'userId', 'title', 'body'] };
  writeFileSync(join(outDir, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
  const report = `# Ledgerline pull report\n\n- **Source:** ${manifest.source}\n- **Retrieved:** ${retrievedAt}\n- **Rows:** ${rows.length}\n- **sha256 of raw payload:** \`${sha256}\`\n- **Columns:** id, userId, title, body\n\nReproduce: \`npm start -- --fixture\` (offline) or re-fetch the source URL above.\n`;
  writeFileSync(join(outDir, 'report.md'), report);
  writeFileSync(join(outDir, 'index.html'), indexHtml({ title: 'Ledgerline dataset', retrievedAt, totalRows: rows.length, sources: [{ name: manifest.source, url: manifest.source, rows: rows.length, sha256 }] }));
  return manifest;
}

function extractArray(payload, path) {
  let node = payload;
  if (path) for (const key of path.split('.')) node = node?.[key];
  if (!Array.isArray(node)) throw new Error(`no JSON array at path '${path ?? '(root)'}'`);
  return node;
}

// Multi-source merge: pull every source in the config, map each item to
// the shared output columns via the source's field map, tag every row
// with its source name, and write ONE merged dataset. Per-source raw
// payloads are hashed individually; manifest.sha256 hashes the merged
// CSV itself, so the published dataset is verifiable byte-for-byte.
export async function runMulti({ config, outDir, fixture }) {
  const sources = Array.isArray(config) ? config : config.sources;
  if (!Array.isArray(sources) || sources.length === 0) throw new Error('config has no sources');
  const retrievedAt = new Date().toISOString();
  const columns = ['source', ...Object.keys(sources[0].fields ?? {})];
  const merged = [];
  const sourceMeta = [];
  for (const s of sources) {
    if (!s.name || !s.url || !s.fields) throw new Error('each source needs {name, url, fields}');
    let raw;
    if (fixture) {
      if (!Array.isArray(s.fixture)) throw new Error(`source '${s.name}' has no fixture array for offline mode`);
      // The fixture stands in for the raw API payload: place the rows at
      // the source's declared array path, exactly as the live API would.
      if (s.path) {
        const wrap = {};
        const keys = s.path.split('.');
        let node = wrap;
        for (const k of keys.slice(0, -1)) node = node[k] = {};
        node[keys[keys.length - 1]] = s.fixture;
        raw = JSON.stringify(wrap);
      } else raw = JSON.stringify(s.fixture);
    } else {
      const res = await fetch(s.url, { headers: { 'User-Agent': 'ledgerline/0.2.0' } });
      if (!res.ok) throw new Error(`fetch failed: HTTP ${res.status} from ${s.url}`);
      raw = await res.text();
    }
    const items = extractArray(JSON.parse(raw), s.path);
    const sha256 = createHash('sha256').update(raw).digest('hex');
    for (const item of items) {
      const row = { source: s.name };
      for (const [outCol, srcKey] of Object.entries(s.fields)) row[outCol] = item?.[srcKey] ?? '';
      merged.push(row);
    }
    sourceMeta.push({ name: s.name, url: fixture ? 'fixture:built-in' : s.url, rows: items.length, sha256 });
  }
  mkdirSync(outDir, { recursive: true });
  const csv = [columns.map(csvCell).join(','), ...merged.map((r) => columns.map((c) => csvCell(r[c])).join(','))].join('\n') + '\n';
  writeFileSync(join(outDir, 'data.csv'), csv);
  const manifest = { retrievedAt, sources: sourceMeta, totalRows: merged.length, columns, sha256: createHash('sha256').update(csv).digest('hex') };
  writeFileSync(join(outDir, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
  const srcLines = sourceMeta.map((s) => `- **${s.name}** — ${s.url} — ${s.rows} rows — sha256 \`${s.sha256}\``).join('\n');
  writeFileSync(join(outDir, 'report.md'), `# Ledgerline merged pull report\n\n- **Retrieved:** ${retrievedAt}\n- **Total rows:** ${merged.length}\n- **sha256 of merged data.csv:** \`${manifest.sha256}\`\n\nSources:\n${srcLines}\n`);
  writeFileSync(join(outDir, 'index.html'), indexHtml({ title: 'Ledgerline dataset (merged)', retrievedAt, totalRows: merged.length, sources: sourceMeta }));
  return manifest;
}

const args = parseArgs(process.argv.slice(2));
if (args.help) {
  console.log('Usage: node src/index.mjs [--source URL] [--out DIR] [--stamp] [--fixture]\n       node src/index.mjs --config sources.json [--out DIR] [--stamp] [--fixture]\nDefault source: ' + DEFAULT_SOURCE);
  process.exit(0);
}
let outDir = args.out ?? join(dirname(fileURLToPath(import.meta.url)), '..', 'out');
if (args.stamp) outDir = join(outDir, new Date().toISOString().replace(/[:.]/g, '-')); // timed pulls: one folder per run, cron-friendly
if (import.meta.url === `file://${process.argv[1]}`) {
  if (args.config) {
    const config = JSON.parse(readFileSync(args.config, 'utf8'));
    runMulti({ config, outDir, fixture: args.fixture })
      .then((m) => console.log(`ledgerline: ${m.totalRows} merged rows from ${m.sources.length} sources, csv sha256 ${m.sha256.slice(0, 16)}…, out=${outDir}`))
      .catch((e) => { console.error('ledgerline failed:', e.message); process.exit(1); });
  } else {
    run({ source: args.source, outDir, fixture: args.fixture })
      .then((m) => console.log(`ledgerline: ${m.rows} rows, sha256 ${m.sha256.slice(0, 16)}…, out=${outDir}`))
      .catch((e) => { console.error('ledgerline failed:', e.message); process.exit(1); });
  }
}
