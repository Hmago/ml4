// Verification harness: extract the ```ts / ```typescript blocks from chapters,
// classify them exactly the way the app does, and execute every block that gets
// a Run button in a browser-like sandbox, so we test what readers will run.
//
//   node tools/verify_ts_blocks.js content/19b_hands_on_lab.md [more.md ...] [--all] [--verbose]
//
//   --all      also execute the blocks that get no Run button (excerpt, runs-locally,
//              no-console); their results are informational and never fail the run.
//              Blocks with imports are never executed (nothing to resolve them against).
//   --verbose  print the console output of every executed block
//
// Classification is tsSnippetKind() from js/chapter.js, evaluated from its source
// so the tool and the app can't drift:
//   * runnable      -> gets a Run button; must PASS
//   * excerpt       -> first non-empty line starts with "// Excerpt"
//   * runs-locally  -> first non-empty line starts with "// Runs locally"
//   * has-imports   -> import/export statements, import() or require()
//   * no-console    -> never prints, so it is treated as a fragment
//
// Each block runs in its own worker thread (terminated after 10 s) inside a fresh
// node:vm context that exposes only browser/worker-like globals — console, timers,
// queueMicrotask, performance, structuredClone, TextEncoder/TextDecoder, crypto
// (WebCrypto), AbortController/AbortSignal, URL/URLSearchParams, Event/EventTarget,
// atob/btoa — and not process, require or Buffer. Types are stripped with
// node:module stripTypeScriptTypes (positions are preserved, so error lines are
// exact); enums, namespaces and parameter properties need a real transpile, which
// uses the `typescript` package when it is installed locally or globally. The code
// is wrapped in an async IIFE so top-level await works, like the app's module worker.
// Exit code 1 if any runnable block fails.
'use strict';
const fs = require('fs');
const path = require('path');
const { Worker, isMainThread, parentPort, workerData } = require('node:worker_threads');

const TIMEOUT_MS = 10000;
const GRACE_MS = 250; // like the app: wait briefly for output from stray callbacks
const WRAP_HEAD = '(async () => {';

// ─── Main thread ───
async function main() {
  const args = process.argv.slice(2);
  const files = args.filter(a => !a.startsWith('--'));
  const all = args.includes('--all');
  const verbose = args.includes('--verbose');
  if (!files.length) {
    console.error('usage: node tools/verify_ts_blocks.js <chapter.md> [more.md ...] [--all] [--verbose]');
    return 2;
  }
  // stripTypeScriptTypes is experimental; keep its warning out of the report.
  process.removeAllListeners('warning');
  process.on('warning', w => { if (w.name !== 'ExperimentalWarning') console.warn(String(w)); });

  const tsSnippetKind = appFunction('tsSnippetKind');
  const tsSourceLineMapper = appFunction('tsSourceLineMapper');
  let failures = 0;
  for (const file of files) {
    if (!fs.existsSync(file)) {
      console.error(`no such file: ${file}`);
      return 2;
    }
    const blocks = extractBlocks(fs.readFileSync(file, 'utf8'));
    const counts = { runnable: 0, excerpt: 0, 'runs-locally': 0, 'has-imports': 0, 'no-console': 0 };
    blocks.forEach(b => { b.kind = tsSnippetKind(b.code); counts[b.kind]++; });
    console.log(`chapter: ${file}`);
    console.log(`ts blocks: ${blocks.length}`);
    for (const [kind, n] of Object.entries(counts)) console.log(`  ${(kind + ':').padEnd(14)} ${n}`);

    for (const b of blocks) {
      const runnable = b.kind === 'runnable';
      if (!runnable && (!all || b.kind === 'has-imports')) continue;
      const result = await verifyBlock(b, tsSourceLineMapper);
      const label = runnable ? '' : `  [${b.kind}, informational]`;
      if (result.ok) {
        console.log(`  PASS  L${b.fenceLine}${label}`);
      } else {
        if (runnable) failures++;
        console.log(`  FAIL  L${b.fenceLine}${label}  ${result.problem}`);
      }
      if (verbose || (!result.ok && result.output)) {
        const text = result.output.replace(/\n$/, '');
        if (text) console.log(text.replace(/^/gm, '        | '));
      }
    }
  }
  console.log(failures ? `\n${failures} runnable block(s) failed` : '\nall runnable blocks passed');
  return failures ? 1 : 0;
}

// Evaluates a self-contained top-level function from js/chapter.js.
function appFunction(name) {
  const src = fs.readFileSync(path.join(__dirname, '..', 'js', 'chapter.js'), 'utf8').replace(/\r\n/g, '\n');
  const m = src.match(new RegExp(`^function ${name}\\([\\s\\S]*?^\\}`, 'm'));
  if (!m) throw new Error(`could not locate ${name}() in js/chapter.js`);
  return new Function(`${m[0]}\nreturn ${name};`)();
}

// Fenced ```ts / ```typescript blocks with the line number of the opening fence.
function extractBlocks(md) {
  const blocks = [];
  let open = null;
  md.split(/\r?\n/).forEach((line, i) => {
    if (!open) {
      const m = line.match(/^(\s*)(`{3,}|~{3,})\s*([^\s`]*)/);
      if (m) open = { indent: m[1].length, fence: m[2], lang: m[3].toLowerCase(), fenceLine: i + 1, body: [] };
      return;
    }
    const close = line.match(/^\s*(`{3,}|~{3,})\s*$/);
    if (close && close[1][0] === open.fence[0] && close[1].length >= open.fence.length) {
      if (open.lang === 'ts' || open.lang === 'typescript') {
        blocks.push({ fenceLine: open.fenceLine, code: open.body.join('\n') });
      }
      open = null;
      return;
    }
    // Like marked: strip the fence's own indentation from the content lines.
    open.body.push(line.replace(new RegExp(`^ {0,${open.indent}}`), ''));
  });
  return blocks;
}

let typescriptModule;
function loadTypeScript() {
  if (typescriptModule !== undefined) return typescriptModule;
  const candidates = [];
  for (const base of [process.cwd(), path.join(__dirname, '..'), path.join(__dirname, '..', 'desktop')]) {
    try { candidates.push(require.resolve('typescript', { paths: [base] })); } catch { /* not installed here */ }
  }
  try {
    const globalRoot = require('child_process')
      .execSync('npm root -g', { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
    candidates.push(path.join(globalRoot, 'typescript'));
  } catch { /* npm not available */ }
  typescriptModule = null;
  for (const candidate of candidates) {
    try { typescriptModule = require(candidate); break; } catch { /* try the next one */ }
  }
  return typescriptModule;
}

// TypeScript -> JavaScript. Returns { js, toLine } where toLine maps a line of
// the emitted JS back to the block's TypeScript line, or { problem }.
function toJavaScript(code, tsSourceLineMapper) {
  const { stripTypeScriptTypes } = require('node:module');
  if (typeof stripTypeScriptTypes === 'function') {
    try {
      return { js: stripTypeScriptTypes(code, { mode: 'strip' }), toLine: line => line };
    } catch (e) {
      if (e.code !== 'ERR_UNSUPPORTED_TYPESCRIPT_SYNTAX') {
        const where = String(e.stack).match(/^[^\n]*?:(\d+)\s*\n/); // the stack starts with ":<line>"
        return { problem: `syntax error: ${e.message}`, line: where ? +where[1] : null };
      }
    }
  }
  const ts = loadTypeScript();
  if (!ts) {
    return { problem: 'needs a full TypeScript transpile (enum, namespace or parameter properties) — ' +
      'install the `typescript` package (npm i -g typescript) and re-run' };
  }
  const out = ts.transpileModule(code, {
    compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, sourceMap: true },
    reportDiagnostics: true,
  });
  const errors = (out.diagnostics || []).filter(d => d.category === ts.DiagnosticCategory.Error);
  if (errors.length) {
    const d = errors[0];
    const where = d.file && d.start !== undefined ? d.file.getLineAndCharacterOfPosition(d.start).line + 1 : null;
    return { problem: `syntax error: ${ts.flattenDiagnosticMessageText(d.messageText, ' ')}`, line: where };
  }
  const mapper = tsSourceLineMapper(out.sourceMapText);
  return { js: out.outputText.replace(/\/\/# sourceMappingURL=\S*\s*$/, ''), toLine: (line, col) => mapper(line, col) };
}

async function verifyBlock(block, tsSourceLineMapper) {
  const chapterLine = line => block.fenceLine + line;
  const conv = toJavaScript(block.code, tsSourceLineMapper);
  if (conv.problem) {
    return { ok: false, output: '', problem: (conv.line ? `line ${chapterLine(conv.line)}: ` : '') + conv.problem };
  }
  const result = await runInWorker(`${WRAP_HEAD}${conv.js}\n})()`);
  const output = result.output.join('');
  if (result.timeout) return { ok: false, output, problem: `timed out after ${TIMEOUT_MS / 1000} s` };
  if (!result.errors.length) return { ok: true, output };
  const e = result.errors[0];
  const blockLines = block.code.split('\n').length;
  let where = '';
  for (const pos of (e.stack || '').matchAll(/block\.js:(\d+)(?::(\d+))?/g)) {
    const line = conv.toLine(+pos[1], +(pos[2] || 1) - (+pos[1] === 1 ? WRAP_HEAD.length : 0));
    if (line !== null && line <= blockLines) { where = `line ${chapterLine(line)}: `; break; }
  }
  const what = { thrown: '', uncaught: 'uncaught in a callback: ', rejection: 'unhandled rejection: ', crash: 'sandbox crashed: ' }[e.kind] || '';
  const more = result.errors.length > 1 ? ` (+${result.errors.length - 1} more error(s))` : '';
  return { ok: false, output, problem: `${where}${what}${e.text}${more}` };
}

// Output is streamed from the worker, so a block that times out still shows what it printed.
function runInWorker(code) {
  return new Promise(resolve => {
    let settled = false;
    const output = [];
    const worker = new Worker(__filename, { workerData: { code } });
    const done = result => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      worker.terminate();
      resolve({ output, errors: [], ...result });
    };
    const timer = setTimeout(() => done({ timeout: true }), TIMEOUT_MS);
    worker.on('message', msg => {
      if (msg.type === 'print') output.push(msg.text);
      else done({ errors: msg.errors });
    });
    worker.once('error', e => done({ errors: [{ kind: 'crash', text: `${e.name}: ${e.message}`, stack: '' }] }));
    worker.once('exit', () => done({ errors: [{ kind: 'crash', text: 'the worker exited early', stack: '' }] }));
  });
}

// ─── Worker thread: one block in a fresh, browser-like vm context ───
async function runInSandbox(code) {
  const vm = require('node:vm');
  const util = require('node:util');
  const { Console } = require('node:console');
  const { Writable } = require('node:stream');

  const errors = [];
  const describe = e => {
    const isError = util.types.isNativeError(e) || e instanceof Error;
    let text;
    try {
      text = isError ? `${e.name}: ${e.message}` : `Uncaught ${util.inspect(e)}`;
    } catch {
      text = '(a value that cannot be printed)';
    }
    return { text, stack: isError && typeof e.stack === 'string' ? e.stack : '' };
  };
  const report = (kind, e) => errors.push({ kind, ...describe(e) });
  process.on('unhandledRejection', reason => report('rejection', reason));
  process.on('uncaughtException', e => report('uncaught', e));

  const sink = () => new Writable({
    write(chunk, _encoding, callback) { parentPort.postMessage({ type: 'print', text: String(chunk) }); callback(); },
  });

  // Timers are tracked so the run ends as soon as the program is idle.
  const pending = new Map();
  let nextId = 1;
  let wake = null;
  const checkIdle = () => {
    if (!pending.size && wake) { const resolve = wake; wake = null; resolve(); }
  };
  const invoke = (fn, args) => {
    try {
      if (typeof fn === 'function') fn(...args);
    } catch (e) {
      report('uncaught', e);
    } finally {
      queueMicrotask(checkIdle);
    }
  };
  const clear = id => {
    const handle = pending.get(id);
    if (!handle) return;
    clearTimeout(handle);
    clearInterval(handle);
    pending.delete(id);
    queueMicrotask(checkIdle);
  };
  const sandbox = {
    console: new Console({ stdout: sink(), stderr: sink(), colorMode: false }),
    setTimeout: (fn, ms, ...args) => {
      const id = nextId++;
      pending.set(id, setTimeout(() => { pending.delete(id); invoke(fn, args); }, ms));
      return id;
    },
    setInterval: (fn, ms, ...args) => {
      const id = nextId++;
      pending.set(id, setInterval(() => invoke(fn, args), ms));
      return id;
    },
    clearTimeout: clear,
    clearInterval: clear,
    queueMicrotask,
    performance,
    structuredClone,
    TextEncoder,
    TextDecoder,
    crypto: require('node:crypto').webcrypto,
    AbortController,
    AbortSignal,
    URL,
    URLSearchParams,
    atob,
    btoa,
  };
  if (typeof Event === 'function') sandbox.Event = Event;
  if (typeof EventTarget === 'function') sandbox.EventTarget = EventTarget;
  const context = vm.createContext(sandbox, { name: 'ts-block' });
  vm.runInContext('globalThis.self = globalThis;', context);

  try {
    await new vm.Script(code, { filename: 'block.js' }).runInContext(context);
  } catch (e) {
    report('thrown', e);
  }
  for (;;) {
    await new Promise(resolve => { wake = resolve; checkIdle(); });
    await new Promise(resolve => setTimeout(resolve, GRACE_MS));
    if (!pending.size) break;
  }
  return errors;
}

if (isMainThread) {
  main().then(code => process.exit(code), err => { console.error(err); process.exit(2); });
} else {
  runInSandbox(workerData.code).then(errors => parentPort.postMessage({ type: 'result', errors }));
}
