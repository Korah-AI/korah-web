// Link checker for the static site in korah-bot/ (URL path == file path under korah-bot/).
// Reports every reference (html/css/js/tsx/robots/sitemap) whose target file does not exist.
// Usage (from repo root):
//   node tests/check-links.mjs                          report unresolved refs, exit 1 if any
//   node tests/check-links.mjs --write-baseline f.json  save current unresolved "source|ref" keys
//   node tests/check-links.mjs --baseline f.json        report only refs not in the baseline
//   add --json for machine-readable output
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SITE = path.join(REPO, 'korah-bot');
const args = process.argv.slice(2);
const argVal = (f) => (args.includes(f) ? args[args.indexOf(f) + 1] : null);
const EXT = 'html|js|css|json|png|svg|jpg|jpeg|gif|webp|avif|mp4|pdf|ico|txt|xml';
const EXT_RE = new RegExp(`\\.(${EXT})$`, 'i');
const IMPORT_EXTS = ['', '.js', '.mjs', '.ts', '.tsx', '.jsx', '/index.js', '/index.ts', '/index.tsx'];
const rel = (p) => path.relative(REPO, p);
const blank = (s) => s.replace(/[^\n]/g, ' '); // keeps offsets and line numbers

// ---- file set ----
const SKIP = ['korah-bot/archive/', 'korah-bot/ui-components/', 'korah-bot/next/', 'korah-bot/sidebar-react/node_modules/'];
const files = execFileSync('git', ['ls-files', '-co', '--exclude-standard', 'korah-bot'], { cwd: REPO, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 })
  .split('\n').filter(Boolean)
  .filter((f) => fs.existsSync(path.join(REPO, f)))
  .filter((f) => !SKIP.some((s) => f.startsWith(s)) && !f.endsWith('.min.js') && f !== 'korah-bot/app/sidebar-react.js')
  .filter((f) => !/ \d+\.[^/]*$/.test(f)) // "foo 2.js" style duplicates
  .filter((f) => !f.startsWith('korah-bot/scripts/') && !f.endsWith('.test.js')) // node-side, not served
  .filter((f) => /\.(html|js|mjs|css)$/.test(f) && !f.startsWith('korah-bot/sidebar-react/') || /^korah-bot\/(sitemap\.xml|robots\.txt)$/.test(f) ||
    /^korah-bot\/sidebar-react\/src\/.*\.tsx$/.test(f));

// ---- JS tokenizer: yields string literals, skipping comments and regex literals ----
function jsStrings(src) {
  const out = [];
  let i = 0, prev = '';
  const scanTemplate = () => { // i is just after the opening backtick
    const start = i; let buf = '', dyn = false;
    while (i < src.length) {
      const c = src[i];
      if (c === '\\') { if (!dyn) buf += src.slice(i, i + 2); i += 2; }
      else if (c === '`') { i++; break; }
      else if (c === '$' && src[i + 1] === '{') { dyn = true; i += 2; scanCode(true); }
      else { if (!dyn) buf += c; i++; }
    }
    out.push({ value: buf, dyn, idx: start - 1, end: i });
  };
  const scanCode = (inExpr) => {
    let depth = 0;
    while (i < src.length) {
      const c = src[i], n = src[i + 1];
      if (c === '/' && n === '/') { while (i < src.length && src[i] !== '\n') i++; }
      else if (c === '/' && n === '*') { const e = src.indexOf('*/', i + 2); i = e < 0 ? src.length : e + 2; }
      else if (c === '\'' || c === '"') {
        const start = i++; let buf = '';
        while (i < src.length && src[i] !== c && src[i] !== '\n') { if (src[i] === '\\') { buf += src[i++]; } buf += src[i++]; }
        i++; out.push({ value: buf, dyn: false, idx: start, end: i }); prev = c;
      } else if (c === '`') { i++; scanTemplate(); prev = c; }
      else if (c === '/' && (prev === '' || '(,=:[!&|?{};+-*%<>~^'.includes(prev))) { // regex literal
        i++; let cls = false;
        while (i < src.length && src[i] !== '\n' && (cls || src[i] !== '/')) {
          if (src[i] === '\\') i++; else if (src[i] === '[') cls = true; else if (src[i] === ']') cls = false; i++;
        }
        i++; prev = '/';
      } else if (c === '{') { depth++; prev = c; i++; }
      else if (c === '}') { if (inExpr && depth === 0) { i++; return; } depth--; prev = c; i++; }
      else { if (!/\s/.test(c)) prev = c; i++; }
    }
  };
  scanCode(false);
  return out;
}

// ---- reference collection ----
// ref = { file, line, raw, dyn, kind: 'html'|'css'|'import'|'str'|'site', bases?: [dirs] }
const lineIdx = (text) => { const nl = []; for (let i = 0; i < text.length; i++) if (text[i] === '\n') nl.push(i); return nl; };
const lineAt = (nl, idx) => { let lo = 0, hi = nl.length; while (lo < hi) { const m = (lo + hi) >> 1; if (nl[m] < idx) lo = m + 1; else hi = m; } return lo + 1; };

const refs = [], jsFiles = new Map(), pageScripts = new Map(); // file -> {imports:Set}, page -> [script abs]
const cssUrls = (text, file, nl, off = 0) => {
  for (const m of text.matchAll(/url\(\s*(['"]?)([^'")]+)\1\s*\)|@import\s+(['"])([^'"]+)\3/g))
    refs.push({ file, line: lineAt(nl, off + m.index), raw: (m[2] ?? m[4]).trim(), kind: 'css' });
};
function scanJs(text, file, lineOf, bases, page) {
  const importAt = new Set();
  for (const m of text.matchAll(/(?:\bfrom\s*|\bimport\s*\(\s*|\bimport\s+|\brequire\s*\(\s*|new\s+URL\s*\(\s*)(['"`])/g))
    importAt.add(m.index + m[0].length - 1);
  for (const t of jsStrings(text)) {
    const kind = importAt.has(t.idx) ? 'import' : 'str';
    if (kind === 'import' && !/^\.{0,2}\//.test(t.value)) continue; // bare module specifier (npm / alias)
    // 'a/b-' + x is a dynamic prefix; x + '/c/' + y is a middle fragment and cannot be checked
    const joinedAfter = /^\s*\+/.test(text.slice(t.end, t.end + 20)), joinedBefore = /\+\s*$/.test(text.slice(Math.max(0, t.idx - 20), t.idx));
    if (kind === 'str' && joinedAfter && joinedBefore) continue;
    const r = { file, line: lineOf(t.idx), raw: t.value, dyn: t.dyn || (kind === 'str' && joinedAfter), kind, bases: kind === 'import' ? [path.dirname(path.join(REPO, file))] : bases };
    if (kind === 'import' && !page) jsFiles.get(file)?.imports.add(r);
    refs.push(r);
  }
}
for (const f of files) {
  const abs = path.join(REPO, f), ext = path.extname(f), text = fs.readFileSync(abs, 'utf8');
  const nl = lineIdx(text), dir = path.dirname(abs);
  if (ext === '.css') cssUrls(text.replace(/\/\*[\s\S]*?\*\//g, blank), f, nl);
  else if (ext === '.html') {
    const t = text.replace(/<!--[\s\S]*?-->/g, blank), scripts = [];
    const markup = t.replace(/(<script\b[^>]*>)([\s\S]*?)(<\/script>)/gi, (_, a, b, c) => a + blank(b) + c);
    const add = (raw, m, kind = 'html') => refs.push({ file: f, line: lineAt(nl, m.index), raw, kind });
    for (const m of markup.matchAll(/(?<![\w:@-])(?:src|href|action|poster)\s*=\s*(?:"([^"]*)"|'([^']*)')/gi)) add(m[1] ?? m[2], m);
    for (const m of markup.matchAll(/(?<![\w:@-])srcset\s*=\s*(?:"([^"]*)"|'([^']*)')/gi))
      for (const part of (m[1] ?? m[2]).split(',')) if (part.trim()) add(part.trim().split(/\s+/)[0], m);
    for (const m of t.matchAll(/<script\b[^>]*\bsrc\s*=\s*["']([^"']+)["']/gi)) scripts.push(m[1]);
    pageScripts.set(abs, scripts);
    cssUrls(markup, f, nl);
    for (const m of t.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
      if (/\bsrc\s*=/i.test(m[1]) || /type\s*=\s*["'][^"']*(json|template)/i.test(m[1])) continue;
      const off = m.index + m[0].indexOf('>') + 1;
      const before = refs.length;
      scanJs(m[2], f, (i) => lineAt(nl, off + i), [dir], true);
      for (const r of refs.slice(before)) if (r.kind === 'import') scripts.push(r.raw); // inline module imports load scripts too
    }
  } else if (['.js', '.mjs', '.tsx'].includes(ext)) {
    jsFiles.set(f, { imports: new Set() });
    scanJs(text, f, (i) => lineAt(nl, i), null, false);
  } else if (f.endsWith('robots.txt')) {
    text.split('\n').forEach((l, i) => { const m = l.match(/^\s*Disallow:\s*(\S+)/i); if (m) refs.push({ file: f, line: i + 1, raw: m[1], kind: 'site' }); });
  } else if (f.endsWith('sitemap.xml')) {
    for (const m of text.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g))
      refs.push({ file: f, line: lineAt(nl, m.index), raw: m[1].replace(/^https:\/\/korah\.app/, '') || '/', kind: 'site', needIndex: true });
  }
}

// ---- resolution helpers ----
const exists = (p) => fs.existsSync(p);
const withExts = (p) => IMPORT_EXTS.some((e) => exists(p + e));
const candidates = (clean, bases) => {
  if (clean.startsWith('/')) return [path.join(SITE, clean)];
  // browsers clamp ".." at the site root, so '/../app/x.js' is '/app/x.js'
  return bases.flatMap((b) => {
    const p = path.join(b, clean), r = path.relative(SITE, p);
    return r.startsWith('..') ? [p, path.join(SITE, r.replace(/^(\.\.\/)+/, ''))] : [p];
  });
};

// script abs path -> set of page dirs that (transitively) load it
const pagesByScript = new Map();
for (const [page, srcs] of pageScripts) {
  const queue = srcs.map((s) => candidates(s.split(/[?#]/)[0], [path.dirname(page)])[0]);
  const seen = new Set();
  while (queue.length) {
    const s = queue.pop();
    if (seen.has(s) || !exists(s)) continue;
    seen.add(s);
    if (!pagesByScript.has(s)) pagesByScript.set(s, new Set());
    pagesByScript.get(s).add(path.dirname(page));
    for (const r of jsFiles.get(rel(s))?.imports ?? []) {
      const base = path.join(path.dirname(s), r.raw.split(/[?#]/)[0]);
      for (const e of IMPORT_EXTS) if (exists(base + e)) queue.push(base + e);
    }
  }
}

const IGNORE = /^(?:[a-z][a-z0-9+.-]*:|\/\/|#|\/api\/|\{\{)/i;
function resolves(r) {
  let raw = r.raw.trim();
  if (r.kind === 'html' || r.kind === 'css') { if (raw.includes('${')) { raw = raw.slice(0, raw.indexOf('${')); r = { ...r, dyn: true }; } }
  if (IGNORE.test(raw) || !raw) return true;
  let clean = raw.split(/[?#]/)[0];
  try { clean = decodeURIComponent(clean); } catch { /* keep as is */ }
  if (!clean) return true;
  const isPathy = /^(\.\.?\/|\/(?!\/))/.test(clean);
  if (r.kind === 'str') {
    if (!/^[\w\-./~@%+]+$/.test(clean)) return true; // prose, regex fragments, selectors
    if (r.dyn) { if (!isPathy) return true; }
    else if (isPathy) { if (clean === '/' || (clean.startsWith('/') && !EXT_RE.test(clean) && !clean.slice(1).includes('/'))) return true; }
    else if (!clean.includes('/') || !EXT_RE.test(clean) || /^[\w-]+\.[\w.-]+\//.test(clean)) return true; // not a path, or a host name
  }
  let bases = r.bases ?? [path.dirname(path.join(REPO, r.file))];
  if (r.kind === 'str') {
    bases = [...new Set([...(bases ?? []), path.dirname(path.join(REPO, r.file)), ...(pagesByScript.get(path.join(REPO, r.file)) ?? [])])];
  }
  return candidates(clean, bases).some((c) => {
    if (r.kind === 'import') return withExts(c);
    if (r.dyn) return exists(c) || (!clean.endsWith('/') && exists(path.dirname(c)));
    if (r.needIndex && c.endsWith('/')) return exists(path.join(c, 'index.html'));
    return exists(c);
  });
}

const unresolved = refs.filter((r) => !resolves(r)).map((r) => ({ source: r.file, line: r.line, ref: r.raw.split('${')[0] + (r.raw.includes('${') ? '${' : '') }));
const key = (u) => `${u.source}|${u.ref}`;

// ---- output ----
const wb = argVal('--write-baseline'), bl = argVal('--baseline');
if (wb) fs.writeFileSync(wb, JSON.stringify([...new Set(unresolved.map(key))].sort(), null, 2) + '\n');
const known = bl ? new Set(JSON.parse(fs.readFileSync(bl, 'utf8'))) : new Set();
const shown = unresolved.filter((u) => !known.has(key(u)));
const knownCount = unresolved.length - shown.length;

if (args.includes('--json')) {
  console.log(JSON.stringify({ filesScanned: files.length, refsChecked: refs.length, unresolved: shown, baselineKnown: knownCount }, null, 2));
} else {
  let last = '';
  for (const u of shown) { if (u.source !== last) { if (last) console.log(''); last = u.source; } console.log(`${u.source}:${u.line}  ${u.ref}`); }
  console.log(`\nScanned ${files.length} files, ${refs.length} references. ${shown.length} unresolved${bl ? ` (new), ${knownCount} known from baseline` : ''}.`);
  if (wb) console.log(`Baseline written to ${wb}`);
}
process.exit(shown.length && !wb ? 1 : 0);
