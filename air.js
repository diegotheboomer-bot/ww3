/* What moves above and behind the front: airports, sorties, dogfights, radar and air defence, truck convoys, FPV drones, nets, satellites.
   Adds to World. No drawing here. Lengths are map units, times are seconds, all odds are game values. */
(() => {
  const W = World, hyp = Math.hypot, rnd = Math.random, ROOM = 12, near2 = (a, b) => hyp(a.x - b.x, a.y - b.y); let nid = 1;
  const clear = W.clear = () => { W.air = []; W.cars = []; W.sams = []; W.fpv = []; W.eyes = []; }; clear();
  const P = () => W.P, fast = u => (u.c === 'ftr' ? 1.25 : u.c === 'drn' ? .4 : u.c === 'car' || u.c === 'aew' ? .8 : HEAVY[u.id] ? .95 : 1.1); // km per second at 1x: jets about 4x a tank column, on the long-war clock
  /* how hard one aircraft hits the ground */
  const bomb = u => (HEAVY[u.id] ? 46 : u.c === 'bmb' ? 25 : u.c === 'drn' ? 15 : 12) * u.q;

  /* ---------- airports. b.w holds aircraft that are ready, b.r those being rearmed */
  const tidy = b => { b.w ||= {}; b.r ||= []; return b; }, ready = b => Object.values(b.w).reduce((a, n) => a + n, 0), held = b => ready(tidy(b)) + b.r.reduce((a, r) => a + r.n, 0) + W.air.reduce((a, f) => a + (f.home === b ? f.n : 0), 0) + W.cars.reduce((a, c) => a + (c.b === b ? 1 : 0), 0);
  W.held = held; W.ROOM = ROOM;
  W.fields = (s, any) => { const O = []; P().forEach((p, i) => { if (p.o === s) p.b.forEach((b, j) => { if (b.k === 'air' && b.made >= 1 && (any || W.live(b))) { const [x, y] = W.bpos(i, j); O.push({ p: i, b: tidy(b), x, y }); } }); }); return O; };
  const closest = (L, x, y) => L.sort((a, b) => hyp(a.x - x, a.y - y) - hyp(b.x - x, b.y - y))[0] || null;
  const land = (b, id, n, rest) => { tidy(b); rest ? b.r.push({ id, n, t: rest, T: rest }) : b.w[id] = (b.w[id] || 0) + n; };
  W.base = (s, id, n, x, y) => { while (n > 0) { const f = closest(W.fields(s, 1).filter(f => held(f.b) < ROOM), x, y); if (!f) return n; const k = Math.min(n, ROOM - held(f.b)); land(f.b, id, k); n -= k; } return 0; };
  /* an airport is lost: whatever can fly leaves for the nearest free one */
  W.evac = (b, s) => { tidy(b); const all = { ...b.w }; b.r.forEach(r => all[r.id] = (all[r.id] || 0) + r.n); b.w = {}; b.r = []; const [x, y] = place(b); let lost = 0; for (const id in all) { let n = all[id]; while (n > 0) { const f = closest(W.fields(s, 1).filter(f => f.b !== b && W.inRange({ x, y }, id, f.x, f.y) && held(f.b) < ROOM), x, y); if (!f) { lost += n; break; } const k = Math.min(n, ROOM - held(f.b)); W.air.push(make(s, id, k, 'ferry', x, y, f.b, { x: f.x, y: f.y })); n -= k; } } if (lost) { W.R[s].loss += lost; W.on('grounded', { s, n: lost }); } };
  const spots = new WeakMap(), place = b => { P().forEach((p, i) => { const j = p.b.indexOf(b); if (j >= 0) spots.set(b, W.bpos(i, j)); }); return spots.get(b) || [0, 0]; };
  /* bombs on an airport also hit what is parked there */
  W.scorch = (b, s, d) => { if (b.k !== 'air') return; tidy(b); for (let k = Math.floor(d / 24 + rnd()); k > 0; k--) { const id = W.pick([...Object.keys(b.w), ...b.r.map(r => r.id)]); if (!id) return; if (b.w[id]) { if (!--b.w[id]) delete b.w[id]; } else { const r = b.r.find(r => r.id === id); if (!--r.n) b.r.splice(b.r.indexOf(r), 1); } W.R[s].loss++; W.on('burnt', { s, id }); } };
  W.count = (s, c) => W.fields(s, 1).reduce((a, f) => a + [...Object.entries(f.b.w), ...f.b.r.map(r => [r.id, r.n])].reduce((t, [id, n]) => t + (UNIT[id].c === c ? n : 0), 0), 0) + W.air.filter(f => f.s === s && f.u.c === c).reduce((a, f) => a + f.n, 0) + P().reduce((a, p) => a + (p.o === s ? p.q.filter(id => UNIT[id].c === c).length : 0), 0);

  /* ---------- sorties */
  const make = (s, id, n, k, x, y, home, T) => ({ id: nid++, s, u: UNIT[id], n, k, x, y, x0: x, y0: y, home, T, st: k === 'ferry' ? 'back' : 'go', t: 0, up: 0, h: Math.atan2(T.y - y, T.x - x), gun: 1 + rnd() });
  W.inRange = (f, id, x, y) => W.km(f.x, f.y, x, y) <= reachKm(UNIT[id]);
  const aimOf = T => {
    if (T.convoy) return T.convoy;
    if (T.a) return T.a;
    if (T.p !== undefined) {
      const [x,y] = W.spot(T);
      return {x,y};
    }
    return T;
  };
  W.reroute = (side, flight, job, target) => {
    if (!W.air.includes(flight) || flight.s !== side || flight.gone || flight.n < 1 || flight.k === 'ferry') return false;
    if (job === 'return') { flight.st = 'back'; return true; }
    if ((flight.age || 0) >= 300) return false;
    if (job === 'cap' && !(flight.u.c === 'ftr' || flight.u.radar)) return false;
    if (job === 'strike' && (!['ftr','bmb','drn'].includes(flight.u.c) || !foe(target.a?.side || target.convoy?.s || P()[target.p]?.o,side))) return false;
    if (job !== 'cap' && job !== 'strike') return false;
    const {x,y} = aimOf(target);
    if (!Number.isFinite(x) || !Number.isFinite(y) || !W.inRange({x:flight.x0,y:flight.y0},flight.u.id,x,y)) return false;
    Object.assign(flight,{T:{...target,x,y}, k:job, st:'go', t:0, down:1, foe:null});
    return true;
  };
  /* T: an army {a}, a building {p, b}, an airport {f} or a spot {x, y}. One group per aircraft type */
  W.sortie = (s, f, mix, k, T) => { const q = aimOf(T); if (!W.live(f.b) || !P().some(p=>p.o===s && p.b.includes(f.b))) return 0; let N = 0; for (const [id, want] of mix) { const n = Math.min(want, f.b.w[id] || 0, Math.floor(W.R[s].o)); if (n < 1 || !W.inRange(f, id, q.x, q.y)) continue; if (!(f.b.w[id] -= n)) delete f.b.w[id]; W.R[s].o -= n; const g = make(s, id, n, k, f.x, f.y, f.b, { ...T, x: q.x, y: q.y }); g.up = -N * .35; W.air.push(g); N += n; } if (N) W.on('takeoff', { s, k, n: N, f, T }); return N; };
  /* the airport that can help most at a spot: its ready strike aircraft */
  W.near = (s, x, y) => { let best = null; for (const f of W.fields(s)) { const mix = Object.entries(f.b.w).filter(([id]) => /bmb|drn|ftr/.test(UNIT[id].c) && W.inRange(f, id, x, y)).sort((a, b) => bomb(UNIT[b[0]]) - bomb(UNIT[a[0]])); let room = 4; const M = []; for (const [id, n] of mix) { const k = Math.min(room, UNIT[id].c === 'ftr' ? n - 1 : n); if (k > 0) { M.push([id, k]); room -= k; } } const n = M.reduce((a, q) => a + q[1], 0), d = hyp(f.x - x, f.y - y); if (n && (!best || n * 200 - d > best.v)) best = { f, mix: M, n, v: n * 200 - d }; } return best; };
  function hitGround(f) {
    const d = bomb(f.u) * f.n * (W.eye(f.s, f.x, f.y) ? 1.2 : 1); let T = f.T, lost = 0, broke = false; if (T.a && T.a.dead) T = { a: W.armies.find(a => foe(a.side, f.s) && near2(a, f) < 70) };
    if (T.convoy) { if (!T.convoy.gone && foe(T.convoy.s,f.s)) wreck(T.convoy,f.s,'air'); return; }
    if (!T.a && T.p !== undefined) {
      const result = W.damageProvince(T.p,f.s,d * .75,T.b);
      broke = result.broke;
      W.on('impact', {m:{},dead:false,x:f.T.x,y:f.T.y,r:d});
      W.on('bombed',{s:f.s,f,T,lost,broke,...result});
      return;
    }
    else if (T.a) { const w = T.a.fight, a = T.a; lost = W.strikeArmy(a, d); W.on('impact', { m: {}, dead: false, x: a.x, y: a.y, r: 26 }); if (w) { const i = w.list[0].includes(a) ? 0 : 1; W.on('call', { f: w, k: 'jets', i, n: lost }); } }
    if (T.a) W.on('bombed', { s: f.s, f, T, lost, broke });
  }
  const steer = (f, x, y, dt, v) => { const w = Math.atan2(y - f.y, x - f.x), d = Math.atan2(Math.sin(w - f.h), Math.cos(w - f.h)), r = 2.4 * dt * (hyp(x - f.x, y - f.y) < 60 ? 1.7 : 1); f.bank = Math.max(-1, Math.min(1, d * 2)); f.h += Math.max(-r, Math.min(r, d)); f.x += Math.cos(f.h) * v * dt; f.y += Math.sin(f.h) * v * dt; };
  function fly(f, dt) {
    if (f.gone) return; f.up += dt; if (f.up < 0) return; f.t += dt; f.age = (f.age || 0) + dt; const v = fast(f.u) / W.kmPerUnit(f.y) * Math.min(1, .25 + f.up * .5), T = f.T; if (T.convoy && !T.convoy.gone) { T.x = T.convoy.x; T.y = T.convoy.y; } if (T.a && !T.a.dead) { T.x = T.a.x; T.y = T.a.y; }
    if (f.st === 'go' && (f.age > 3e4 || ((T.a || T.convoy) && !W.inRange({ x: f.x0, y: f.y0 }, f.u.id, T.x, T.y)))) f.st = 'back';
    if (f.st === 'go') { steer(f, T.x, T.y, dt, v); if (hyp(T.x - f.x, T.y - f.y) < (f.k === 'cap' ? 20 : 5)) { if (f.k === 'strike') { hitGround(f); f.st = 'back'; } else if (f.k === 'drop') { if (!T.a.dead) { T.a.fed = 30; T.a.dry = 0; W.on('fed', { s: f.s, a: T.a }); } f.st = 'back'; } else if (f.k === 'haul') { if (P().some(p => p.o === f.s && p.b.includes(T.b2))) { T.b2.sup = 60; W.on('supplied', { s: f.s, b: T.b2 }); } f.st = 'back'; } else { f.st = 'on'; f.t = 0; } } return; }
    if (f.st === 'on') { const e = f.foe; if (e && e.n > 0 && hyp(e.x - T.x, e.y - T.y) < 210) steer(f, e.x, e.y, dt, v); else { const a = Math.atan2(f.y - T.y, f.x - T.x) + .7; steer(f, T.x + Math.cos(a) * 58, T.y + Math.sin(a) * 58, dt, v * .75); } if (f.age >= 3e4 || f.t > (f.u.radar ? 14400 : 3600)) f.st = 'back'; return; }
    /* home, or the nearest airport still ours */
    let own = P().some(p => p.o === f.s && p.b.includes(f.home)); if (!own) { const q = closest(W.fields(f.s, 1).filter(q => held(q.b) < ROOM), f.x, f.y); if (!q) { f.gone = 1; W.R[f.s].loss += f.n; return W.on('grounded', { s: f.s, n: f.n }); } f.home = q.b; }
    const [x, y] = place(f.home), d = hyp(x - f.x, y - f.y); f.down = d < 60 ? d / 60 : 1; steer(f, x, y, dt, v * (d < 60 ? .45 + .55 * d / 60 : 1)); if (d < 5) { f.gone = 1; land(f.home, f.u.id, f.n, f.k === 'ferry' ? 4 : 22 / (kind(f.s).air || 1)); }
  }

  /* ---------- radar: who sees what. A hacked country sees half as far; stealth aircraft are found late */
  let eyes = []; function scan() { eyes = []; const dim = s => (W.R[s].fx.radar > 0 ? .5 : 1) * (kind(s).eye || 1); P().forEach((p, i) => { if (BLOC[p.o]) p.b.forEach((b, j) => { const r = { radar: 270, air: 130, shield: 125 }[b.k]; if (r && W.live(b)) { const [x, y] = W.bpos(i, j); eyes.push({ s: p.o, x, y, r: r * dim(p.o), k: b.k }); } }); }); for (const a of W.armies) if (a.units.some(u => shoots(UNIT[u[0]]))) eyes.push({ s: a.side, x: a.x, y: a.y, r: (naval(a) ? 90 + 15 * Math.max(...a.units.map(u => UNIT[u[0]].sam)) : 110) * dim(a.side), k: 'aa' }); for (const f of W.air) if (f.up > 0 && (f.u.c === 'ftr' || f.u.radar)) eyes.push({ s: f.s, x: f.x, y: f.y, r: (f.u.eye || 120) * dim(f.s), k: f.u.radar ? 'aew' : 'ftr', deep: f.u.deep, flight:f }); W.eyes = eyes; for (const f of W.air) f.vis = pal(f.s, W.me) || !!BLOC[W.me] && W.spotted(f.x, f.y, W.me, STEALTH.has(f.u.id) ? .5 : 1); }
  W.spotted = (x, y, s, hide = 1) => eyes.some(e => pal(e.s, s) && hyp(e.x - x, e.y - y) < e.r * (hide < 1 && e.deep ? .75 : hide));
  /* a friendly radar plane overhead passes targets to everyone below: they hit a fifth more often */
  const linked = (s, f) => eyes.some(e => e.k === 'aew' && pal(e.s, s) && near2(e, f) < e.r) ? 1.2 : 1;
  W.watched = (x, y, s) => eyes.some(e => (e.k === 'radar' || e.k === 'aew') && pal(e.s, s) && hyp(e.x - x, e.y - y) < e.r); const hide = f => STEALTH.has(f.u.id) ? .5 : 1;
  const shoot = (s, x, y, f, odds, kind_) => { W.sams.push({ s, x, y, f, t: 0, d: Math.max(.5, Math.min(1.3, hyp(f.x - x, f.y - y) / 130)), hit: rnd() < odds * linked(s, f) * (STEALTH.has(f.u.id) ? .6 : 1), k: kind_ }); };
  /* everything with a missile fires by itself once a radar holds the target */
  function defend() {
    const T = W.air.filter(f => f.up > .8 && f.n > 0 && !f.gone); if (!T.length) return; const pickT = (s, x, y, r) => { let b = null, d = r; for (const f of T) if (foe(f.s, s)) { const q = hyp(f.x - x, f.y - y); if (q < d && W.spotted(f.x, f.y, s, hide(f))) { d = q; b = f; } } return b; };
    P().forEach((p, i) => { if (BLOC[p.o]) p.b.forEach((b, j) => { if (b.k === 'shield' && b.n >= 1 && W.live(b) && !(b.wait > W.t)) { const [x, y] = W.bpos(i, j), f = pickT(p.o, x, y, 135); if (f) { b.n--; b.wait = W.t + 1.5; shoot(p.o, x, y, f, .42 * (W.R[p.o].fx.radar > 0 ? .5 : 1)); } } }); });
    for (const a of W.armies) { if (a.rout > 0 || a.wait > W.t) continue; const L = a.units.filter(u => shoots(UNIT[u[0]])); if (!L.length) continue; const m = a.mag ||= {}, u = L.find(u => (m[u[0]] ??= u[1] * shoots(UNIT[u[0]])) >= 1); if (!u) continue; const f = pickT(a.side, a.x, a.y, UNIT[u[0]].abm ? 135 : 85); if (f) { m[u[0]]--; a.wait = W.t + 1.5; shoot(a.side, a.x, a.y, f, .36 * UNIT[u[0]].q * (W.R[a.side].fx.radar > 0 ? .5 : 1)); } }
    for (const f of W.air) { if (f.u.c !== 'ftr' || f.up < 1 || f.gone) continue; const e = pickT(f.s, f.x, f.y, f.k === 'cap' ? 200 : 95); f.foe = e; if (e && f.gun < W.t && near2(f, e) < 95) { f.gun = W.t + 2.2; for (let k = 0; k < Math.min(f.n, e.n + 1, 3); k++) shoot(f.s, f.x, f.y, e, .34 * f.u.q / (e.u.c === 'ftr' ? e.u.q : .85)); } }
  }
  /* fighters on alert take off alone when radar finds an intruder */
  /* an intruder is over friendly land, or on its way to bomb it */
  const over = (f, s) => { const T = f.T, o = f.k === 'strike' ? T.a ? T.a.side : T.p !== undefined ? P()[T.p].o : 'N' : 'N'; if (o !== 'N' && pal(o, s)) return true; const z = W.zone(f.x, f.y); return z >= 0 && pal(W.Z[z].o, s); };
  function scramble() { for (const f of W.air) { if (f.k === 'ferry' || f.st === 'back' || f.up < 1) continue; for (const s of ALL) { if (!foe(s, f.s) || !BLOC[s] || !over(f, s) || !W.spotted(f.x, f.y, s, hide(f))) continue; if (W.air.some(g => pal(g.s, s) && g.k === 'cap' && g.st !== 'back' && hyp(g.T.x - f.x, g.T.y - f.y) < 190)) continue; const q = closest(W.fields(s).filter(q => !(q.b.alert > W.t) && hyp(q.x - f.x, q.y - f.y) < 330 && Object.entries(q.b.w).some(([id]) => UNIT[id].c === 'ftr')), f.x, f.y); if (!q) continue; q.b.alert = W.t + 9; let n = Math.min(4, f.n + 1); const M = []; for (const [id, k] of Object.entries(q.b.w).filter(([id]) => UNIT[id].c === 'ftr').sort((a, b) => UNIT[b[0]].q - UNIT[a[0]].q)) { const c = Math.min(n, k); if (c) { M.push([id, c]); n -= c; } } W.sortie(s, q, M, 'cap', { x: f.x, y: f.y }); } } }
  function missiles(dt) { for (let i = W.sams.length; i--;) { const m = W.sams[i]; m.t += dt; if (m.t < m.d) continue; W.sams.splice(i, 1); const f = m.f; if (!f || !m.hit || f.n < 1 || f.gone) continue; f.n--; W.R[f.s].loss++; W.on('down', { by: m.s, s: f.s, u: f.u, x: f.x, y: f.y }); if (!f.n) { f.gone = 1; } } }

  /* ---------- roads: new aircraft go to an airport by truck, oil and chips to the next city */
  const roads = new Map(); const road = (x0, y0, x1, y1) => { const k = [x0, y0, x1, y1].map(Math.round).join(); if (!roads.has(k)) { if (roads.size > 400) roads.clear(); roads.set(k, W.route(x0, y0, x1, y1)); } return roads.get(k); };
  function send(s, k, i, x1, y1, more) { const p = P()[i], r = road(p.x, p.y, x1, y1); if (!r) return false; W.cars.push({ id: nid++, s, k, x: p.x, y: p.y, path: r.slice(1).map(q => [...q]), h: 0, ...more }); return true; }
  W.localAirfield = (i, room = false) => P()[i]?.b.find(b => b.k === 'air' && W.live(b) && (!room || held(b) < ROOM));
  W.parkNew = (b, id) => land(b,id,1);
  function goods(p, i, dt) { if (!BLOC[p.o] || (p.ct -= dt) > 0) return; p.ct = 16 + rnd() * 5; const g = p.cg; if (g.o + g.c < 1) return; const t = P().map((q, j) => j).filter(j => j !== i && P()[j].o === p.o && P()[j].t === 'city' && hyp(P()[j].x - p.x, P()[j].y - p.y) < 420).sort((a, b) => hyp(P()[a].x - p.x, P()[a].y - p.y) - hyp(P()[b].x - p.x, P()[b].y - p.y))[0]; const pay = { ...g }; if (t !== undefined && send(p.o, g.o >= g.c ? 'oil' : 'chips', i, P()[t].x, P()[t].y, { g: pay, to: t })) { } else { W.R[p.o].o += g.o; W.R[p.o].c += g.c; } p.cg = { o: 0, c: 0 }; }
  /* a hull from an inland yard: slow, wide and worth shooting at */
  W.haul = (s, id, i) => { const to = W.harbour(s, i); return to >= 0 && send(s, 'ship', i, P()[to].x, P()[to].y, { u: id, to, from: i }); };
  function metalFreight(s) {
    const sites = P().map((p,i) => ({p,i})).filter(({p}) => p.o === s);
    for (const {p,i} of sites) {
      if (p.metal < 12 || !p.b.some(b => b.k === 'steel' && W.live(b))) continue;
      const to = sites.filter(q => q.i !== i && q.p.metal < 36 && q.p.b.some(b => ['airworks','armorworks','missileworks','dockyard'].includes(b.k) && W.live(b)) &&
        !W.cars.some(c => !c.gone && c.k === 'metal' && c.to === q.i))
        .sort((a,b) => near2(p,a.p) - near2(p,b.p))[0];
      if (to && send(s,'metal',i,to.p.x,to.p.y,{from:i,to:to.i,amount:12})) p.metal -= 12;
    }
  }
  function wreck(c, by, how) { c.gone = 1; W.on('wreck', { c, by, how }); }
  function drive(c, dt) {
    let go = (c.k === 'ship' ? 6 : 16) * dt; while (go > 0 && c.path.length) { const [x, y] = c.path[0], d = hyp(x - c.x, y - c.y); if (d > .01) c.h = Math.atan2(y - c.y, x - c.x); if (d <= go) { c.x = x; c.y = y; go -= d; c.path.shift(); } else { c.x += (x - c.x) / d * go; c.y += (y - c.y) / d * go; go = 0; } } if (c.path.length) return;
    c.gone = 1; if (c.k === 'ship') { if (P()[c.to].o === c.s) { W.launch(c.s, c.u, c.to); W.on('afloat', { s: c.s, p: c.to, id: c.u }); } else if (!W.haul(c.s, c.u, c.to)) W.on('wreck', { c, by: P()[c.to].o, how: 'lost' }); } else if (c.k === 'metal') {
      if (P()[c.to].o === c.s) P()[c.to].metal += c.amount;
      else W.on('wreck',{c,by:P()[c.to].o,how:'lost'});
    } else if (c.k === 'plane') { if (P().some(p => p.o === c.s && p.b.includes(c.b))) { land(c.b, c.u, 1); W.on('based', { s: c.s, id: c.u }); } else W.base(c.s, c.u, 1, c.x, c.y); } else if (P()[c.to].o === c.s) { W.R[c.s].o += c.g.o; W.R[c.s].c += c.g.c; } else W.on('wreck', { c, by: P()[c.to].o, how: 'lost' });
  }
  /* FPV teams hunt trucks first, then the nearest army. Nets over a province stop most of them */
  function hunt(a) {
    if (a.fight || a.rout > 0 || a.fp > W.t) return; let n = 0, r = 0; for (const [id, k] of a.units) { if (FPV.has(id)) { n += k; r = Math.max(r, 165); } else if (HUNT.has(id)) { n += k * .5; r = 210; } } if (n < 1) return; a.fp = W.t + 6 + rnd() * 2; let c = null, d = r; for (const q of W.cars) if (foe(q.s, a.side) && !q.gone && !q.hit) { const e = near2(q, a); if (e < d) { d = e; c = q; } }
    if (c) { const z = W.zone(c.x, c.y), net = z >= 0 && P()[W.Z[z].p].nt >= 1, ok = rnd() < (net ? .1 : .6); if (ok) c.hit = 1; return W.fpv.push({ s: a.side, x: a.x, y: a.y, c, t: 0, d: Math.max(.9, d / 85), ok, net }); }
    let e = null; d = Math.min(r, 130); for (const b of W.armies) if (foe(b.side, a.side) && !(b.rout > 0)) { const q = near2(b, a); if (q < d) { d = q; e = b; } } if (e) W.fpv.push({ s: a.side, x: a.x, y: a.y, a: e, t: 0, d: Math.max(.9, d / 85), ok: true, pow: Math.min(5, n) * 5 });
  }
  function drones(dt) { for (let i = W.fpv.length; i--;) { const f = W.fpv[i]; f.t += dt; const T = f.c || f.a; f.x1 = T.x; f.y1 = T.y; if (f.t < f.d) continue; W.fpv.splice(i, 1); if (f.c) { if (f.ok && !f.c.gone) wreck(f.c, f.s, 'fpv'); else W.on('netted', { s: f.c.s, x: T.x, y: T.y }); } else if (!T.dead) { W.strikeArmy(T, f.pow); W.on('impact', { m: {}, dead: false, x: T.x, y: T.y, r: 6 }); } } }
  W.netCost = { m: 45 }; W.net = (s, i) => { const p = P()[i]; if (p.o !== s || p.nt > 0 || !W.can(s, W.netCost)) return false; W.pay(s, W.netCost); p.nt = .01; return true; };

  /* ---------- satellites: each one circles the map in 40 s and shows what is below it. They last 8 days */
  const LIFE = 320, SWATH = 300; W.satCost = { m: 130, c: 20 }; W.SWATH = SWATH; W.satAt = q => { const a = W.t / 40 + q.ph; return [((a % 1) + 1) % 1 * W.w, W.h * (.44 + .34 * Math.sin(a * 6.283 * 1.13 + q.ph * 9))]; };
  W.satLeft = q => Math.max(0, LIFE - (W.t - q.t)); W.orbit = s => { const R = W.R[s]; if (R.sats.length >= 3 || !P().some(p => p.o === s && p.b.some(b => b.k === 'space' && W.live(b))) || !W.can(s, W.satCost)) return false; W.pay(s, W.satCost); R.sats.push({ t: W.t, ph: rnd() }); W.on('orbit', { s }); return true; };
  W.eye = (s, x, y) => ALL.some(o => pal(o, s) && W.R[o].sats.some(q => { const [a, b] = W.satAt(q); return hyp(a - x, b - y) < SWATH; }));
  /* enemy armies show up when something of ours is close, or a satellite passes */
  function look() {
    const me = W.me, scouts = W.armies.filter(a => a.side === me);
    const detected = a => {
      /* submarines: heard by ships close by, further by sub hunters. Quiet boats halve that */
      if (a.units && sunk(a)) { const q = Math.min(...a.units.map(u => UNIT[u[0]].hide)); return scouts.some(b => naval(b) && near2(a, b) < 62 * q * Math.max(...b.units.map(u => UNIT[u[0]].asw))); }
      return scouts.some(b => (b.scout || foe(a.side || a.s,me)) && near2(a,b) < (naval(b) ? 160 : 120)) ||
        W.air.some(f => f.s === me && f.up > 0 && near2(a,f) < (f.u.eye || 140) * (a.units && naval(a) ? Math.max(...a.units.map(u => UNIT[u[0]].hide)) : 1)) || W.eye(me,a.x,a.y);
    };
    for (const a of W.armies) if (a.side !== me && (a.fight?.side.includes(me) || detected(a))) a.seen = W.t;
    for (const c of W.cars) c.vis = c.s === me || detected(c);
  }
  W.vis = a => a.side === W.me || W.t - (a.seen ?? -99) < 12; W.lookNow = () => { scan(); look(); };

  /* ---------- computer air staff. Cargo planes work alone for everybody */
  function cargo(s) {
    const F = W.fields(s).filter(f => Object.keys(f.b.w).some(id => UNIT[id].c === 'car' && !UNIT[id].radar)); if (!F.length) return; const one = f => [[Object.keys(f.b.w).find(id => UNIT[id].c === 'car' && !UNIT[id].radar), 1]];
    for (const a of W.armies) if (a.side === s && a.dry > 2 && !W.air.some(f => f.k === 'drop' && f.T.a === a)) { const f = closest(F, a.x, a.y); if (f && W.sortie(s, f, one(f), 'drop', { a })) return; }
    const E = W.armies.filter(a => foe(a.side, s)), T = W.fields(s).filter(f => !(f.b.sup > 8) && !W.air.some(g => g.T.b2 === f.b)).map(f => [Math.min(...E.map(e => hyp(e.x - f.x, e.y - f.y)), 9e9), f]).sort((a, b) => a[0] - b[0])[0]; if (!T) return; const f = F.find(f => f.b !== T[1].b && hyp(f.x - T[1].x, f.y - T[1].y) > 60); if (f) W.sortie(s, f, one(f), 'haul', { b2: T[1].b, x: T[1].x, y: T[1].y });
  }
  /* keep one radar plane up, between its base and the nearest enemy, well short of them */
  function lookout(s) { for (const q of W.fields(s)) { const e = Object.keys(q.b.w).find(id => UNIT[id].radar), t = e && W.R[s].o > 6 && closest(P().filter(p => foe(p.o, s)), q.x, q.y); if (!t) continue; const k = Math.min(.45, 320 / (hyp(t.x - q.x, t.y - q.y) || 1)); if (W.sortie(s, q, [[e, 1]], 'cap', { x: q.x + (t.x - q.x) * k, y: q.y + (t.y - q.y) * k })) return; } }
  W.plan = s => {
    const R = W.R[s]; if (W.t > 60 * AIK && R.sats.length < 2 && rnd() < .08) W.orbit(s); if (rnd() < .1 && R.m > 160) { const L = P().map((p, i) => i).filter(i => P()[i].o === s && !P()[i].nt && P()[i].b.length && W.Z.some(z => z.p === i && z.nb.some(n => foe(W.Z[n].o, s)))); if (L.length) W.net(s, W.pick(L)); }
    if (W.t > 20 * AIK && !W.air.some(g => g.s === s && g.u.radar)) lookout(s);
    if (W.t < 20 * AIK || rnd() < .45) return; const F = W.fields(s); if (!F.length) return; const f = W.pick(F), str = Object.entries(f.b.w).filter(([id]) => /bmb|drn/.test(UNIT[id].c)); if (!str.length || R.o < 8) return; const guard = (x, y) => W.cover(x, y, s).reduce((a, q) => a + Math.floor(q.n), 0), T = [], ok = (x, y) => str.some(([id]) => W.inRange(f, id, x, y));
    for (const a of W.armies) if (foe(a.side, s) && ok(a.x, a.y) && hyp(a.x - f.x, a.y - f.y) < 900) T.push([(a.fight && a.fight.list.flat().some(b => pal(b.side, s)) ? 9 : 4) - guard(a.x, a.y) * .8 - hyp(a.x - f.x, a.y - f.y) / 300 + rnd() * 2, { a }]);
    P().forEach((p, i) => { if (foe(p.o, s) && hyp(p.x - f.x, p.y - f.y) < 900 && ok(p.x, p.y)) p.b.forEach(b => { if (W.live(b)) T.push([({ air: 6, radar: 5, shield: 3, base: 4 }[b.k] || 3) - guard(p.x, p.y) * .8 - hyp(p.x - f.x, p.y - f.y) / 300 + rnd() * 2, { p: i, b }]); }); }); T.sort((a, b) => b[0] - a[0]); if (!T.length || T[0][0] < 0) return;
    let room = 4; const M = []; for (const [id, n] of str) { const k = Math.min(n, room); if (k) { M.push([id, k]); room -= k; } } if (W.sortie(s, f, M, 'strike', T[0][1])) { const q = aimOf(T[0][1]), e = Object.entries(f.b.w).find(([id]) => UNIT[id].c === 'ftr'); if (e) W.sortie(s, f, [[e[0], Math.min(2, e[1])]], 'cap', { x: q.x, y: q.y }); }
  };

  /* a country leaves the war */
  W.leave = (s, how) => { if (how === 'annex') { W.air = W.air.filter(f => f.s !== s); W.cars = W.cars.filter(c => c.s !== s); W.R[s].sats = []; P().forEach(p => { if (p.o === s) { p.nt = 0; p.b.forEach(b => { if (b.k === 'air') { b.w = {}; b.r = []; } }); } }); } W.sams = []; W.fpv = []; W.air.forEach(f => { if (f.st === 'go') f.st = 'back'; }); };
  /* for saving: everything in the air counts as parked at home */
  W.park = (p, i) => p.b.map(b => { if (b.k !== 'air') return b; const w = { ...b.w }; (b.r || []).forEach(r => w[r.id] = (w[r.id] || 0) + r.n); W.air.forEach(f => { if (f.home === b) w[f.u.id] = (w[f.u.id] || 0) + f.n; }); W.cars.forEach(c => { if (c.b === b) w[c.u] = (w[c.u] || 0) + 1; }); return { ...b, w, r: [], sup: 0, wait: 0, alert: 0 }; });

  /* ---------- one tick */
  let slow = 0, mid = 0, cg = 3; W.sky2 = dt => {
    for (const f of W.air) fly(f, dt); W.air = W.air.filter(f => !f.gone); for (const c of W.cars) drive(c, dt); for (const c of W.cars) if (!c.gone && W.armies.some(a => foe(a.side, c.s) && near2(a, c) < 24)) wreck(c, W.armies.find(a => foe(a.side, c.s) && near2(a, c) < 24).side, 'army'); W.cars = W.cars.filter(c => !c.gone); missiles(dt); drones(dt);
    P().forEach((p, i) => { if (!BLOC[p.o]) return; goods(p, i, dt); if (p.nt > 0 && p.nt < 1) p.nt = Math.min(1, p.nt + dt / 8); for (const b of p.b) if (b.k === 'air') { tidy(b); if (b.sup > 0) b.sup = Math.max(0, b.sup - dt); if (!W.live(b)) continue; for (let k = b.r.length; k--;) { const r = b.r[k]; r.t -= dt * (b.sup > 0 ? 2 : 1); if (r.t <= 0) { b.r.splice(k, 1); land(b, r.id, r.n); } } } });
    for (const a of W.armies) if (naval(a) && !(a.interdict > W.t)) {
      const ship = W.cars.find(c => !c.gone && foe(a.side,c.s) && W.zone(c.x,c.y) < 0 && near2(a,c)<35);
      if (ship) { wreck(ship,a.side,'naval'); a.interdict = W.t + 20; }
    }
    if ((mid -= dt) <= 0) { mid = .3; scan(); defend(); for (const a of W.armies) hunt(a); } if ((slow -= dt) <= 0) { slow = .8; look(); scramble(); for (const s of ALL) W.R[s].sats = W.R[s].sats.filter(q => W.satLeft(q) > 0); } if ((cg -= dt) <= 0) { cg = 5; for (const s of ALL) if (BLOC[s]) { metalFreight(s); if (foes(s).length) cargo(s); } }
  };
  /* Equal opening garrisons, no installations or stockpiles */
  W.deploy = () => {
    for (const s of ALL) {
      const p = W.P[W.at(CAPITAL[s])];
      // Leave the city itself available as a separate touch target.
      let x = p.x, y = p.y;
      outer: for (const r of [68, 54, 42, 30]) for (let j = 0; j < 16; j++) {
        const a = j * Math.PI / 8, u = p.x + r * Math.cos(a), v = p.y + r * Math.sin(a);
        if (W.Z[W.zone(u, v)]?.o === s) { x = u; y = v; break outer; }
      }
      W.spawn(p.n + ' Guard', s, x, y, [[rifle(s), 4]]);
      const district = W.P.find(q=>q.h===s && q.t==='province') || p;
      const reserve = W.spawn(p.n + ' Reserve',s,district.x,district.y,[[rifle(s),2]]);
      reserve.apart = true;
    }
  };
})();
