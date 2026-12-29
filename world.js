/* The war itself: zones, armies, battles, economy, strikes, hacks and the computer players. No drawing here.
   Tell the screen about things through World.on(type, data). */
const ALL = Object.keys(LAND), BLOC0 = Object.fromEntries(ALL.map(s => [s, s])), BLOC = { ...BLOC0 }, DAY = 17280, AIK = DAY / 40, /* computer timers were written for a 40 s day */ MARCH_KM_S = 1000 / 3600, TOUCH = 38;
const wars = new Set(), pair = (a, b) => a < b ? a + '/' + b : b + '/' + a;
const pal = (a, b) => !!BLOC[a] && BLOC[a] === BLOC[b];
// The country roster is large. Rebuild relations only at diplomatic events.
const enemies = new Map();
function relations() {
  for (const s of ALL) enemies.set(s, new Set(ALL.filter(o => BLOC[s] && BLOC[o] && wars.has(pair(BLOC[s], BLOC[o])))));
}
const foe = (a, b) => enemies.get(a)?.has(b) || false;
const foes = s => [...(enemies.get(s) || [])];
const CAPITAL = Object.fromEntries(ALL.map(s => [s, LAND[s].cap])), WILL = { cap: 44, city: 56, army: 25, dark: 19 }, MARKET = { o: [4, 20], c: [9, 10] };
const GROUP = { steel: "fab", dockyard: "arms", armorworks: 'arms', airworks: 'arms', missileworks: 'arms', hub: 'fab', arms: 'arms', fab: 'fab', oil: 'fab', data: 'fab', base: 'def', shield: 'def', air: 'def', radar: 'def', space: 'fab' };
const HACK = {
  intel: {name:'Military records', what:'Reveal opposing ground and naval groups', sec:12, cost:{m:85,c:12}},
  grid: { name: 'Cut the grid', what: 'Their power drops by 30%', sec: 30, cost: { m: 70, c: 6 } },
  radar: { name: 'Blind radars', what: 'Their radars see half as far and air defence misses more', sec: 20, cost: { m: 80, c: 8 } },
  bank: { name: 'Freeze banks', what: 'Their income drops by 30%', sec: 35, cost: { m: 50, c: 5 } },
  steal: { name: 'Steal blueprints', what: 'Your research jumps ahead by 20%', sec: 0, cost: { m: 60, c: 8 } },
  shield: { name: 'Harden networks', what: 'Hacks against you mostly fail', sec: 80, cost: { m: 45, c: 4 } }
};
/* a hack works 65% of the time. Every try puts the target on alert: 18% less each time, forgotten after about a minute and a half. A failed hack is traced and costs you time */
const hackOdds = (R, k) => k === 'shield' ? 1 : Math.max(.1, .65 - R.alert * .18 - (R.fx.shield > 0 ? .45 : 0));
const World = (() => {
  const W = { on() { }, t: 0, me: 'U', won: null }, rnd = Math.random, hyp = Math.hypot, pick = a => a[rnd() * a.length | 0], size = a => Combat.size(a.units);
  let Z, P, GW, GH, G, OK, nid = 1; const Qp = 8; W.armies = []; W.fights = []; W.sky = []; W.shells = []; W.R = {};
  const name = i => P[i].n, cost1 = (u, s = W.me, p = -1) => { const t = kind(s), c = u.s ? ARMS[u.s.kind] : COST[u.c], q = u.s ? t.arms || 1 : u.q * (u.c === 'aa' && t.aa || 1), o = {}; for (const k in c) o[k] = Math.max(1, Math.round(c[k] * q)); if (u.naval && p >= 0 && !W.port(p)) { const f = W.haulFee(u); for (const k in f) o[k] = (o[k] || 0) + f[k]; } return o; };
  /* a hull built inland rides to the coast on heavy trailers, which costs money, fuel and time */
  W.haulFee = u => u.c === 'usv' ? { m: 12, o: 4 } : { m: Math.round(COST[u.c].m * .5), o: 25 };
  W.instant = false;
  W.buildSeconds = (k, s) => W.instant && s === W.me ? 0 : BUILD[k].secs * 360;
  W.tech = u => u.tech || (u.id === 'f22' || u.q >= 1.24 ? 3 : u.t >= 2 ? 2 : 1);
  W.level = b => b.level || 1;
  W.upgradeCost = b => ({ m: 100 * W.level(b), c: 6 * W.level(b) });
  W.upgrade = (s, i, j) => {
    const b = P[i].b[j];
    if (P[i].o !== s || !b || !W.live(b) || GROUP[b.k] !== 'arms' || b.up || W.level(b) >= 3 || !W.can(s, W.upgradeCost(b))) return false;
    pay(s, W.upgradeCost(b));
    if (W.instant && s === W.me) b.level = W.level(b) + 1;
    else b.up = 1;
    return true;
  };
  W.metalCost = u => u.naval ? u.c === 'usv' ? 4 : 14 + W.tech(u)*4 : winged(u) ? 6 + W.tech(u)*2 : ['tank','art','aa'].includes(u.c) ? 4 + W.tech(u)*2 : u.s ? 4 : 0;
  W.powerAfter = (s,k) => {
    const e = W.eco(s);
    const queued = P.reduce((total,p) => total + (p.o === s ? p.b.reduce((n,b) => n + (b.made < 1 ? BUILD[b.k].draw || 0 : 0),0) : 0),0);
    return e.make - e.use - queued - (BUILD[k].draw || 0);
  };
  W.cost = cost1; /* production minutes for a first design, 20% longer a step (the caller multiplies by 3) */
  const PMIN = { inf: 10, at: 12, art: 30, aa: 35, tank: 40, drn: 25, owa: 20, car: 100, aew: 180, ftr: 90, bmb: 120, ship: 240, sub: 270, usv: 30 };
  W.secs = (u, s) => u.s ? STRIKE[u.s.kind].secs * 20 : (PMIN[u.c] || SECS[u.c] * 10) * 20 * 1.2 ** (slot(s, u.id)?.t || 0) / (u.c === 'tank' && kind(s).tank || 1); W.can = (s, c) => Object.keys(c).every(k => W.R[s][k] >= c[k]); const pay = (s, c, f = 1) => { for (const k in c) W.R[s][k] -= c[k] * f; };
  W.declare = (a, b) => {
    if (!BLOC[a] || !BLOC[b] || pal(a, b) || foe(a, b)) return false;
    wars.add(pair(BLOC[a], BLOC[b])); relations(); W.on('declare', { a, b }); return true;
  };
  W.load = D => {
    wars.clear();
    W.mk = { o: 1, c: 1 }; Object.assign(BLOC, BLOC0); relations(); P = W.P = D.p.map(p => ({ ...p, o: REGION_OWNER[p.n] || p.o, h: REGION_OWNER[p.n] || p.o, t: REGION_OWNER[p.n] && CAPITAL[REGION_OWNER[p.n]] === p.n ? 'city' : p.t, b: [], q: [], qt: 0, nt: 0, cg: { o: 0, c: 0 }, ct: rnd() * 14, metal: 0, z: [] })); Z = W.Z = D.z.map((z, i) => ({ ...z, i, o: P[z.p].o, h: P[z.p].o, core: false })); Z.forEach(z => { const p = P[z.p]; if (!p.z.length) { z.core = true; p.core = z.i; } p.z.push(z.i); });
    // Promote an existing outlying zone to a province without changing the map grid.
    for (const country of ALL) {
      const capital = P.find(p => p.h === country && p.n === CAPITAL[country]);
      const [zone] = capital.z.slice(1).sort((a,b) => hyp(Z[b].x-capital.x,Z[b].y-capital.y)-hyp(Z[a].x-capital.x,Z[a].y-capital.y));
      if (zone === undefined) continue;
      const z = Z[zone];
      capital.z = capital.z.filter(i => i !== zone);
      z.p = P.length; z.core = true;
      P.push({ ...capital, n:capital.n+' District', t:'province', x:z.x,y:z.y, core:zone,z:[zone], b:[],q:[],cg:{o:0,c:0} });
    }
    GW = D.gw; GH = D.gh; G = new Int16Array(GW * GH); let k = 0; for (let i = 0; i < D.grid.length; i += 2) { G.fill(D.grid[i], k, k + D.grid[i + 1]); k += D.grid[i + 1]; } OK = Uint8Array.from(G, v => v < 0 || Z[v].o !== 'N' ? 1 : 0); charts();
    for (const s of ALL) { const done = new Set(); W.R[s] = { m: 260, o: 60, c: 40, food: 35, stock: {}, done, work: null, wt: 0, loss: 0, first: null, pays: null, fx: { grid: 0, radar: 0, bank: 0, shield: 0 }, cool: 0, alert: 0, sats: [], air: 4 + rnd() * 8, think: 3 + rnd() * 5, eco: 4 + rnd() * 6 }; }
  };
  W.at = n => P.findIndex(p => p.n === n); W.zone = (x, y) => { const a = x / Qp | 0, b = y / Qp | 0; return a < 0 || b < 0 || a >= GW || b >= GH ? -1 : G[b * GW + a]; };
  W.zoneNear = (x, y) => { const z = W.zone(x, y); if (z >= 0) return z; let b = -1, d = 34; for (const q of Z) { const e = hyp(q.x - x, q.y - y); if (e < d) { d = e; b = q.i; } } return b; };

  /* ---------- movement: shortest way over land and sea, then pulled straight and rounded, so nobody zig-zags */
  /* Ships need one connected ocean. The map grid closes real straits and canals, so they are opened here as [longitude, latitude] lines.
     Where a line crosses land that zone's owner controls it: an enemy cannot sail through. */
  const STRAITS = [[[-9, 36], [-5.6, 35.95], [0, 36.8]], [[25, 39.5], [26.3, 40.1], [28, 40.7], [29.1, 41.1], [30, 42]], [[33, 43], [36.5, 45.1], [37, 46]], [[32.3, 32.5], [32.4, 31], [32.6, 29.8], [34, 27.3], [37, 22]], [[41, 16], [43.3, 12.6], [47, 12]], [[52, 26.5], [55.5, 26.2], [56.5, 26.4], [57.5, 25], [60, 24]],
    [[5, 57.5], [10.6, 57.9], [11, 56.5], [11, 55.2], [12, 54.5], [15, 55.2], [19, 56]], [[-79.9, 11], [-79.7, 9.2], [-79.5, 8], [-80, 6]], [[-88, 26], [-81.5, 24.2], [-79.5, 26], [-76, 28]], [[-75, 23], [-74, 20], [-75, 16]], [[-88, 25], [-85.8, 21.8], [-84, 18]], [[95, 6], [99, 4.3], [104, 4.3], [107, 6]]];
  let SEA; function charts() {
    SEA = Uint8Array.from(G, v => v < 0 ? 1 : 0); const cell = q => { const [x, y] = W.xy(...q); return [Math.min(GW - 1, x / Qp | 0), Math.min(GH - 1, y / Qp | 0)]; };
    for (const L of STRAITS) for (let i = 1; i < L.length; i++) { let [x, y] = cell(L[i - 1]); const [X, Y] = cell(L[i]), dx = Math.abs(X - x), dy = Math.abs(Y - y); let e = dx - dy; SEA[y * GW + x] = 1; while (x !== X || y !== Y) { if (y === Y || x !== X && e >= 0) { x += Math.sign(X - x); e -= dy; } else { y += Math.sign(Y - y); e += dx; } SEA[y * GW + x] = 1; } }
    /* 2 marks everything that can be reached from the Atlantic; the Caspian and other lakes stay 1 */
    const [x, y] = cell([-30, 40]), st = [y * GW + x]; SEA[st[0]] = 2; while (st.length) { const c = st.pop(), x = c % GW; for (const n of [x ? c - 1 : -1, x < GW - 1 ? c + 1 : -1, c - GW, c + GW]) if (n >= 0 && n < GW * GH && SEA[n] === 1) { SEA[n] = 2; st.push(n); } }
  }
  W.ocean = (x, y) => { const a = x / Qp | 0, b = y / Qp | 0; return a >= 0 && b >= 0 && a < GW && b < GH && SEA[b * GW + a] === 2; };
  /* water: false on land, true for any ship, or a country: canals held by its enemies are shut to it */
  const wet = (n, water) => SEA[n] === 2 && (G[n] < 0 || water === true || !foe(Z[G[n]].o, water));
  let gs, from, tag, heap = [], run = 0; const push = (n, f) => { let i = heap.length; const item = [f, n]; heap.push(item); while (i) { const p = i - 1 >> 1; if (heap[p][0] <= f) break; heap[i] = heap[p]; i = p; } heap[i] = item; }, pop = () => { const r = heap[0], l = heap.pop(); if (heap.length) { let i = 0; for (; ;) { let c = i * 2 + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++; if (heap[c][0] >= l[0]) break; heap[i] = heap[c]; i = c; } heap[i] = l; } return r[1]; };
  function line(a, b, water) { let x = a % GW, y = a / GW | 0; const X = b % GW, Y = b / GW | 0, n = Math.max(Math.abs(X - x), Math.abs(Y - y)) * 2 || 1; let sw = 0, last = G[a] < 0; for (let i = 1; i <= n; i++) { const c = Math.round(y + (Y - y) * i / n) * GW + Math.round(x + (X - x) * i / n); if (water ? !wet(c, water) : !OK[c]) return 99; if (water) continue; const s = G[c] < 0; if (s !== last) { sw++; last = s; } } return sw; }
  W.route = (x0, y0, x1, y1, water = false) => {
    gs ||= new Float32Array(GW * GH); from ||= new Int32Array(GW * GH); tag ||= new Int32Array(GW * GH); run++; heap = [];
    const cl = (v, m) => Math.max(0, Math.min(m - 1, v / Qp | 0)), S = cl(y0, GH) * GW + cl(x0, GW), T = cl(y1, GH) * GW + cl(x1, GW), tx = T % GW, ty = T / GW | 0; if (water ? !wet(T, water) || !wet(S, water) : !OK[T]) return null; gs[S] = 0; from[S] = -1; tag[S] = run; push(S, 0); let ok = S === T;
    // Octile distance matches diagonal steps. Negative tags skip stale heap entries.
    while (heap.length) { const c = pop(); if (tag[c] === -run) continue; tag[c] = -run; if (c === T) { ok = true; break; } const cx = c % GW, cy = c / GW | 0, g0 = gs[c], sea = G[c] < 0; for (let dy = -1; dy < 2; dy++) for (let dx = -1; dx < 2; dx++) { if (!dx && !dy) continue; const nx = cx + dx, ny = cy + dy; if (nx < 0 || ny < 0 || nx >= GW || ny >= GH) continue; const n = ny * GW + nx; if (tag[n] === -run || (water ? !wet(n, water) || dx && dy && (!wet(c + dx, water) || !wet(c + dy * GW, water)) : !OK[n])) continue; const v = g0 + (dx && dy ? 1.414 : 1) + (!water && sea !== G[n] < 0 ? 9 : 0); if (tag[n] !== run || v < gs[n] - 1e-3) { gs[n] = v; tag[n] = run; from[n] = c; const ax = Math.abs(tx - nx), ay = Math.abs(ty - ny); push(n, v + Math.max(ax, ay) + .414 * Math.min(ax, ay)); } } }
    if (!ok) return null; const C = []; for (let c = T; c !== -1; c = from[c]) C.push(c); C.reverse(); const sw = [0]; for (let i = 1; i < C.length; i++) sw[i] = water ? 0 : sw[i - 1] + (G[C[i]] < 0 !== G[C[i - 1]] < 0 ? 1 : 0);
    let pts = [[x0, y0]], i = 0; while (i < C.length - 1) { let j = Math.min(C.length - 1, i + 90); while (j > i + 1 && line(C[i], C[j], water) > sw[j] - sw[i]) j = j - i > 12 ? j - 4 : j - 1; i = j; pts.push([(C[i] % GW + .5) * Qp, ((C[i] / GW | 0) + .5) * Qp]); } pts[pts.length - 1] = [x1, y1]; if (pts.length === 1) pts.push([x1, y1]);
    if (water) return pts;
    for (let k = 0; k < 3; k++) { const o = [pts[0]]; for (let j = 0; j < pts.length - 1; j++) { const [a, b] = pts[j], [c, d] = pts[j + 1]; if (j) o.push([a * .75 + c * .25, b * .75 + d * .25]); if (j < pts.length - 2) o.push([a * .25 + c * .75, b * .25 + d * .75]); } o.push(pts[pts.length - 1]); pts = o; } return pts;
  };
  // At 1x, 1,600 km of friendly open ground takes one hour. Correct for Mercator scale.
  W.kmPerUnit = y => 6371 * rad * 283 / W.w * Math.cos(W.ll(0, y)[1] * rad);
  const pace = a => {
    const launcher = a.units && W.mobileLauncher(a) ? .65 : 1;
    const z = W.zone(a.x, a.y), ration = W.R[a.side]?.food === 0 ? .7 : 1, terrain = z < 0 ? 1.4 : (P[Z[z].p].t === 'hills' ? .8 : 1) * (pal(Z[z].o, a.side) ? 1 : .8);
    /* a fleet sails at the speed of its slowest ship */
    if (naval(a)) return Math.min(...a.units.map(u => UNIT[u[0]].kn)) / 30 * .9 * ration * (a.rout > 0 ? 1.4 : 1) / W.kmPerUnit(a.y);
    return MARCH_KM_S * launcher * ration * terrain * (a.rout > 0 ? 1.8 : 1) / W.kmPerUnit(a.y);
  };
  W.eta = (a, r) => { let t = 0; for (let i = 1; i < r.length; i++) {
    const [x, y] = r[i], [u, v] = r[i - 1], d = hyp(x - u, y - v), n = Math.ceil(d / Qp);
    for (let k = 0; k < n; k++) { const f = (k + .5) / n; t += d / n / pace({ x: u + (x - u) * f, y: v + (y - v) * f, side: a.side, rout: a.rout - t, units:a.units || [] }); }
  } return t; };
  W.itinerary = (a, points) => {
    const path = [[a.x, a.y]];
    for (const [x, y] of points) {
      const leg = W.route(...path.at(-1), x, y, naval(a) && a.side);
      if (!leg) return null;
      path.push(...leg.slice(1));
    }
    return path;
  };
  W.march = (a, r, hunt = null) => {
    if (!r || r.length < 2 || a.dead || a.fight || a.rout > 0 || (hunt && !foe(a.side, hunt.side))) return false;
    a.path = r.slice(1); a.tube = 0; a.deployAt = W.t + 25; a.scout = true; a.hunt = hunt; a.ht = 0; a.apart = false; return true;
  };
  W.order = (a, x, y, hunt = null) => W.march(a, W.route(a.x, a.y, x, y, naval(a) && a.side), hunt);
  W.spawn = (nm, side, x, y, units) => { const free = (x, y) => !W.armies.some(b => hyp(b.x - x, b.y - y) < 40); if (W.t > 0 && !UNIT[units[0][0]].naval && !free(x, y)) { const z = W.zone(x, y), O = [[44, 0], [-44, 0], [0, 42], [0, -42], [44, 42], [-44, 42], [88, 0], [-88, 0], [132, 0]].map(([a, b]) => [x + a, y + b]).filter(q => free(...q)), o = O.find(q => W.zone(...q) === z) || O[0]; if (o) [x, y] = o; } const a = { id: nid++, name: nm, side, x, y, units: units.map(u => [...u]), path: null, dry: 0, rout: 0, fight: null, tube: 0, sh: rnd() * 4 }; W.armies.push(a); W.on('army', a); return a; };
  const kill = a => { a.dead = true; W.armies = W.armies.filter(b => b !== a); W.on('gone', a); };
  const sum = L => { const m = {}; L.forEach(a => a.units.forEach(([i, n]) => m[i] = (m[i] || 0) + n)); return Object.entries(m); };
  /* open water beside a fleet, for the ships that split off */
  const beside = a => naval(a) ? [[28, 12], [-28, 12], [28, -12], [-28, -12], [0, 30], [0, -30], [16, 0], [-16, 0], [0, 16], [0, -16]].map(([x, y]) => [a.x + x, a.y + y]).find(q => W.ocean(...q)) || [a.x, a.y] : [a.x + 28, a.y + 12];
  const same = (a, b) => naval(a) === naval(b) && sunk(a) === sunk(b); W.same = same;
  W.splitBy = (a, pick) => { const L = a.units.map(([i, n]) => [i, Math.max(0, Math.min(n, pick[i] | 0))]).filter(u => u[1]); if (a.fight || !L.length || L.reduce((s, u) => s + u[1], 0) >= W.size(a)) return null; a.units = a.units.map(([i, n]) => [i, n - (pick[i] | 0)]).filter(u => u[1] > 0); const b = W.spawn(a.name.replace(/( group \d+)?$/, ` group ${nid}`), a.side, a.x + 28, a.y + 12, L); b.xp = a.xp || 0; a.apart = b.apart = true; W.on('size', a); return b; };
  W.split = a => { const L = a.units.map(([i, n]) => [i, n >> 1]).filter(u => u[1]); if (a.fight || !L.length) return null; a.units = a.units.map(([i, n]) => [i, n - (n >> 1)]).filter(u => u[1]); const b = W.spawn(a.name.replace(/( group \d+)?$/, ` group ${nid}`), a.side, a.x + 28, a.y + 12, L); b.xp = a.xp || 0; a.apart = b.apart = true; W.on('size', a); return b; };
  /* attach: march to where the other army is going (or stands) and merge with it there */
  W.attach = (a, b) => { if (a === b || a.side !== b.side || !same(a, b) || b.dead) return false; const [x, y] = b.path?.length ? b.path.at(-1) : [b.x, b.y]; if (!W.order(a, x, y)) return false; b.apart = false; a.to = b; return true; };
  W.reach = a => 15 + Math.min(42, size(a) * 1.3);

  /* ---------- land: walk on a zone and it is yours */
  function take(z, side) { const was = z.o; if (was === side || was === 'N') return; z.o = side; W.on('zone', { z, was }); if (!z.core) return; const p = P[z.p]; p.o = side; p.metal = 0; p.q = []; p.qt = 0; p.nt = 0; p.b.forEach(b => { b.hp = Math.min(b.hp, 25); if (b.k === 'air') W.evac(b, was); }); W.on('fall', { p: z.p, side, was }); }
  function occupy(a) { const z0 = W.zone(a.x, a.y); if (naval(a) || z0 < 0 || a.rout > 0) return; const r = W.reach(a), z = Z[z0], held = i => W.armies.some(b => foe(b.side, a.side) && !(b.rout > 0) && !b.dead && W.zone(b.x, b.y) === i); /* troops in a zone hold it until they are beaten */ if (foe(z.o, a.side) && !held(z0)) take(z, a.side); for (const i of z.nb) { const n = Z[i]; if (foe(n.o, a.side) && hyp(n.x - a.x, n.y - a.y) < r && (!n.core || hyp(n.x - a.x, n.y - a.y) < 26) && !W.armies.some(b => foe(b.side, a.side) && hyp(b.x - n.x, b.y - n.y) < 40) && !held(i)) take(n, a.side); } }
  /* land with no way back to a city core you hold is a pocket: empty pockets collapse, armies inside run dry */
  W.cut = new Set(); function supply() {
    W.cut.clear(); for (const B of new Set(ALL.map(s => BLOC[s]))) { if (!B || !foes(B).length) continue; const seen = new Set(), flood = L => { const c = []; while (L.length) { const i = L.pop(); c.push(i); for (const n of Z[i].nb) if (!seen.has(n) && BLOC[Z[n].o] === B) { seen.add(n); L.push(n); } } return c; };
      const S = Z.filter(z => z.core && BLOC[z.o] === B).map(z => z.i); S.forEach(i => seen.add(i)); flood(S);
      for (const z of Z) { if (seen.has(z.i) || BLOC[z.o] !== B) continue; seen.add(z.i); const c = flood([z.i]), set = new Set(c), sea = c.some(i => Z[i].c), men = W.armies.filter(a => BLOC[a.side] === B && set.has(W.zone(a.x, a.y))); if (!sea || !men.length) c.forEach(i => W.cut.add(i)); if (men.length) { if (!sea) men.forEach(a => a.cut = true); continue; }
        const rim = c.map(i => [i, Z[i].nb.find(n => foe(Z[n].o, z.o))]).filter(q => q[1] !== undefined); if (rim.length) rim.slice(0, Math.max(1, Math.ceil(c.length * .2))).forEach(([i, n]) => take(Z[i], Z[n].o)); else { const o = P[z.p].o; if (foe(o, z.o)) take(z, o); } } }
  }

  /* ---------- economy */
  W.live = b => b.made >= 1 && b.hp >= 40; W.slots = p => P[p].t === 'city' ? 6 : 3; W.bpos = (p, j) => { const [x, y] = [[36, -9], [-36, -9], [41, 15], [-41, 15], [23, 33], [-23, 33]][j]; return [P[p].x + x, P[p].y + y]; };
  W.factory = u => u.naval ? 'dockyard' : u.s ? 'missileworks' : ['inf','at'].includes(u.c) ? 'arms' : ['tank','art','aa'].includes(u.c) ? 'armorworks' : 'airworks';
  W.lines = (p, u) => P[p].b.filter(b => (u ? b.k === W.factory(u) : GROUP[b.k] === 'arms') && W.live(b) && (!u || W.level(b) >= W.tech(u))).reduce((sum,b) => sum + 1 + .35 * (W.level(b) - 1),0);
  W.cities = s => P.flatMap((p, i) => p.o === s && (p.t === 'city' || p.t === 'province' || p.b.length) ? [i] : []);
  W.eco = s => { const R = W.R[s], e = { make: 0, use: 0, by: { arms: 0, fab: 0, def: 0 }, m: 170, o: 8, c: 5, data: 0, burn: 0 }; for (const z of Z) if (z.o === s) e.m += 1.1; P.forEach((p, i) => { if (p.o !== s) return; if (p.t === 'city') { e.m += 16 * (kind(s).city || 1); e.make += 1 + (kind(s).grid || 0); } for (const b of p.b) { if (!W.live(b)) continue; const B = BUILD[b.k]; if (B.burn) { e.burn += B.burn; if (R.o < 1) continue; } e.make += B.power || 0; e.use += B.draw || 0; if (B.draw) e.by[GROUP[b.k]] += B.draw; if (B.make) for (const k in B.make) e['raw' + k] = (e['raw' + k] || 0) + B.make[k] * (RICH[k]?.includes(p.n) ? 2 : 1); if (b.k === 'data') e.data++; } }); if (R.fx.grid > 0) e.make *= .7; if (R.fx.bank > 0) e.m *= .7; e.power = Math.min(1, e.make / (e.use || 1));
    /* short of power: the group you put first is served first, the rest share what is left */
    e.pw = { arms: e.power, fab: e.power, def: e.power }; const F = R.first; if (F && e.power < 1) { const got = Math.min(e.make, e.by[F]), rest = e.use - e.by[F]; for (const k in e.pw) e.pw[k] = k === F ? (e.by[F] ? got / e.by[F] : 1) : rest ? (e.make - got) / rest : 1; }
    for (const o of ALL) if (W.R[o].pays === s) { e.trib = (e.trib || 0) + 90; } if (e.trib) e.m += e.trib; e.o -= e.burn; e.po = e.o; e.pc = e.c; e.o += (e.rawo || 0) * e.pw.fab; e.c += (e.rawc || 0) * e.pw.fab; return R.e = e; };
  /* best free plot for a building: a region that doubles it, otherwise as far from the enemy as possible */
  W.site = (s, k) => { const E = P.filter(p => foe(p.o, s)), want = BUILD[k].make ? RICH[Object.keys(BUILD[k].make)[0]] : []; let b = -1, d = -1; P.forEach((p, i) => { if (p.o !== s || p.b.length >= W.slots(i)) return; const q = Math.min(600, ...E.map(e => hyp(e.x - p.x, e.y - p.y))) + (want.includes(p.n) ? 5000 : 0) + (p.t === 'city' ? 40 : 0); if (q > d) { d = q; b = i; } }); return b; };
  W.quote = (k, sell, s = W.me) => Math.round(MARKET[k][0] * MARKET[k][1] * W.mk[k] * (sell ? (kind(s).deal ? .7 : .5) : kind(s).deal ? .85 : 1)); W.trade = (s, k, sell) => { const n = MARKET[k][1], q = W.quote(k, sell, s), R = W.R[s]; if (sell ? R[k] < n : R.m < q) return false; R[k] += sell ? -n : n; R.m += sell ? q : -q; W.mk[k] = Math.max(.5, Math.min(3, W.mk[k] * (sell ? .9 : 1.15))); return true; };

  /* ---------- the will to fight. At zero a country surrenders */
  W.will = s => { const C = P.filter(p => p.h === s && p.t === 'city'), cap = C.find(p => p.n === CAPITAL[s]), oth = C.filter(p => p !== cap), lost = oth.filter(p => !pal(p.o, s)).length, of_ = oth.length || 1, R = W.R[s], q = { cap: pal(cap.o, s) ? 0 : WILL.cap, city: WILL.city * (oth.length ? lost / of_ : pal(cap.o, s) ? 0 : 1), army: WILL.army * Math.min(1, R.loss / 70), dark: WILL.dark * Math.min(1, Math.max(0, 1 - (R.e ? R.e.power : 1)) * 1.5) }; return { ...q, lost, of: oth.length, v: Math.max(q.cap ? (W.t > 150 ? 0 : 10) : W.t > 300 ? 0 : 10, Math.round(100 - q.cap - q.city - q.army - q.dark)) }; };
  function surrender(s) { const n = {}; P.forEach(p => { if (p.h === s && foe(p.o, s)) n[p.o] = (n[p.o] || 0) + 1; }); const by = Object.keys(n).sort((a, b) => n[b] - n[a])[0] || foes(s)[0]; if (s === W.me) { W.won = BLOC[by]; W.on('won', { side: by, s }); } else if (foe(s, W.me) && (n[W.me] || by === W.me)) { W.peace = s; W.on('peace', { s, by }); } else { W.on('yield', { s, by }); W.settle(s, 'annex', by); } }
  function part(f, w) { W.fights = W.fights.filter(q => q !== f); const L = [deal(f, 0), deal(f, 1)]; f.res = { w, left: L.map(l => l.reduce((n, a) => n + size(a), 0)), away: 1, had: 1 }; W.on('end', f); }
  /* the winner either takes the whole country or turns it into an ally */
  W.settle = (s, how, to = W.me) => {
    W.peace = null; W.leave(s, how); for (const f of [...W.fights]) { const i = f.list.findIndex(l => l.some(a => a.side === s)); if (i >= 0) part(f, 1 - i); } const R = W.R[s];
    if (how === 'annex') { W.armies.filter(a => a.side === s).forEach(kill); Z.forEach(z => { if (z.o === s) z.o = to; }); P.forEach(p => { if (p.o === s) { p.o = to; p.q = []; p.qt = 0; p.b.forEach(b => b.hp = Math.min(b.hp, 25)); } }); W.R[to].m += R.m * .5; W.R[to].o += R.o * .5; W.R[to].c += R.c * .5; Object.assign(R, { stock: {}, work: null, pays: null }); BLOC[s] = ''; }
    else { BLOC[s] = BLOC[to]; Z.forEach(z => { if (z.o === s && z.h !== s && pal(z.h, to)) z.o = z.h; }); P.forEach(p => { if (p.o === s && p.h !== s && pal(p.h, to)) { p.o = p.h; p.q = []; } }); R.loss = 0; R.pays = to; }
    relations(); W.armies.forEach(a => { if (a.hunt && !foe(a.hunt.side, a.side)) { a.hunt = null; a.path = null; } }); W.sky = W.sky.filter(m => foe(m.sal.s, m.sal.foe)); ALL.forEach(W.eco); W.on('settled', { s, how, to }); if (ALL.every(o => !BLOC[o] || pal(to, o))) { W.won = BLOC[to]; W.on('won', { side: to, s }); }
  };
  W.mobileLauncher = a => a.units.some(([id]) => TRUCK[id]);
  W.port = i => {
    const p = P[i];
    if ('port' in p) return p.port;
    p.port = null;
    for (let r=16;r<=72;r+=8) for (let a=0;a<16;a++) {
      const x = p.x + r*Math.cos(a*Math.PI/8), y = p.y + r*Math.sin(a*Math.PI/8);
      if (x>8 && x<W.w-8 && y>8 && y<W.h-8 && W.zone(x,y)<0 && W.ocean(x,y)) return p.port = [x,y];
    }
    return p.port;
  };
  /* the nearest place of your own where a hull from inland can be put in the water */
  W.harbour = (s, i) => P.map((p, j) => j).filter(j => P[j].o === s && W.port(j)).sort((a, b) => hyp(P[a].x - P[i].x, P[a].y - P[i].y) - hyp(P[b].x - P[i].x, P[b].y - P[i].y))[0] ?? -1;
  W.launch = (s, id, i) => { const u = UNIT[id], q = W.port(i), fleet = W.armies.find(a => a.side === s && naval(a) && sunk(a) === (u.naval === 'sub') && !a.fight && !a.path && !a.apart && hyp(a.x - q[0], a.y - q[1]) < 24); if (fleet) { fleet.units = sum([fleet, { units: [[id, 1]] }]); W.on('size', fleet); } else W.spawn(`${P[i].n} ${u.naval === 'sub' ? 'Submarines' : 'Fleet'}`, s, ...q, [[id, 1]]); };
  W.build = (s, p, k) => { const B = BUILD[k]; if (P[p].o !== s || k === 'dockyard' && !W.port(p) && W.harbour(s, p) < 0 || P[p].b.length >= W.slots(p) || !W.can(s, B.cost)) return false; pay(s, B.cost); P[p].b.push({ k, hp: B.hp, made: W.buildSeconds(k,s) ? 0 : 1, n: 0, ...(k === 'air' ? { w: {}, r: [] } : {}) }); return true; };
  W.scrap = (s, p, j) => { if (P[p].o !== s) return; const b = P[p].b[j]; pay(s, BUILD[b.k].cost, b.made < 1 ? -1 : -.4); P[p].b.splice(j, 1); if (b.k === 'air') W.evac(b, s); };
  W.buy = (s, p, id) => { const u = UNIT[id], c = cost1(u, s, p); if (P[p].o !== s || u.naval && W.harbour(s, p) < 0 || winged(u) && !W.localAirfield(p) || !W.lines(p, u) || (!(W.instant && s === W.me) && (P[p].metal || 0) < W.metalCost(u)) || P[p].q.length > 24 || !W.can(s, c) || !W.R[s].done.has(id)) return false; pay(s, c); if (!(W.instant && s === W.me)) P[p].metal -= W.metalCost(u); P[p].q.push(id); return true; };
  W.cancel = (s, p, j) => { const id = P[p].q[j]; if (!id || P[p].o !== s) return; pay(s, cost1(UNIT[id], s, p), -1); if (!(W.instant && s === W.me)) P[p].metal += W.metalCost(UNIT[id]); P[p].q.splice(j, 1); if (!j) P[p].qt = 0; };
  W.works = s => P.map((p, i) => i).filter(i => P[i].o === s && W.lines(i)); /* research: about 5x real life. Minutes for the first design of a line, growing 65% a step, at most 6 hours; prices climb steeply so the best designs come late */
  const RMIN = { inf: 5, at: 6, art: 25, aa: 25, tank: 30, drn: 25, owa: 25, car: 40, aew: 90, ftr: 60, bmb: 75, msl: 60, ship: 90, sub: 100, usv: 30 };
  W.rsecs = (id, s = W.me) => { const u = UNIT[id], t = slot(s, id)?.t || 0; return Math.min(21600, (RMIN[u.s ? 'msl' : u.c] || 30) * 60 * 1.65 ** t); };
  W.fee = (u, s = W.me) => { const t = slot(s, u.id)?.t || 0, b = (RMIN[u.s ? 'msl' : u.c] || 30) / 30; return { m: Math.round((40 + 60 * b) * 1.7 ** t), c: Math.round((3 + 6 * b) * 1.7 ** t) }; }; W.canResearch = (id, s = W.me) => { const q = slot(s, id), R = W.R[s]; return !!q && !R.done.has(id) && (!q?.prev || R.done.has(q.prev)) && (!q.also || R.done.has(q.also)); };
  W.research = (id, s = W.me) => { const R = W.R[s], c = W.fee(UNIT[id], s); if (R.work || (!(W.instant && s === W.me) && !W.canResearch(id, s)) || !slot(s, id) || R.done.has(id) || !W.can(s, c)) return false; pay(s, c); if (W.instant && s === W.me) { R.done.add(id); W.on('learn', {s,id}); return true; } R.work = id; R.wt = 0; return true; };
  let et = 0; function economy(dt) {
    if ((et -= dt) <= 0) { et = .5; ALL.forEach(s => { W.eco(s); W.R[s].rations = 0; }); for (const a of W.armies) W.R[a.side].rations += W.size(a); }
    for (const s of ALL) { const R = W.R[s], e = R.e || W.eco(s); R.food = Math.max(0, Math.min(500, (R.food ?? 35) + (4 - (R.rations || 0) * .32) * dt / DAY)); for (const [k, v] of [['m', e.m], ['o', e.po], ['c', e.pc]]) R[k] = Math.max(0, R[k] + v * dt / DAY); R.alert = Math.max(0, R.alert - dt / 80); R.loss *= Math.exp(-dt / 170); R.cool = Math.max(0, R.cool - dt * (1 + .35 * e.data)); for (const k in R.fx) R.fx[k] = Math.max(0, R.fx[k] - dt); if (R.work) { R.wt += dt / W.rsecs(R.work, s) * (kind(s).lab || 1) * (1 + .3 * e.data * e.pw.fab); if (R.wt >= 1) { const id = R.work; R.done.add(id); R.work = null; W.on('learn', { s, id }); } } }
    P.forEach((p, i) => { if (p.o === 'N') return; const R = W.R[p.o], pw = R.e.pw.arms, pd = R.e.pw.def; for (const b of p.b) {
      if (W.live(b) && b.up > 0) { b.up -= dt / 45; if (b.up <= 0) { b.up = 0; b.level = W.level(b) + 1; W.on('built',{p:i,b}); } }
      if (W.live(b) && b.k === 'steel') p.metal = Math.min(140, (p.metal || 0) + dt * .34 * R.e.pw.fab);
      if (W.live(b) && BUILD[b.k].food) R.food += dt * BUILD[b.k].food / DAY;
      if (b.made < 1) { b.made += dt / Math.max(dt,W.buildSeconds(b.k,p.o)); if (b.made >= 1) { b.made = 1; W.on('built', { p: i, b }); } } else if (b.hp < 70) b.hp = Math.min(70, b.hp + dt * 70 / 7200); /* a wrecked building takes about 2 hours to patch up on the long-war clock */ if (W.live(b)) { if (b.k === 'base') b.n = Math.min(4, b.n + dt * .4 * pd); if (b.k === 'shield') b.n = Math.min(6, b.n + dt * .24 * pd); if (BUILD[b.k].make && RICH) for (const k in BUILD[b.k].make) p.cg[k] += BUILD[b.k].make[k] * (RICH[k]?.includes(p.n) ? 2 : 1) * R.e.pw.fab * dt / DAY; } else b.n = 0; }
      if (!p.q.length) return; const L = W.lines(i, UNIT[p.q[0]]); if (!L || W.fights.some(f => f.p === i)) return; const u = UNIT[p.q[0]]; p.qt += (W.instant && p.o === W.me ? 1 : dt * L * pw / (3 * W.secs(u, p.o))); if (p.qt < 1) return;
      const airfield = winged(u) && W.localAirfield(i, true);
      if (winged(u) && !airfield) { p.qt=1; return; }
      p.qt = 0; p.q.shift();
      const rank = Math.max(1,...p.b.filter(b => b.k===W.factory(u) && W.live(b)).map(W.level));
      if (rank>1) R.m += Math.floor(cost1(u,p.o).m * .08 * (rank-1));
      if (airfield) W.parkNew(airfield, u.id); else if (u.naval) {
        if (W.port(i)) W.launch(p.o, u.id, i); else if (!W.haul(p.o, u.id, i)) W.on('stuck', { s: p.o, p: i, id: u.id });
      } else if (u.s) R.stock[u.id] = (R.stock[u.id] || 0) + 1; else { const a = W.armies.find(a => a.side === p.o && !a.fight && !a.path && hyp(a.x - p.x, a.y - p.y) < 42); if (a) { a.units = sum([a, { units: [[u.id, 1]] }]); W.on('size', a); } else W.spawn(`${p.n} Division`, p.o, p.x, p.y, [[u.id, 1]]); } W.on('made', { p: i, id: u.id }); });
  }

  /* ---------- battles */
  const ground = (x, y) => { const i = W.zone(x, y); if (i < 0) return 'plains'; const z = Z[i], p = P[z.p]; return z.core && p.t === 'city' ? 'city' : p.t === 'hills' ? 'hills' : 'plains'; }; W.ground = ground;
  function sides(f) { const c = f.list[1][0], A = f.list[0].map(a => Math.atan2(a.y - c.y, a.x - c.x)).sort((a, b) => a - b), D = []; for (const q of A) if (D.every(d => Math.abs(Math.atan2(Math.sin(q - d), Math.cos(q - d))) > 1.15)) D.push(q); return D.length; }
  function mods(f) { f.ways = sides(f); f.f.mul = [0, 1].map(i => (i ? 1 : Math.min(1.6, 1 + .2 * (f.ways - 1))) * (f.list[i].some(a => a.dry > 18) ? .75 : 1) * (!i && f.list[0].every(sunk) ? 1.3 : 1) * /* submarines fire first when they attack */ vet(f.list[i])); }
  /* veterans: every battle survived is experience. Rank 2 at 2, rank 3 at 5; each rank fights 10% better */
  W.rank = a => (a.xp || 0) >= 5 ? 3 : (a.xp || 0) >= 2 ? 2 : 1; const vet = L => { const n = L.reduce((t, a) => t + size(a), 0) || 1; return L.reduce((t, a) => t + (1 + .1 * (W.rank(a) - 1)) * size(a), 0) / n; };
  W.enemies = (x, y, s, r = 46) => W.armies.filter(e => foe(e.side, s) && !(e.rout > 0) && hyp(e.x - x, e.y - y) < r);
  function begin(a, e) { const E = W.enemies(e.x, e.y, a.side).filter(q => !q.fight && naval(q) === naval(a)); E.sort((x, y) => (y.side === W.me) - (x.side === W.me)); const f = { id: nid++, x: e.x, y: e.y, p: Z[W.zoneNear(e.x, e.y)]?.p ?? -1, side: [a.side, E[0].side], list: [[a], E], f: Combat.start(a.units, sum(E), ground(e.x, e.y)), t: .8, n: [size(a), size({ units: sum(E) })], own: [{}, {}], cd: {}, tt: 5, next: null }; note(f, 0, a); E.forEach(q => note(f, 1, q)); [a, ...E].forEach(q => { q.fight = f; }); E.forEach(q => { q.path = null; }); if (f.side.includes(W.me)) f.f.tac = ['push', 'hold']; mods(f); W.fights.push(f); W.on('fight', f); }
  function join(f, i, a) { a.fight = f; if (a.side === W.me && f.side[i] !== W.me) { f.side[i] = W.me; f.f.tac ||= ['push', 'hold']; } f.list[i].push(a); note(f, i, a); f.n[i] += size(a); a.units.forEach(u => { const q = f.f.s[i].find(x => x.id === u[0] && x.hp > 0), x = Combat.group(u); if (q) { q.hp += x.hp; q.max += x.hp; q.n0 += u[1]; } else f.f.s[i].push(x); }); mods(f); W.on('join', { f, a }); }
  /* survivors go back to the countries that sent them, in the shares they brought */
  const note = (f, i, a) => { const o = f.own[i][a.side] ||= {}; a.units.forEach(([id, n]) => o[id] = (o[id] || 0) + n); };
  function deal(f, i, won = 0) {
    const L = Combat.left(f.f.s[i]), O = [], S = [...new Set(f.list[i].map(a => a.side))], got = Object.fromEntries(S.map(s => [s, []]));
    for (const [id, n] of L) { let left = n, all = S.reduce((t, s) => t + (f.own[i][s]?.[id] || 0), 0); for (const s of S) { const h = f.own[i][s]?.[id] || 0; if (!h) continue; const k = Math.min(left, Math.round(left * h / all)); if (k) got[s].push([id, k]); left -= k; all -= h; } }
    for (const s of S) { const M = f.list[i].filter(a => a.side === s); M.slice(1).forEach(kill); M[0].fight = null; M[0].xp = Math.max(...M.map(a => a.xp || 0)) + (won ? 1 : .5); if (got[s].length) { M[0].units = got[s]; W.on('size', M[0]); O.push(M[0]); } else kill(M[0]); } return O;
  }
  function flee(a, x, y) { a.path = null; if (naval(a)) { const H = P.map((p, i) => i).filter(i => pal(P[i].o, a.side) && W.port(i)).map(i => W.port(i)).filter(q => { const d = hyp(q[0] - a.x, q[1] - a.y); return d > 60 && d < 900 && !W.enemies(...q, a.side, 80).length; }).sort((p, q) => hyp(p[0] - a.x, p[1] - a.y) - hyp(q[0] - a.x, q[1] - a.y)).slice(0, 3); for (const q of H) { const r = W.route(a.x, a.y, ...q, a.side); if (r) { a.path = r.slice(1); a.hunt = null; a.rout = Math.min(70, W.eta(a, r) / 1.4); return true; } } kill(a); return false; }
    if (size(a) < 3) { kill(a); return false; } let b = null, d = 460; for (const z of Z) { if (!pal(z.o, a.side) || W.cut.has(z.i)) continue; const e = hyp(z.x - a.x, z.y - a.y); if (e < 85 || e > d || hyp(z.x - x, z.y - y) < 85 || W.enemies(z.x, z.y, a.side, 80).length) continue; d = e; b = z; } const r = b && W.route(a.x, a.y, b.x, b.y); if (!r) { kill(a); return false; } a.path = r.slice(1); a.hunt = null; a.rout = W.eta(a, r) / 1.8; return true; }
  function end(f, w) { W.fights = W.fights.filter(q => q !== f); [0, 1].forEach(i => { const S = [...new Set(f.list[i].map(a => a.side))], n = Math.max(0, f.n[i] - Combat.size(Combat.left(f.f.s[i]))); S.forEach(s => W.R[s].loss += n / S.length); }); const win = deal(f, w, 1), lose = deal(f, 1 - w), left = [0, 1].map(i => (i === w ? win : lose).reduce((s, a) => s + size(a), 0)), away = lose.filter(a => flee(a, f.x, f.y)).length; f.res = { w, left, away: away || !lose.length, had: lose.length }; W.on('end', f); }
  W.tactic = (f, k) => { const i = f.side[0] === W.me ? 0 : f.side[1] === W.me ? 1 : -1; if (i < 0 || f.cd.tac > 0 || f.f.tac[i] === k) return false; f.f.tac[i] = k; f.cd.tac = 3; return true; };
  W.withdraw = f => { const i = f.side[0] === W.me ? 0 : 1; end(f, 1 - i); };
  const hurt = (S, d, ok) => { const L = S.filter(g => g.hp > 0 && ok(g)); if (!L.length) return 0; let n = 0; const T = L.reduce((a, g) => a + g.hp, 0); L.forEach(g => { const c = Combat.count(g); g.hp = Math.max(0, g.hp - d * g.hp / T); n += c - Combat.count(g); }); return n; };
  const gunsIn = (s, x, y, r, c) => W.armies.filter(a => pal(a.side, s) && hyp(a.x - x, a.y - y) < r).flatMap(a => a.units).filter(u => c.includes(UNIT[u[0]].c)).reduce((n, u) => n + u[1], 0);
  W.support = f => { const heli = gunsIn(W.me, f.x, f.y, 330, ['bmb', 'drn', 'ftr']), base = W.near(W.me, f.x, f.y); return { guns: gunsIn(W.me, f.x, f.y, 150, ['art']), heli, base, jets: heli + (base ? base.n : 0) }; };
  W.call = (f, k) => { const i = f.side[0] === W.me ? 0 : 1, q = W.support(f); if (f.cd[k] > 0 || !q[k]) return null; f.cd[k] = k === 'guns' ? 9 : 14; const T = f.list[1 - i][0]; if (k === 'jets' && q.base && T) W.sortie(W.me, q.base.f, q.base.mix, 'strike', { a: T }); if (k === 'jets' && !q.heli) return 0; const d = k === 'guns' ? 12 + q.guns * 5 : 14 + q.heli * 6, n = hurt(f.f.s[1 - i], d, g => k === 'jets' || g.kind !== 'planes'); W.on('call', { f, k, i: 1 - i, n }); return n; };
  function battle(f, dt) {
    for (const k in f.cd) f.cd[k] = Math.max(0, f.cd[k] - dt); const me = f.side.indexOf(W.me);
    if (me >= 0) { if (f.next) { f.next.t -= dt; if (f.next.t <= 0) { f.f.tac[1 - me] = f.next.k; f.next = null; f.tt = 5 + rnd() * 4; } } else if ((f.tt -= dt) <= 0) { const cur = f.f.tac[1 - me], O = Object.keys(TACTIC).filter(k => k !== cur); const c = O.find(k => TACTIC[k].beats === f.f.tac[me]); f.next = { k: c && rnd() < .6 ? c : pick(O), t: 3 }; } }
    f.t -= dt; if (f.t > 0) return; f.t = 1.25; const shots = Combat.round(f.f); W.on('round', { f, shots }); if (f.f.over !== null) end(f, f.f.over);
  }

  /* ---------- strikes: pick a target, mix weapons, everything lands together with the drones in front */
  const rad = Math.PI / 180; let LL; W.ll = (x, y) => { LL ||= (() => { const m = b => Math.log(Math.tan(Math.PI / 4 + b * rad / 2)) / rad; return { m, t: m(68), h: m(68) - m(4) }; })(); const lo = -133 + x / W.w * 283, k = LL.t - y / W.h * LL.h; return [lo, (2 * Math.atan(Math.exp(k * rad)) - Math.PI / 2) / rad]; }; W.xy = (lo, la) => { W.ll(0, 0); return [(lo + 133) / 283 * W.w, (LL.t - LL.m(la)) / LL.h * W.h]; };
  W.km = (x0, y0, x1, y1) => { const [a, b] = W.ll(x0, y0), [c, d] = W.ll(x1, y1), h = Math.sin((d - b) * rad / 2) ** 2 + Math.cos(b * rad) * Math.cos(d * rad) * Math.sin((c - a) * rad / 2) ** 2; return 12742 * Math.asin(Math.sqrt(h)); };
  const TRUCK = { himars: 1, m270: 1, phl16: 1, tornados: 1 };
  /* missile bases, plus rocket trucks for ballistic missiles up to 600 km; drones fly from any city, base or army */
  W.pads = (s, id) => { const u = UNIT[id], O = []; P.forEach((p, i) => { if (p.o !== s) return; if (u.s.kind === 'drone' && p.t === 'city') O.push({ x: p.x, y: p.y, n: 99 }); p.b.forEach((b, j) => { if (b.k === 'base' && W.live(b)) { const [x, y] = W.bpos(i, j); O.push({ x, y, n: u.s.kind === 'drone' ? 99 : Math.floor(b.n + .001), b }); } }); }); for (const a of W.armies) if (a.side === s && !a.fight && !(a.rout > 0)) { if (u.s.kind === 'drone') O.push({ x: a.x, y: a.y, n: 99 }); else if (u.s.kind === 'ballistic' && u.s.km <= 600) { const t = !a.path && (a.deployAt || 0) <= W.t ? a.units.filter(q => TRUCK[q[0]]).reduce((n, q) => n + q[1], 0) : 0; if (t) O.push({ x: a.x, y: a.y, n: Math.floor(Math.min(a.tube, t) + .001), a }); } else if (u.s.kind === 'cruise' && naval(a)) { const t = a.units.reduce((n, q) => n + q[1] * UNIT[q[0]].land, 0); if (t) O.push({ x: a.x, y: a.y, n: Math.floor(Math.min(a.tube, t) + .001), a }); } } return O; };
  W.spot = T => T.a ? [T.a.x, T.a.y] : T.b ? W.bpos(T.p, Math.max(0, P[T.p].b.indexOf(T.b))) : [P[T.p].x, P[T.p].y];
  W.ready = (s, id, T, source = null) => { const [x, y] = W.spot(T), L = W.pads(s, id).filter(q=>!source || q.a === source || q.b === source).map(q => ({ ...q, d: W.km(q.x, q.y, x, y) })).filter(q => q.d <= UNIT[id].s.km).sort((a, b) => a.d - b.d); return { L, near: L.length ? L[0].d : null, tubes: L.reduce((n, q) => n + q.n, 0), n: Math.min(W.R[s].stock[id] || 0, L.reduce((n, q) => n + q.n, 0)) }; };
  /* interceptors that can cover a point */
  W.cover = (x, y, s) => {
    const O = [], R0 = {}, far = o => R0[o] ??= 105 * (W.watched(x, y, o) ? 1.3 : 1), dim = o => W.R[o].fx.radar > 0 ? .5 : 1; for (const a of W.armies) if (foe(a.side, s) && !(a.rout > 0) && hyp(a.x - x, a.y - y) < far(a.side)) for (const u of a.units) if (shoots(UNIT[u[0]])) { const m = a.mag ||= {}, k = shoots(UNIT[u[0]]); m[u[0]] ??= u[1] * k; O.push({ x: a.x, y: a.y, u: { abm: UNIT[u[0]].abm, dim: dim(a.side) }, get n() { return Math.min(u[1] * k, m[u[0]]); }, hit() { m[u[0]] = this.n - 1; }, side: a.side }); }
    P.forEach((p, i) => { if (foe(p.o, s) && hyp(p.x - x, p.y - y) < far(p.o)) p.b.forEach((b, j) => { if (b.k === 'shield' && W.live(b)) { const [X, Y] = W.bpos(i, j); O.push({ x: X, y: Y, u: { abm: 1, dim: dim(p.o) }, get n() { return b.n; }, hit() { b.n--; }, side: p.o }); } }); }); return O;
  };
  const plan1 = { drone: 0, cruise: 1.1, ballistic: 1.8, hypersonic: 2.2 }, order = { drone: 0, cruise: 1, ballistic: 2, hypersonic: 3 };
  W.expect = (T, mix, s, N = 80) => { const [x, y] = W.spot(T), C = W.cover(x, y, s).map(q => ({ u: q.u, n: Math.floor(q.n) })), M = mix.flatMap(([id, n]) => Array(n).fill(UNIT[id].s)).sort((a, b) => order[a.kind] - order[b.kind]); let hit = 0, dmg = 0; for (let k = 0; k < N; k++) { const L = C.map(q => ({ ...q })); for (const m of M) { L.sort((a, b) => stopOdds(b.u, m) - stopOdds(a.u, m)); let t = 0, dead = false; for (const q of L) while (!dead && t < 2 && q.n > 0) { q.n--; t++; dead = rnd() < stopOdds(q.u, m); } if (!dead) { hit++; dmg += STRIKE[m.kind].dmg; } } } return { hit: hit / N, dmg: dmg / N, of: M.length, guard: C.reduce((a, q) => a + q.n, 0) }; };
  W.damageProvince = (i, side, damage, building = null) => {
    const p = P[i], result = { damaged: 0, broke: false, off: false };
    if (!p || !foe(p.o,side)) return result;
    const sites = building ? p.b.filter(b => b === building) : [...p.b];
    // An area strike spreads its damage across the province's installations.
    const share = damage / sites.length;
    for (const b of sites) {
      b.hp -= share;
      result.damaged++;
      W.scorch(b,p.o,share);
      if (b.hp <= 0) {
        if (b.k === 'air') W.evac(b,p.o);
        p.b.splice(p.b.indexOf(b),1);
        result.broke = true;
      } else if (b.hp < 40) result.off = true;
    }
    return result;
  };
  W.strike = (s, T, mix, source = null) => { if (!T || !foe(T.a?.side || P[T.p]?.o,s)) return 0; const [x, y] = W.spot(T), F = []; for (const [id, n] of mix) { const r = W.ready(s, id, T, source); let k = Math.min(n, r.n); for (const q of r.L) while (k > 0 && q.n > 0) { q.n--; k--; W.R[s].stock[id]--; if (UNIT[id].s.kind !== 'drone') { if (q.b) q.b.n--; else q.a.tube--; } F.push({ id, x0: q.x, y0: q.y, d: q.d }); } } if (!F.length) return 0; const sal = { s, T, n: F.length, left: F.length, stop: 0, hit: 0, lost: 0, broke: false, foe: T.a ? T.a.side : P[T.p].o, name: T.a ? T.a.name : T.b ? `${BUILD[T.b.k].name} in ${name(T.p)}` : name(T.p) }; F.forEach(m => m.dur = Math.max(2.2, m.d / UNIT[m.id].s.v / 24 * DAY)); const end = Math.max(...F.map(m => m.dur - plan1[UNIT[m.id].s.kind])); const c = {}; for (const m of F) { const k = UNIT[m.id].s.kind; c[k] = (c[k] || 0) + 1; W.sky.push({ ...m, sal, s: UNIT[m.id].s, x1: x, y1: y, ox: (rnd() - .5) * 16, oy: (rnd() - .5) * 11, t: -(end + plan1[k] - m.dur) - c[k] * .13, bend: (rnd() - .5) * .18 }); } W.on('launch', sal); return F.length; };
  function strikeArmy(a, d) { if (a.fight) { const G = a.fight.f.s[a.fight.list[0].includes(a) ? 0 : 1]; return hurt(G, d, g => g.kind !== 'planes') || 0; } let lost = 0; a.hurt ||= {}; while (d > .5 && a.units.length) { let r = rnd() * size(a), u = a.units.find(q => (r -= q[1]) < 0) || a.units[0]; const h = CLASS[UNIT[u[0]].c].hp * UNIT[u[0]].q, need = h - (a.hurt[u[0]] || 0); if (d >= need) { d -= need; a.hurt[u[0]] = 0; lost++; if (!--u[1]) a.units.splice(a.units.indexOf(u), 1); } else { a.hurt[u[0]] = (a.hurt[u[0]] || 0) + d; d = 0; } } W.R[a.side].loss += lost; if (lost) W.on('casualties',{a,lost}); a.units.length ? W.on('size', a) : kill(a); return lost; }
  function flight(dt) {
    for (const a of W.armies) { if (a.mag) for (const u of a.units) if (a.mag[u[0]] !== undefined) { const k = shoots(UNIT[u[0]]); a.mag[u[0]] = Math.min(u[1] * k, a.mag[u[0]] + u[1] * k * dt / 25); } if (!a.path && !a.fight && (a.deployAt || 0) <= W.t) a.tube = Math.min(8, a.tube + dt * .25); }
    for (let j = W.sky.length - 1; j >= 0; j--) { const m = W.sky[j], S = m.sal, T = S.T; m.t += dt; if (T.a && !T.a.dead) { m.x1 = T.a.x; m.y1 = T.a.y; } if (m.dead === undefined && m.t > m.dur - .9) { m.dead = false; let t = 0; for (const q of W.cover(m.x1, m.y1, S.s).sort((a, b) => stopOdds(b.u, m.s) - stopOdds(a.u, m.s))) while (!m.dead && t < 2 && q.n >= 1) { q.hit(); t++; m.dead = rnd() < stopOdds(q.u, m.s); W.sams.push({ s: q.side, x: q.x, y: q.y, m, t: -t * .08, d: .9, hit: m.dead }); } } if (m.t < m.dur) continue; W.sky.splice(j, 1); S.left--; const dead = m.dead;
      const K = { ...STRIKE[m.s.kind] }; if (W.eye(S.s, m.x1, m.y1)) K.dmg *= 1.2; if (dead) S.stop++; else { S.hit++; if (!T.a && T.p !== undefined) {
        const d = W.damageProvince(T.p,S.s,K.dmg * 1.1,T.b);
        S.broke ||= d.broke; S.off ||= d.off; S.damaged = (S.damaged || 0) + d.damaged;
      } else { const a = T.a && !T.a.dead ? T.a : W.armies.find(a => foe(a.side, S.s) && hyp(a.x - m.x1, a.y - m.y1) < 45); if (a) S.lost += strikeArmy(a, K.dmg); } } W.on('impact', { m, dead, x: m.x1 + m.ox, y: m.y1 + m.oy, r: K.dmg }); if (!S.left) W.on('report', S); }
  }
  /* artillery shells anything in range by itself */
  /* warships shell troops near the shore, and sink troops that cross the sea unescorted */
  function guns(a) { a.sh = 4; const n = a.units.reduce((s, u) => s + (UNIT[u[0]].c === 'ship' ? u[1] : UNIT[u[0]].naval === 'surface' ? u[1] * .3 : 0), 0); let e = null, d = 90; for (const b of W.armies) if (foe(b.side, a.side) && !naval(b) && !b.fight) { const q = hyp(a.x - b.x, a.y - b.y); if (q < d) { d = q; e = b; } } const m = n || (e && W.zone(e.x, e.y) < 0 ? W.size(a) : 0); if (e && m) { strikeArmy(e, m * (W.zone(e.x, e.y) < 0 ? 6 : 1.6)); W.on('shell', { a, e, n: m }); } }
  function shell(a, dt) { if (naval(a)) { if (enemies.get(a.side)?.size && !a.fight && !(a.rout > 0) && (a.sh -= dt) <= 0) guns(a); return; } if (!enemies.get(a.side)?.size || a.fight || a.rout > 0 || (a.sh -= dt) > 0) return; const n = a.units.filter(u => UNIT[u[0]].c === 'art').reduce((s, u) => s + u[1], 0); a.sh = 3.5; if (!n) return; let e = null, d = 112; for (const b of W.armies) if (foe(b.side, a.side) && !(b.rout > 0)) { const q = hyp(a.x - b.x, a.y - b.y); if (q < d) { d = q; e = b; } } if (e) { strikeArmy(e, n * 1.7); W.on('shell', { a, e, n }); } }

  /* ---------- hacks */
  W.hack = (s, k, to) => { const h = HACK[k], R = W.R[s]; if (k==='intel' && (!R.e.data || !foe(s,to) || s!==W.me)) return null; if (R.cool > 0 || !W.can(s, h.cost) || k === 'steal' && !R.work) return null; pay(s, h.cost); R.cool = 26; if (k === 'shield') { R.fx.shield = h.sec; return true; } const T = W.R[to], ok = rnd() < hackOdds(T, k); T.alert = Math.min(3, T.alert + 1); if (ok && k==='intel') W.armies.filter(a=>a.side===to).forEach(a=>a.seen=W.t); else if (ok) k === 'steal' ? R.wt += .2 : T.fx[k] = h.sec; else R.cool += 10; W.on('hack', { s, k, to, ok }); return ok; };

  /* ---------- computer players */
  function think(s) {
    const mine = W.armies.filter(a => a.side === s && !a.fight && !a.path && !(a.rout > 0)), busy = W.armies.filter(a => a.side === s && a.path && a.go).length; let room = Math.max(3, Math.ceil(mine.length / 3)) - busy; // marches last hours now, so a fixed cap of 3 left most armies idle for (const a of mine) a.go = false;
    for (const a of mine.sort(() => rnd() - .5)) { if (naval(a)) continue; const home = a.name === 'Capital Guard'; if (room <= 0) break; const near = W.armies.filter(e => foe(e.side, s) && !(e.rout > 0) && hyp(e.x - a.x, e.y - a.y) < (home ? 60 : 200) && (W.t > DAY / 2 || !foes(s).map(o => CAPITAL[o]).some(n => { const p = P[W.at(n)]; return hyp(p.x - e.x, p.y - e.y) < 90; }))).sort((x, y) => hyp(x.x - a.x, x.y - a.y) - hyp(y.x - a.x, y.y - a.y))[0]; if (near && Combat.odds(a.units, sum(W.enemies(near.x, near.y, s)), ground(near.x, near.y), 12).p > .7 && W.order(a, near.x, near.y, near)) { a.go = true; room--; continue; } if (home || size(a) < 5) continue;
      const T = P.map((p, i) => [hyp(p.x - a.x, p.y - a.y) - (p.t === 'city' ? 130 : 0), i]).filter(q => foe(P[q[1]].o, s) && q[0] < (W.t > DAY ? 950 : 600) && (W.t > DAY / 2 || !foes(s).some(o => CAPITAL[o] === P[q[1]].n))).sort((x, y) => x[0] - y[0]).slice(0, 4); let done = false; for (const [, i] of T) { if (done || W.armies.some(b => b.side === s && b.path && b.tp === i)) continue; const E = W.enemies(P[i].x, P[i].y, s, 60); if ((E.length ? Combat.odds(a.units, sum(E), ground(P[i].x, P[i].y), 12).p > .72 : rnd() < .5) && W.order(a, P[i].x, P[i].y)) { a.tp = i; a.go = done = true; room--; } }
      if (!done && !T.length) { const F = P.map((p, i) => i).filter(i => P[i].o === s && T.length === 0).map(i => [Math.min(...P.filter(p => foe(p.o, s)).map(p => hyp(p.x - P[i].x, p.y - P[i].y))) + hyp(P[i].x - a.x, P[i].y - a.y) * .3, i]).sort((x, y) => x[0] - y[0]).slice(0, 5); if (F.length) { const i = pick(F)[1]; if (hyp(P[i].x - a.x, P[i].y - a.y) > 60) { W.order(a, P[i].x, P[i].y); a.go = true; room--; } } } }
    if (rnd() < .6) fleets(s); if (W.t > 25 * AIK && rnd() < .45) raid(s); if (W.t > 35 * AIK && rnd() < .3) { const F = foes(s), e = W.R[s]; hackAI(s, F, e); }
  }
  /* computer navies: hunt what they can beat, otherwise sit off an enemy coast or guard their own */
  function fleets(s) {
    const L = W.armies.filter(a => a.side === s && naval(a) && !a.fight && !a.path && !(a.rout > 0)); if (!L.length) return; const a = pick(L);
    const E = W.armies.filter(e => foe(e.side, s) && naval(e) && !(e.rout > 0) && hyp(e.x - a.x, e.y - a.y) < 700 && (!sunk(e) || hyp(e.x - a.x, e.y - a.y) < 90)).sort((x, y) => hyp(x.x - a.x, x.y - a.y) - hyp(y.x - a.x, y.y - a.y))[0];
    if (E && Combat.odds(a.units, sum(W.enemies(E.x, E.y, s).filter(naval)), 'plains', 12).p > .6 && W.order(a, E.x, E.y, E)) return;
    // Gather in the nearest home port until there are three, then sail for an enemy coast.
    const away = i => hyp(W.port(i)[0] - a.x, W.port(i)[1] - a.y), big = size(a) > 2, T = P.map((p, i) => i).filter(i => (big ? foe(P[i].o, s) : P[i].o === s) && hyp(P[i].x - a.x, P[i].y - a.y) < 2200 && W.port(i)).sort((x, y) => away(x) - away(y));
    if (T.length) { const i = big ? pick(T.slice(0, 5)) : T[0]; if (away(i) > (big ? 60 : 24)) W.order(a, ...W.port(i)); }
  }
  const hackAI = (s, F) => { const k = pick(['grid', 'grid', 'bank', 'radar', 'shield']); W.hack(s, k, pick(F)); };
  function raid(s) { const st = W.R[s].stock, ids = Object.keys(st).filter(i => st[i] > 0); if (!ids.length) return; const T = []; P.forEach((p, i) => { if (foe(p.o, s)) p.b.forEach(b => { if (W.live(b)) T.push({ p: i, b, w: BUILD[b.k].power ? 3 : b.k === 'shield' ? .5 : 1 }); }); }); W.armies.forEach(a => { if (foe(a.side, s)) T.push({ a, w: .8 }); }); // Launch sites are unchanged while scoring targets. Avoid rebuilding and sorting them per target.
    const launch = ids.filter(id => st[id] > 1).map(id => ({ km: UNIT[id].s.km, pads: W.pads(s, id).filter(q => q.n) }));
    const L = T.filter(t => { const [x, y] = W.spot(t); return launch.some(({ km, pads }) => {
      let n = 0; for (const q of pads) if (W.km(q.x, q.y, x, y) <= km && (n += q.n) > 1) return true;
      return false;
    }); }); if (!L.length) return; let r = rnd() * L.reduce((a, t) => a + t.w, 0); const t = L.find(t => (r -= t.w) < 0) || L[0], mix = W.suggest(s, t); if (mix.length && mix.reduce((a, m) => a + m[1], 0) > 1) W.strike(s, t, mix); }
  /* a sensible mix: enough drones to empty the interceptors, then the best missiles in range */
  W.suggest = (s, T) => { const [x, y] = W.spot(T), g = W.cover(x, y, s).reduce((a, q) => a + Math.floor(q.n), 0), M = [], L = Object.keys(W.R[s].stock).map(id => [id, W.ready(s, id, T).n]).filter(q => q[1] > 0); for (const [id, n] of L.filter(q => UNIT[q[0]].s.kind === 'drone')) M.push([id, Math.min(n, Math.max(2, Math.ceil(g * 1.2)))]); let need = T.b ? 3 : 4; for (const [id, n] of L.filter(q => UNIT[q[0]].s.kind !== 'drone').sort((a, b) => STRIKE[UNIT[a[0]].s.kind].dmg - STRIKE[UNIT[b[0]].s.kind].dmg)) { const k = Math.min(n, need); if (k > 0) { M.push([id, k]); need -= k; } } return M; };
  function invest(s) {
    const R = W.R[s], e = R.e || W.eco(s), own = P.map((p, i) => i).filter(i => P[i].o === s), free = own.filter(i => P[i].b.length < W.slots(i)), wk = W.works(s); const due = own.reduce((n, i) => n + P[i].b.filter(b => b.made < 1).length, 0);
    if (!wk.length && free.length && !due) R.goal = ['arms', free.find(i => P[i].t === 'city') ?? free[0], 0];
    if (!R.goal && free.length && due < 2 && rnd() < .16) { const k = e.make < e.use + 3 ? (R.o > 40 && rnd() < .6 ? 'gas' : R.m > 320 && R.c > 25 ? 'nuclear' : 'solar') : e.o < 14 ? 'oil' : e.c < 18 ? 'fab' : pick(['steel','farm','armorworks', 'airworks', 'missileworks', 'hub', 'base', 'shield', 'data', 'fab', 'radar', W.fields(s).length < 3 ? 'air' : 'shield', 'space', 'dockyard']); const rich = free.filter(i => (k === 'oil' && RICH.o.includes(name(i))) || (k === 'fab' && RICH.c.includes(name(i))) || (k === 'dockyard' && W.port(i))); R.goal = [k, pick(rich.length ? rich : free), 0]; }
    if (R.goal) { const [k, i] = R.goal; if (!(k === 'dockyard' && !W.port(i)) && W.build(s, i, k) || P[i].o !== s || R.goal[2]++ > 9) R.goal = null; else if (rnd() < .7) return; }
    if (!R.work && rnd() < .35) { const L = roster(s).filter(id => W.canResearch(id, s)); if (L.length) W.research(pick(L), s); }
    if (!enemies.get(s).size && W.armies.some(a => a.side === s && size(a) >= 10)) return;
    for (let k = 0; k < 4 && wk.length; k++) { const c = pick(['inf', 'inf', 'tank', 'tank', 'at', 'art', 'aa', 'aa', 'ftr', 'bmb', 'drn', 'owa', 'owa', 'msl', 'msl', 'car', 'aew', ...(own.some(i => P[i].b.some(b => b.k === 'dockyard')) ? ['ship', 'ship', 'sub', 'usv'] : [])]), u = W.best(s, c), i = u && wk.filter(p => W.lines(p, u)).sort((a, b) => P[a].q.length / W.lines(a) - P[b].q.length / W.lines(b))[0]; if (u && i !== undefined && P[i].q.length < 5 && !(c === 'aew' && W.count(s, 'aew') > 0) && !(c === 'car' && (W.count(s, 'car') > 1 || rnd() < .6))) W.buy(s, i, u.id); } if (foes(s).length) W.plan(s);
  }
  W.best = (s, c) => Object.values(UNIT).filter(u => u.c === c && W.R[s].done.has(u.id)).sort((a, b) => u2(b) - u2(a))[0] || null; const u2 = u => u.s ? u.t + rnd() * 2 : u.q;

  /* ---------- one tick */
  let ct = 0, pt = 0, wt = 0; W.tick = dt => {
    W.t += dt; economy(dt); for (const a of [...W.armies]) { if (a.dead) continue; if (a.rout > 0) a.rout = a.path ? Math.max(.01, a.rout - dt) : 0; shell(a, dt); if (a.fight || !a.path) continue;
      if (a.hunt) { if (a.hunt.dead || a.hunt.rout > 0 || (a.side === W.me && !W.vis(a.hunt))) a.hunt = null; else if ((a.ht += dt) > 1.5) { a.ht = 0; const [x, y] = a.path.at(-1); if (hyp(x - a.hunt.x, y - a.hunt.y) > Qp) { const r = W.route(a.x, a.y, a.hunt.x, a.hunt.y, naval(a) && a.side); if (r) a.path = r.slice(1); } } }
      let go = pace(a) * dt; while (go > 0 && a.path.length) { const [x, y] = a.path[0], d = hyp(x - a.x, y - a.y); if (d <= go) { a.x = x; a.y = y; go -= d; a.path.shift(); } else { a.x += (x - a.x) / d * go; a.y += (y - a.y) / d * go; go = 0; } } if (!a.path.length) { a.path = null; a.deployAt = W.t + 25; a.rout = 0; a.go = false; a.hunt = null; }
      if (a.rout > 0) continue; const e = W.armies.find(e => foe(e.side, a.side) && naval(a) === naval(e) && (!sunk(e) || a.hunt === e || sunk(a) || e.fight || hyp(e.x - a.x, e.y - a.y) < 24) && !(e.rout > 0) && hyp(e.x - a.x, e.y - a.y) < TOUCH); if (e) { if (e.fight) { const i = e.fight.list[0].includes(e) ? 1 : 0; join(e.fight, i, a); } else begin(a, e); } }
    for (const f of [...W.fights]) battle(f, dt); flight(dt); W.sky2(dt);
    if ((ct -= dt) <= 0) { ct = .15; for (const a of W.armies) if (!a.fight && enemies.get(a.side)?.size) occupy(a); for (const a of [...W.armies]) { if (a.dead || a.path || a.fight || a.apart || a.rout > 0) continue; const m = W.armies.find(b => b !== a && b.side === a.side && same(a, b) && !b.path && !b.fight && !b.apart && !(b.rout > 0) && hyp(a.x - b.x, a.y - b.y) < 27); if (m) { const [g, k] = m.to === a ? [m, a] : [a, m], sa = size(g), sm = size(k); k.xp = ((k.xp || 0) * sm + (g.xp || 0) * sa) / (sa + sm || 1); k.units = sum([k, g]); g.into = k; k.to = null; kill(g); W.on('size', k); } } }
    if ((pt -= dt) <= 0) { pt = 1.5; W.armies.forEach(a => a.cut = false); supply(); for (const a of [...W.armies]) { a.fed = Math.max(0, (a.fed || 0) - 1.5); a.dry = a.cut && !a.fed ? a.dry + 1.5 : 0; if (a.dry > 18) { if (a.dry < 19.5) W.on('dry', a); if (!a.fight) strikeArmy(a, size(a) * .28); } } }
    for (const k in W.mk) W.mk[k] += (1 - W.mk[k]) * dt / 45; if (!W.won && !W.peace && (wt -= dt) <= 0) { wt = 1.5; for (const s of ALL) if (BLOC[s] && foes(s).length && W.will(s).v <= 0) { surrender(s); break; } }
    for (const s of ALL) if (s !== W.me && BLOC[s]) { const R = W.R[s]; if ((R.think -= dt) <= 0) { R.think = 10 + rnd() * 4; if (foes(s).length) think(s); } if ((R.eco -= dt) <= 0) { R.eco = 3.5 + rnd() * 2; invest(s); } }
  };
  W.sum = sum; W.size = size; Object.assign(W, { pay, strikeArmy, pick, kill });
  W.save = () => ({ v: 10, wars: [...wars], bl: { ...BLOC }, mk: W.mk, won: W.won, t: W.t, me: W.me, z: Z.map(z => z.o), p: P.map((p, i) => [p.o, W.park(p, i), p.q, p.qt, p.nt, (p.metal || 0) + W.cars.filter(c => !c.gone && c.k === "metal" && c.from === i && c.s === p.o).reduce((n,c) => n + c.amount,0)]), r: ALL.map(s => ({ ...W.R[s], done: [...W.R[s].done] })), a: W.armies.map(a => [a.name, a.side, a.x, a.y, a.units, a.path, a.scout, a.rout, a.deployAt, a.tube, a.apart, a.xp || 0]).concat(W.cars.filter(c => !c.gone && c.k === 'ship' && P[c.to].o === c.s).map(c => [UNIT[c.u].name, c.s, ...W.port(c.to), [[c.u, 1]], null, true, 0, 0, 0, false, 0])) }); // hulls on the road count as delivered
  W.reset = () => { [...W.armies].forEach(kill); W.fights = []; W.sky = []; W.clear(); W.t = 0; W.won = W.peace = null; W.cut.clear(); };
  W.restore = d => { d.wars.forEach(k => wars.add(k)); Object.assign(BLOC, d.bl); relations(); W.mk = d.mk; W.won = d.won; W.t = d.t; W.me = d.me; [...d.z].forEach((o, i) => Z[i].o = o); d.p.forEach(([o, b, q, t, nt, metal = 0], i) => Object.assign(P[i], { o, b, q, qt: t, nt, metal })); for (let i=d.p.length;i<P.length;i++) P[i].o = Z[P[i].core].o; d.r.forEach((r, i) => W.R[ALL[i]] = { ...r, done: new Set(r.done) }); d.a.forEach(([n,s,x,y,u,path,scout,rout,deployAt,tube=0,apart=false,xp=0]) => Object.assign(W.spawn(n,s,x,y,u), { x,y,path,scout,rout,deployAt,tube,apart,xp })); };
  return W;
})();
