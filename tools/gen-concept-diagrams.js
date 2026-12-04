#!/usr/bin/env node
// ─────────────────────────────────────────────────────────────────────────────
// gen-concept-diagrams.js
//
// Builds the clean concept diagrams (diagrams/<name>.svg) from the small spec
// files in tools/concept-diagrams/. One spec file per diagram, so several people
// can add diagrams without touching the same file. Never hand-edit the SVGs.
//
//     node tools/gen-concept-diagrams.js                 # (re)build every diagram
//     node tools/gen-concept-diagrams.js llm17_          # only names containing "llm17_"
//     node tools/gen-concept-diagrams.js --check         # exit 1 if any SVG is stale
//     node tools/gen-concept-diagrams.js --png <dir>     # also render PNG previews
//                                                          (headless Chrome/Edge) to <dir>
//
// A spec module exports one spec or an array of specs:
//   { name, title, desc, width, height, draw(k) }   // k = createKit(...) from _kit.js
// `desc` is the accessible description; make it say what the figure shows.
// ─────────────────────────────────────────────────────────────────────────────

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const { createKit } = require('./concept-diagrams/_kit');

const ROOT = path.resolve(__dirname, '..');
const SPEC_DIR = path.join(__dirname, 'concept-diagrams');
const OUT_DIR = path.join(ROOT, 'diagrams');

const args = process.argv.slice(2);
const check = args.includes('--check');
const pngIdx = args.indexOf('--png');
const pngDir = pngIdx >= 0 ? path.resolve(args[pngIdx + 1] || '') : null;
const filter = args.filter((a, i) => !a.startsWith('--') && (pngIdx < 0 || i !== pngIdx + 1))[0] || '';

function loadSpecs(filter) {
  const specs = [];
  for (const f of fs.readdirSync(SPEC_DIR).sort()) {
    if (!f.endsWith('.js') || f.startsWith('_')) continue;
    // With a filter, only load matching files, so a half-written spec elsewhere can't break this build.
    if (filter && !f.includes(filter)) continue;
    let mod;
    try { mod = require(path.join(SPEC_DIR, f)); }
    catch (e) { console.error(`  ✗ ${f}: ${e.message}`); process.exitCode = 1; continue; }
    for (const s of [].concat(mod)) {
      for (const key of ['name', 'title', 'width', 'height', 'draw']) {
        if (s[key] == null) throw new Error(`${f}: spec is missing "${key}"`);
      }
      if (!/^[a-z0-9_]+$/.test(s.name)) throw new Error(`${f}: name "${s.name}" must be lowercase letters, digits, underscores`);
      specs.push({ ...s, file: f });
    }
  }
  const seen = new Set();
  for (const s of specs) {
    if (seen.has(s.name)) throw new Error(`duplicate diagram name "${s.name}"`);
    seen.add(s.name);
  }
  return specs;
}

function build(spec) {
  const k = createKit({ width: spec.width, height: spec.height });
  spec.draw(k);
  return k.render({ name: spec.file.replace(/\.js$/, ''), title: spec.title, desc: spec.desc });
}

function findBrowser() {
  const c = [
    process.env.CHROME_PATH,
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser',
  ].filter(Boolean);
  return c.find(p => fs.existsSync(p));
}

function renderPng(svgPath, spec, browser) {
  const out = path.join(pngDir, spec.name + '.png');
  execFileSync(browser, [
    '--headless=new', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1',
    `--window-size=${spec.width},${spec.height}`, `--screenshot=${out}`,
    'file:///' + svgPath.replace(/\\/g, '/'),
  ], { stdio: 'ignore', timeout: 60000 });
  return out;
}

const specs = loadSpecs(filter).filter(s => s.name.includes(filter));
if (!specs.length) { console.error(`No diagram specs match "${filter}".`); process.exit(2); }

let stale = 0;
const browser = pngDir ? findBrowser() : null;
if (pngDir) {
  if (!browser) { console.error('No Chrome/Edge found for --png (set CHROME_PATH).'); process.exit(2); }
  fs.mkdirSync(pngDir, { recursive: true });
}
for (const spec of specs) {
  const svg = build(spec);
  const out = path.join(OUT_DIR, spec.name + '.svg');
  const current = fs.existsSync(out) ? fs.readFileSync(out, 'utf8') : null;
  if (check) {
    if (current !== svg) { stale++; console.log(`  ✗ stale: diagrams/${spec.name}.svg`); }
    continue;
  }
  if (current !== svg) fs.writeFileSync(out, svg);
  let msg = `  ✓ diagrams/${spec.name}.svg  (${spec.width}×${spec.height}, ${(svg.length / 1024).toFixed(1)} KB)`;
  if (pngDir) msg += `  → ${path.relative(process.cwd(), renderPng(out, spec, browser))}`;
  console.log(msg);
}
if (check) {
  console.log(stale ? `\n${stale} diagram(s) stale — run node tools/gen-concept-diagrams.js` : `✓ ${specs.length} diagram(s) up to date`);
  process.exit(stale ? 1 : 0);
}
