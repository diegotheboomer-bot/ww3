/* Plays whole wars without a screen and checks the rules hold. Usage: node tests/sim.js [wars=4] [minutes=9]
   Fails on any exception, negative or broken stock, empty army, plane inside an army, or a save that does not load back the same. */
const fs = require('fs'), vm = require('vm'), d = __dirname + '/../', wars = +process.argv[2] || 4, mins = +process.argv[3] || 9;
vm.runInThisContext(['units', 'economy', 'combat', 'world', 'air'].map(f => fs.readFileSync(d + f + '.js', 'utf8')).join('\n') + '\n;globalThis.W=World;globalThis.GAME={ALL,UNIT,winged,foe,CAPITAL,rifle,LAND,BRANCHES,rowsOf,roster,LINES,Combat}');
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
W.R.U.done.add('m60a3');
bad(W.buy('U',district,'m60a3'), 'spent metal from another province');
for (let i=0;i<800;i++) W.tick(.05);
bad(W.P[district].metal < 6 || !W.buy('U',district,'m60a3'), 'metal was not delivered by convoy');

const coast = W.P.findIndex((p,i)=>p.o==='U' && W.port(i));
const port = W.port(coast);
bad(!port || W.route(...port,W.P[W.at('Winnipeg')].x,W.P[W.at('Winnipeg')].y,true), 'naval route crossed land');
W.instant = true;
Object.assign(W.R.U,{m:5000,o:2000,c:2000});
W.P[coast].b.push(building('dockyard'));
bad(!W.research('perry','U') || !W.buy('U',coast,'perry'), 'shipyard could not queue a researched hull');
for(let i=0;i<120;i++) W.tick(.05);
bad(!W.armies.some(a=>a.units[0][0]==='perry' && W.ocean(a.x,a.y)),'ship did not launch at sea');
// Straits and canals: open to friends, shut by an enemy who holds the land.
const sea = (a,b,s=true) => W.route(...W.xy(...a),...W.xy(...b),s);
for (const [n,a,b] of [['Bosporus',[34,43],[18,35]],['Gibraltar',[18,35],[-30,40]],['Suez',[30,33],[65,12]],['Hormuz',[51,27],[65,12]],['Danish straits',[19,57],[-30,50]],['Panama',[-75,15],[-90,8]],['Malacca',[65,12],[113,14]]]) bad(!sea(a,b), 'ships cannot pass '+n);
bad(sea([51,42],[-30,40]), 'the Caspian Sea reaches the ocean');
bad(!sea([34,43],[18,35],'R'), 'Russia cannot leave the Black Sea in peace');
W.declare('R','T'); bad(sea([34,43],[18,35],'R'), 'Türkiye did not close the Bosporus to an enemy');
// A hull built inland travels to the coast by road and costs more.
const inland = W.P.findIndex((p,i)=>p.o==='U' && !W.port(i) && W.harbour('U',i)>=0);
if (inland >= 0) {
  bad(!(W.cost(GAME.UNIT.perry,'U',inland).m > W.cost(GAME.UNIT.perry,'U',coast).m), 'inland hull costs no more');
  Object.assign(W.R.U,{m:5000,o:500,c:500}); W.P[inland].b.push(building('dockyard')); const n = W.armies.length;
  bad(!W.buy('U',inland,'perry'),'inland shipyard refused an order');
  for (let i=0;i<60;i++) W.tick(.05); bad(!W.cars.some(c=>c.k==='ship'),'inland hull has no transport');
  for (let i=0;i<8000 && W.cars.some(c=>c.k==='ship');i++) W.tick(.05); bad(W.armies.filter(a=>a.units.some(u=>u[0]==='perry')).reduce((q,a)=>q+W.size(a),0)!==2,'inland hull never reached the water');
}
// Research lines hold exactly the units of a type's own nations.
for (const [k, own] of [["a","UE"],["b","RC"],["c","M"]]) { const all = Object.values(GAME.UNIT).filter(u=>own.includes(u.n) && u.b < 10).map(u=>u.id).sort(), have = GAME.LINES[k].flat().flatMap(l=>l.slice(1)).sort(); bad(new Set(have).size !== have.length || (k === "c" ? all.some(i=>!have.includes(i)) : all.join() !== have.join()), `lines of type ${k} miss or repeat a unit: ${all.filter(i=>!have.includes(i))} / ${have.filter((i,n)=>!all.includes(i) || have[n-1]===i)}`); }
// Every navy is its own, and every branch runs from weakest to best.
for (const s of GAME.ALL) GAME.BRANCHES.forEach((name,b)=>{ const L = GAME.rowsOf(s,b); bad(L.flat().length < (b === 12 ? 3 : 4) || L.flat().some(id=>!GAME.UNIT[id]), `${s} ${name} is too short`); L.forEach(r=>{ if (b < 10 || GAME.LAND[s].row !== 'M') r.forEach((id,i)=>bad(i && GAME.UNIT[id].q < GAME.UNIT[r[i-1]].q, `${id} is weaker than the step before it`)); }); });
bad(GAME.roster('C').includes('burke3') || GAME.roster('U').includes('t055') || !GAME.roster('C').includes('t055'), 'mixed navies');
W.instant = false;
W.reset();
// A radar plane sees further than a fighter.
load(); W.me='U'; { const p=W.P[capital]; const f={k:'air',made:1,hp:70,n:0,w:{e3:1,f16:1},r:[]}; p.b=[f]; W.R.U.o=50; const F=W.fields('U')[0]; bad(!W.sortie('U',F,[['e3',1]],'cap',{x:p.x+60,y:p.y}),'radar plane could not take off'); for(let i=0;i<200;i++) W.tick(.05); const e=W.eyes.find(q=>q.k==='aew'); bad(!e || e.r<300,'radar plane sees nothing'); }
// A weaker submarine pack can still sink a frigate; drone boats that ram are used up.
{ const q=GAME.Combat.odds([['losangeles',3]],[['perry',1]],'plains',40), f=GAME.Combat.start([['corsair',6]],[['perry',1]]); while(f.over===null) GAME.Combat.round(f); bad(q.p<.8,'submarines are harmless'); bad(GAME.Combat.size(GAME.Combat.left(f.s[0]))>4,'ramming boats survive'); }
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
      bad(W.R[s].done.size !== 0 || Object.keys(W.R[s].stock).length, 'advanced starting equipment');
    }
    const route = W.route(...W.xy(26.5, 40), ...W.xy(43.5, 40));
    const minutes = W.eta({ side: 'T' }, route) / 60;
    bad(!(minutes > 85 && minutes < 110), 'unexpected Türkiye crossing time ' + minutes);
    const [x, y] = W.xy(30, 40), field = { x, y };
    bad(!W.inRange(field, 'f35', ...W.xy(30, 49)) || W.inRange(field, 'f35', ...W.xy(30, 51)), 'F-35 radius');
    bad(W.inRange(field, 'tb2', ...W.xy(30, 42)) || !W.inRange(field, 'b2', ...W.xy(30, 60)), 'drone and bomber radii');
    console.log('Türkiye crossing', minutes.toFixed(1), 'minutes at 1x, aircraft radius checks passed');
  }
  W.declare('E', 'DE'); W.declare('T', 'P'); W.declare('KR','KP');
  // Two navies with working yards, so ships, hulls and radar planes take part.
  W.declare('J','C'); for (const s of ['J','C']) { Object.assign(W.R[s], { m:4000, o:900, c:600 }); for (const b of [9,10,11,12]) W.R[s].done.add(GAME.rowsOf(s,b)[0][0]); const p = W.P[W.cities(s).find(i => W.port(i))]; p.metal = 200; p.b.push(...['dockyard','airworks','steel','gas'].map(k => ({ k, made:1, hp:70, n:0, level:3 })), { k:'air', made:1, hp:70, n:0, w:{}, r:[] }); }
  bad(!GAME.foe('DE','E') || GAME.foe('E','T'), 'bilateral war');
  W.me = 'none'; let peace = null, slow = 0; const gone = []; W.on = (t, x) => { if (t === 'peace') peace = x.s; if (t === 'yield') gone.push(x.s); };
  for (let i = 0; i < mins * 1200 && !W.won; i++) { const t0 = performance.now(); W.tick(.05); slow = Math.max(slow, performance.now() - t0); if (peace) { W.settle(peace, 'annex'); peace = null; } if (i % 400 === 0) check(); }
  const captured = W.Z.filter(z => z.o !== z.h).length; out.push(captured);
  const navy = W.armies.filter(a=>GAME.UNIT[a.units[0][0]].naval); bad(navy.some(a=>![0,8,-8].some(x=>[0,8,-8].some(y=>W.ocean(a.x+x,a.y+y)))),'ship on land');
  const won = W.won, a = JSON.stringify(W.save()), f = s => { const q = JSON.parse(s); return JSON.stringify([q.z, q.wars, q.a.map(a => a[5]), q.t, q.a.length, q.a.reduce((n, e) => n + e[4].reduce((m, u) => m + u[1], 0), 0), q.p.map(e => [e[0], e[1].length])]); };
  W.reset(); load(); W.restore(JSON.parse(a)); bad(f(a) !== f(JSON.stringify(W.save())), 'save does not load back the same');
  console.log(`war ${r + 1}: ${captured} zones changed hands, surrendered: ${gone.join(' ') || 'nobody'}${won ? ', won by ' + won : ''}, ${navy.reduce((n,a)=>n+W.size(a),0)} ships, slowest step ${slow.toFixed(0)} ms, save ${a.length >> 10} KB`);
}
console.log('completed', out.length, 'simulations with', GAME.ALL.length, 'countries');
