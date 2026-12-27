/* Clicks through the real page in Chromium. Usage: node tests/ui.js [test names]   (all when none are given)
   Starts its own web server, writes screenshots to tests/out/. Any page error, failed load or failed check makes it exit 1. */
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), OUT = path.join(__dirname, 'out'), MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.webp': 'image/webp' };
const srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split(/[?#]/)[0]).replace(/\/$/, '/index.html')); if (!f.startsWith(ROOT) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
let browser, base, fails = 0; const ok = (c, m) => { console.log(c ? '  ok   ' : '  FAIL ', m); if (!c) fails++; };
const page = async (name, w = 1360, h = 800, more = {}) => {
  const c = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: w < 900, ...more }), p = await c.newPage();
  p.on('pageerror', e => ok(false, `${name}: ${e.stack.slice(0, 300)}`)); p.on('response', r => { if (r.status() > 399 && r.url().startsWith(base) && !r.url().endsWith('favicon.ico')) ok(false, `${name}: ${r.status()} ${r.url()}`); });
  p.shot = t => p.screenshot({ path: `${OUT}/${name}-${t}.png` }); p.ready = async () => { await p.waitForFunction('window.__ready', null, { timeout: 40000 }); await p.waitForTimeout(250); }; p.wide = () => p.evaluate('document.documentElement.scrollWidth - innerWidth'); await p.goto(base); await p.ready(); return p;
};
/* home, world, country, then into the war */
const join = async (p, side) => { await p.click('[data-to=world]'); await p.click('.wcard'); await p.click(`[data-side=${side}]`); await p.click('#go'); await p.waitForTimeout(500); };
const run = (p, secs) => p.evaluate(s => { for (let i = 0; i < s * 20; i++) __g.W.tick(.05); }, secs);
/* breaks a country: all its land and cities go to another side */
const beat = (p, s, by) => p.evaluate(([s, by]) => { const W = __g.W; W.t = Math.max(W.t, 400); [...W.armies].filter(a => a.side === s).forEach(W.kill); W.Z.forEach(z => { if (z.o === s) z.o = by; }); W.P.forEach(q => { if (q.o === s) q.o = by; }); W.R[s].loss = 400; for (let i = 0; i < 80 && !W.peace && !W.won; i++) W.tick(.05); }, [s, by]);

const TESTS = {
  async countries() { for (const s of 'UEKJRCPIT') { const p = await page('country-' + s, 1100, 760); await join(p, s); await p.evaluate(() => { location.hash = 'tree'; }); await p.waitForTimeout(500); const [all, shut] = await p.$$eval('.nd', n => [n.length, n.filter(x => x.classList.contains('shut')).length]); ok(await p.evaluate('__g.me') === s && all > 100 && shut > 0 && shut < all, `${s}: tree shows ${all} units, ${shut} locked`); await p.context().close(); } },
  async phone() { const p = await page('phone', 390, 844); await p.shot('home'); await join(p, 'R'); for (const m of ['map', 'place', 'strike', 'air', 'cyber', 'eco', 'tree']) { await p.click(`#dock [data-go=${m}]`); await p.waitForTimeout(400); ok(await p.wide() <= 0, `${m} fits 390 px`); await p.shot(m); } },
  async tablet() { const p = await page('tablet', 768, 1024, { reducedMotion: 'reduce' }); await join(p, 'E'); for (const m of ['place', 'strike', 'air', 'cyber', 'eco', 'tree']) { await p.click(`#dock [data-go=${m}]`); await p.waitForTimeout(300); ok(await p.wide() <= 0, `${m} fits 768 px, reduced motion`); } },
  async saving() {
    const p = await page('saving', 390, 844), st = () => p.evaluate('JSON.stringify([__g.me, Math.floor(__g.W.t / 5), __g.W.Z.filter(z => z.o === __g.me).length])'); ok(!await p.$('[data-resume]'), 'no Continue on a first visit'); await join(p, 'E'); await run(p, 60);
    await p.reload(); await p.ready(); ok(await p.$('[data-resume]'), 'Continue is offered after a reload'); const a = await st(); await p.shot('continue'); await p.click('[data-resume]'); await p.waitForTimeout(500); ok(JSON.parse(a)[0] === 'E' && JSON.parse(a)[1] >= 12, 'the same war came back ' + a);
    await p.evaluate(() => { __g.W.won = 'O'; }); await p.evaluate(() => { localStorage.setItem('iron-meridian-war', '{"v":6,"me":"C","z":"","a":[["x","C",1,1,[["nope"]]]]}'); }); await p.context().newPage().then(async q => { await q.goto(base); await q.waitForFunction('window.__ready'); ok(await q.evaluate('__g.W.armies.length') > 40, 'a damaged save starts clean'); });
  },
  async ending() {
    const p = await page('ending'); await join(p, 'U'); let first = 1; for (const s of ['R', 'C', 'P', 'I']) { if (await p.evaluate('__g.W.won')) break; await beat(p, s, 'U'); if (await p.evaluate('__g.W.won')) break; await p.waitForSelector('#deal .opt', { timeout: 6000 }); if (first) await p.shot('peace'); await p.click(`[data-how=${first ? 'ally' : 'annex'}]`); first = 0; await p.waitForTimeout(400); }
    await p.waitForSelector('[data-new]', { timeout: 6000 }); ok(/won/.test(await p.textContent('#deal h2')), 'beating everyone wins the war'); await p.shot('won'); await p.click('[data-new]'); await p.waitForTimeout(500); ok(await p.evaluate('__g.acc().won') === 1, 'the account counts the win'); await join(p, 'J'); ok(await p.evaluate('__g.W.t') < 5, 'a second war starts fresh');
    const q = await page('ending-lost', 1100, 760); await join(q, 'I'); await beat(q, 'I', 'E'); await q.waitForSelector('[data-new]', { timeout: 6000 }); ok(/lost/.test(await q.textContent('#deal h2')), 'losing your country loses the war');
  },
  async air() {
    const p = await page('air'); await join(p, 'U'); await p.evaluate(() => { const W = __g.W, R = W.R.U; R.m = R.o = R.c = 5000; const L = W.P[W.at('Washington')].b; L[L.findIndex(b => !['air', 'arms'].includes(b.k))] = { k: 'space', hp: 70, made: 1, n: 0 }; W.eco('U'); });
    await p.click('#dock [data-go=air]'); await p.waitForTimeout(600); await p.click('[data-orbit]'); ok(await p.evaluate('__g.W.R.U.sats.length') === 1, 'a satellite launches');
    await p.evaluate(() => { const W = __g.W, f = W.fields('U').find(f => W.P[f.p].n === 'Seoul'); document.querySelector(`[data-af="${f.p},${W.P[f.p].b.indexOf(f.b)}"]`).click(); }); await p.waitForTimeout(1300);
    const t = await p.evaluate(() => { const g = __g, W = g.W, F = W.fields('U').find(f => W.P[f.p].n === 'Seoul'); let best = null, d = 1e9; g.P.forEach((q, i) => { if (['C', 'R'].includes(q.o)) q.b.forEach((_, j) => { const [x, y] = W.bpos(i, j), e = Math.hypot(x - F.x, y - F.y); if (e < d && W.inRange(F, 'f35', x, y)) { d = e; best = [i, j]; } }); }); if (!best) return null; g.look(g.P[best[0]].n, 1.3); const [x, y] = W.bpos(...best); return [g.sx(x), g.sy(y)]; });
    ok(t, 'an enemy building is in range'); if (t) { await p.mouse.click(...t); await p.waitForTimeout(600); ok(await p.evaluate("__g.W.air.some(f => f.s === 'U' && f.k === 'strike')"), 'tapping it sends a strike'); await p.waitForTimeout(1200); await p.shot('strike'); }
    for (const m of ['cap', 'supply', 'move']) await p.click(`[data-am=${m}]`); await p.click('#dock [data-go=place]'); await p.click('#sheet [data-buy=f22]'); await p.click('[data-tab=plants]'); await p.waitForTimeout(400); await p.click('[data-net]'); ok(await p.evaluate("__g.P.some(p => p.o === 'U' && p.nt > 0)"), 'nets can be bought'); await p.shot('plants');
  }
};
(async () => {
  fs.mkdirSync(OUT, { recursive: true }); await new Promise(k => srv.listen(0, '127.0.0.1', k)); base = `http://127.0.0.1:${srv.address().port}/`; browser = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});
  for (const k of process.argv.length > 2 ? process.argv.slice(2) : Object.keys(TESTS)) { console.log(k); if (!TESTS[k]) { ok(false, 'no such test'); continue; } try { await TESTS[k](); } catch (e) { ok(false, `${k}: ${e.message.slice(0, 300)}`); } }
  await browser.close(); srv.close(); console.log(fails ? fails + ' failed' : 'all passed'); process.exit(fails ? 1 : 0);
})();
