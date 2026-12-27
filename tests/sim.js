/* Plays whole wars without a screen and checks the rules hold. Usage: node tests/sim.js [wars=4] [minutes=9]
   Fails on any exception, negative or broken stock, empty army, plane inside an army, or a save that does not load back the same. */
const fs = require('fs'), vm = require('vm'), d = __dirname + '/../', wars = +process.argv[2] || 4, mins = +process.argv[3] || 9;
vm.runInThisContext(['units', 'economy', 'combat', 'world', 'air'].map(f => fs.readFileSync(d + f + '.js', 'utf8')).join('\n') + '\n;globalThis.W=World;globalThis.GAME={ALL,UNIT,winged,foe,CAPITAL,rifle,LAND}');
const txt = fs.readFileSync(d + 'geo.json'), out = [], bad = (c, m) => { if (c) throw new Error(m); };
function check() {
  for (const s of GAME.ALL) for (const k of ['m', 'o', 'c']) bad(!isFinite(W.R[s][k]) || W.R[s][k] < -1e-6, `${s} has ${W.R[s][k]} of ${k}`);
  for (const a of W.armies) bad(!a.units.length || a.units.some(u => !(u[1] > 0) || GAME.winged(GAME.UNIT[u[0]])), 'bad army ' + JSON.stringify(a.units));
  W.P.forEach(p => p.b.forEach(b => { if (b.k === 'air') bad(W.held(b) > W.ROOM + 4 || Object.values(b.w).some(n => !(n > 0)), 'bad airport in ' + p.n); }));
}
function load() { const D = JSON.parse(txt); W.w = D.w; W.h = D.h; W.load(D); }
// A remote factory cannot use stock that is still in transit.
load();
W.me = 'U';
const capital = W.at('Washington'), district = W.at('Washington District');
const building = k => ({ k, made: 1, hp: 70, n: 0 });
W.P[capital].b.push(building('steel'));
W.P[capital].metal = 24;
W.P[district].b.push(building('armorworks'));
W.R.U.done.add('m1a1');
bad(W.buy('U',district,'m1a1'), 'spent metal from another province');
for (let i=0;i<800;i++) W.tick(.05);
bad(W.P[district].metal < 6 || !W.buy('U',district,'m1a1'), 'metal was not delivered by convoy');

const coast = W.P.findIndex((p,i)=>p.o==='U' && W.port(i));
const port = W.port(coast);
bad(!port || W.route(...port,W.P[capital].x,W.P[capital].y,true), 'naval route crossed land');
W.instant = true;
W.P[coast].b.push(building('dockyard'));
bad(!W.research('destroyer','U') || !W.buy('U',coast,'destroyer'), 'shipyard could not queue a researched hull');
for(let i=0;i<120;i++) W.tick(.05);
bad(!W.armies.some(a=>a.units[0][0]==='destroyer' && W.zone(a.x,a.y)<0),'ship did not launch at sea');
W.instant = false;
W.reset();
console.log('Metal delivery, factory gates and coastal ship production passed.');
for (let r = 0; r < wars; r++) {
  if (r) W.reset(); load(); W.deploy();
  if (!r) {
    bad(W.P.some(p => p.b.length || !GAME.LAND[p.o]), 'unassigned province or starting infrastructure');
    for (const s of GAME.ALL) {
      W.me = s; W.lookNow();
      const a = W.armies.filter(a => a.side === s);
      bad(a.length !== 2 || a.reduce((n,q)=>n+W.size(q),0)!==6 || a[0].units[0][0] !== GAME.rifle(s), 'unequal start ' + s);
      bad(W.P[W.at(GAME.CAPITAL[s])].o !== s || W.Z[W.zone(a[0].x,a[0].y)]?.o !== s, 'foreign spawn ' + s);
      bad(W.armies.filter(W.vis).length !== 2 || GAME.ALL.some(o => GAME.foe(o,s)), 'opening intelligence or war ' + s);
      bad(W.R[s].done.size !== 1 || Object.keys(W.R[s].stock).length, 'advanced starting equipment');
    }
    const route = W.route(...W.xy(26.5, 40), ...W.xy(43.5, 40));
    const minutes = W.eta({ side: 'T' }, route) / 60;
    bad(!(minutes > 50 && minutes < 70), 'unexpected Türkiye crossing time ' + minutes);
    const [x, y] = W.xy(30, 40), field = { x, y };
    bad(!W.inRange(field, 'f35', ...W.xy(30, 49)) || W.inRange(field, 'f35', ...W.xy(30, 51)), 'F-35 radius');
    bad(W.inRange(field, 'tb2', ...W.xy(30, 42)) || !W.inRange(field, 'b2', ...W.xy(30, 60)), 'drone and bomber radii');
    console.log('Türkiye crossing', minutes.toFixed(1), 'minutes at 1x, aircraft radius checks passed');
  }
  W.declare('E', 'DE'); W.declare('T', 'P'); W.declare('KR','KP');
  bad(!GAME.foe('DE','E') || GAME.foe('E','T'), 'bilateral war');
  W.me = 'none'; let peace = null, slow = 0; const gone = []; W.on = (t, x) => { if (t === 'peace') peace = x.s; if (t === 'yield') gone.push(x.s); };
  for (let i = 0; i < mins * 1200 && !W.won; i++) { const t0 = performance.now(); W.tick(.05); slow = Math.max(slow, performance.now() - t0); if (peace) { W.settle(peace, 'annex'); peace = null; } if (i % 400 === 0) check(); }
  const captured = W.Z.filter(z => z.o !== z.h).length; out.push(captured);
  const won = W.won, a = JSON.stringify(W.save()), f = s => { const q = JSON.parse(s); return JSON.stringify([q.z, q.wars, q.a.map(a => a[5]), q.t, q.a.length, q.a.reduce((n, e) => n + e[4].reduce((m, u) => m + u[1], 0), 0), q.p.map(e => [e[0], e[1].length])]); };
  W.reset(); load(); W.restore(JSON.parse(a)); bad(f(a) !== f(JSON.stringify(W.save())), 'save does not load back the same');
  console.log(`war ${r + 1}: ${captured} zones changed hands, surrendered: ${gone.join(' ') || 'nobody'}${won ? ', won by ' + won : ''}, slowest step ${slow.toFixed(0)} ms, save ${a.length >> 10} KB`);
}
console.log('completed', out.length, 'simulations with', GAME.ALL.length, 'countries');
