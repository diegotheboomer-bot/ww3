const verb = C => C.name.toLowerCase() + (/s$/.test(C.name) ? ' are' : ' is'), MEN = c => c === 'inf' || c === 'at', CAP = { inf: 7, at: 5, tank: 4, art: 3, aa: 3, ftr: 3, bmb: 3, drn: 4 }, foot = q => UNIT[q.id].m.k === 'inf';
/* The battle screen: draws one fight side-on. Attacker on the left, defender on the right. */
class BattleView {
  constructor(cv, line) { this.cv = cv; this.g = cv.getContext('2d'); this.line = line; this.fx = []; this.t = 0; }
  open(f, info) { // info: {cols:[left,right]}
    this.f = f; this.info = info; this.fx = []; this.bg = null; this.seen = new Map(); this.shake = 0; this.say(info.intro || 'Both sides open fire at once, every round.'); this.sync();
  }
  sync() { for (const s of this.f.s) for (const g of s) if (!this.seen.has(g)) this.seen.set(g, { show: g.hp, n: Combat.count(g), dead: [] }); }
  say(t) { if (this.line) this.line.textContent = t; }
  size() { const w = this.cv.clientWidth, h = this.cv.clientHeight, d = Math.min(2, devicePixelRatio); if (this.w !== w || this.h !== h) { this.w = w; this.h = h; this.cv.width = w * d; this.cv.height = h * d; this.d = d; this.bg = null; } }
  /* where the members of a group stand */
  spots(side, g) {
    const { w, h } = this, S = this.f.s[side], air = g.kind === 'planes', ord = ['tank', 'inf', 'at', 'art', 'aa', 'ftr', 'bmb', 'drn'], L = S.filter(q => (q.kind === 'planes') === air).sort((a, b) => ord.indexOf(a.c) - ord.indexOf(b.c)), i = L.indexOf(g), dir = side ? 1 : -1, cols = air ? L.length : Math.ceil(L.length / 2), busy = cols > 2, small = w < 600, u = Math.min(1.15, Math.max(.5, w / 980)) * (busy ? .8 : 1), gap = Math.min(small ? .15 : .16, (air ? .29 : .27) / Math.max(1, cols - 1));
    const cap = Math.min(g.n0, (MEN(g.c) && !foot(g) ? 3 : CAP[g.c])), col = air ? i : i >> 1, row = air ? i % 2 : i % 2, x = w * (.5 + dir * ((air ? .13 : .1) + col * gap + row * (air ? 0 : small ? .08 : .05))), y = air ? h * (.15 + row * .15) : h * (.57 + row * .265);
    const men = foot(g), W = (men ? 40 : { inf: 118, tank: 132, art: 122, aa: 118, ftr: 122, bmb: 160, drn: 92 }[g.c]) * u, out = [];
    for (let k = 0; k < cap; k++) { const [a, b] = men ? [(k % 4) * 27 - 40 + (k > 3 ? 13 : 0), (k > 3 ? 13 : -7)] : air ? [[0, 0], [62, 20], [66, -19], [120, 4]][k] : [[0, 0], [42, 21], [62, -15], [100, 7]][k]; out.push({ x: x + dir * a * u, y: y + b * u, w: W }); }
    return { out, x, y, u, dir, air };
  }
  alive(g) { const s = this.seen.get(g), cap = Math.min(g.n0, (MEN(g.c) && !foot(g) ? 3 : CAP[g.c])); return Math.ceil(s.show / g.unit / g.n0 * cap - 1e-6); }
  /* called after Combat.round with its shots; dur = seconds until the next round */
  play(shots, dur) {
    this.sync(); const T = this.t, best = shots.reduce((m, s) => !m || s.d > m.d ? s : m, null), hit = new Map();
    shots.forEach(s => { const a = this.spots(s.side, s.g), b = this.spots(1 - s.side, s.t), na = Math.max(1, this.alive(s.g)), nb = Math.max(1, this.alive(s.t)), n = Math.min(shots.length > 7 ? 2 : 4, 1 + Math.ceil(s.d / 14));
      for (let k = 0; k < n; k++) { const p = a.out[k % na], q = b.out[Math.random() * nb | 0], t0 = T + Math.random() * dur * .42, fast = s.g.c === 'inf' || s.g.c === 'ftr', bomb = false, mis = ['at', 'aa', 'bmb', 'drn'].includes(s.g.c) || s.g.c === 'ftr' && s.t.kind === 'planes' && k === 0, arc = s.g.c === 'art' ? 90 : s.g.c === 'at' ? 46 : 0, t1 = t0 + dur * (mis || arc ? .34 : .16); const dir = -a.dir, x0 = p.x + dir * p.w * (bomb ? 0 : .46), y0 = p.y - (a.air ? 0 : foot(s.g) ? 27 * a.u : s.g.c === 'tank' ? 36 * a.u : 30 * a.u), x1 = q.x + (Math.random() - .5) * q.w * .5, y1 = q.y - (b.air ? 0 : 8 + Math.random() * 14);
        if (!bomb) this.fx.push({ k: 'flash', x: x0, y: y0, t0, t1: t0 + .08, r: fast ? 7 : 17 }); this.fx.push({ k: mis ? 'mis' : 'shot', x0, y0, x1, y1, t0, t1, arc, w: fast ? 1.6 : 3 }); this.fx.push({ k: 'boom', x: x1, y: y1, t0: t1, t1: t1 + (fast ? .25 : .6), r: fast ? 8 : (s.strong ? 32 : 19) * a.u, seed: Math.random() * 9 }); if (!fast) for (let j = 0; j < (shots.length > 7 ? 1 : 3); j++) this.fx.push({ k: 'smoke', x: x1 + (Math.random() - .5) * 20, y: y1, t0: t1 + .05, t1: t1 + 1.3, r: 13 + Math.random() * 14 }); }
      hit.set(s.t, b); });
    this.pend = { at: T + dur * .5, hit, dur };
    if (best) { const C = CLASS[best.g.c], n = UNIT[best.g.id].name, k = KINDS[best.t.kind], lv = C.atk[best.t.kind]; this.say(lv >= 12 ? `${n}: ${verb(C)} deadly against ${k}.` : lv >= 5 ? `${n}: ${verb(C)} strong against ${k}.` : lv <= 1.5 ? `${n}: ${C.name.toLowerCase()} barely ${/s$/.test(C.name) ? 'scratch' : 'scratches'} ${k}.` : `${n} trades fire with ${UNIT[best.t.id].name}.`); }
  }
  settle() { const { hit } = this.pend; this.pend = null; hit.forEach((b, g) => { const s = this.seen.get(g), was = this.alive(g), n0 = s.n; s.show = g.hp; s.n = Combat.count(g); const now = this.alive(g); for (let i = now; i < was; i++) { const o = b.out[i]; s.dead[i] = this.t; if (!foot(g)) { this.fx.push({ k: 'boom', x: o.x, y: o.y - (b.air ? 0 : 20), t0: this.t, t1: this.t + .8, r: 46, seed: i }); this.shake = 5; } } if (n0 > s.n) this.fx.push({ k: 'num', x: b.x + b.dir * 30 * b.u, y: b.y - (b.air ? 34 : 74) * b.u, t0: this.t, t1: this.t + 1.3, s: `−${n0 - s.n}` }); }); }
  /* support fire on one side: a row of blasts, then the losses show */
  blast(i) { this.sync(); const T = this.t; this.shake = 7; this.f.s[i].forEach(g => { const b = this.spots(i, g), s = this.seen.get(g), was = this.alive(g), n0 = s.n; s.show = g.hp; s.n = Combat.count(g); const now = this.alive(g); for (let k = now; k < was; k++) s.dead[k] = T + .2; b.out.forEach((o, k) => this.fx.push({ k: 'boom', x: o.x, y: o.y - 12, t0: T + k * .08, t1: T + .8 + k * .08, r: 38 * b.u, seed: k })); if (n0 > s.n) this.fx.push({ k: 'num', x: b.x + b.dir * 30 * b.u, y: b.y - (b.air ? 34 : 74) * b.u, t0: T + .2, t1: T + 1.5, s: `−${n0 - s.n}` }); }); }
  scenery() {
    const { w, h, d } = this, c = document.createElement('canvas'); c.width = w * d; c.height = h * d; const g = c.getContext('2d'); g.scale(d, d); Scene.paint(g, w, h, { city: 'city', hills: 'hills' }[this.f.ground] || 'open', { town: 0 }); return c;
  }
  draw(dt) {
    if (!this.f) return; this.size(); const { g, w, h, d } = this; if (!w) return; this.t += dt; const t = this.t; this.bg ||= this.scenery(); if (this.pend && t > this.pend.at) this.settle(); this.sync();
    g.setTransform(1, 0, 0, 1, 0, 0); this.shake *= Math.exp(-dt * 9); if (this.bg) g.drawImage(this.bg, 0, 0); else { g.fillStyle = '#8a8468'; g.fillRect(0, 0, w * d, h * d); } g.setTransform(d, 0, 0, d, (Math.random() - .5) * this.shake, (Math.random() - .5) * this.shake); g.imageSmoothingQuality = 'high';
    const all = []; [0, 1].forEach(s => this.f.s[s].forEach(q => { const sp = this.spots(s, q), n = this.alive(q), sn = this.seen.get(q); sp.out.forEach((o, i) => all.push({ o, q, s, sp, dead: i >= n, at: sn.dead[i] ?? -9, i })); })); all.sort((a, b) => a.o.y - b.o.y);
    for (const { o, q, s, sp, dead, at, i } of all) {
      const im = Sprites.get(q.id, s ? 'left' : 'right', foot(q) ? 90 : 300), W = o.w, H = W * im.h / im.w, age = t - at, bob = sp.air ? Math.sin(t * 1.7 + i * 2 + s) * 4 : 0; let x = o.x, y = o.y + bob, a = 1, rot = 0;
      if (dead) { if (sp.air) { if (age > 1.6) continue; y += age * age * h * .28; x += -sp.dir * age * 60; rot = -sp.dir * age * .5; a = 1; if (Math.random() < .5) this.fx.push({ k: 'smoke', x, y, t0: t, t1: t + .9, r: 14 }); } else if (foot(q)) { a = Math.max(0, 1 - age * 1.4); if (!a) continue; rot = sp.dir * Math.min(1.4, age * 5); } else { a = .8; } }
      if (!sp.air) { g.fillStyle = '#14120a80'; g.beginPath(); g.ellipse(x, o.y + 1, W * .46, Math.max(3, W * .055), 0, 0, 7); g.fill(); }
      g.save(); g.globalAlpha = a; g.translate(x, sp.air ? y : y + H * .04); g.rotate(rot); if (dead && !sp.air && !foot(q)) g.filter = 'brightness(.28) saturate(.3)'; g.drawImage(im.c, -W / 2, sp.air ? -H / 2 : -H, W, H); g.restore();
      if (dead && !sp.air && !foot(q) && Math.random() < dt * 9) this.fx.push({ k: 'smoke', x: x + (Math.random() - .5) * 14, y: y - H * .6, t0: t, t1: t + 1.8, r: 15, dark: 1 });
    }
    this.fx = this.fx.filter(e => e.t1 > t); for (const e of this.fx) { if (e.t0 > t) continue; const p = (t - e.t0) / (e.t1 - e.t0);
      if (e.k === 'mis') { const at = q => [e.x0 + (e.x1 - e.x0) * q, e.y0 + (e.y1 - e.y0) * q - Math.sin(q * Math.PI) * e.arc], q0 = Math.max(0, p - .5); for (let i = 0; i < 10; i++) { const [a, b] = at(q0 + (p - q0) * i / 10); Sprites.blob(g, 'white', i, a, b, 9 - i * .45, .06 + .05 * i, i); } const [a, b] = at(Math.max(0, p - .03)), [c, f] = at(p); Sprites.blob(g, 'fire', 1, a, b, 9, 1); g.lineCap = 'round'; g.strokeStyle = '#d9d6c8'; g.lineWidth = 2.6; g.beginPath(); g.moveTo(a, b); g.lineTo(c, f); g.stroke(); }
      else if (e.k === 'shot' || e.k === 'bomb') { const pos = q => [e.x0 + (e.x1 - e.x0) * q, e.y0 + (e.y1 - e.y0) * (e.k === 'bomb' ? q * q : q) - Math.sin(q * Math.PI) * e.arc], [a, b] = pos(Math.max(0, p - .14)), [c, f] = pos(p); g.strokeStyle = e.arc ? '#3a352a' : '#ffe7a6'; g.lineWidth = e.k === 'bomb' ? 5 : e.w; g.lineCap = 'round'; g.beginPath(); g.moveTo(a, b); g.lineTo(c, f); g.stroke(); }
      else if (e.k === 'flash') { Sprites.blob(g, 'fire', e.r, e.x, e.y, e.r * 1.1, 1, e.x); }
      else if (e.k === 'boom') Sprites.boom(g, e.x, e.y, e.r * .56, p, e.seed);
      else if (e.k === 'smoke') Sprites.blob(g, e.dark ? 'dark' : 'dust', e.r | 0, e.x + p * 14, e.y - p * 40, e.r * (.9 + p * 1.6), (e.dark ? .8 : .5) * (1 - p) * Math.min(1, p * 6), e.r + p);
      else if (e.k === 'num') { g.globalAlpha = Math.min(1, 2.4 - p * 2.4); g.font = '600 32px "Barlow Semi Condensed",Arial,sans-serif'; g.textAlign = 'center'; g.lineWidth = 6; g.lineJoin = 'round'; g.strokeStyle = '#0a0c0d'; g.strokeText(e.s, e.x, e.y - p * 26); g.fillStyle = '#ff9287'; g.fillText(e.s, e.x, e.y - p * 26); g.globalAlpha = 1; } }
    // count and health under every group
    g.textAlign = 'center'; const fs = w < 600 ? 14 : 16; g.font = `600 ${fs}px "Barlow Semi Condensed",Arial,sans-serif`; [0, 1].forEach(s => this.f.s[s].forEach(q => { const sp = this.spots(s, q), sn = this.seen.get(q); const cx = sp.x + sp.dir * (foot(q) ? 8 : sp.out.length > 1 ? 32 : 0) * sp.u, y = sp.y + (sp.air ? 34 : 27) * sp.u, bw = Math.max(58, 96 * sp.u); const tx = w < 600 ? `${sn.n}` : `${sn.n} ${CLASS[q.c].name.replace('Strike aircraft', 'Strike').replace('Combat ', '').replace('Missile teams', 'Teams').replace('drones', 'Drones')}`, tw = Math.max(w < 600 ? 40 : bw, g.measureText(tx).width + 12); g.globalAlpha = sn.n ? 1 : .5; g.fillStyle = '#15181ae8'; g.fillRect(cx - tw / 2, y, tw, fs + 10); g.fillStyle = '#ffffff'; g.fillText(tx, cx, y + fs); g.fillStyle = '#00000080'; g.fillRect(cx - tw / 2, y + fs + 5, tw, 5); g.fillStyle = this.info.cols[s]; g.fillRect(cx - tw / 2, y + fs + 5, tw * sn.show / q.max, 5); g.globalAlpha = 1; }));
  }
}
