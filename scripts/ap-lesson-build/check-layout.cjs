// Checks the published lessons for art and animation errors:
//   node scripts/ap-lesson-build/check-layout.cjs [lesson-slug]
//
// Renders every lesson in headless Edge or Chrome (check-page.html, served here
// with the site) and measures what is really drawn: text overlapping or crowding
// text, lines running through text or axis labels, anything off the board,
// sections that sit off centre, formulas KaTeX could not render, and elements
// that draw too fast or are still drawing after their narration ends.
// To allow a deliberate overlap, give the element allowOverlap: ['<other id>'].
// Exits 1 when anything is found. Needs network access for fonts and KaTeX.
const http = require('http'), fs = require('fs'), path = require('path'), os = require('os');
const { spawn } = require('child_process');

const SITE = path.join(__dirname, '../../korah-bot');
const PAGE = path.join(__dirname, 'check-page.html');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml' };
const BROWSERS = [
  process.env.LESSON_CHECK_BROWSER,
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/microsoft-edge',
].filter(Boolean);

let browserProc = null, timer = null, profile = null;
function finish(result) {
  clearTimeout(timer);
  server.close();
  let code = 2;
  if (!result) console.error('The check page did not report back within 5 minutes.');
  else {
    const { count, problems } = result;
    console.log(`Checked ${count} lesson(s): ${problems.length ? problems.length + ' problem(s)' : 'no problems'}`);
    for (const p of problems) console.log('  ' + p);
    code = problems.length || !count ? 1 : 0;
  }
  // Edge holds its profile folder until it has fully exited.
  browserProc.once('exit', () => {
    try { fs.rmSync(profile, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 }); } catch { /* temp folder, the OS cleans it */ }
    process.exit(code);
  });
  browserProc.kill();
}

const server = http.createServer((req, res) => {
  const url = decodeURIComponent(req.url.split('?')[0]);
  if (req.method === 'POST' && url === '/__result') {
    let body = '';
    req.on('data', c => { body += c; });
    req.on('end', () => { res.writeHead(204).end(); finish(JSON.parse(body)); });
    return;
  }
  const file = url === '/__lesson-check.html' ? PAGE : path.join(SITE, path.normalize(url).replace(/^([/\\])+/, ''));
  if (!file.startsWith(SITE) && file !== PAGE) { res.writeHead(403).end(); return; }
  fs.readFile(file, (err, body) => {
    if (err) { res.writeHead(404).end(); return; }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' }).end(body);
  });
});

server.listen(0, '127.0.0.1', () => {
  const browser = BROWSERS.find(b => fs.existsSync(b));
  if (!browser) { console.error('No Edge or Chrome found. Set LESSON_CHECK_BROWSER to its path.'); process.exit(2); }
  const only = process.argv[2] ? `?only=${encodeURIComponent(process.argv[2])}` : '';
  const url = `http://127.0.0.1:${server.address().port}/__lesson-check.html${only}`;
  profile = fs.mkdtempSync(path.join(os.tmpdir(), 'lesson-check-'));
  browserProc = spawn(browser, ['--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check',
    `--user-data-dir=${profile}`, '--window-size=1400,1000', url], { stdio: 'ignore' });
  timer = setTimeout(() => finish(null), 300000);
});
