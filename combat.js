/* Fight rules. Pure functions, no drawing. One round is one exchange of fire.
   Every class has firepower against troops, armour and aircraft; everything else follows from this table. */
/* HPX: shown HP and damage are the battle values times 50 (a fighter shows about 1,000 HP and 250 damage to planes) */
const HPX = 50;
const CLASS = {
  inf: { name: 'Infantry', kind: 'people', hp: 15, atk: { people: 3, armour: 1.5, planes: .4 }, tip: 'Cheap. Hold cities and mountains.' },
  at: { name: 'Missile teams', kind: 'people', hp: 13, atk: { people: 1, armour: 16, planes: 0 }, tip: 'Kill armour. Weak against infantry.' },
  tank: { name: 'Armour', kind: 'armour', hp: 36, atk: { people: 6, armour: 5, planes: 0 }, tip: 'Crushes troops. Fears missiles and drones.' },
  art: { name: 'Artillery', kind: 'people', hp: 11, atk: { people: 8, armour: 2.5, planes: 0 }, tip: 'Shreds troops from far away.' },
  aa: { name: 'Air defence', kind: 'people', hp: 15, atk: { people: .6, armour: 1, planes: 17 }, tip: 'Downs aircraft. Shoots down incoming strikes.' },
  ftr: { name: 'Fighters', kind: 'planes', hp: 20, atk: { people: 1.5, armour: 1, planes: 5 }, tip: 'Clear the sky for everyone else.' },
  bmb: { name: 'Strike aircraft', kind: 'planes', hp: 24, atk: { people: 8, armour: 8, planes: .5 }, tip: 'Hit anything on the ground. Need cover.' },
  drn: { name: 'Combat drones', kind: 'planes', hp: 9, atk: { people: 3.5, armour: 8, planes: 0 }, tip: 'Cheap armour hunters. Easy to shoot down.' },
  car: { name: 'Cargo planes', kind: 'planes', hp: 80, atk: { people: 0, armour: 0, planes: 0 }, tip: 'Feed cut-off armies and forward airports.' },
  aew: { name: 'Radar planes', kind: 'planes', hp: 24, atk: { people: 0, armour: 0, planes: 0 }, tip: 'See far, and make fighters and air defence near them shoot better.' },
  ship: { name: 'Warships', kind: 'ships', sea: 1, hp: 60, atk: { ships: 9, subs: 8, people: 3, planes: 6 }, tip: 'Hold the sea, shoot down aircraft, shell the coast.' },
  sub: { name: 'Submarines', kind: 'subs', sea: 1, hp: 32, atk: { ships: 16, subs: 9 }, tip: 'Hidden until a ship or sub hunter gets close.' },
  usv: { name: 'Sea drones', kind: 'ships', sea: 1, hp: 9, atk: { ships: 8, subs: 3 }, tip: 'Cheap. Dangerous in packs.' }
};
/* Weapons you launch across the map. stop = chance that one interceptor kills it. Game values, guided by reported
   interception rates: most drones and cruise missiles are stopped, few ballistic missiles are. */
const STRIKE = {
  drone: { name: 'One-way drone', stop: .85, dmg: 11, wreck: 2, cost: 12, secs: 1.5 },
  cruise: { name: 'Cruise missile', stop: .7, dmg: 30, wreck: 8, cost: 40, secs: 5 },
  ballistic: { name: 'Ballistic missile', stop: .2, dmg: 36, wreck: 10, cost: 60, secs: 7 },
  hypersonic: { name: 'Hypersonic missile', stop: .1, dmg: 44, wreck: 13, cost: 85, secs: 9 }
};
const KINDS = { people: 'troops', armour: 'armour', planes: 'aircraft' }, SEAKINDS = { ships: 'ships', subs: 'submarines', planes: 'aircraft' };
/* sub hunters hit harder below the water, one-way drone boats hit once and hard */
const atkOf = (g, kind) => (CLASS[g.c].atk[kind] || 0) * (UNIT[g.id].ax || 1) * (kind === 'subs' ? UNIT[g.id].asw || 1 : 1) * (UNIT[g.id].ram && kind === 'ships' ? 2 * UNIT[g.id].ram : 1);
const GROUND = { plains: { name: 'Plains', cover: 0 }, hills: { name: 'Mountains', cover: .25 }, city: { name: 'City', cover: .35 } };
const classOf = u => u.c;
/* chance for one air defence unit to stop a weapon: missile-defence systems are far better against ballistic ones */
const stopOdds = (aa, s) => { const k = s.kind, b = STRIKE[k].stop; return (k === 'drone' || k === 'cruise' ? b : aa.abm ? Math.min(.75, b * (1.5 + aa.abm)) : b * .25) * (aa.dim || 1); };
/* Tactics: each one beats another. The side with the better tactic hits 30% harder. */
const TACTIC = {
  push: { name: 'Push', beats: 'flank', what: 'Drive straight in. Splits a flanking force.' },
  flank: { name: 'Flank', beats: 'hold', what: 'Go around. Gets behind a dug-in enemy.' },
  hold: { name: 'Dig in', beats: 'push', what: 'Fight from cover. Stops a frontal push.' }
};
/* Signature: how much a unit draws fire (size, heat, radar). Fire goes to what it hurts and what stands out, not to whatever has the most HP, so cheap filler no longer soaks hits for a costly core (count only counts as its square root). */
const SIG = { inf: 1, at: 1, art: 2, aa: 2.5, tank: 3, ftr: 3, bmb: 4, drn: 1.2, owa: 1, msl: 1, car: 5, aew: 5, ship: 5, sub: .6, usv: 1.5 };
const MK = .6; // mission kill: a group below 60% of its health fires at half strength, so raids pay off without grinding it to zero
const BREAK = .3; // a side falls back when this share of its strength is left
const Combat = {
  edge: (f, i) => (f.tac && f.tac[i] && TACTIC[f.tac[i]].beats === f.tac[1 - i] ? 1.3 : 1) * (f.mul ? f.mul[i] : 1),
  part: s => s.reduce((a, g) => a + g.hp, 0) / (s.reduce((a, g) => a + g.max, 0) || 1),
  /* side: [[unitId, count], ...] */
  group: ([id, n]) => { const u = UNIT[id], c = classOf(u), k = u.q, hp = CLASS[c].hp * k * (u.hx || 1); return { id, c, kind: CLASS[c].kind, k, unit: hp, hp: hp * n, max: hp * n, n0: n }; },
  count: g => Math.ceil(g.hp / g.unit - 1e-6),
  alive: s => s.some(g => g.hp > 0),
  start(att, def, ground = 'plains', rnd = Math.random) { return { luck: [.86 + rnd() * .28, .86 + rnd() * .28], s: [att.map(Combat.group), def.map(Combat.group)], ground, round: 0, over: null }; },
  /* Each group splits its fire, favouring what it hurts most. Returns the shots so the screen can show them. */
  round(f, rnd = Math.random) {
    if (f.over !== null) return []; const shots = [], pend = []; f.round++;
    for (const i of [0, 1]) for (const g of f.s[i]) {
      if (g.hp <= 0) continue; const T = f.s[1 - i].filter(t => t.hp > 0), w = T.map(t => atkOf(g, t.kind) ** 2 * (SIG[UNIT[t.id].c] || 1) * Math.sqrt(Combat.count(t))), W = w.reduce((a, b) => a + b, 0); if (!W) continue;
      T.forEach((t, j) => { const cover = i === 0 && t.kind !== 'planes' ? 1 - GROUND[f.ground].cover : 1, d = atkOf(g, t.kind) * g.k * Combat.count(g) * w[j] / W * .26 * (g.hp < g.max * MK ? .5 : 1) * cover * f.luck[i] * Combat.edge(f, i) * (.85 + rnd() * .3); if (d > .05) { shots.push({ side: i, g, t, d, strong: atkOf(g, t.kind) >= 5, weak: atkOf(g, t.kind) <= 1.5 }); pend.push([t, d]); } });
      if (UNIT[g.id].ram) pend.push([g, g.unit * Math.max(1, Combat.count(g) * .5)]); // a boat that rams is gone
    }
    pend.forEach(([t, d]) => t.hp = Math.max(0, t.hp - d)); const a = Combat.part(f.s[0]) > BREAK, d = Combat.part(f.s[1]) > BREAK;
    if (!a || !d || !shots.length || f.round > 60) f.over = !d && a ? 0 : 1; // a draw leaves the defender in place
    return shots;
  },
  left: s => s.filter(g => g.hp > 0).map(g => [g.id, Combat.count(g)]),
  size: a => a.reduce((s, q) => s + q[1], 0),
  odds(att, def, ground, n = 60, mul) { let w = 0, l = 0; const N = Combat.size(att); for (let k = 0; k < n; k++) { const f = Combat.start(att, def, ground); f.mul = mul; while (f.over === null) Combat.round(f); if (f.over === 0) { w++; l += N - Combat.size(Combat.left(f.s[0])); } } return { p: w / n, loss: w ? Math.round(l / w) : N, of: N }; },
  word: p => p > .85 ? 'Strong odds' : p > .6 ? 'Good odds' : p > .4 ? 'Coin flip' : p > .15 ? 'Risky' : 'Likely to fail'
};

/* who beats whom, as shown on unit cards */
const BEATS = { inf: ['at', 'aa'], at: ['tank'], tank: ['inf', 'aa'], art: ['inf', 'at'], aa: ['ftr', 'bmb', 'drn', 'msl'], ftr: ['bmb', 'drn', 'car', 'aew'], bmb: ['tank', 'art', 'inf'], drn: ['tank', 'art'], car: [], aew: [], ship: ['usv', 'sub', 'drn'], sub: ['ship'], usv: ['ship'], owa: ['aa'], msl: ['base', 'art'] };
const FEARS = { inf: ['tank', 'art'], at: ['inf', 'art'], tank: ['at', 'drn', 'bmb'], art: ['bmb', 'drn'], aa: ['tank', 'owa'], ftr: ['aa'], bmb: ['ftr', 'aa'], drn: ['aa', 'ftr'], car: ['ftr', 'aa'], aew: ['ftr', 'aa'], ship: ['sub', 'usv', 'bmb'], sub: ['ship'], usv: ['ship', 'bmb'], owa: ['aa', 'ftr'], msl: ['aa'] };
