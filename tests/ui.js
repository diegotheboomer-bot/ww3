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
const join = async (p, side) => { await p.click('[data-to=world]'); await p.click('.wcard'); await p.selectOption('#countrySelect',side); await p.click('#go'); await p.waitForTimeout(500); };
const run = (p, secs) => p.evaluate(s => { for (let i = 0; i < s * 20; i++) __g.W.tick(.05); }, secs);
/* breaks a country: all its land and cities go to another side */
const beat = (p, s, by) => p.evaluate(([s, by]) => { const W = __g.W; W.declare(s, by); W.t = Math.max(W.t, 400); [...W.armies].filter(a => a.side === s).forEach(W.kill); W.Z.forEach(z => { if (z.o === s) z.o = by; }); W.P.forEach(q => { if (q.o === s) q.o = by; }); W.R[s].loss = 400; for (let i = 0; i < 80 && !W.peace && !W.won; i++) W.tick(.05); }, [s, by]);

const TESTS = {
  async intel() {
    const p = await page('intel',390,844); await p.goto(base+'?mode=test'); await p.ready(); await join(p,'U'); await p.click('[data-s="0"]');
    await p.evaluate(()=>__g.W.declare('U','R')); await p.click('[data-go=cyber]');
    ok(await p.locator('[data-hack=intel]').isDisabled(),'records require a data centre');
    await p.evaluate(()=>{const w=__g.W; w.build('U',w.at('Washington'),'data'); w.eco('U');});
    await p.locator('[data-hack=intel]:enabled').waitFor(); await p.shot('map');
    const result=await p.evaluate(()=>{const w=__g.W,r=w.R.U,t=w.R.R;let success=false;
      for(let i=0;i<80 && !success;i++){r.m=1000;r.c=500;r.cool=0;t.alert=0;success=w.hack('U','intel','R');}
      const targets=w.armies.filter(a=>a.side==='R'), visible=targets.every(w.vis); w.t+=13;
      return success && targets.length && visible && targets.every(a=>!w.vis(a));
    }); ok(result,'successful records operation reveals target groups for twelve seconds');
  },
  async troops() {
    const p = await page('troops', 1360, 800); await join(p, 'U'); await p.click('#dock [data-go=troops]'); await p.waitForTimeout(400);
    const n = await p.locator('.tr').count(); ok(n === await p.evaluate("__g.W.armies.filter(a => a.side === __g.me).length") && n > 0, `troops list shows all ${n} armies`);
    await p.locator('.tr').first().click(); await p.waitForTimeout(500); ok(await p.locator('#sheet .abar').isVisible(), 'tapping a troop opens its panel');
    const r = await p.evaluate(() => { const g = __g, W = g.W, L = W.armies.filter(a => a.side === g.me); const [a, b] = L; if (!b) return 'one army'; W.attach(b, a); const n = (W.eta(b, [[b.x, b.y], ...b.path]) + 30) * 20; for (let i = 0; i < n && !b.dead; i++) W.tick(.05); return b.dead && !a.dead ? 'merged' : 'not merged'; });
    ok(r === 'merged' || r === 'one army', 'attach marches and merges: ' + r); await p.shot('panel');
  },
  async countries() { for (const s of [...'UEKJRCPIT','CA','EG','KP']) { const p = await page('country-' + s, 1100, 760); await join(p, s); await p.evaluate(() => { location.hash = 'tree'; }); await p.waitForTimeout(500); const [all, shut] = await p.$$eval('.nd', n => [n.length, n.filter(x => x.classList.contains('shut')).length]); ok(await p.evaluate('__g.me') === s && all > 0 && shut === 0, `${s}: tree shows ${all} units, ${shut} locked`); await p.context().close(); } },
  async orders() {
    const p = await page('orders'); await join(p, 'T');
    await p.click('[data-s="0"]');
    ok(await p.evaluate(() => {
      const g = __g, w = g.W, c = w.P[w.at('Ankara')];
      return w.armies.filter(w.vis).length === 2 && Math.abs(g.sx(c.x)-innerWidth/2)<1 && !w.save().wars.length;
    }), 'starts over the capital at peace with foreign troops hidden');
    await p.mouse.move(400,300); await p.mouse.down(); await p.mouse.move(478,330,{steps:5}); await p.waitForTimeout(100);
    ok(await p.evaluate(() => {
      const g = __g, a = g.W.armies.find(a => a.side === 'T'), box = document.querySelector('.army.mine').getBoundingClientRect();
      return Math.abs(box.left + box.width/2 - g.sx(a.x)) < 1 && Math.abs(box.top + 17 * box.width/110 - g.sy(a.y)) < 1;
    }), 'stack stays anchored during pan');
    await p.mouse.up(); await p.evaluate(() => __g.look('Ankara',1.85));
    await p.locator('.army.mine').first().press('Enter');
    await p.setViewportSize({width:390,height:844}); await p.shot('phone-unit');
    ok(await p.locator('#sheet .sk').first().isVisible(),'unit cards with health show on phone');
    await p.setViewportSize({width:1360,height:800});
    await p.click('[data-order=route]');
    await p.mouse.click(680,330); await p.mouse.click(640,330); await p.shot('route');
    await p.click('[data-order=set]');
    ok(await p.evaluate(() => __g.W.armies.find(a => a.side === 'T').path.length >= 2), 'sets a route through two waypoints');
    await p.click('[data-act=stop]');
    const xy = await p.evaluate(() => {
      const g = __g, w = g.W, a = w.armies.find(a => a.side === 'T'), e = w.armies.find(a => a.side === 'P');
      e.x = a.x + 100; e.y = a.y; w.lookNow();
      return [g.sx(a.x),g.sy(a.y),g.sx(e.x),g.sy(e.y)];
    });
    const drag = async () => { for (let i = 0; i < 2 && !await p.locator('[data-order=move]').isVisible(); i++) { await p.mouse.click(xy[0],xy[1]); await p.waitForTimeout(150); } await p.click('[data-order=move]'); await p.mouse.click(xy[2],xy[3]); };
    await drag(); await p.waitForSelector('[data-cancel]'); await p.waitForTimeout(500); await p.shot('declare'); await p.click('[data-cancel]');
    ok(await p.evaluate(() => !__g.W.save().wars.length && !__g.W.armies.find(a=>a.side==='T').path), 'cancel leaves both countries at peace');
    const contact = await p.locator('.army[data-relation="contact"]:visible .n').first().boundingBox();
    xy[2] = contact.x + contact.width/2; xy[3] = contact.y + contact.height/2;
    for (let i = 0; i < 2 && !await p.locator('[data-order=move]').isVisible(); i++) { await p.mouse.click(xy[0],xy[1]); await p.waitForTimeout(150); } await p.click('[data-order=move]'); { const t = p.locator('.army[data-relation="contact"]:visible .n').first(); await t.dispatchEvent('pointerdown',{button:0}); await t.dispatchEvent('pointerup',{button:0}); } await p.click('[data-confirm]');
    ok(await p.evaluate(() => foe('T','P') && !foe('T','R') && __g.W.armies.find(a=>a.side==='T').hunt.side === 'P'), 'confirmation attacks only the selected country');
    await p.click('[data-close]');
    await p.evaluate(() => { const g = __g, e = g.W.armies.find(a => a.side === 'P'); e.x = g.W.P[g.W.at('Ankara')].x - 32; });
    await p.waitForTimeout(150); await p.mouse.click(680,400); await p.shot('build');
    if (await p.locator('#sheet .back').count()) await p.click('#sheet .back'); await p.click('[data-province-tab=Construct]'); await p.click('[data-add=armorworks]');
    ok(await p.evaluate(() => {
      const W=__g.W, i=W.at('Ankara'); W.R.T.m=1000; W.P[i].metal=30;
      // Move the test contact back out of the capital before advancing the production clock.
      const e = W.armies.find(a=>a.side==='P'); Object.assign(e,{ x:W.P[W.at('Tehran')].x, y:W.P[W.at('Tehran')].y });
      const q=SLOT[LAND.T.k].m1a1; if(q.also) W.R.T.done.add(q.also); if(q.prev) W.R.T.done.add(q.prev); return W.P[i].b[0].k==='armorworks' && !W.buy('T',i,'m1a1') && W.research('m1a1','T');
    }), 'construction and research are both required');
    await run(p,95);
    ok(await p.evaluate(() => { const w=__g.W, i=w.at('Ankara'); w.R.T.done.add('m1a1'); w.R.T.work=null; w.P[i].b[0].made=1; return !w.buy('T',i,'mxrifle') && w.buy('T',i,'m1a1'); }), 'completed tank plant accepts researched tanks only');
  },
  async phone() { const p = await page('phone', 390, 844); await p.shot('home'); await p.setViewportSize({width:320,height:568});
    const visible = await p.locator('.go button').evaluateAll(bs=>bs.every(b=>{const r=b.getBoundingClientRect();return r.left>=0 && r.right<=innerWidth && r.top>=0 && r.bottom<=innerHeight;}));
    ok(visible,'opening buttons fit a short phone'); await p.setViewportSize({width:390,height:844}); await join(p, 'R'); for (const m of ['cyber', 'eco', 'tree']) { await p.click(`#dock [data-go=${m}]`); await p.waitForTimeout(400); ok(await p.wide() <= 0, `${m} fits 390 px`); await p.shot(m); } },
  async tablet() { const p = await page('tablet', 768, 1024, { reducedMotion: 'reduce' }); await join(p, 'E'); for (const m of ['cyber', 'eco', 'tree']) { await p.click(`#dock [data-go=${m}]`); await p.waitForTimeout(300); ok(await p.wide() <= 0, `${m} fits 768 px, reduced motion`); } },
  async saving() {
    const p = await page('saving', 390, 844), st = () => p.evaluate('JSON.stringify([__g.me, Math.floor(__g.W.t / 5), __g.W.Z.filter(z => z.o === __g.me).length])'); ok(!await p.$('[data-resume]'), 'no Continue on a first visit'); await join(p, 'E'); await run(p, 60);
    await p.reload(); await p.ready(); ok(await p.$('[data-resume]'), 'Continue is offered after a reload'); const a = await st(); await p.shot('continue'); await p.click('[data-resume]'); await p.waitForTimeout(500); ok(JSON.parse(a)[0] === 'E' && JSON.parse(a)[1] >= 12, 'the same war came back ' + a);
    await p.evaluate(() => { __g.W.won = 'O'; }); await p.evaluate(() => { localStorage.setItem('iron-meridian-war-v7', '{"v":7,"me":"C","z":"","a":[["x","C",1,1,[["nope"]]]]}'); }); await p.context().newPage().then(async q => { await q.goto(base); await q.waitForFunction('window.__ready'); ok(await q.evaluate('__g.W.armies.length') > 40, 'a damaged save starts clean'); });
  },
  async ending() {
    const p = await page('ending'); await join(p, 'U');
    // Simulate the endgame with four independent rivals remaining.
    await p.evaluate(() => { for (const s of ALL) if (!['U','R','C','P','I'].includes(s)) __g.W.settle(s, 'annex', 'U'); });
    let first = 1; for (const s of ['R', 'C', 'P', 'I']) { if (await p.evaluate('__g.W.won')) break; await beat(p, s, 'U'); if (await p.evaluate('__g.W.won')) break; await p.waitForSelector('#deal .opt', { timeout: 6000 }); if (first) await p.shot('peace'); await p.click(`[data-how=${first ? 'ally' : 'annex'}]`); first = 0; await p.waitForTimeout(400); }
    await p.waitForSelector('[data-new]', { timeout: 6000 }); ok(/won/.test(await p.textContent('#deal h2')), 'beating everyone wins the war'); await p.shot('won'); await p.click('[data-new]'); await p.waitForTimeout(500); ok(await p.evaluate('__g.acc().won') === 1, 'the account counts the win'); await join(p, 'J'); ok(await p.evaluate('__g.W.t') < 5, 'a second war starts fresh');
    const q = await page('ending-lost', 1100, 760); await join(q, 'I'); await beat(q, 'I', 'E'); await q.waitForSelector('[data-new]', { timeout: 6000 }); ok(/lost/.test(await q.textContent('#deal h2')), 'losing your country loses the war');
  },
  async factory() {
    const p = await page('factory');
    await p.goto(base+'?mode=test'); await p.ready(); await join(p,'U');
    ok(await p.evaluate(() => {
      const w=__g.W, i=w.at('Washington'), q=w.P[i], r=w.R.U;
      if (!w.instant || !w.build('U',i,'airworks') || !w.build('U',i,'air') || !w.research('f22')) return false;
      if (w.buy('U',i,'f22') || !w.upgrade('U',i,0) || w.buy('U',i,'f22') || !w.upgrade('U',i,0)) return false;
      if (!w.buy('U',i,'f22')) return false;
      for(let j=0;j<90;j++)w.tick(.05);
      return w.fields('U')[0].b.w.f22 === 1 && !w.armies.some(a=>a.units.some(u=>u[0]==='f22'));
    }), 'test mode builds researched F-22 only at level three and parks it at the airport');
    ok(await p.evaluate(()=>!__g.W.cars.some(c=>c.k==='plane')),'finished aircraft do not create an aircraft convoy');
    await p.click('[data-go=info]');
    ok(await p.getByText('F-22A Raptor finished in Washington.',{exact:true}).isVisible(),'Info records completed aircraft');
    await p.click('#sheet [data-close]');
    await p.evaluate(()=>__g.look('Washington',2.1)); await p.click('#airfields button:visible');
    ok(await p.locator('#sheet').getByText('F-22A Raptor',{exact:true}).first().isVisible(),'airport badge opens aircraft orders');
    await p.shot('airport');
    await p.click('#sheet [data-close]');
    const canvasState=()=>p.locator('#map').evaluate(c=>c.toDataURL());
    await p.click('[data-s="0"]');
    const before=await canvasState();
    await p.mouse.click(680,400);
    if (await p.locator('#sheet .back').count()) await p.click('#sheet .back'); await p.click('[data-province-tab=Produce]'); await p.click('[data-sector=Air]'); await p.locator('[data-buy=f22]').waitFor({state:'visible'});
    ok(await p.locator('[data-buy=f22]').isEnabled(),'factory and aircraft orders appear immediately in the province panel');
    await p.shot('construction'); await p.setViewportSize({width:390,height:844}); await p.shot('phone-province'); ok(await p.wide()===0,'province fits phone'); await p.setViewportSize({width:1360,height:800});
    ok(await canvasState()!==before,'selecting the province redraws the highlighted map');
    await p.click('#who'); await p.click('[data-to=world]'); await p.click('.wcard'); await p.locator('.classGuide summary').click(); await p.shot('countries');
  },
  async air() {
    const p = await page('air'); await join(p, 'U'); await p.click('[data-s="0"]'); await p.evaluate(() => { const W = __g.W, R = W.R.U; R.m = R.o = R.c = 5000; const seoul = W.P[W.at('Seoul')]; seoul.o = 'U'; seoul.metal=100; W.declare('U','C');
      const live = k => ({ k, hp:70, made:1, n:0 });
      W.P[W.at('Washington')].b.push(live('space'));
      seoul.b.push({ ...live('air'), w:{ f35:4 }, r:[] },{...live('airworks'),level:3});
      W.P[W.at('Qingdao')].b.push(live('arms')); R.done.add('f22'); W.eco('U'); });
    await p.evaluate(() => __g.look('Seoul',1.8)); await p.click('#airfields button:visible'); await p.waitForTimeout(600); await p.click('[data-orbit]'); ok(await p.evaluate('__g.W.R.U.sats.length') === 1, 'a satellite launches');
    await p.evaluate(() => { const W = __g.W, f = W.fields('U').find(f => W.P[f.p].n === 'Seoul'); document.querySelector(`[data-af="${f.p},${W.P[f.p].b.indexOf(f.b)}"]`).click(); }); await p.waitForTimeout(1300);
    const t = await p.evaluate(() => { const g = __g, W = g.W, F = W.fields('U').find(f => W.P[f.p].n === 'Seoul'); let best = null, d = 1e9; g.P.forEach((q, i) => { if (q.o === 'C') q.b.forEach((_, j) => { const [x, y] = W.bpos(i, j), e = Math.hypot(x - F.x, y - F.y); if (e < d && W.inRange(F, 'f35', x, y)) { d = e; best = [i, j]; } }); }); if (!best) return null; g.look(g.P[best[0]].n, 1.3); const [x, y] = W.bpos(...best); return [g.sx(x), g.sy(y)]; });
    ok(t, 'an enemy building is in range'); if (t) { await p.waitForTimeout(250); await p.mouse.click(...t); await p.waitForTimeout(600); ok(await p.evaluate(() => __g.W.air.some(f => f.s === 'U' && f.k === 'strike')),  'tapping it sends a strike'); await run(p,2); await p.shot('strike'); }
    await p.locator('#flights button').first().click();
    await p.click('[data-flight-order=strike]');
    const province = await p.evaluate(() => {
      const g = __g, w = g.W, i = w.at('Qingdao');
      const q = w.P[i];
      g.look(q.n,1.3);
      return [g.sx(q.x),g.sy(q.y),i,q.b[0].hp];
    });
    await p.waitForTimeout(150);
    await p.mouse.click(province[0],province[1]);
    ok(await p.evaluate(i => __g.W.air.some(f=>f.s==='U' && f.T.p===i && !f.T.b),province[2]), 'clicking a flying group reroutes it to the province centre');
    await p.evaluate(i => { for (let k = 0; k < 4e4 && !__g.W.air.some(f => f.s === 'U' && f.st === 'back'); k++) __g.W.tick(.05); }, province[2]);
    ok(await p.evaluate(([,,i,hp])=>!__g.W.P[i].b.length || __g.W.P[i].b[0].hp<hp,province), 'province strike damages buildings without a troop target');
    // The flight panel closes on its own if the aircraft have already landed.
    await p.keyboard.press('Escape');
    await p.locator('#sheet').waitFor({state:'hidden'});
    const city = await p.evaluate(() => { __g.look('Seoul',1.85); const q=__g.P[__g.W.at('Seoul')]; return [__g.sx(q.x),__g.sy(q.y)]; }); await p.waitForTimeout(300); await p.mouse.click(...city); await p.click('[data-province-tab=Produce]'); await p.click('[data-sector=Air]'); await p.click('#sheet [data-buy=f22]'); await p.waitForTimeout(400); if (await p.locator('#sheet .back').count()) await p.click('#sheet .back'); await p.click('[data-province-tab=Construct]'); await p.click('[data-sector=Defence]'); await p.click('[data-net]'); ok(await p.evaluate("__g.P.some(p => p.o === 'U' && p.nt > 0)"), 'nets can be bought'); await p.shot('plants');
  }
};
(async () => {
  fs.mkdirSync(OUT, { recursive: true }); await new Promise(k => srv.listen(0, '127.0.0.1', k)); base = `http://127.0.0.1:${srv.address().port}/`; browser = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});
  for (const k of process.argv.length > 2 ? process.argv.slice(2) : Object.keys(TESTS)) { console.log(k); if (!TESTS[k]) { ok(false, 'no such test'); continue; } try { await TESTS[k](); } catch (e) { ok(false, `${k}: ${e.message.slice(0, 300)}`); } }
  await browser.close(); srv.close(); console.log(fails ? fails + ' failed' : 'all passed'); process.exit(fails ? 1 : 0);
})();
